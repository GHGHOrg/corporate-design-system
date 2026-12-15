// Tests of scripts/token-layers.mjs (iteration 12, step 2a; plan/iterations/12-android-and-icons.md, decision 1): the
// platform-neutral parts moved from scripts/web-tokens.mjs, with the two assertions on them that web-tokens.test.mjs
// held (resolveValue on the real core; readLayers on a made-up core), and direct cases for each.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { readLayers, resolveValue, numberText, alphaByte } from "./token-layers.mjs";
import { readTokens } from "./token-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");

test("readLayers on the real files: the core first, then the finance pack, its scope holding the core's tokens too", () => {
  const layers = readLayers(tokensDir);
  assert.deepEqual(layers.map((l) => l.name), ["core", "finance"]);
  const finance = layers[1];
  for (const theme of ["light", "dark", "base"]) {
    for (const name of finance[theme].keys()) assert.ok(name.startsWith("finance."), `${theme}: ${name} is the pack's`);
    for (const name of layers[0][theme].keys()) assert.ok(finance.scope[theme].has(name), `${theme}: the pack's scope holds ${name}`);
  }
});

test("resolveValue follows references, within a layer and into the core (D-111)", () => {
  const core = readTokens(tokensDir);
  for (const theme of ["light", "dark"]) {
    assert.equal(resolveValue(core[theme], "color.icon-action").hex, resolveValue(core[theme], "color.button-text").hex, theme);
  }
  const finance = readLayers(tokensDir)[1];
  for (const theme of ["light", "dark"]) {
    assert.equal(resolveValue(finance.scope[theme], "finance.color.cash").hex, resolveValue(core[theme], "color.data-7").hex, theme);
  }
  assert.throws(() => resolveValue(core.light, "color.no-such-token"));
});

test("readLayers on a made-up core with no pack gives the core alone", () => {
  const dir = mkdtempSync(join(tmpdir(), "token-layers-"));
  try {
    const color = { $type: "color", $value: { colorSpace: "srgb", components: [0, 0, 0], hex: "#000000" } };
    writeFileSync(join(dir, "color.light.tokens.json"), JSON.stringify({ color: { a: color } }));
    writeFileSync(join(dir, "color.dark.tokens.json"), JSON.stringify({ color: { a: color } }));
    writeFileSync(join(dir, "base.tokens.json"), JSON.stringify({}));
    mkdirSync(join(dir, "scripts"));
    assert.deepEqual(readLayers(dir).map((l) => l.name), ["core"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("numberText writes plain decimals exactly, and refuses what has none", () => {
  assert.equal(numberText(0.38), "0.38");
  assert.equal(numberText(0.05), "0.05");
  assert.equal(numberText(1.5), "1.5");
  assert.equal(numberText(400), "400");
  assert.throws(() => numberText(Number.NaN), /not a number/);
  assert.throws(() => numberText("1"), /not a number/);
  assert.throws(() => numberText(1e-7), /no plain decimal form/);
});

test("alphaByte: round(alpha × 255), halves up, as Android's #AARRGGBB holds it (D-131)", () => {
  assert.equal(alphaByte(0.5), 128, "127.5 rounds up");
  assert.equal(alphaByte(0.05), 13);
  assert.equal(alphaByte(0.06), 15);
  assert.equal(alphaByte(0.1), 26);
  assert.equal(alphaByte(0.6), 153);
  assert.equal(alphaByte(0), 0);
  assert.equal(alphaByte(1), 255);
});
