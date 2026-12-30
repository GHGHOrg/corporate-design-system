// Tests of scripts/token-layers.mjs (iteration 12, step 2a; plan/iterations/12-android-and-icons.md, decision 1): the
// platform-neutral parts moved from scripts/web-tokens.mjs, with the two assertions on them that web-tokens.test.mjs
// held (resolveValue on the real core; readLayers on a made-up core), and direct cases for each.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, cpSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { readLayers, readCopies, resolveValue, numberText, alphaByte } from "./token-layers.mjs";
import { readTokens } from "./token-check.mjs";
import { generateWebTokens } from "./web-tokens.mjs";
import { generateAndroidTokens } from "./android-tokens.mjs";
import { generateAndroidOutputs } from "./android-outputs.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");

// Iteration 13, step 4 (D-146 (2), D-148): no generator reads a pack's locks.json or endorsement.json. The real tokens
// copied to a temporary folder, every web and Android output generated, the two files added to the finance pack, and
// everything generated again: the readers' input carries no such field, and every output is byte-identical.
test("no generator reads locks.json or endorsement.json: the readers carry no such field, and every output is byte-identical with and without them (D-146 (2), D-148)", () => {
  const dir = mkdtempSync(join(tmpdir(), "token-layers-packfiles-"));
  try {
    cpSync(tokensDir, dir, { recursive: true });
    const iconsDir = join(here, "..", "icons");
    const before = { web: generateWebTokens(dir), android: generateAndroidOutputs({ tokensDir: dir, iconsDir }) };
    writeFileSync(join(dir, "finance", "locks.json"), '{"locked": ["error", "warning", "success", "info"]}');
    writeFileSync(join(dir, "finance", "endorsement.json"), '{"places": {"about": ["words-with-symbol", "words-only", "symbol-only"]}}');
    for (const layer of [...readLayers(dir), ...readCopies(dir)]) {
      const text = JSON.stringify(Object.keys(layer));
      assert.ok(!/locks|endorsement/.test(text), `${layer.name}: ${text}`);
    }
    const after = { web: generateWebTokens(dir), android: generateAndroidOutputs({ tokensDir: dir, iconsDir }) };
    assert.deepEqual([...after.web.keys()], [...before.web.keys()]);
    for (const [name, text] of before.web) assert.equal(after.web.get(name), text, name);
    assert.deepEqual([...after.android.keys()], [...before.android.keys()]);
    for (const [name, bytes] of before.android) assert.ok(Buffer.from(after.android.get(name)).equals(Buffer.from(bytes)), name);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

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

// Iteration 14, step 4 (D-138; spec.md 4.7, Roles only): the outputs carry roles; hues and slots reach no output.
test("readLayers gives each layer its roles only, its scope everything, so no generator writes a hue or a slot (D-138)", () => {
  const dir = mkdtempSync(join(tmpdir(), "token-layers-roles-"));
  try {
    const lit = (hex) => ({ $value: { colorSpace: "srgb", components: [1, 3, 5].map((i) => Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 10000) / 10000), hex } });
    const core = { color: { $type: "color", hue: { "navy-14": lit("#0A1A36") }, palette: { "primary-14": { $value: "{color.hue.navy-14}" } }, text: { $value: "{color.palette.primary-14}" } } };
    const pack = { finance: { color: { $type: "color", hue: { "green-10": lit("#1B6B1F") }, palette: { "gain-10": { $value: "{finance.color.hue.green-10}" } }, gain: { $value: "{finance.color.palette.gain-10}" } } } };
    for (const theme of ["light", "dark"]) writeFileSync(join(dir, `color.${theme}.tokens.json`), JSON.stringify(core));
    writeFileSync(join(dir, "base.tokens.json"), "{}");
    mkdirSync(join(dir, "finance"));
    for (const theme of ["light", "dark"]) writeFileSync(join(dir, "finance", `color.${theme}.tokens.json`), JSON.stringify(pack));
    writeFileSync(join(dir, "finance", "base.tokens.json"), "{}");

    const [c, f] = readLayers(dir);
    for (const theme of ["light", "dark"]) {
      assert.deepEqual([...c[theme].keys()], ["color.text"], `core ${theme}: roles only`);
      assert.deepEqual([...f[theme].keys()], ["finance.color.gain"], `finance ${theme}: roles only`);
      for (const name of ["color.hue.navy-14", "color.palette.primary-14"]) assert.ok(c.scope[theme].has(name) && f.scope[theme].has(name), `${theme}: scope holds ${name}`);
      for (const name of ["finance.color.hue.green-10", "finance.color.palette.gain-10"]) assert.ok(f.scope[theme].has(name), `${theme}: the pack's scope holds ${name}`);
      assert.equal(resolveValue(c.scope[theme], "color.text").hex, "#0A1A36");
      assert.equal(resolveValue(f.scope[theme], "finance.color.gain").hex, "#1B6B1F");
    }

    const web = generateWebTokens(dir);
    for (const [name, text] of web) assert.doesNotMatch(text, /hue|palette/, `${name} names no hue or slot`);
    assert.deepEqual(JSON.parse(web.get("corp-core-light.json")).tokens, { "color.text": { value: "rgba(10, 26, 54, 1)" } });
    assert.deepEqual(JSON.parse(web.get("corp-finance-dark.json")).tokens, { "finance.color.gain": { value: "rgba(27, 107, 31, 1)" } });
    const android = generateAndroidTokens(dir);
    for (const [layer, files] of android) for (const [path, text] of files) assert.doesNotMatch(text, /hue|palette/, `${layer} ${path} names no hue or slot`);
    assert.match(android.get("core").get("values/corp_core.xml"), /<color name="corp_color_text">#FF0A1A36<\/color>/);
    assert.match(android.get("finance").get("values-night/corp_finance.xml"), /<color name="corp_finance_color_gain">#FF1B6B1F<\/color>/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Iteration 14, step 7 (D-138; spec.md 4.7, each pack's core copies): a made-up core and pack whose palette file
// re-points the core's slot primary-14 to the pack's own hue. The checks refuse this one (primary is not on the
// allowed list, which holds the four status families and neutral; D-151 as amended, D-160); the generators resolve any re-pointing, so
// that the copy carries it the day one is allowed.
function writeRepointed(dir, { repoint = true } = {}) {
  const lit = (hex) => ({ $value: { colorSpace: "srgb", components: [1, 3, 5].map((i) => Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 10000) / 10000), hex } });
  const core = { color: { $type: "color", hue: { "navy-14": lit("#0A1A36") }, palette: { "primary-14": { $value: "{color.hue.navy-14}" } }, text: { $value: "{color.palette.primary-14}" } } };
  const pack = { finance: { color: { $type: "color", hue: { "green-10": lit("#1B6B1F") }, palette: { "gain-10": { $value: "{finance.color.hue.green-10}" } }, gain: { $value: "{finance.color.palette.gain-10}" } } } };
  for (const theme of ["light", "dark"]) writeFileSync(join(dir, `color.${theme}.tokens.json`), JSON.stringify(core));
  writeFileSync(join(dir, "base.tokens.json"), JSON.stringify({ space: { $type: "dimension", gap: { $value: { value: 8, unit: "px" } } } }));
  mkdirSync(join(dir, "finance"));
  for (const theme of ["light", "dark"]) writeFileSync(join(dir, "finance", `color.${theme}.tokens.json`), JSON.stringify(pack));
  writeFileSync(join(dir, "finance", "base.tokens.json"), "{}");
  if (repoint) writeFileSync(join(dir, "finance", "palette.tokens.json"), JSON.stringify({ color: { $type: "color", palette: { "primary-14": { $value: "{finance.color.hue.green-10}" } } } }));
}

test("readCopies gives each pack's core copy: the core's roles, resolved through the pack's palette file (D-138)", () => {
  const copies = readCopies(tokensDir);
  assert.deepEqual(copies.map((c) => [c.name, c.pack]), [["core", "finance"]]);
  const [core] = readLayers(tokensDir);
  // Iteration 13, step 7 (D-151 as amended): the finance copy differs from the core in its re-pointed roles; dark
  // status-info stays #73B1FF, since steelblue-6 equals azure-6. Iteration 15 (D-160): the copy keeps the navy surfaces, so
  // eighteen values, nine in each theme (spec.md 4.7).
  const differs = {
    light: {
      "color.page": "#EBF0F8",
      "color.card": "#DFE7F6",
      "color.float": "#DFE7F6",
      "color.text-secondary": "#295C85",
      "color.divider": "#B0C4E8",
      "color.error": "#7F5714",
      "color.status-success": "#8B45FA",
      "color.status-info": "#5185C7",
      "color.icon-chevron": "#295C85",
    },
    dark: {
      "color.page": "#0A1A36",
      "color.card": "#0E2B47",
      "color.float": "#153D5A",
      "color.band": "#0A1A36",
      "color.text-secondary": "#B0C4E8",
      "color.divider": "#1C4F6C",
      "color.error": "#B7A182",
      "color.status-success": "#6E7CFD",
      "color.icon-chevron": "#B0C4E8",
    },
    base: {},
  };
  for (const theme of ["light", "dark", "base"]) {
    assert.deepEqual([...copies[0][theme].keys()], [...core[theme].keys()], `${theme}: the core's roles, in the core's order`);
    const changed = {};
    for (const name of core[theme].keys()) {
      const copy = resolveValue(copies[0].scope[theme], name), own = resolveValue(core.scope[theme], name);
      if (JSON.stringify(copy) !== JSON.stringify(own)) changed[name] = copy.hex;
    }
    assert.deepEqual(changed, differs[theme], `${theme}: the re-pointed roles only`);
  }
  assert.equal(resolveValue(copies[0].scope.dark, "color.status-info").hex, "#73B1FF");
  const dir = mkdtempSync(join(tmpdir(), "token-layers-copies-"));
  try {
    writeRepointed(dir);
    const [copy] = readCopies(dir);
    const [layer] = readLayers(dir);
    for (const theme of ["light", "dark"]) {
      assert.deepEqual([...copy[theme].keys()], ["color.text"], `${theme}: roles only, the slots re-pointed or not`);
      assert.equal(resolveValue(copy.scope[theme], "color.text").hex, "#1B6B1F", `${theme}: the copy follows the re-pointing`);
      assert.equal(resolveValue(layer.scope[theme], "color.text").hex, "#0A1A36", `${theme}: the core's own layer does not`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Iteration 16, step 2 (D-162, D-163; spec.md 4.4): the spacing scale, listed by size before the purpose tokens.
test("the core's 16 spacing steps: each name is its size times 25, 0 alone written short (D-162)", () => {
  const steps = [...readTokens(tokensDir).base].filter(([name]) => /^space\.\d+$/.test(name));
  const named = Object.fromEntries(steps.map(([name, token]) => [name, token.value.value]));
  assert.deepEqual(named, Object.fromEntries([0, 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96].map((n) => [`space.${n === 0 ? "0" : String(n * 25).padStart(3, "0")}`, n])));
  for (const [name, token] of steps) assert.deepEqual([token.type, token.value.unit], ["dimension", "px"], name);
});

test("readLayers and readCopies list the spacing steps by size, before the group's other tokens, and move no other token (D-163)", () => {
  const dir = mkdtempSync(join(tmpdir(), "token-layers-steps-"));
  try {
    writeRepointed(dir);
    const px = (value) => ({ $value: { value, unit: "px" } });
    // Written out of order, and with a token before the steps: only the steps move.
    writeFileSync(join(dir, "base.tokens.json"), JSON.stringify({ radius: { $type: "dimension", 9: px(9), 1: px(1) }, space: { $type: "dimension", margin: px(12), 2400: px(96), "050": px(2), 100: px(4), 0: px(0), "025": px(1), gap: px(8) }, bar: { $type: "dimension", height: px(72) } }));
    const expected = ["radius.1", "radius.9", "space.0", "space.025", "space.050", "space.100", "space.2400", "space.margin", "space.gap", "bar.height"];
    const [core] = readLayers(dir);
    const [copy] = readCopies(dir);
    assert.deepEqual([...core.base.keys()], expected, "the core");
    assert.deepEqual([...copy.base.keys()], expected, "the pack's core copy");
    assert.equal(resolveValue(core.scope.base, "space.2400").value, 96);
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
