// Tests of scripts/token-check.mjs (ATS iteration 47 step 5): the real token files pass every check, and each
// check is shown failing on a made-up broken file.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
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
  readPacks,
  checkPack,
  checkCoreRefersToNoPack,
  checkDeprecations,
  checkPackModel,
  checkPackName,
  MODELS,
  RESERVED_NAMES,
  PALETTE_FILE,
  ALLOWED_REPOINTINGS,
  LOCKS_FILE,
  ENDORSEMENT_FILE,
  CORE_MINIMUM,
  PLACES,
  FORMS,
  readPackFiles,
  coreLocked,
  checkLocks,
  checkLockedRepointings,
  checkEndorsement,
  NOT_SPACING,
  NO_STEP,
  stepName,
  checkSpacing,
  checkChipLines,
  LEFT_OUT,
  NO_EQUAL_NAMES,
  checkLeftOut,
} from "./token-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");

const color = (hex, components, extra = {}) => ({ $value: { colorSpace: "srgb", components, hex, ...extra } });
const navy = color("#0A1A36", [10 / 255, 26 / 255, 54 / 255]);
const shadow = (layers) => ({ $type: "shadow", $value: layers });
const twoLayers = [{}, {}];

test("the real token files pass every check, packs and their locks.json and endorsement.json included", () => {
  assert.deepEqual(checkAll(readTokens(tokensDir), readPacks(tokensDir), readPackFiles(tokensDir)), []);
});

