// Tests of scripts/android-outputs.mjs (iteration 12, step 6; spec.md 4.7.2; decisions.md D-124): one stored zip per
// layer, its res/ tree from the token resources and the drawables, Lucide's licence at its root, the same bytes on
// every run.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { generateAndroidOutputs } from "./android-outputs.mjs";
import { generateAndroidTokens } from "./android-tokens.mjs";
import { generateIconOutputs } from "./icon-outputs.mjs";
import { readZip } from "./zip.mjs";
import { toStored } from "./blob.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");
const iconsDir = join(here, "..", "icons");
const out = generateAndroidOutputs({ tokensDir, iconsDir });

test("one zip per layer, named corp-<layer>-android.zip (D-124)", () => {
  assert.deepEqual([...out.keys()], ["corp-core-android.zip", "corp-finance-android.zip"]);
  for (const zip of out.values()) assert.ok(Buffer.isBuffer(zip));
});

test("each zip holds its layer's res/ tree and, at its root beside it, LICENSE-lucide.txt as git stores it", () => {
  const licence = toStored(readFileSync(join(iconsDir, "LICENSE-lucide")));
  const tokens = generateAndroidTokens(tokensDir);
  const icons = generateIconOutputs(iconsDir);
  for (const layer of ["core", "finance"]) {
    const zip = readZip(out.get(`corp-${layer}-android.zip`));
    const expected = ["LICENSE-lucide.txt", ...[...tokens.get(layer).keys(), ...icons.get(layer).drawables.keys()].map((p) => `res/${p}`)].sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
    assert.deepEqual(zip.names, expected, layer);
    assert.ok(zip.data("LICENSE-lucide.txt").equals(licence), `${layer}: the licence`);
    for (const [path, text] of tokens.get(layer)) assert.equal(zip.data(`res/${path}`).toString("utf8"), text, `${layer}: res/${path}`);
    for (const [path, text] of icons.get(layer).drawables) assert.equal(zip.data(`res/${path}`).toString("utf8"), text, `${layer}: res/${path}`);
    for (const name of zip.names) assert.match(name, /^(LICENSE-lucide\.txt|res\/(values(-[A-Za-z0-9+]+)?|drawable)\/[a-z0-9_]+\.xml)$/, `${layer}: ${name}, the licence at the root or a resource file in a res/ folder, nothing else`);
  }
  const core = readZip(out.get("corp-core-android.zip")).names;
  for (const folder of ["values", "values-night", "values-ja", "values-b+zh+Hans", "values-ta", "drawable"]) assert.ok(core.some((n) => n.startsWith(`res/${folder}/`)), folder);
  assert.equal(core.filter((n) => n.startsWith("res/drawable/")).length, 18);
  assert.equal(readZip(out.get("corp-finance-android.zip")).names.filter((n) => n.startsWith("res/drawable/")).length, 3);
});

test("two runs give the same bytes", () => {
  const again = generateAndroidOutputs({ tokensDir, iconsDir });
  for (const [name, zip] of out) assert.ok(again.get(name).equals(zip), name);
});

test("the icons may be handed in, so a release builds them once", () => {
  const icons = generateIconOutputs(iconsDir);
  const handed = generateAndroidOutputs({ tokensDir, iconsDir, icons });
  for (const [name, zip] of out) assert.ok(handed.get(name).equals(zip), name);
});
