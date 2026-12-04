// Tests of scripts/script-check.mjs (intent-cr-02; plan/open-items.md OI-6): the real script files pass every check, and
// each check is shown failing on made-up tokens.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { collect } from "./token-check.mjs";
import { GROUPS, readScripts, checkAll, checkPresent, checkLatin, checkGroups, checkStacks } from "./script-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");

const px = (value) => ({ $type: "dimension", $value: { value, unit: "px" } });
const style = (family, size, lh, weight = 400) => ({ family: { $type: "fontFamily", $value: family }, size: px(size), "line-height": px(lh), weight: { $type: "fontWeight", $value: weight } });
const baseFile = { font: { $type: "fontFamily", asap: { $value: "Asap" }, "asap-condensed": { $value: "Asap Condensed" } }, type: { body: style("{font.asap}", 16, 24), small: style("{font.asap-condensed}", 12, 16) } };
const scriptFile = (text, condensed, bodyLh, smallLh, bodySize = 16) => ({
  font: { $type: "fontFamily", text: { $value: text }, condensed: { $value: condensed } },
  type: { body: style("{font.text}", bodySize, bodyLh), small: style("{font.condensed}", 12, smallLh) },
});

test("the real script files pass every check", () => {
  assert.deepEqual(checkAll(readScripts(tokensDir)), []);
});

test("the real files are the six scripts, each holding every type token of base", () => {
  const { base, scripts } = readScripts(tokensDir);
  assert.deepEqual(Object.keys(scripts), Object.keys(GROUPS));
  const typeNames = [...base.keys()].filter((n) => n.startsWith("type.")).sort();
  for (const tokens of Object.values(scripts)) assert.deepEqual([...tokens.keys()].filter((n) => n.startsWith("type.")).sort(), typeNames);
});

test("the dense and tall line heights are D-69's", () => {
  const { scripts } = readScripts(tokensDir);
  const lh = (script, name) => scripts[script].get(`type.${name}.line-height`).value.value;
  const size = (name) => scripts.latin.get(`type.${name}.size`).value.value;
  const d69 = { 12: [18, 20], 14: [22, 24], 16: [26, 28], 22: [32, 36], 28: [40, 44], 32: [46, 52] };
  for (const name of ["body", "small", "screen-title", "big-figure", "section-heading", "tab"]) {
    assert.equal(lh("japanese", name), d69[size(name)][0], `${name} dense`);
    assert.equal(lh("tamil", name), d69[size(name)][1], `${name} tall`);
  }
});

test("check 1 fails on a missing script file", () => {
  assert.deepEqual(checkPresent({ latin: new Map() }), Object.keys(GROUPS).filter((n) => n !== "latin").map((n) => `tokens/scripts/${n}.tokens.json is missing`));
});

test("check 2 fails when latin differs from base", () => {
  const base = collect(baseFile);
  assert.deepEqual(checkLatin(base, collect(scriptFile("Asap", "Asap Condensed", 24, 16))), []);
  const problems = checkLatin(base, collect(scriptFile("Asap", "Asap Condensed", 26, 16)));
  assert.deepEqual(problems, ['latin type.body.line-height is {"value":26,"unit":"px"}, base has {"value":24,"unit":"px"}']);
});

test("check 3 fails on a changed size, and on two scripts of one group with different line heights", () => {
  const base = collect(baseFile);
  const problems = checkGroups(base, {
    japanese: collect(scriptFile(["Asap", "Glow Sans J Normal"], ["Asap Condensed", "Glow Sans J Condensed"], 26, 18)),
    "simplified-chinese": collect(scriptFile(["Asap", "Glow Sans SC Normal"], ["Asap Condensed", "Glow Sans SC Condensed"], 28, 18, 17)),
  });
  assert.ok(problems.includes('simplified-chinese type.body.size is {"value":17,"unit":"px"}, base has {"value":16,"unit":"px"}: only family and line height change by script'), problems.join("\n"));
  assert.ok(problems.includes('simplified-chinese type.body.line-height is {"value":28,"unit":"px"}, japanese has {"value":26,"unit":"px"}: one dense group, one set of line heights'), problems.join("\n"));
});

test("check 4 fails on a stack that does not start with Asap", () => {
  const problems = checkStacks({ greek: collect(scriptFile(["Fira Sans", "Asap"], ["Asap Condensed", "Fira Sans Condensed"], 24, 16)) });
  assert.deepEqual(problems, ['greek font.text starts with "Fira Sans", not "Asap"']);
});

test("the command exits 1 and names the problem on broken files, 0 on the real ones", () => {
  const script = join(here, "script-check.mjs");
  const ok = spawnSync(process.execPath, [script, tokensDir], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /script-check: ok/);

  const dir = mkdtempSync(join(tmpdir(), "script-check-"));
  try {
    mkdirSync(join(dir, "scripts"));
    writeFileSync(join(dir, "base.tokens.json"), JSON.stringify(baseFile));
    writeFileSync(join(dir, "scripts", "latin.tokens.json"), JSON.stringify(scriptFile("Asap", "Asap Condensed", 24, 16)));
    const bad = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /script-check: tokens\/scripts\/greek\.tokens\.json is missing/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