test("readPacks takes only folders that hold the core's files (not tokens/scripts/)", () => {
  const names = Object.keys(readPacks(tokensDir));
  assert.ok(!names.includes("scripts"), names.join(", "));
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

test("collect keeps a token's $extensions and $description, and adds neither when absent (iteration 14; spec.md 4.1)", () => {
  const tokens = collect({
    color: {
      $type: "color",
      $description: "A group's own text.",
      press: { ...navy, $description: "The layer over a pressed control.", $extensions: { corp: { base: "color.palette.primary-14" } } },
      page: navy,
    },
  });
  assert.deepEqual(tokens.get("color.press").extensions, { corp: { base: "color.palette.primary-14" } });
  assert.equal(tokens.get("color.press").description, "The layer over a pressed control.");
  assert.deepEqual(Object.keys(tokens.get("color.page")), ["type", "value"]);
  assert.deepEqual([...tokens.keys()], ["color.press", "color.page"], "a group's $description is no token");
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

test("check 1 (D-04 extended) fails when light and dark hold the same tokens in another order, in the core and in a pack", () => {
  const light = collect({ color: { $type: "color", page: navy, card: navy, text: navy } });
  const dark = collect({ color: { $type: "color", page: navy, text: navy, card: navy } });
  assert.deepEqual(checkSameTokens(light, dark), ["light and dark list their tokens in another order from color.card (light) and color.text (dark) on (D-04)"]);
  const p = pack({ gain: navy, loss: navy }, { loss: navy, gain: navy });
  assert.match(checkPack(core(), p, "finance").join("\n"), /finance pack: light and dark list their tokens in another order from finance\.color\.gain \(light\) and finance\.color\.loss \(dark\) on \(D-04\)/);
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

// Iteration 08: packs and deprecations (decisions.md D-52, D-54, D-58, D-102).
const white = color("#FFFFFF", [1, 1, 1]);
const ink = (alpha) => color("#0A1A36", [10 / 255, 26 / 255, 54 / 255], { alpha });
const core = (lightColors = {}, baseTokens = {}) => ({
  light: collect({ color: { $type: "color", page: navy, ...lightColors } }),
  dark: collect({ color: { $type: "color", page: navy, ...lightColors } }),
  base: collect(baseTokens),
});
const pack = (lightColors, darkColors = lightColors, baseTokens = {}) => ({
  light: collect({ finance: { color: { $type: "color", ...lightColors } } }),
  dark: collect({ finance: { color: { $type: "color", ...darkColors } } }),
  base: collect(baseTokens),
});

test("check 5 passes a sound pack whose reference goes into the core", () => {
  assert.deepEqual(checkPack(core({ "data-7": navy }), pack({ cash: { $value: "{color.data-7}" } }), "finance"), []);
});

test("check 5 fails on a pack whose themes differ, a token outside its top group and a reference that does not resolve", () => {
  const p = pack({ gain: navy, ghost: { $value: "{color.nowhere}" } }, { ghost: { $value: "{color.nowhere}" } });
  p.base = collect({ donut: { $type: "dimension", size: { $value: { value: 168, unit: "px" } } } });
  const problems = checkPack(core(), p, "finance").join("\n");
  assert.match(problems, /finance pack: finance\.color\.gain is in light but not in dark/);
  assert.match(problems, /finance base donut\.size is not under the pack's top group finance\. \(D-52\)/);
  assert.match(problems, /finance light finance\.color\.ghost refers to color\.nowhere, which does not exist/);
});

// Iteration 14 (spec.md 4.1, the cascade; decisions.md D-134): a pack re-points core slots in its palette file.
// Iteration 13 (D-151 as amended, D-154): the allowed list holds the four status families, and each re-pointing
// follows the palette file's rules. Iteration 15 (D-160): and `neutral`, the core's surfaces.
const ref = (to) => ({ $value: `{${to}}` });
const fifteen = (fn) => Object.fromEntries(Array.from({ length: 15 }, (_, i) => fn(i + 1)));
const family = (word, to) => fifteen((n) => [`${word}-${n}`, ref(`${to}-${n}`)]);
const corePalette = () => core({
  hue: { ...fifteen((n) => [`navy-${n}`, navy]), white },
  palette: {
    "primary-1": navy, "primary-2": navy,
    ...family("action", "color.hue.navy"), ...family("error", "color.hue.navy"), ...family("warning", "color.hue.navy"),
    ...family("success", "color.hue.navy"), ...family("info", "color.hue.navy"), ...family("neutral", "color.hue.navy"),
    paper: ref("color.hue.white"),
  },
});
const pack13 = () => pack({ gain: navy, hue: { ...fifteen((n) => [`iris-${n}`, navy]), ...fifteen((n) => [`steelblue-${n}`, navy]) } });
const palette = (entries) => collect({ color: { $type: "color", palette: entries } });
const withPalette = (entries) => ({ ...pack13(), palette: palette(entries) });

test("check 5's palette rule: the allowed list holds the four status families and neutral, 75 slots, and nothing else, the locks' core minimum still the four (D-148, D-160); a pack with no palette file, or an empty one, passes", () => {
  assert.equal(PALETTE_FILE, "palette.tokens.json");
  const slots = (word) => Array.from({ length: 15 }, (_, i) => `color.palette.${word}-${i + 1}`);
  assert.equal(ALLOWED_REPOINTINGS.length, 75);
  assert.deepEqual(ALLOWED_REPOINTINGS, ["error", "warning", "success", "info", "neutral"].flatMap(slots));
  assert.deepEqual(CORE_MINIMUM, ["error", "warning", "success", "info"], "the locks' core minimum");
  const p = pack13();
  assert.deepEqual(checkPack(corePalette(), { ...p, palette: null }, "finance"), []);
  assert.deepEqual(checkPack(corePalette(), { ...p, palette: collect({}) }, "finance"), []);
});

test("check 5's palette rule passes whole status families re-pointed to a pack ramp or a core ramp, warning among them (D-151 as amended)", () => {
  const entries = { ...family("error", "color.hue.navy"), ...family("success", "finance.color.hue.iris"), ...family("info", "finance.color.hue.steelblue"), ...family("warning", "finance.color.hue.iris") };
  assert.deepEqual(checkPack(corePalette(), withPalette(entries), "finance"), []);
});

test("check 5's palette rule passes neutral re-pointed as a whole family, to a core ramp or a pack ramp (D-160)", () => {
  assert.deepEqual(checkPack(corePalette(), withPalette(family("neutral", "color.hue.navy")), "finance"), []);
  assert.deepEqual(checkPack(corePalette(), withPalette(family("neutral", "finance.color.hue.iris")), "finance"), []);
});

test("check 5's palette rule refuses a family off the allowed list (action), and anything that is no core slot, naming the pack, the file and the token", () => {
  const problems = checkPack(corePalette(), withPalette({ ...family("action", "finance.color.hue.iris"), ghost: navy }), "finance");
  assert.equal(problems.length, 16, problems.join("\n"));
  assert.equal(problems[0], "finance pack: palette.tokens.json re-points color.palette.action-1, which is not on the allowed list (the four status families error, warning, success and info, and neutral; spec.md 4.1, D-151, D-160)");
  assert.equal(problems[15], "finance pack: palette.tokens.json holds color.palette.ghost, which is no core slot; it holds re-pointings of core slots only (spec.md 4.1, D-134)");
});

test("D-154: a palette file's token of another $type fails", () => {
  const entries = { ...family("error", "finance.color.hue.iris"), "error-3": { $type: "dimension", $value: { value: 8, unit: "px" } } };
  assert.deepEqual(checkPack(corePalette(), withPalette(entries), "finance"), [
    "finance pack: palette.tokens.json color.palette.error-3 is dimension, not color; a palette file holds colours only (D-154)",
  ]);
});

test("D-154: a family whose slot n points to step m fails", () => {
  const entries = { ...family("error", "finance.color.hue.iris"), "error-3": ref("finance.color.hue.iris-4") };
  assert.deepEqual(checkPack(corePalette(), withPalette(entries), "finance"), [
    "finance pack: palette.tokens.json color.palette.error-3 points to step 4 of finance.color.hue.iris; slot 3 points to step 3 (D-154)",
  ]);
});

test("D-154: a family pointing to two ramps fails", () => {
  const entries = { ...family("error", "finance.color.hue.iris"), "error-15": ref("finance.color.hue.steelblue-15") };
  assert.deepEqual(checkPack(corePalette(), withPalette(entries), "finance"), [
    "finance pack: palette.tokens.json family error points to 2 ramps (finance.color.hue.iris, finance.color.hue.steelblue); a re-pointed family points to one (D-154)",
  ]);
});

test("D-154: a family with some of its 15 slots missing fails (spec.md 4.1, whole families only)", () => {
  const entries = family("error", "finance.color.hue.iris");
  delete entries["error-9"];
  delete entries["error-15"];
  assert.deepEqual(checkPack(corePalette(), withPalette(entries), "finance"), [
    "finance pack: palette.tokens.json family error: slots 9, 15 missing; a re-pointed family has all 15 slots (spec.md 4.1, D-154)",
  ]);
});

test("D-154: a re-pointing to a slot, a role, a literal or no hue fails, for a family slot and for paper (paper allowed here only)", () => {
  const entries = {
    ...family("error", "finance.color.hue.iris"),
    "error-1": navy,
    "error-2": ref("color.palette.primary-2"),
    "error-4": ref("finance.color.gain"),
    "error-5": ref("finance.color.hue.iris-nowhere-5"),
  };
  assert.deepEqual(checkPack(corePalette(), withPalette(entries), "finance"), [
    "finance pack: palette.tokens.json color.palette.error-1 is a literal; a re-pointing refers to a hue, never a slot, a role or a literal (D-154)",
    "finance pack: palette.tokens.json color.palette.error-2 refers to color.palette.primary-2, not a hue; a re-pointing refers to a hue, never a slot, a role or a literal (D-154)",
    "finance pack: palette.tokens.json color.palette.error-4 refers to finance.color.gain, not a hue; a re-pointing refers to a hue, never a slot, a role or a literal (D-154)",
    "finance pack: palette.tokens.json color.palette.error-5 refers to finance.color.hue.iris-nowhere-5, which is no hue in the core or the finance pack (D-154)",
  ]);
  const allowed = [...ALLOWED_REPOINTINGS, "color.palette.paper"];
  for (const [to, message] of [
    [navy, "finance pack: palette.tokens.json color.palette.paper is a literal; a re-pointing refers to a hue, never a slot, a role or a literal (D-154)"],
    [ref("color.palette.error-1"), "finance pack: palette.tokens.json color.palette.paper refers to color.palette.error-1, not a hue; a re-pointing refers to a hue, never a slot, a role or a literal (D-154)"],
    [ref("color.page"), "finance pack: palette.tokens.json color.palette.paper refers to color.page, not a hue; a re-pointing refers to a hue, never a slot, a role or a literal (D-154)"],
  ]) assert.deepEqual(checkPack(corePalette(), withPalette({ paper: to }), "finance", allowed), [message]);
  assert.deepEqual(checkPack(corePalette(), withPalette({ paper: ref("finance.color.hue.iris-2") }), "finance", allowed), [], "paper to one step of a pack ramp");
  assert.deepEqual(checkPack(corePalette(), withPalette({ paper: ref("color.hue.white") }), "finance", allowed), [], "paper to white");
  assert.deepEqual(checkPack(corePalette(), withPalette({ paper: ref("color.hue.white") }), "finance"), [
    "finance pack: palette.tokens.json re-points color.palette.paper, which is not on the allowed list (the four status families error, warning, success and info, and neutral; spec.md 4.1, D-151, D-160)",
  ], "paper is on no allowed list today (D-154 (1))");
});

test("the real finance palette file: exactly 60 re-pointings, error to the core's bronze, success to iris, info to steelblue, neutral to the core's navy, slot n to step n (D-151 as amended, D-154, D-160)", () => {
  const palette = readPacks(tokensDir).finance.palette;
  const expected = [];
  for (const [family, ramp] of [["error", "color.hue.bronze"], ["success", "finance.color.hue.iris"], ["info", "finance.color.hue.steelblue"], ["neutral", "color.hue.navy"]]) {
    for (let n = 1; n <= 15; n++) expected.push([`color.palette.${family}-${n}`, `{${ramp}-${n}}`]);
  }
  assert.deepEqual([...palette].map(([name, token]) => [name, token.value]), expected);
  for (const [name, token] of palette) assert.equal(token.type, "color", `${name}: $type color`);
});

test("readPacks reads a pack's palette file when there is one, else null; checkAll runs the palette rule", () => {
  const dir = mkdtempSync(join(tmpdir(), "token-check-palette-"));
  try {
    mkdirSync(join(dir, "retail"));
    for (const file of ["color.light.tokens.json", "color.dark.tokens.json", "base.tokens.json"]) writeFileSync(join(dir, "retail", file), "{}");
    assert.equal(readPacks(dir).retail.palette, null);
    writeFileSync(join(dir, "retail", "palette.tokens.json"), JSON.stringify({ color: { $type: "color", palette: { "primary-1": { $value: "{color.hue.navy-2}" } } } }));
    const palette = readPacks(dir).retail.palette;
    assert.deepEqual([...palette.keys()], ["color.palette.primary-1"]);
    const real = readTokens(tokensDir);
    const withPalette = { finance: { ...readPacks(tokensDir).finance, palette } };
    assert.match(checkAll(real, withPalette).join("\n"), /finance pack: palette\.tokens\.json (re-points|holds) color\.palette\.primary-1/, "checkAll runs it");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Iteration 13, step 4 (D-144, D-146, D-148): a pack's locks.json and endorsement.json, read by readPackFiles()
// alone, never by readPacks(), so no generator reads them; checks 10 and 11 joined checkAll() at step 7, with the files.
const locked = (slots) => Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, { ...v, $extensions: { corp: { locked: true } } }]));
// A made-up core whose family `word` carries D-144's mark on every slot.
const coreLocking = (word) => core({
  hue: { ...fifteen((n) => [`navy-${n}`, navy]), white },
  palette: {
    ...family("action", "color.hue.navy"), ...family("error", "color.hue.navy"), ...family("warning", "color.hue.navy"),
    ...family("success", "color.hue.navy"), ...family("info", "color.hue.navy"), paper: ref("color.hue.white"),
    ...locked(family(word, "color.hue.navy")),
  },
});
const endorsed = '{"model": "endorsed"}';
const minimum = JSON.stringify({ locked: ["error", "warning", "success", "info"] });

test("check 10 (D-148): a branded-house or endorsed pack's locks.json holding the core minimum passes, extras allowed; a house-of-brands pack has none", () => {
  assert.equal(LOCKS_FILE, "locks.json");
  assert.deepEqual(CORE_MINIMUM, ["error", "warning", "success", "info"]);
  const light = corePalette().light;
  assert.deepEqual(checkLocks("finance", endorsed, minimum, light), []);
  assert.deepEqual(checkLocks("finance", '{"model": "branded-house"}', minimum, light), []);
  assert.deepEqual(checkLocks("finance", endorsed, JSON.stringify({ locked: ["info", "action", "error", "success", "warning", "paper"] }), light), [], "order free, extras and paper allowed");
  assert.deepEqual(checkLocks("finance", '{"model": "house-of-brands"}', null, light), []);
});

test("check 10 (D-148) refuses, naming the pack and the file: a missing file, a house-of-brands file, no JSON, a byte-order mark, another shape or key, locked twice, an unknown name, a repeat, a missing core-minimum family", () => {
  const light = corePalette().light;
  const one = (packJson, text) => checkLocks("finance", packJson, text, light);
  assert.deepEqual(one(endorsed, null), ["finance pack: no locks.json; a branded-house or endorsed pack locks the core minimum (spec.md 4.1, D-148)"]);
  assert.deepEqual(one('{"model": "house-of-brands"}', minimum), ["finance pack: locks.json in a house-of-brands pack, which locks nothing visible (S38, D-148)"]);
  assert.deepEqual(one(endorsed, "{"), ["finance pack: locks.json is not JSON (D-148)"]);
  assert.deepEqual(one(endorsed, `\uFEFF${minimum}`), ["finance pack: locks.json starts with a byte-order mark (D-148)"]);
  assert.deepEqual(one(endorsed, "[]"), ['finance pack: locks.json is not exactly {"locked": [...]} (D-148)']);
  assert.deepEqual(one(endorsed, JSON.stringify({ locked: "error" })), ['finance pack: locks.json is not exactly {"locked": [...]} (D-148)']);
  assert.deepEqual(one(endorsed, JSON.stringify({ locked: ["error", "warning", "success", "info"], extra: 1 })), ["finance pack: locks.json holds the key extra; only locked (D-148)"]);
  assert.deepEqual(one(endorsed, '{"locked": ["error"], "locked": ["error", "warning", "success", "info"]}'), ['finance pack: locks.json holds "locked" twice (D-148)']);
  assert.deepEqual(one(endorsed, JSON.stringify({ locked: ["error", "warning", "success", "info", "ghost"] })), ["finance pack: locks.json names ghost, which is no core slot family nor paper or ink (D-148)"]);
  assert.deepEqual(one(endorsed, JSON.stringify({ locked: ["error", "warning", "success", "info", "error"] })), ["finance pack: locks.json names error twice (D-148)"]);
  assert.deepEqual(one(endorsed, JSON.stringify({ locked: ["error", "warning", "success"] })), ["finance pack: locks.json lacks info of the core minimum (error, warning, success, info; spec.md 4.1, D-148)"]);
});

test("check 10 (D-148 (2), (4)): a family the core locks counts as present and is refused as a repeat; coreLocked() reads D-144's mark", () => {
  const light = coreLocking("error").light;
  assert.deepEqual([...coreLocked(light)], ["error"]);
  assert.deepEqual([...coreLocked(corePalette().light)], [], "a family is locked only when every slot carries the mark");
  assert.deepEqual(checkLocks("finance", endorsed, JSON.stringify({ locked: ["warning", "success", "info"] }), light), [], "the core's lock on error counts as present");
  assert.deepEqual(checkLocks("finance", endorsed, minimum, light), ["finance pack: locks.json names error, which the core already locks; a repeat (D-148 (4))"]);
});

test("the lock check (D-148 (3)): a lower layer's re-pointing of a locked family or single slot fails, naming the family, the layer that locks it and the file", () => {
  assert.deepEqual(checkLockedRepointings(["error", "paper"], ["color.palette.error-3", "color.palette.action-1", "color.palette.paper"], { lockedBy: "the finance pack", layer: "a made-up brand", file: "palette.tokens.json" }), [
    "a made-up brand: palette.tokens.json re-points color.palette.error-3, in the family error, which the finance pack locks (D-148)",
    "a made-up brand: palette.tokens.json re-points color.palette.paper, which the finance pack locks (D-148)",
  ]);
  assert.deepEqual(checkLockedRepointings(["error"], [], { lockedBy: "the finance pack", layer: "a made-up brand", file: "palette.tokens.json" }), []);
});

test("check 5 refuses a pack's re-pointing of a family the core locks (D-144, D-148 (3), the mechanism only), and a lock mark in a palette file (D-144 (4))", () => {
  const problems = checkPack(coreLocking("error"), withPalette(family("error", "finance.color.hue.iris")), "finance");
  assert.equal(problems.length, 15, problems.join("\n"));
  assert.equal(problems[0], "finance pack: palette.tokens.json re-points color.palette.error-1, in the family error, which the core locks (D-148)");
  const marked = checkPack(corePalette(), withPalette({ ...family("error", "finance.color.hue.iris"), "error-1": { ...ref("finance.color.hue.iris-1"), $extensions: { corp: { locked: true } } } }), "finance");
  assert.deepEqual(marked, ["finance pack: palette.tokens.json color.palette.error-1 carries $extensions.corp.locked; a palette file never holds a lock (D-144)"]);
});

const aboutAll = JSON.stringify({ places: { about: ["words-with-symbol", "words-only", "symbol-only"] } });

test("check 11 (D-146): a branded-house or endorsed pack's endorsement.json naming about passes; a house-of-brands pack has none", () => {
  assert.equal(ENDORSEMENT_FILE, "endorsement.json");
  assert.deepEqual(PLACES, ["about"]);
  assert.deepEqual(FORMS, ["words-with-symbol", "words-only", "symbol-only", "full-logo"]);
  assert.deepEqual(checkEndorsement("finance", endorsed, aboutAll), []);
  assert.deepEqual(checkEndorsement("finance", '{"model": "branded-house"}', JSON.stringify({ places: { about: ["full-logo"] } })), []);
  assert.deepEqual(checkEndorsement("finance", '{"model": "house-of-brands"}', null), []);
});

test("check 11 (D-146) refuses, naming the pack and the file: a missing file, a house-of-brands file, no JSON, a byte-order mark, another shape or key, an unknown place or form, no about, an empty list, a form twice", () => {
  const one = (packJson, text) => checkEndorsement("finance", packJson, text);
  const places = (p) => JSON.stringify({ places: p });
  assert.deepEqual(one(endorsed, null), ["finance pack: no endorsement.json; a branded-house or endorsed pack names where it shows the mark (spec.md 4.1, D-146)"]);
  assert.deepEqual(one('{"model": "house-of-brands"}', aboutAll), ["finance pack: endorsement.json in a house-of-brands pack, which shows no mark (S38, D-146)"]);
  assert.deepEqual(one(endorsed, "{"), ["finance pack: endorsement.json is not JSON (D-146)"]);
  assert.deepEqual(one(endorsed, `\uFEFF${aboutAll}`), ["finance pack: endorsement.json starts with a byte-order mark (D-146)"]);
  assert.deepEqual(one(endorsed, JSON.stringify({ places: [] })), ['finance pack: endorsement.json is not exactly {"places": {"<place>": [<forms>]}} (D-146)']);
  assert.deepEqual(one(endorsed, JSON.stringify({ places: { about: ["words-only"] }, extra: 1 })), ["finance pack: endorsement.json holds the key extra; only places (D-146)"]);
  assert.deepEqual(one(endorsed, places({ about: ["words-only"], home: ["words-only"] })), ["finance pack: endorsement.json names the place home, which is not on spec.md 4.1's list (about) (D-146)"]);
  assert.deepEqual(one(endorsed, places({})), ["finance pack: endorsement.json has no about; every such pack shows the mark on its About screen (spec.md 4.1, D-146)"]);
  assert.deepEqual(one(endorsed, places({ about: [] })), ["finance pack: endorsement.json lists no form for about (D-146)"]);
  assert.deepEqual(one(endorsed, places({ about: ["banner"] })), ["finance pack: endorsement.json lists the form banner for about, which is not one of the four (words-with-symbol, words-only, symbol-only, full-logo; D-146)"]);
  assert.deepEqual(one(endorsed, places({ about: ["words-only", "words-only"] })), ["finance pack: endorsement.json lists words-only twice for about (D-146)"]);
});

test("readPackFiles reads each pack's locks.json and endorsement.json as text, or null; readPacks carries neither", () => {
  const real = readPackFiles(tokensDir);
  assert.deepEqual(Object.keys(real), ["finance"]);
  assert.deepEqual(JSON.parse(real.finance.locks), { locked: ["error", "warning", "success", "info"] }, "the finance pack locks the core minimum (D-148)");
  assert.deepEqual(JSON.parse(real.finance.endorsement), { places: { about: ["words-with-symbol", "words-only", "symbol-only"] } }, "the finance pack's places and forms (D-156)");
  const dir = mkdtempSync(join(tmpdir(), "token-check-packfiles-"));
  try {
    mkdirSync(join(dir, "retail"));
    for (const file of ["color.light.tokens.json", "color.dark.tokens.json", "base.tokens.json"]) writeFileSync(join(dir, "retail", file), "{}");
    writeFileSync(join(dir, "retail", "locks.json"), minimum);
    writeFileSync(join(dir, "retail", "endorsement.json"), aboutAll);
    assert.deepEqual(readPackFiles(dir), { retail: { locks: minimum, endorsement: aboutAll } });
    assert.deepEqual(Object.keys(readPacks(dir).retail), ["light", "dark", "base", "packJson", "palette"], "readPacks carries no pack file");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("checkAll runs checks 10 and 11 with the pack files it is given: none given, the endorsed finance pack is refused for each missing file", () => {
  const core = readTokens(tokensDir), packs = readPacks(tokensDir);
  assert.deepEqual(checkAll(core, packs, { finance: { locks: null, endorsement: null } }), [
    "finance pack: no locks.json; a branded-house or endorsed pack locks the core minimum (spec.md 4.1, D-148)",
    "finance pack: no endorsement.json; a branded-house or endorsed pack names where it shows the mark (spec.md 4.1, D-146)",
  ]);
  assert.deepEqual(checkAll(core, packs), checkAll(core, packs, {}), "the pack files default to none, never to a pass");
  assert.equal(checkAll(core, packs).length, 2);
  const broken = { finance: { locks: JSON.stringify({ locked: ["error"] }), endorsement: JSON.stringify({ places: { settings: ["words-only"] } }) } };
  assert.deepEqual(checkAll(core, packs, broken), [
    "finance pack: locks.json lacks warning of the core minimum (error, warning, success, info; spec.md 4.1, D-148)",
    "finance pack: locks.json lacks success of the core minimum (error, warning, success, info; spec.md 4.1, D-148)",
    "finance pack: locks.json lacks info of the core minimum (error, warning, success, info; spec.md 4.1, D-148)",
    "finance pack: endorsement.json names the place settings, which is not on spec.md 4.1's list (about) (D-146)",
    "finance pack: endorsement.json has no about; every such pack shows the mark on its About screen (spec.md 4.1, D-146)",
  ]);
});

test("the token-check command reads the pack files: the real folder passes", () => {
  const run = spawnSync(process.execPath, [join(here, "token-check.mjs"), tokensDir], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /token-check: ok/);
});

test("check 6 fails when the core refers to a pack", () => {
  const c = core({ gain: { $value: "{finance.color.gain}" } });
  assert.deepEqual(checkCoreRefersToNoPack(c, ["finance"]), [
    "core light color.gain refers to finance.color.gain, in the finance pack; the core never refers to a pack (D-52)",
    "core dark color.gain refers to finance.color.gain, in the finance pack; the core never refers to a pack (D-52)",
  ]);
  assert.deepEqual(checkCoreRefersToNoPack(core({ link: { $value: "{color.page}" } }), ["finance"]), []);
});

test("check 7 passes a deprecated token equal to its replacement, in the core or in a pack", () => {
  const c = core({
    "main-action": navy,
    gold: { ...navy, $deprecated: "Use {color.main-action}. Removed in v2.0.0." },
    gain: { ...white, $deprecated: "Use {finance.color.gain}. Removed in v2.0.0." },
  });
  assert.deepEqual(checkDeprecations(c, { finance: pack({ gain: white }) }), []);
});

test("check 7 fails on a bad text, a reference value, a missing replacement and an unequal value", () => {
  const c = core({
    "main-action": navy,
    a: { ...navy, $deprecated: "Use color.main-action. Gone soon." },
    b: { $value: "{color.main-action}", $deprecated: "Use {color.main-action}. Removed in v2.0.0." },
    c: { ...navy, $deprecated: "Use {color.nowhere}. Removed in v2.0.0." },
    d: { ...white, $deprecated: "Use {color.main-action}. Removed in v2.0.0." },
  });
  const problems = checkDeprecations(c).join("\n");
  assert.match(problems, /core light color\.a: \$deprecated is not "Use \{name\}\. Removed in vX\.Y\.Z\." \(D-54\)/);
  assert.match(problems, /core light color\.b: a deprecated token keeps its own literal value, not a reference \(D-54\)/);
  assert.match(problems, /core light color\.c: its replacement color\.nowhere does not exist \(D-54\)/);
  assert.match(problems, /core light color\.d: value #FFFFFF@1 differs from color\.main-action's #0A1A36@1 in light \(D-54\)/);
});

test("check 7 compares a deprecated number with its replacement color's alpha in each theme (D-58)", () => {
  const pressed = (value) => ({ opacity: { $type: "number", pressed: { $value: value, $deprecated: "Use {color.press}. Removed in v2.0.0." } } });
  assert.deepEqual(checkDeprecations(core({ press: ink(0.1) }, pressed(0.1))), []);
  assert.deepEqual(checkDeprecations(core({ press: ink(0.1) }, pressed(0.2))), [
    "core base opacity.pressed: 0.2 differs from color.press's alpha 0.1 in light (D-54, D-58)",
    "core base opacity.pressed: 0.2 differs from color.press's alpha 0.1 in dark (D-54, D-58)",
  ]);
});

// Iteration 16, step 7 (D-199, D-200; spec.md 4.1, 4.7): the second form of $deprecated, for the names on its short list,
// and the fixed list of the names the outputs leave out.
const widths = (text, share = { $type: "number", $value: 0.9 }) => core({}, { layout: { $type: "dimension", "max-width": { ...px(1040), $deprecated: text }, "content-share": share } });

test("check 7 passes the second form, \"No equal value; see {name}.\", for the two names on its short list (D-199)", () => {
  assert.deepEqual(NO_EQUAL_NAMES, ["layout.max-width", "layout.max-width-wide"]);
  assert.deepEqual(checkDeprecations(widths("No equal value; see {layout.content-share}. Removed in v2.0.0.")), []);
});

test("check 7 refuses the second form off the short list, with an equal value, with a missing token, with a reference value and in other words; the first form keeps its rule for a listed name (D-199)", () => {
  const one = (...args) => checkDeprecations(widths(...args));
  assert.deepEqual(checkDeprecations(core({}, { space: { $type: "dimension", 100: px(4), old: { ...px(6), $deprecated: "No equal value; see {space.100}. Removed in v2.0.0." } } })), [
    "core base space.old: \"No equal value\" is only for the names on its short list (layout.max-width, layout.max-width-wide); a new one needs a decision (spec.md 4.1, D-199)",
  ]);
  assert.deepEqual(one("No equal value; see {layout.content-share}. Removed in v2.0.0.", px(1040)), [
    "core base layout.max-width: its text says no equal value, but layout.content-share has the same, so it reads \"Use {layout.content-share}. Removed in vX.Y.Z.\" (spec.md 4.1, D-199)",
  ]);
  assert.deepEqual(one("No equal value; see {layout.nowhere}. Removed in v2.0.0."), ["core base layout.max-width: the token it names, layout.nowhere, does not exist (D-199)"]);
  assert.deepEqual(one("No equal value. Removed in v2.0.0."), ['core base layout.max-width: $deprecated is not "Use {name}. Removed in vX.Y.Z." nor "No equal value; see {name}. Removed in vX.Y.Z." (D-54, D-199)']);
  assert.deepEqual(one("Use {layout.content-share}. Removed in v2.0.0."), ["core base layout.max-width: is dimension but its replacement layout.content-share is number (D-54)"]);
  const referring = core({}, { space: { $type: "dimension", 100: px(4) }, layout: { "max-width": { $type: "dimension", ...ref("space.100"), $deprecated: "No equal value; see {layout.content-share}. Removed in v2.0.0." }, "content-share": { $type: "number", $value: 0.9 } } });
  assert.deepEqual(checkDeprecations(referring), ["core base layout.max-width: a deprecated token keeps its own literal value, not a reference (D-54)"]);
});

test("check 14: the fixed list holds the 22 names deprecated before any output carried them; a name on it that is no token, or no deprecated one, is refused (D-200)", () => {
  assert.equal(LEFT_OUT.length, 22);
  assert.equal(new Set(LEFT_OUT).size, 22, "each once");
  const real = readTokens(tokensDir), packs = readPacks(tokensDir);
  assert.deepEqual(checkLeftOut(real, packs), []);
  const deprecated = new Set([real, ...Object.values(packs)].flatMap((l) => ["light", "dark", "base"].flatMap((t) => [...l[t]].filter(([, token]) => token.deprecated !== undefined).map(([name]) => name))));
  assert.deepEqual([...deprecated].filter((name) => !LEFT_OUT.includes(name)).sort(), ["band.side", "layout.max-width", "layout.max-width-wide"], "deprecated since an output carried them, so marked there");
  const { deprecated: gone, ...current } = real.base.get("chip.gap");
  const base = new Map([...real.base, ["chip.gap", current]]);
  base.delete("donut.size");
  const problems = [
    "chip.gap is on the list LEFT_OUT, the names the outputs leave out, but is no deprecated token; take it off the list (spec.md 4.7, D-200)",
    "donut.size is on the list LEFT_OUT, the names the outputs leave out, but is no deprecated token; take it off the list (spec.md 4.7, D-200)",
  ];
  assert.deepEqual(checkLeftOut({ ...real, base }, packs), problems);
  for (const problem of problems) assert.ok(checkAll({ ...real, base }, packs, readPackFiles(tokensDir)).includes(problem), "checkAll runs it");
});

// Iteration 10: each pack states its brand model in pack.json (spec.md 4.1; decisions.md D-106).
test("check 8 passes a pack.json naming each of the three models", () => {
  assert.deepEqual(MODELS, ["branded-house", "endorsed", "house-of-brands"]);
  for (const model of MODELS) assert.deepEqual(checkPackModel("finance", `{"model": "${model}"}\r\n`), [], model);
});

test("check 9 passes a pack named by one lower-case word, as finance is (D-113)", () => {
  assert.deepEqual(RESERVED_NAMES, ["core", "light", "dark", "base", "type", "fonts", "android", "icon"]);
  for (const name of ["finance", "health", "retail2"]) assert.deepEqual(checkPackName(name), [], name);
  assert.deepEqual(Object.keys(readPacks(tokensDir)).flatMap(checkPackName), [], "the real packs");
});

test("check 9 fails on a hyphen, a reserved word, a capital or a leading digit, naming D-113", () => {
  for (const name of ["core", "health-care", "type", "Finance", "light", "fonts", "2finance", "finance_pack", "android", "icon"]) {
    const problems = checkPackName(name);
    assert.equal(problems.length, 1, name);
    assert.ok(problems[0].startsWith(`${name} pack: `) && problems[0].endsWith("(D-113)"), `${name}: ${problems[0]}`);
  }
  assert.match(checkPackName("type")[0], /a reserved word/);
  assert.match(checkPackName("core")[0], /a reserved word/, "a pack named core would take the core's own release names");
  assert.match(checkPackName("android")[0], /a reserved word/, "android follows the layer in corp-<layer>-android.zip (D-124)");
  assert.match(checkPackName("icon")[0], /a reserved word/, "icon follows the layer in corp-<layer>-icon-<name>.svg (D-124)");
  assert.match(checkPackName("health-care")[0], /one word of lower-case letters and digits/);
  assert.match(checkAll(readTokens(tokensDir), { "health-care": readPacks(tokensDir).finance }).join("\n"), /health-care pack: .*\(D-113\)/, "checkAll runs check 9");
});

// Iteration 16, step 4 (D-162, D-164, D-167; spec.md 4.4): the scale's steps, and the core's spacing tokens, each of
// which refers to a step.
const px = (value) => ({ $value: { value, unit: "px" } });
const spacing = (tokens) => checkSpacing(collect(tokens));

test("check 12 passes the scale, a spacing token that refers to a step, a listed size, bar.line-gap, a deprecated token and type sizes", () => {
  assert.deepEqual([0, 1, 2, 4, 12, 96].map(stepName), ["space.0", "space.025", "space.050", "space.100", "space.300", "space.2400"]);
  assert.deepEqual(spacing({
    space: { $type: "dimension", 0: px(0), "025": px(1), 300: px(12), inset: ref("space.300"), touch: px(48) },
    bar: { $type: "dimension", "line-gap": px(3) },
    chip: { $type: "dimension", gap: { ...px(6), $deprecated: "Use {chip.check-gap}. Removed in v2.0.0." } },
    type: { body: { size: { $type: "dimension", ...px(16) } } },
    opacity: { $type: "number", disabled: { $value: 0.38 } },
  }), []);
});

test("check 12 fails on a spacing token with a value of its own, one that refers to no step, and a new token on no list (D-164)", () => {
  assert.deepEqual(spacing({ space: { $type: "dimension", 200: px(8), gap: px(8), touch: px(48), inset: ref("space.gap"), margin: ref("space.touch") }, sheet: { $type: "dimension", padding: px(12) } }), [
    "base space.gap has a value of its own; a spacing token refers to a step of the scale, and a size that is not spacing is on the list NOT_SPACING (spec.md 4.4, D-164)",
    "base space.inset refers to space.gap, not to a step of the scale (spec.md 4.4, D-164)",
    "base space.margin refers to space.touch, not to a step of the scale (spec.md 4.4, D-164)",
    "base sheet.padding has a value of its own; a spacing token refers to a step of the scale, and a size that is not spacing is on the list NOT_SPACING (spec.md 4.4, D-164)",
  ]);
});

test("check 12 fails on a step whose name is not its size times 25, a step that is no px size of its own, and a listed size that refers to a step (D-162)", () => {
  assert.deepEqual(spacing({ space: { $type: "dimension", 100: px(5), 25: px(1), 200: px(8), 300: ref("space.200"), 400: { $value: { value: 1, unit: "rem" } }, 500: { $type: "number", $value: 20 }, touch: ref("space.200") } }), [
    "base space.25 is 1, so its name is space.025: a step's name is its size times 25 (spec.md 4.4, D-162)",
    "base space.100 is 5, so its name is space.125: a step's name is its size times 25 (spec.md 4.4, D-162)",
    "base space.300: a step holds its own size in px (spec.md 4.4, D-162)",
    "base space.400: a step holds its own size in px (spec.md 4.4, D-162)",
    "base space.500: a step holds its own size in px (spec.md 4.4, D-162)",
    "base space.touch is on the list NOT_SPACING, yet refers to space.200, a step of the scale (spec.md 4.4, D-164)",
  ]);
});

// Iteration 16, step 5 (D-177 (2); spec.md 7.3): lines of chips keep their touch areas apart.
test("check 13 passes chip.height and chip.row-gap that together are at least space.touch, and a file without them", () => {
  const chips = (height, gap) => collect({ space: { $type: "dimension", 200: px(8), 400: px(16), touch: px(48) }, chip: { $type: "dimension", height: px(height), "row-gap": ref(gap) } });
  assert.deepEqual(checkChipLines(chips(32, "space.400")), [], "48, exactly");
  assert.deepEqual(checkChipLines(chips(40, "space.400")), []);
  assert.deepEqual(checkChipLines(collect({})), []);
  assert.deepEqual(checkChipLines(chips(32, "space.200")), ["base chip.height (32) and chip.row-gap (8) are 40 together, under space.touch (48): the touch areas of two lines of chips would overlap (spec.md 7.3, D-177)"]);
  assert.deepEqual(checkChipLines(chips(28, "space.400"), "a made-up file"), ["a made-up file chip.height (28) and chip.row-gap (16) are 44 together, under space.touch (48): the touch areas of two lines of chips would overlap (spec.md 7.3, D-177)"]);
});

test("the real files: the grid's, the chips', the current row's and the tiles' new tokens (D-177, D-182, D-197, D-202, D-206); checkAll runs check 13", () => {
  const core = readTokens(tokensDir);
  const held = Object.fromEntries(["layout.gutter-medium", "layout.gutter-expanded", "layout.content-share", "chip.row-gap", "row.indicator-width", "tile.min-width"].map((n) => [n, [core.base.get(n)?.type, core.base.get(n)?.value]]));
  assert.deepEqual(held, {
    "layout.gutter-medium": ["dimension", "{space.400}"],
    "layout.gutter-expanded": ["dimension", "{space.600}"],
    "layout.content-share": ["number", 0.9],
    "chip.row-gap": ["dimension", "{space.400}"],
    "row.indicator-width": ["dimension", { value: 3, unit: "px" }],
    "tile.min-width": ["dimension", { value: 138, unit: "px" }],
  });
  const broken = { ...core, base: new Map([...core.base, ["chip.row-gap", { type: "dimension", value: "{space.200}" }]]) };
  assert.deepEqual(checkAll(broken, readPacks(tokensDir), readPackFiles(tokensDir)), ["base chip.height (32) and chip.row-gap (8) are 40 together, under space.touch (48): the touch areas of two lines of chips would overlap (spec.md 7.3, D-177)"]);
});

test("the real files: every name on the list of sizes that are not spacing is a current core size, each once; bar.line-gap is the one exception; checkAll runs check 12", () => {
  const core = readTokens(tokensDir);
  assert.deepEqual(NO_STEP, ["bar.line-gap"]);
  assert.equal(new Set(NOT_SPACING).size, NOT_SPACING.length, "each once");
  for (const name of [...NOT_SPACING, ...NO_STEP]) {
    const token = core.base.get(name);
    assert.equal(token?.type, "dimension", `${name}: a size of the core`);
    assert.equal(token.deprecated, undefined, `${name}: not deprecated`);
  }
  assert.equal(core.base.get("space.inset").value, "{space.300}", "cards and rows, 12 (D-167)");
  const broken = { ...core, base: new Map([...core.base, ["space.gap", { type: "dimension", value: { value: 8, unit: "px" } }]]) };
  assert.deepEqual(checkAll(broken, readPacks(tokensDir), readPackFiles(tokensDir)), [
    "base space.gap has a value of its own; a spacing token refers to a step of the scale, and a size that is not spacing is on the list NOT_SPACING (spec.md 4.4, D-164)",
  ]);
});

test("readPacks reads each pack's pack.json as its text, or null when there is none", () => {
  const packs = readPacks(tokensDir);
  assert.equal(typeof packs.finance.packJson, "string");
  const dir = mkdtempSync(join(tmpdir(), "token-check-model-"));
  try {
    mkdirSync(join(dir, "retail"));
    for (const file of ["color.light.tokens.json", "color.dark.tokens.json", "base.tokens.json"]) writeFileSync(join(dir, "retail", file), "{}");
    assert.equal(readPacks(dir).retail.packJson, null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("check 8 fails on no pack.json, text that is not JSON, a byte-order mark, an array, no model, an unknown value, a second key and \"model\" twice", () => {
  const cases = [
    [null, "finance pack: no pack.json; a pack states its brand model there (spec.md 4.1, D-106)"],
    ['{"model": "endorsed"', /^finance pack: pack\.json is not valid JSON \(.+\) \(D-106\)$/],
    ['﻿{"model": "endorsed"}', /^finance pack: pack\.json is not valid JSON \(.+\) \(D-106\)$/],
    ['["endorsed"]', 'finance pack: pack.json is not an object {"model": "<value>"} (D-106)'],
    ["{}", "finance pack: pack.json has no model (D-106)"],
    ['{"model": "endorse"}', 'finance pack: pack.json\'s model "endorse" is not branded-house, endorsed or house-of-brands (D-106)'],
    ['{"model": "endorsed", "density": "compact"}', 'finance pack: pack.json holds "density"; it holds only "model" (D-106)'],
    ['{"model": "endorsed", "model": "endorsed"}', 'finance pack: pack.json names "model" more than once (D-106)'],
  ];
  for (const [text, expected] of cases) {
    const problems = checkPackModel("finance", text);
    assert.equal(problems.length, 1, `${text}: ${problems.join(" | ")}`);
    if (expected instanceof RegExp) assert.match(problems[0], expected);
    else assert.equal(problems[0], expected);
  }
});

// The 22 names of the fixed list as a made-up core's own deprecated tokens, so that check 14 passes on it.
const leftOut = () => {
  const bodies = { color: { color: { $type: "color", page: navy } }, base: { space: { $type: "dimension", 200: px(8) } } };
  for (const name of LEFT_OUT) {
    const [group, key] = name.split(".");
    const body = group === "color" ? bodies.color : bodies.base;
    body[group] ??= {};
    body[group][key] = group === "color" ? { ...navy, $deprecated: "Use {color.page}. Removed in v2.0.0." } : { $type: "dimension", ...px(8), $deprecated: "Use {space.200}. Removed in v2.0.0." };
  }
  return bodies;
};

test("the command exits 1 on a folder whose pack has no pack.json", () => {
  const script = join(here, "token-check.mjs");
  const dir = mkdtempSync(join(tmpdir(), "token-check-nomodel-"));
  try {
    const { color: colors, base } = leftOut();
    const coreLight = { ...colors, shadow: { card: shadow(twoLayers) } };
    for (const [file, body] of [["color.light.tokens.json", coreLight], ["color.dark.tokens.json", coreLight], ["base.tokens.json", base]]) {
      writeFileSync(join(dir, file), JSON.stringify(body));
    }
    mkdirSync(join(dir, "finance"));
    for (const file of ["color.light.tokens.json", "color.dark.tokens.json", "base.tokens.json"]) writeFileSync(join(dir, "finance", file), "{}");
    const bad = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.equal(bad.stdout.trim(), "token-check: finance pack: no pack.json; a pack states its brand model there (spec.md 4.1, D-106)");
    // house-of-brands: a valid model that needs no locks.json or endorsement.json (checks 10 and 11, iteration 13
    // step 7), which this made-up core, holding no slot family, could not satisfy; the real endorsed pack's two files
    // are tested on the real folder above.
    writeFileSync(join(dir, "finance", "pack.json"), '{"model": "house-of-brands"}\n');
    const good = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
    assert.equal(good.status, 0, good.stdout + good.stderr);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the command exits 1 on a folder whose pack breaks a rule", () => {
  const script = join(here, "token-check.mjs");
  const dir = mkdtempSync(join(tmpdir(), "token-check-pack-"));
  try {
    const coreLight = { color: { $type: "color", page: navy }, shadow: { card: shadow(twoLayers) } };
    for (const [file, body] of [["color.light.tokens.json", coreLight], ["color.dark.tokens.json", coreLight], ["base.tokens.json", {}]]) {
      writeFileSync(join(dir, file), JSON.stringify(body));
    }
    mkdirSync(join(dir, "finance"));
    writeFileSync(join(dir, "finance", "color.light.tokens.json"), JSON.stringify({ finance: { color: { $type: "color", gain: navy } } }));
    writeFileSync(join(dir, "finance", "color.dark.tokens.json"), JSON.stringify({ finance: { color: { $type: "color" } } }));
    writeFileSync(join(dir, "finance", "base.tokens.json"), JSON.stringify({}));
    const bad = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /token-check: finance pack: finance\.color\.gain is in light but not in dark/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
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
