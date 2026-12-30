// Tests of scripts/name-check.mjs (intent-cr-01; plan/open-items.md OI-1): the real token files pass every rule, and
// each rule is shown failing on made-up tokens.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { collect } from "./token-check.mjs";
import { checkAll, checkForm, checkUnique, checkModes, applyKnown, readCollections, readKnown, normalise } from "./name-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");
const knownPath = join(here, "name-check-known.json");

const dim = { $type: "dimension", $value: { value: 1, unit: "px" } };
const col = { $type: "color", $value: { colorSpace: "srgb", components: [0, 0, 0], hex: "#000000" } };
const one = (tokens, label = "core base") => ({ label, modes: { base: collect(tokens) } });

test("the real token files pass every rule, with nothing on the known list", () => {
  assert.deepEqual(checkAll(tokensDir, readKnown(knownPath)), { problems: [], known: [] });
  assert.deepEqual(readKnown(knownPath), []);
});

test("the real files form the core's two collections, the finance pack's two (D-52, D-102), the density and platform files, which hold only what differs (D-169), and the Script collection's six modes (D-101)", () => {
  assert.deepEqual(readCollections(tokensDir).map((c) => [c.label, Object.keys(c.modes)]), [
    ["core colours", ["light", "dark"]],
    ["core base", ["base"]],
    ["density", ["comfortable", "compact", "sparse"]],
    ["finance colours", ["light", "dark"]],
    ["finance base", ["base"]],
    ["platforms", ["mobile", "web"]],
    ["scripts", ["cyrillic", "greek", "japanese", "latin", "simplified-chinese", "tamil"]],
  ]);
});

test("rule 1 fails on capitals, underscores, digits joined to letters and empty segments", () => {
  const found = checkForm(one({ color: { primary10: dim, "Primary-2": dim, "on_band": dim, "primary-10": dim }, "space-2x": dim }));
  const names = found.map((f) => f.name).sort();
  assert.deepEqual(names, ["color.Primary-2", "color.on_band", "color.primary10", "space-2x"]);
  assert.match(found.find((f) => f.name === "color.primary10").text, /core base color\.primary10: segment "primary10" is not lowercase words or digits joined by hyphens \(D-55 rule 1\)/);
});

test("rule 3 fails on two names that are equal once normalised", () => {
  assert.equal(normalise("color.Bar-Pill"), "color.bar.pill");
  const found = checkUnique(one({ color: { "bar-pill": dim, bar: { pill: dim } } }));
  assert.equal(found.length, 1);
  assert.match(found[0].text, /color\.bar\.pill and color\.bar-pill are the same name once normalised \(D-55 rule 3\)|color\.bar-pill and color\.bar\.pill are the same name once normalised/);
});

test("rule 5 fails when modes differ in names or types", () => {
  const found = checkModes({ label: "motion", modes: { brisk: collect({ duration: { short: dim, long: dim } }), calm: collect({ duration: { short: col, medium: dim } }) } });
  const texts = found.map((f) => f.text);
  assert.ok(texts.includes("motion duration.long is in brisk but not in calm (D-55 rule 5)"), texts.join("\n"));
  assert.ok(texts.includes("motion duration.medium is in calm but not in brisk (D-55 rule 5)"), texts.join("\n"));
  assert.ok(texts.includes("motion duration.short is dimension in brisk but color in calm (D-55 rule 5)"), texts.join("\n"));
});

// Iteration 16, step 8 (D-169 (4)): a platform or density file holds a value only where it differs, so rule 5 does not
// hold inside these two folders; the script that feeds Figma fills in the common values (plan/open-items.md OI-8).
test("the platform and density files may hold different names; rules 1 and 3 still hold in them, and rule 5 in every other folder", () => {
  const dir = mkdtempSync(join(tmpdir(), "name-check-values-"));
  try {
    for (const folder of ["density", "platforms", "motion"]) {
      mkdirSync(join(dir, folder));
      writeFileSync(join(dir, folder, "a.tokens.json"), JSON.stringify({ chip: { height: dim } }));
      writeFileSync(join(dir, folder, "b.tokens.json"), "{}");
    }
    assert.deepEqual(checkAll(dir).problems, ["motion chip.height is in a but not in b (D-55 rule 5)"]);
    writeFileSync(join(dir, "platforms", "b.tokens.json"), JSON.stringify({ chip: { rowGap: dim } }));
    assert.match(checkAll(dir).problems.join("\n"), /platforms chip\.rowGap: segment "rowGap" is not lowercase words/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a known name is reported with its fix, and the list fails when an entry no longer occurs", () => {
  const found = checkForm(one({ color: { primary10: dim } }));
  const known = [{ name: "color.primary10", rule: 1, fix: "OI-4" }];
  const result = applyKnown(found, known);
  assert.deepEqual(result.problems, []);
  assert.equal(result.known.length, 1);
  assert.match(result.known[0], /fixed at OI-4$/);
  assert.deepEqual(applyKnown([], known).problems, ["color.primary10 (rule 1) is on the known list but no longer breaks it: remove it from name-check-known.json"]);
});

test("packs and folders of modes are read as their own collections", () => {
  const dir = mkdtempSync(join(tmpdir(), "name-check-"));
  try {
    const write = (path, obj) => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, JSON.stringify(obj));
    };
    for (const f of ["color.light.tokens.json", "color.dark.tokens.json"]) write(join(dir, f), { color: { page: col } });
    write(join(dir, "base.tokens.json"), { space: { gap: dim } });
    write(join(dir, "finance", "color.light.tokens.json"), { finance: { color: { gain: col } } });
    write(join(dir, "finance", "color.dark.tokens.json"), { finance: { color: { gain: col, loss: col } } });
    write(join(dir, "motion", "brisk.tokens.json"), { duration: { short: dim } });
    write(join(dir, "motion", "calm.tokens.json"), { duration: { short: dim } });
    const labels = readCollections(dir).map((c) => c.label);
    assert.deepEqual(labels, ["core colours", "core base", "finance colours", "motion"]);
    assert.deepEqual(checkAll(dir).problems, ["finance colours finance.color.loss is in dark but not in light (D-55 rule 5)"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the command exits 1 and names the problem on broken tokens, 0 on the real ones", () => {
  const script = join(here, "name-check.mjs");
  const ok = spawnSync(process.execPath, [script, tokensDir, knownPath], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /name-check: ok/);

  const dir = mkdtempSync(join(tmpdir(), "name-check-"));
  try {
    for (const f of ["color.light.tokens.json", "color.dark.tokens.json"]) writeFileSync(join(dir, f), JSON.stringify({ color: { onBand: col } }));
    writeFileSync(join(dir, "base.tokens.json"), "{}");
    const bad = spawnSync(process.execPath, [script, dir, join(dir, "none.json")], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /name-check: core colours color\.onBand: segment "onBand" is not lowercase/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
