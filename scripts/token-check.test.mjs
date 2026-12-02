// Tests of scripts/token-check.mjs (ATS iteration 47 step 5): the real token files pass every check, and each
// check is shown failing on a made-up broken file.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  collect,
  readTokens,
  checkAll,
  checkSameTokens,
  checkColors,
  checkReferences,
  checkCardShadow,
} from "./token-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");

const color = (hex, components, extra = {}) => ({ $value: { colorSpace: "srgb", components, hex, ...extra } });
const navy = color("#0A1A36", [10 / 255, 26 / 255, 54 / 255]);
const shadow = (layers) => ({ $type: "shadow", $value: layers });
const twoLayers = [{}, {}];

test("the real token files pass every check", () => {
  assert.deepEqual(checkAll(readTokens(tokensDir)), []);
});

test("the real files hold tokens in all three files", () => {
  const { light, dark, base } = readTokens(tokensDir);
  assert.ok(light.size > 0 && dark.size > 0 && base.size > 0);
});

test("a group passes its $type down; a token's own $type wins", () => {
  const tokens = collect({ color: { $type: "color", page: navy, odd: { $type: "dimension", $value: 1 } } });
  assert.equal(tokens.get("color.page").type, "color");
  assert.equal(tokens.get("color.odd").type, "dimension");
});

test("check 1 fails when light and dark differ in tokens or types", () => {
  const light = collect({ color: { $type: "color", page: navy, card: navy } });
  const dark = collect({ color: { $type: "color", page: navy }, extra: { $type: "dimension", $value: 1 } });
  const problems = checkSameTokens(light, dark);
  assert.ok(problems.some((p) => p.includes("color.card is in light but not in dark")), problems.join("\n"));
  assert.ok(problems.some((p) => p.includes("extra is in dark but not in light")), problems.join("\n"));
  const typed = checkSameTokens(collect({ a: { $type: "color", $value: "{b}" } }), collect({ a: { $type: "dimension", $value: 1 } }));
  assert.ok(typed.some((p) => p.includes("a is color in light but dimension in dark")), typed.join("\n"));
});

test("check 2 fails on a hex that does not match its components", () => {
  const tokens = collect({ color: { $type: "color", page: color("#0A1A37", [10 / 255, 26 / 255, 54 / 255]) } });
  const problems = checkColors(tokens, "light");
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], /hex #0A1A37 does not match its components \(#0A1A36\)/);
});

test("check 2 fails on a wrong colorSpace, a component out of range, a short hex and a bad alpha", () => {
  const tokens = collect({
    color: {
      $type: "color",
      a: { $value: { colorSpace: "hsl", components: [0, 0, 0], hex: "#000000" } },
      b: color("#000000", [0, 0, 1.2]),
      c: color("#000", [0, 0, 0]),
      d: color("#000000", [0, 0, 0], { alpha: 2 }),
    },
  });
  const problems = checkColors(tokens, "dark").join("\n");
  assert.match(problems, /color\.a: colorSpace is hsl/);
  assert.match(problems, /color\.b: component 1\.2 is outside 0\.\.1/);
  assert.match(problems, /color\.c: hex #000 is not 6 digits/);
  assert.match(problems, /color\.d: alpha 2 is outside 0\.\.1/);
});

test("check 3 fails on a reference to a missing token and on one of another type", () => {
  const tokens = collect({
    color: { $type: "color", page: navy, ghost: { $value: "{color.nowhere}" } },
    space: { $type: "dimension", gap: { $value: "{color.page}" } },
  });
  const problems = checkReferences(tokens, "base").join("\n");
  assert.match(problems, /color\.ghost refers to color\.nowhere, which does not exist/);
  assert.match(problems, /space\.gap is dimension but refers to a color/);
});

test("check 4 fails when the card shadow is missing or has one layer", () => {
  assert.deepEqual(checkCardShadow(collect({}), "light"), ["light has no shadow.card"]);
  const one = checkCardShadow(collect({ shadow: { card: shadow([{}]) } }), "dark");
  assert.deepEqual(one, ["dark shadow.card does not have two layers"]);
  assert.deepEqual(checkCardShadow(collect({ shadow: { card: shadow(twoLayers) } }), "dark"), []);
});

test("the command exits 1 and names the problem on a broken folder, 0 on the real one", () => {
  const script = join(here, "token-check.mjs");
  const ok = spawnSync(process.execPath, [script, tokensDir], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /token-check: ok/);

  const dir = mkdtempSync(join(tmpdir(), "token-check-"));
  try {
    const light = { color: { $type: "color", page: navy }, shadow: { card: shadow(twoLayers) } };
    const dark = { color: { $type: "color", page: color("#FFFFFF", [0, 0, 0]) }, shadow: { card: shadow(twoLayers) } };
    writeFileSync(join(dir, "color.light.tokens.json"), JSON.stringify(light));
    writeFileSync(join(dir, "color.dark.tokens.json"), JSON.stringify(dark));
    writeFileSync(join(dir, "base.tokens.json"), JSON.stringify({}));
    const bad = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /token-check: dark color\.page: hex #FFFFFF does not match its components \(#000000\)/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
