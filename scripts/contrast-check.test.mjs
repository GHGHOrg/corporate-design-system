// Tests of scripts/contrast-check.mjs (intent-cr-01; plan/open-items.md OI-1): the real token files pass every pair
// in scripts/contrast-pairs.json, the measured values match decisions.md, D-80 and D-82, and each failure is shown
// on made-up tokens.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { collect, readTokens } from "./token-check.mjs";
import { luminance, ratio, blend, checkPairs, checkAll, readPairs, expand, colourOf, fullName } from "./contrast-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");
const pairsPath = join(here, "contrast-pairs.json");

const hex = (h, alpha) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return { $value: { colorSpace: "srgb", components: c, hex: h, ...(alpha !== undefined ? { alpha } : {}) } };
};
const theme = (colors) => collect({ color: { $type: "color", ...colors } });
const find = (results, theme, fg, bg, opacity) => results.find((r) => r.theme === theme && r.fg === fg && r.bg === bg && r.opacity === opacity && r.layer === undefined);

test("luminance, ratio and blend follow WCAG 2 and sRGB blending", () => {
  assert.equal(ratio([0, 0, 0], [1, 1, 1]), 21);
  assert.equal(ratio([1, 1, 1], [1, 1, 1]), 1);
  assert.equal(luminance([1, 1, 1]), 1);
  assert.equal(ratio([0x77 / 255, 0x77 / 255, 0x77 / 255], [1, 1, 1]).toFixed(2), "4.48");
  assert.deepEqual(blend([0, 0, 0], [1, 1, 1], 0.25), [0.75, 0.75, 0.75]);
});

test("the real token files pass every pair", () => {
  const { problems } = checkAll(tokensDir, pairsPath);
  assert.deepEqual(problems, []);
});

// Since iteration 15 the core's surfaces are grey (D-158) and the finance pack's core copy keeps navy (D-160): the figures
// recorded on navy are held on the copy, all of them as they were.
test("the measured values match decisions.md's contrast check, D-57, D-80 and D-82, on the finance copy, which keeps navy (D-160)", () => {
  const { copies } = checkAll(tokensDir, pairsPath);
  const at = (...args) => find(copies[0].results, ...args).ratio.toFixed(2);
  assert.equal(at("light", "text", "card"), "13.92");
  // decisions.md's record (2026-11-26) shows 14.57 and, for dark bar-selected on bar, 10.60; the exact values are
  // 14.5647 and 10.6053, so the record differs by rounding only.
  assert.equal(at("dark", "text", "page"), "14.56");
  assert.equal(at("dark", "bar-selected", "bar"), "10.61");
  assert.equal(at("light", "link", "card"), "4.55");
  // The slices' pairs are measured under their new names since iteration 08 (data-6 was slice-6, data-7 slice-cash).
  assert.equal(at("light", "data-6", "card"), "4.74");
  assert.equal(at("dark", "data-7", "card"), "7.85");
  assert.equal(at("light", "text-secondary", "card", 0.89), "4.54");
  assert.equal(at("dark", "text-secondary", "card", 0.89), "6.80");
  assert.equal(at("light", "data-6", "card", 0.75), "3.03");
  assert.equal(at("light", "data-2", "card", 0.75), "3.10");
});

test("the same pairs on the core's grey surfaces (D-158)", () => {
  const { results } = checkAll(tokensDir, pairsPath);
  const at = (...args) => find(results, ...args).ratio.toFixed(2);
  assert.equal(at("light", "text", "card"), "13.95");
  assert.equal(at("dark", "text", "page"), "14.53");
  assert.equal(at("dark", "bar-selected", "bar"), "10.61");
  assert.equal(at("light", "link", "card"), "4.56");
  assert.equal(at("light", "data-6", "card"), "4.75");
  assert.equal(at("dark", "data-7", "card"), "7.83");
  assert.equal(at("light", "text-secondary", "card", 0.89), "4.51");
  assert.equal(at("dark", "text-secondary", "card", 0.89), "6.80");
  assert.equal(at("light", "data-6", "card", 0.75), "3.03");
  assert.equal(at("light", "data-2", "card", 0.75), "3.09");
});

test("0.89 and 0.75 are the lowest opacities that pass on today's tokens (D-80, D-82)", () => {
  const { light, dark } = readTokens(tokensDir);
  const pairs = (opacity, fg, min) => [{ fg, bg: "card", themes: ["light", "dark"], min, opacity, source: "test" }];
  const slices = ["data-1", "data-2", "data-3", "data-4", "data-5", "data-6", "data-7"];
  assert.deepEqual(checkPairs({ light, dark }, pairs(0.89, "text-secondary", 4.5)).problems, []);
  assert.match(checkPairs({ light, dark }, pairs(0.88, "text-secondary", 4.5)).problems.join("\n"), /light text-secondary at 0\.88 on card: 4\.4\d:1, needs 4\.5:1/);
  assert.deepEqual(checkPairs({ light, dark }, pairs(0.75, slices, 3)).problems, []);
  assert.match(checkPairs({ light, dark }, pairs(0.74, slices, 3)).problems.join("\n"), /light data-6 at 0\.74 on card: 2\.9\d:1, needs 3:1/);
});

test("a pair below its minimum fails, naming the ratio and the source", () => {
  const themes = { light: theme({ card: hex("#FFFFFF"), text: hex("#999999") }) };
  const { problems } = checkPairs(themes, [{ fg: "text", bg: "card", themes: ["light"], min: 4.5, source: "rule 6" }]);
  assert.deepEqual(problems, ["light text on card: 2.85:1, needs 4.5:1 (rule 6)"]);
});

test("a foreground's own alpha counts, times the pair's opacity", () => {
  const themes = { light: theme({ card: hex("#FFFFFF"), ink: hex("#000000", 0.5) }) };
  const half = checkPairs(themes, [{ fg: "ink", bg: "card", themes: ["light"], min: 3, source: "test" }]);
  const quarter = checkPairs(themes, [{ fg: "ink", bg: "card", themes: ["light"], min: 3, opacity: 0.5, source: "test" }]);
  assert.ok(half.results[0].ratio > quarter.results[0].ratio);
  assert.equal(quarter.results[0].ratio.toFixed(2), ratio(blend([0, 0, 0], [1, 1, 1], 0.25), [1, 1, 1]).toFixed(2));
});

// D-131: an Android colour holds its alpha in 8 bits, AA = round(alpha × 255); every pair is also measured with that
// rounded alpha, so a colour that passes exactly but fails once rounded is caught.
test("D-131: no pair names a translucent colour today, so the rounded check measures none on the real files", () => {
  const { light, dark } = readTokens(tokensDir);
  const themes = { light, dark };
  const translucent = expand(readPairs(pairsPath)).filter((t) => {
    const tokens = themes[t.theme];
    const name = t.planned && !tokens.has(fullName(t.fg)) ? t.today : t.fg;
    if (!name || !tokens.has(fullName(name))) return false;
    return colourOf(tokens, name).alpha < 1;
  });
  assert.deepEqual(translucent.map((t) => `${t.theme} ${t.fg} on ${t.bg}`), []);
  assert.deepEqual(checkAll(tokensDir, pairsPath).problems, []);
});

test("D-131: a translucent colour that passes exactly but not once its alpha is rounded to 8 bits fails, naming both", () => {
  // 0.4019 × 255 = 102.48…, which rounds down to 102 (0.4), so the colour Android draws is a little paler.
  const exact = ratio(blend([0, 0, 0], [1, 1, 1], 0.4019), [1, 1, 1]);
  const rounded = ratio(blend([0, 0, 0], [1, 1, 1], 102 / 255), [1, 1, 1]);
  assert.ok(rounded < exact);
  const themes = { light: theme({ card: hex("#FFFFFF"), ink: hex("#000000", 0.4019) }) };
  const pair = (min) => [{ fg: "ink", bg: "card", themes: ["light"], min, source: "test" }];
  const { problems } = checkPairs(themes, pair(exact));
  assert.deepEqual(problems, [`light ink on card: ${rounded.toFixed(2)}:1 with its alpha 0.4019 rounded to Android's 102/255 (#66), needs ${exact}:1 (D-131)`]);
  assert.deepEqual(checkPairs(themes, pair(rounded)).problems, [], "it passes where the rounded value clears the minimum");
  const half = { light: theme({ card: hex("#FFFFFF"), ink: hex("#000000", 0.5) }) };
  assert.deepEqual(checkPairs(half, pair(ratio(blend([0, 0, 0], [1, 1, 1], 0.5), [1, 1, 1]))).problems, [], "0.5 rounds up to 128/255, so it is never paler");
});

test("an accepted exception is reported, not failed", () => {
  const themes = { light: theme({ bar: hex("#0A1A36"), "bar-pill": hex("#1C4F6C") }) };
  const { problems, known } = checkPairs(themes, [{ fg: "bar-pill", bg: "bar", themes: ["light"], min: 3, source: "test", exception: "D-10" }]);
  assert.deepEqual(problems, []);
  assert.deepEqual(known, ["light bar-pill on bar: 1.96:1, below 3:1, accepted (D-10)"]);
});

test("a planned token is skipped until it exists, or measured as its stand-in; a missing token that is not planned fails", () => {
  const themes = { light: theme({ card: hex("#FFFFFF"), accent: hex("#376A9E") }) };
  const run = (pair) => checkPairs(themes, [{ bg: "card", themes: ["light"], min: 3, source: "test", ...pair }]);
  assert.deepEqual(run({ fg: "focus-inverse", planned: "OI-4" }).known, ["light focus-inverse on card: skipped, focus-inverse comes at OI-4"]);
  const standIn = run({ fg: "link", planned: "OI-4", today: "accent" });
  assert.deepEqual(standIn.problems, []);
  assert.equal(standIn.results.length, 1);
  assert.deepEqual(run({ fg: "ghost" }).problems, ["light ghost on card: token color.ghost does not exist"]);
});

test("a pack's colour is named in full and measured on the core's surfaces (iteration 08, D-52)", () => {
  const light = collect({ color: { $type: "color", card: hex("#FFFFFF") }, finance: { color: { $type: "color", gain: hex("#1B6B1F") } } });
  const { problems, results } = checkPairs({ light }, [{ fg: "finance.color.gain", bg: "card", themes: ["light"], min: 4.5, source: "test" }]);
  assert.deepEqual(problems, []);
  assert.equal(results[0].ratio.toFixed(2), "6.63"); // 6.6257, worked out separately from WCAG 2's formula
  const missing = checkPairs({ light }, [{ fg: "finance.color.loss", bg: "card", themes: ["light"], min: 4.5, source: "test" }]).problems;
  assert.deepEqual(missing, ["light finance.color.loss on card: token finance.color.loss does not exist"]);
});

test("the real pack's pairs are measured: the finance pack's gain and loss on card, page and summary", () => {
  const { results } = checkAll(tokensDir, pairsPath);
  for (const fg of ["finance.color.gain", "finance.color.loss", "finance.color.gain-on-summary", "finance.color.loss-on-summary"]) {
    assert.ok(results.some((r) => r.fg === fg), `${fg} is not measured`);
  }
});

// Iteration 14, step 7 (D-138; spec.md 4.7): contrast-check measures each pack's resolved core copy.
// Iteration 13, step 7 (D-151 as amended): the finance copy re-points error, success and info; a pair differs from the
// core's exactly when one of its colours is a re-pointed role in that theme (dark status-info is #73B1FF in both).
// Iteration 15 (D-160): neutral too, so the surfaces, dark band and text-secondary.
test("each pack's core copy is measured too: every pair as the core's but those of the re-pointed roles", () => {
  const { results, copies } = checkAll(tokensDir, pairsPath);
  assert.deepEqual(copies.map((c) => c.pack), ["finance"]);
  assert.equal(copies[0].results.length, results.length);
  assert.equal(results.length, 370, "150 before iteration 16, 27 with it, 193 with iteration 17");
  const repointed = { light: ["error", "status-success", "status-info", "page", "card", "float", "text-secondary"], dark: ["error", "status-success", "page", "card", "float", "band", "text-secondary"] };
  copies[0].results.forEach((r, i) => {
    const label = `${r.theme} ${r.fg} on ${r.bg}`;
    assert.deepEqual([r.theme, r.fg, r.bg], [results[i].theme, results[i].fg, results[i].bg], label);
    if (repointed[r.theme].includes(r.fg) || repointed[r.theme].includes(r.bg)) assert.notEqual(r.ratio, results[i].ratio, `${label}: re-pointed`);
    else assert.equal(r.ratio, results[i].ratio, label);
  });
  assert.ok(copies[0].results.some((r) => r.fg === "error"), "error's pairs are measured in the copy");
});

test("a re-pointing that breaks a pair fails in the pack's core copy only, named so", () => {
  const dir = mkdtempSync(join(tmpdir(), "contrast-check-copies-"));
  try {
    const core = { color: { $type: "color", hue: { "navy-14": hex("#0A1A36"), white: hex("#FFFFFF") }, palette: { "primary-14": { $value: "{color.hue.navy-14}" }, paper: { $value: "{color.hue.white}" } }, text: { $value: "{color.palette.primary-14}" }, card: { $value: "{color.palette.paper}" } } };
    const pack = { finance: { color: { $type: "color", hue: { "grey-2": hex("#EEEEEE") }, palette: { "grey-2": { $value: "{finance.color.hue.grey-2}" } } } } };
    for (const t of ["light", "dark"]) writeFileSync(join(dir, `color.${t}.tokens.json`), JSON.stringify(core));
    writeFileSync(join(dir, "base.tokens.json"), "{}");
    mkdirSync(join(dir, "finance"));
    for (const t of ["light", "dark"]) writeFileSync(join(dir, "finance", `color.${t}.tokens.json`), JSON.stringify(pack));
    writeFileSync(join(dir, "finance", "base.tokens.json"), "{}");
    writeFileSync(join(dir, "finance", "palette.tokens.json"), JSON.stringify({ color: { $type: "color", palette: { "primary-14": { $value: "{finance.color.hue.grey-2}" } } } }));
    const pairs = join(dir, "pairs.json");
    writeFileSync(pairs, JSON.stringify({ pairs: [{ fg: "text", bg: ["card"], themes: ["light"], min: 4.5, source: "test" }] }));
    const { problems } = checkAll(dir, pairs);
    assert.equal(problems.length, 1, problems.join("\n"));
    assert.match(problems[0], /^the finance pack's core copy: light text on card: \d+\.\d\d:1, needs 4\.5:1 \(test\)$/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Iteration 16, step 11 (D-193, D-202, D-214; spec.md 7.4, 7.7): a pair may lie on a translucent layer over a surface.
const layered = (layer, extra = {}) => [{ fg: "text", bg: "card", layer, themes: ["light"], min: 4.5, source: "test", ...extra }];

test("a pair on a layer over a surface is measured on the two blended, and fails below its minimum, naming both", () => {
  const themes = { light: theme({ card: hex("#FFFFFF"), text: hex("#767676"), press: hex("#000000", 0.1) }) };
  assert.deepEqual(checkPairs(themes, [{ fg: "text", bg: "card", themes: ["light"], min: 4.5, source: "test" }]).problems, [], "on the surface alone it passes");
  const { problems, results } = checkPairs(themes, layered("press"));
  assert.deepEqual(problems, ["light text on press over card: 3.62:1, needs 4.5:1 (test)"]);
  const fill = blend([0, 0, 0], [1, 1, 1], 0.1);
  assert.equal(results[0].ratio, ratio([0x76 / 255, 0x76 / 255, 0x76 / 255], fill));
  assert.equal(results[0].change, ratio(fill, [1, 1, 1]), "how far the layer changes the fill");
});

test("a layer may take another token's colour at its own alpha, as the filled current row's press does (D-214)", () => {
  const themes = { light: theme({ card: hex("#767676"), text: hex("#FFFFFF"), press: hex("#000000", 0.1) }) };
  const { problems, results } = checkPairs(themes, layered({ colour: "text", alpha: "press" }));
  assert.deepEqual(problems, ["light text on text at press's alpha over card: 3.76:1, needs 4.5:1 (test)"]);
  assert.equal(results[0].ratio, ratio([1, 1, 1], blend([1, 1, 1], [0x76 / 255, 0x76 / 255, 0x76 / 255], 0.1)));
});

test("a layer that does not exist or is not translucent, and a surface that is, are refused", () => {
  const themes = { light: theme({ card: hex("#FFFFFF"), text: hex("#000000"), press: hex("#000000", 0.1) }) };
  const one = (layer, extra) => checkPairs(themes, layered(layer, extra)).problems;
  assert.deepEqual(one("ghost"), ["light text on ghost over card: token color.ghost does not exist"]);
  assert.deepEqual(one({ colour: "ghost", alpha: "press" }), ["light text on ghost at press's alpha over card: token color.ghost does not exist"]);
  assert.deepEqual(one("card"), ["light text on card over card: card is not translucent, so it is a surface and no layer"]);
  assert.deepEqual(one("press", { bg: "press" }), ["light text on press over press: press is translucent, so it is a layer and no surface"]);
  assert.deepEqual(one(undefined, { bg: "press" }), ["light text on press: press is translucent, so it is a layer and no surface"]);
});

test("D-131: a pair that passes on a layer, but not once the layer's alpha is rounded to 8 bits, fails, naming both", () => {
  // 0.1 × 255 = 25.5, which rounds up to 26, so the layer Android draws is a little darker.
  const themes = { light: theme({ card: hex("#FFFFFF"), text: hex("#666666"), press: hex("#000000", 0.1) }) };
  const text = [0x66 / 255, 0x66 / 255, 0x66 / 255];
  const exact = ratio(text, blend([0, 0, 0], [1, 1, 1], 0.1)), rounded = ratio(text, blend([0, 0, 0], [1, 1, 1], 26 / 255));
  assert.ok(rounded < exact);
  assert.deepEqual(checkPairs(themes, layered("press", { min: exact })).problems, [`light text on press over card: ${rounded.toFixed(2)}:1 with press's alpha 0.1 rounded to Android's 26/255 (#1A), needs ${exact}:1 (D-131)`]);
  assert.deepEqual(checkPairs(themes, layered("press", { min: rounded })).problems, []);
});

// Iteration 17, step 2 (D-219; spec.md 4.5): a layer may take a token's alpha a number of times over, its strength.
test("a layer may take its alpha twice, as a press on the dark summary card does (D-219), and is measured so", () => {
  const themes = { light: theme({ card: hex("#767676"), text: hex("#FFFFFF"), press: hex("#000000", 0.1) }) };
  const grey = [0x76 / 255, 0x76 / 255, 0x76 / 255];
  const { problems, results } = checkPairs(themes, layered({ colour: "text", alpha: "press", times: 2 }));
  const fill = blend([1, 1, 1], grey, 0.2);
  assert.equal(results[0].ratio, ratio([1, 1, 1], fill));
  assert.equal(results[0].change, ratio(fill, grey), "how far the layer changes the fill");
  assert.deepEqual(problems, [`light text on text at 2 times press's alpha over card: ${ratio([1, 1, 1], fill).toFixed(2)}:1, needs 4.5:1 (test)`]);
});

test("a strength that is no number above 0, and one that makes the layer opaque, are refused", () => {
  const themes = { light: theme({ card: hex("#FFFFFF"), text: hex("#000000"), press: hex("#000000", 0.1) }) };
  const one = (times) => checkPairs(themes, layered({ colour: "text", alpha: "press", times })).problems;
  const refused = (times) => [`light text on text at ${times} times press's alpha over card: a layer's times must be a number above 0, not ${JSON.stringify(times)}`];
  for (const times of [0, -2, "2", null]) assert.deepEqual(one(times), refused(times));
  assert.deepEqual(one(10), ["light text on text at 10 times press's alpha over card: 10 times press's alpha is 1 or more, so it is a surface and no layer"]);
  assert.deepEqual(one(2), []);
});

test("D-131: a strength is rounded to 8 bits once, after it is applied, as Android holds the layer's alpha", () => {
  // 0.05 × 255 = 12.75, 13 in 8 bits; twice 0.05 is 0.1, 25.5, which rounds up to 26, as 2 × 13 does; 3 × 0.05 is 38.25, 38 and not 39.
  const themes = { light: theme({ card: hex("#FFFFFF"), text: hex("#666666"), hover: hex("#000000", 0.05) }) };
  const text = [0x66 / 255, 0x66 / 255, 0x66 / 255];
  const layer = { colour: "hover", alpha: "hover", times: 2 };
  const exact = ratio(text, blend([0, 0, 0], [1, 1, 1], 0.1)), rounded = ratio(text, blend([0, 0, 0], [1, 1, 1], 26 / 255));
  assert.deepEqual(checkPairs(themes, layered(layer, { min: exact })).problems, [`light text on hover at 2 times hover's alpha over card: ${rounded.toFixed(2)}:1 with 2 times hover's alpha 0.1 rounded to Android's 26/255 (#1A), needs ${exact}:1 (D-131)`]);
  // 38 is lighter than the exact 38.25, so it passes at the exact ratio; 39, the single alpha rounded first, would fail.
  const three = ratio(text, blend([0, 0, 0], [1, 1, 1], 0.05 * 3));
  assert.ok(ratio(text, blend([0, 0, 0], [1, 1, 1], 39 / 255)) < three);
  assert.deepEqual(checkPairs(themes, layered({ ...layer, times: 3 }, { min: three })).problems, []);
});

// Step 12a (D-215; spec.md 7.4): a pale current row that is hovered or pressed has a second layer over its first.
test("a pair on two layers is measured on the surface with both, the first undermost, and fails below its minimum, naming both", () => {
  const themes = { light: theme({ card: hex("#FFFFFF"), text: hex("#666666"), press: hex("#000000", 0.1), hover: hex("#FF0000", 0.2) }) };
  const text = [0x66 / 255, 0x66 / 255, 0x66 / 255];
  const pressed = blend([0, 0, 0], [1, 1, 1], 0.1), both = blend([1, 0, 0], pressed, 0.2);
  assert.deepEqual(checkPairs(themes, layered("press")).problems, [], "on one layer it passes");
  const { problems, results } = checkPairs(themes, layered(["press", "hover"]));
  assert.deepEqual(problems, [`light text on hover over press over card: ${ratio(text, both).toFixed(2)}:1, needs 4.5:1 (test)`]);
  assert.equal(results[0].ratio, ratio(text, both));
  assert.equal(results[0].change, ratio(both, pressed), "how far the upper layer changes what lies under it");
  assert.notEqual(checkPairs(themes, layered(["hover", "press"])).results[0].ratio, results[0].ratio, "the order counts");
});

test("two layers may be the same one twice; a fault in either is refused, and so is an empty list", () => {
  const themes = { light: theme({ card: hex("#FFFFFF"), text: hex("#000000"), press: hex("#000000", 0.1) }) };
  const { problems, results } = checkPairs(themes, layered(["press", "press"]));
  assert.deepEqual(problems, []);
  assert.equal(results[0].ratio, ratio([0, 0, 0], blend([0, 0, 0], blend([0, 0, 0], [1, 1, 1], 0.1), 0.1)));
  assert.deepEqual(checkPairs(themes, layered(["press", "ghost"])).problems, ["light text on ghost over press over card: token color.ghost does not exist"]);
  assert.deepEqual(checkPairs(themes, layered(["card", "press"])).problems, ["light text on press over card over card: card is not translucent, so it is a surface and no layer"]);
  assert.deepEqual(checkPairs(themes, layered([])).problems, ["light text on card: its list of layers is empty"]);
});

test("D-131: with two layers, each alpha is rounded to 8 bits in the second measurement, and each is named once", () => {
  const themes = { light: theme({ card: hex("#FFFFFF"), text: hex("#666666"), press: hex("#000000", 0.1), hover: hex("#000000", 0.05) }) };
  const text = [0x66 / 255, 0x66 / 255, 0x66 / 255];
  const on = (a, b) => ratio(text, blend([0, 0, 0], blend([0, 0, 0], [1, 1, 1], a), b));
  const press = "press's alpha 0.1 rounded to Android's 26/255 (#1A)", hover = "hover's alpha 0.05 rounded to Android's 13/255 (#0D)";
  assert.deepEqual(checkPairs(themes, layered(["press", "hover"], { min: on(0.1, 0.05) })).problems, [`light text on hover over press over card: ${on(26 / 255, 13 / 255).toFixed(2)}:1 with ${press} and ${hover}, needs ${on(0.1, 0.05)}:1 (D-131)`]);
  assert.deepEqual(checkPairs(themes, layered(["press", "press"], { min: on(0.1, 0.1) })).problems, [`light text on press over press over card: ${on(26 / 255, 26 / 255).toFixed(2)}:1 with ${press}, needs ${on(0.1, 0.1)}:1 (D-131)`]);
});

test("D-215: on the pale current row under a hover and a press, text passes in the core and the finance copy, where text-secondary, a gain and a loss would not", () => {
  const { problems, results, copies } = checkAll(tokensDir, pairsPath);
  assert.deepEqual(problems, []);
  const both = ["light", "dark"], hovered = ["press", "hover"], pressed = ["press", "press"];
  const at = (set, t, layer) => set.find((r) => r.theme === t && r.fg === "text" && r.bg === "card" && JSON.stringify(r.layer) === JSON.stringify(layer));
  const shown = (set) => both.map((t) => [hovered, pressed].map((l) => at(set, t, l)?.ratio.toFixed(2)));
  assert.deepEqual(shown(results), [["10.43", "9.47"], ["7.39", "6.55"]]);
  assert.deepEqual(shown(copies[0].results), [["10.41", "9.45"], ["7.53", "6.69"]]);
  for (const set of [results, copies[0].results]) for (const t of both) for (const l of [hovered, pressed]) assert.equal(at(set, t, l).min, 4.5);
  // The chevron and the indicator keep their colours and need 3: hover, press, in light then dark.
  const drawn = (set, fg) => both.map((t) => [hovered, pressed].map((l) => set.find((r) => r.theme === t && r.fg === fg && r.bg === "card" && JSON.stringify(r.layer) === JSON.stringify(l))).map((r) => `${r?.ratio.toFixed(2)}, needs ${r?.min}`));
  assert.deepEqual(drawn(results, "icon-chevron"), [["4.29, needs 3", "3.89, needs 3"], ["4.98, needs 3", "4.41, needs 3"]]);
  assert.deepEqual(drawn(results, "button-text"), [["8.70, needs 3", "7.90, needs 3"], ["4.79, needs 3", "4.25, needs 3"]]);
  assert.deepEqual(drawn(copies[0].results, "icon-chevron"), [["4.26, needs 3", "3.87, needs 3"], ["5.07, needs 3", "4.50, needs 3"]]);
  assert.deepEqual(drawn(copies[0].results, "button-text"), [["8.69, needs 3", "7.88, needs 3"], ["4.88, needs 3", "4.33, needs 3"]]);
  // Why the row's text changes: D-215's figures for what it had before, at rest / hover / press.
  const dir = mkdtempSync(join(tmpdir(), "contrast-"));
  try {
    const path = join(dir, "pairs.json");
    const pairs = ["text-secondary", "finance.color.gain", "finance.color.loss"].flatMap((fg) => ["press", hovered, pressed].map((layer) => ({ fg, bg: "card", layer, themes: both, min: 4.5, source: "D-202" })));
    writeFileSync(path, JSON.stringify({ pairs }));
    const before = checkAll(tokensDir, path);
    const figures = (set, fg) => both.map((t) => set.filter((r) => r.fg === fg && r.theme === t).map((r) => r.ratio.toFixed(2)).join(" / "));
    assert.deepEqual(figures(before.results, "text-secondary"), ["4.71 / 4.29 / 3.89", "5.96 / 4.98 / 4.41"]);
    const copy = before.copies[0].results;
    assert.deepEqual(figures(copy, "text-secondary"), ["4.68 / 4.26 / 3.87", "6.06 / 5.07 / 4.50"]);
    assert.deepEqual(figures(copy, "finance.color.gain"), ["4.38 / 3.99 / 3.62", "5.90 / 4.94 / 4.39"]);
    assert.deepEqual(figures(copy, "finance.color.loss"), ["4.32 / 3.93 / 3.57", "6.29 / 5.27 / 4.68"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("iteration 16's pairs are measured in the core and the finance copy: the icon-only bar's line, the three current rows, and a press and a hover on the filled one", () => {
  const { problems, results, copies } = checkAll(tokensDir, pairsPath);
  assert.deepEqual(problems, []);
  const own = { colour: "on-chip-on", alpha: "press" }, over = { colour: "on-chip-on", alpha: "hover" };
  const both = ["light", "dark"];
  const expected = [
    ["bar-selected", "bar", undefined, 3, ["light"]],
    ["button-text", "card", "press", 3, both], ["text", "card", "press", 4.5, both], ["text-secondary", "card", "press", 4.5, both], ["icon-chevron", "card", "press", 3, both],
    ["chip-on", "card", undefined, 3, both], ["on-chip-on", "chip-on", own, 4.5, both], ["on-chip-on", "chip-on", over, 4.5, both],
  ];
  const at = (set, t, fg, bg, layer) => set.find((r) => r.theme === t && r.fg === fg && r.bg === bg && JSON.stringify(r.layer) === JSON.stringify(layer));
  const shown = (set, t, fg, bg, layer, field = "ratio") => at(set, t, fg, bg, layer)[field].toFixed(2);
  for (const [label, set] of [["core", results], ["finance copy", copies[0].results]]) {
    for (const [fg, bg, layer, min, themes] of expected) for (const t of themes) assert.equal(at(set, t, fg, bg, layer)?.min, min, `${label}: ${t} ${fg} on ${bg}`);
    // How far the press and the hover change the filled row, and its text on them (D-214), the same in both.
    assert.deepEqual(both.map((t) => [own, over].map((l) => shown(set, t, "on-chip-on", "chip-on", l, "change"))), [["1.35", "1.15"], ["1.21", "1.12"]], label);
    const lowest = Math.min(...both.flatMap((t) => [own, over].map((l) => at(set, t, "on-chip-on", "chip-on", l).ratio)));
    assert.equal(lowest.toFixed(2), "7.83", `${label}: the text on the filled row, at its lowest`);
  }
  assert.equal(shown(results, "light", "bar-selected", "bar"), "9.44", "D-193");
  assert.deepEqual(both.map((t) => shown(results, t, "chip-on", "card")), ["11.64", "7.86"], "D-202: the filled row on the card");
  // D-202 records 9.59 and 5.77, and 4.72 and 5.99: it measured the fill as a screen shows it, each component in 8 bits.
  assert.deepEqual(both.map((t) => shown(results, t, "button-text", "card", "press")), ["9.56", "5.74"], "D-202: the indicator on the pale fill");
  assert.deepEqual(both.map((t) => shown(results, t, "text-secondary", "card", "press")), ["4.71", "5.96"], "D-202: the second line on the pale fill");
});

// Iteration 17, step 3 (D-216, D-219; spec.md 4.5): how much a hover and a press change each coloured control or dark
// surface, exactly, so that a change in either direction is seen (plan/iterations/17-visible-faults.md, decision 2).
// `before` is what the press and hover layers alone gave until then, kept as the reason for the rule.
const OWN = { "chip-on": "on-chip-on", "main-action": "on-main-action", band: "on-band", bar: "on-band", summary: "on-summary" };
const ruleLayer = (t, bg, alpha) => (t === "dark" && bg === "summary" ? { colour: "bar", alpha, times: 2 } : { colour: OWN[bg], alpha });
const changed = (set, t, bg, layerFor) => ["hover", "press"].map((alpha) => {
  const found = set.find((r) => r.theme === t && r.bg === bg && JSON.stringify(r.layer) === JSON.stringify(layerFor(t, bg, alpha)));
  return found?.change.toFixed(2) ?? "no pair";
}).join(" / ");
const surfaces = (set, layerFor) => Object.fromEntries(["light", "dark"].map((t) => [t, Object.fromEntries(Object.keys(OWN).map((bg) => [bg, changed(set, t, bg, layerFor)]))]));
const CHANGES = {
  light: { "chip-on": "1.15 / 1.35", "main-action": "1.09 / 1.19", band: "1.14 / 1.32", bar: "1.14 / 1.32", summary: "1.16 / 1.34" },
  dark: { "chip-on": "1.12 / 1.21", "main-action": "1.12 / 1.21", band: "1.16 / 1.30", bar: "1.12 / 1.24", summary: "1.12 / 1.21" },
};

test("iteration 17: a press and a hover change every coloured control and dark surface by exactly D-216's and D-219's figures, in the core and the finance copy", () => {
  const { problems, results, copies } = checkAll(tokensDir, pairsPath);
  assert.deepEqual(problems, []);
  assert.deepEqual(surfaces(results, ruleLayer), CHANGES);
  assert.deepEqual(surfaces(copies[0].results, ruleLayer), { ...CHANGES, dark: { ...CHANGES.dark, band: "1.15 / 1.29" } });
});

// A made-up pairs file on the real tokens, measured in the core and the finance copy.
const measured = (pairs) => {
  const dir = mkdtempSync(join(tmpdir(), "contrast-"));
  try {
    writeFileSync(join(dir, "pairs.json"), JSON.stringify({ pairs }));
    return checkAll(tokensDir, join(dir, "pairs.json"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test("iteration 17: with the press and hover layers as they were, the surfaces changed by other figures, in light by nothing on the band and the bar", () => {
  const pairs = Object.entries(OWN).flatMap(([bg, fg]) => ["hover", "press"].map((layer) => ({ fg, bg, layer, themes: ["light", "dark"], min: 3, source: "before D-216" })));
  const before = {
    light: { "chip-on": "1.01 / 1.02", "main-action": "1.09 / 1.19", band: "1.00 / 1.00", bar: "1.00 / 1.00", summary: "1.02 / 1.05" },
    dark: { "chip-on": "1.04 / 1.06", "main-action": "1.04 / 1.06", band: "1.18 / 1.34", bar: "1.13 / 1.27", summary: "1.17 / 1.31" },
  };
  const { results, copies } = measured(pairs);
  const plain = (t, bg, alpha) => alpha;
  assert.deepEqual(surfaces(results, plain), before);
  assert.deepEqual(surfaces(copies[0].results, plain), { ...before, dark: { ...before.dark, band: "1.17 / 1.32" } });
});

test("iteration 17: in their own colours, gains and losses, links, a refused label, a field's outline, the status icons and the dark summary card's text fell below their minimum (D-217 to D-221)", () => {
  const all = ["card", "page", "float"], themes = ["light", "dark"], icons = ["status-info", "status-warning", "status-success"];
  const onSummary = ["button-on-summary-text", "on-summary-muted", "finance.color.gain-on-summary", "finance.color.loss-on-summary"];
  const pair = (fg, bg, layer, min) => ({ fg, bg, layer, themes, min, source: "before" });
  const { results } = measured(["hover", "press"].flatMap((layer) => [
    pair(["finance.color.gain", "finance.color.loss", "link", "error"], all, layer, 4.5), pair(["field-line", ...icons], all, layer, 3), pair(onSummary, "summary", layer, 4.5), pair(icons, all, ["press", layer], 3),
  ]));
  const failing = (t, layer) => [...new Set(results.filter((r) => r.theme === t && JSON.stringify(r.layer) === JSON.stringify(layer) && r.ratio < r.min).map((r) => r.fg))].sort();
  assert.deepEqual(failing("light", "hover"), ["link", "status-info", "status-success"]);
  assert.deepEqual(failing("light", "press"), ["error", "finance.color.gain", "finance.color.loss", "link", "status-info", "status-success", "status-warning"]);
  assert.deepEqual(failing("dark", "hover"), ["button-on-summary-text", "error", "field-line", "on-summary-muted", "status-warning"]);
  assert.deepEqual(failing("dark", "press"), ["button-on-summary-text", "error", "field-line", "finance.color.gain-on-summary", "finance.color.loss-on-summary", "on-summary-muted", "status-success", "status-warning"]);
  assert.deepEqual(failing("light", ["press", "hover"]), ["status-info", "status-success", "status-warning"]);
  assert.deepEqual(failing("dark", ["press", "press"]), ["status-info", "status-success", "status-warning"]);
});

test("iteration 17's pairs hold the lowest figures its decisions record, in the core and the finance copy", () => {
  const { results, copies } = checkAll(tokensDir, pairsPath);
  const lowest = (test) => Math.min(...[results, copies[0].results].flat().filter(test).map((r) => r.ratio)).toFixed(2);
  const on = (bg, t, fg) => (r) => r.bg === bg && r.theme === t && r.fg === fg;
  assert.deepEqual([results, copies[0].results].map((set) => set.find((r) => r.fg === "focus-inverse" && r.bg === "bar-pill").ratio.toFixed(2)), ["8.81", "8.81"], "D-218: the ring on the pill");
  assert.equal(lowest((r) => on("summary", "dark", "button-on-summary-text")(r) && r.layer === undefined), "4.81", "OI-32 point 5, at rest");
  assert.equal(lowest((r) => on("summary", "dark", "button-on-summary-line")(r) && r.layer === undefined), "4.81", "OI-32 point 5, at rest");
  assert.equal(lowest((r) => on("summary", "dark", "button-on-summary-text")(r) && r.layer?.alpha === "hover"), "5.40", "D-219, hover");
  assert.equal(lowest((r) => on("summary", "dark", "button-on-summary-text")(r) && r.layer?.alpha === "press"), "5.83", "D-219, press");
});

test("every pair in the file names a source and a minimum of 3 or 4.5", () => {
  for (const pair of readPairs(pairsPath)) {
    assert.ok(typeof pair.source === "string" && pair.source !== "", JSON.stringify(pair));
    assert.ok([3, 4.5].includes(pair.min), JSON.stringify(pair));
  }
});

test("the command exits 1 and names the problem on broken tokens, 0 on the real ones", () => {
  const script = join(here, "contrast-check.mjs");
  const ok = spawnSync(process.execPath, [script, tokensDir, pairsPath], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /contrast-check: known: light bar-pill on bar: 1\.96:1/);
  assert.match(ok.stdout, /contrast-check: ok \((\d+) pairs measured; \1 again on the finance pack's core copy\)/);

  const dir = mkdtempSync(join(tmpdir(), "contrast-check-"));
  try {
    const colours = (text) => ({ color: { $type: "color", card: hex("#FFFFFF"), text: hex(text) } });
    writeFileSync(join(dir, "color.light.tokens.json"), JSON.stringify(colours("#999999")));
    writeFileSync(join(dir, "color.dark.tokens.json"), JSON.stringify(colours("#000000")));
    writeFileSync(join(dir, "base.tokens.json"), "{}");
    writeFileSync(join(dir, "pairs.json"), JSON.stringify({ pairs: [{ fg: "text", bg: "card", themes: ["light", "dark"], min: 4.5, source: "rule 6" }] }));
    const bad = spawnSync(process.execPath, [script, dir, join(dir, "pairs.json")], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /contrast-check: light text on card: 2\.85:1, needs 4\.5:1 \(rule 6\)/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Iteration 13, step 8 (plan section 5): each status icon colour at 3:1 on card, page and float in both themes
// (D-150, D-152); the endorsement mark in text, its words at 4.5:1 and its symbol at 3:1 on the same three (D-155);
// each measured on the core and on the finance pack's core copy. Light status-info is 3.02 on the core's card and float
// (D-158; 3.01 on the navy ones, D-152) and 3.06 on the finance copy's, whose info is steelblue (D-151),
// and the copy's dark error 4.57 on float (plan section 5): a change to those surfaces is checked against them.
test("iteration 13's pairs: the status icon colours at 3:1 and the endorsement mark in text (4.5:1 words, 3:1 symbol) on card, page and float, in the core and the finance copy", () => {
  const { problems, results, copies } = checkAll(tokensDir, pairsPath);
  assert.deepEqual(problems, []);
  for (const [label, set] of [["core", results], ["finance copy", copies[0].results]]) {
    for (const t of ["light", "dark"]) {
      for (const bg of ["card", "page", "float"]) {
        for (const fg of ["status-warning", "status-success", "status-info"]) {
          const r = set.find((x) => x.theme === t && x.fg === fg && x.bg === bg && x.min === 3 && x.opacity === undefined);
          assert.ok(r, `${label}: ${t} ${fg} on ${bg} measured at 3:1`);
          assert.match(r.source, /D-150/, `${label}: ${t} ${fg} on ${bg} sourced`);
        }
        for (const min of [4.5, 3]) {
          const r = set.find((x) => x.theme === t && x.fg === "text" && x.bg === bg && x.min === min && x.opacity === undefined && /D-155/.test(x.source));
          assert.ok(r, `${label}: ${t} text on ${bg} at ${min}:1, sourced to D-155`);
        }
      }
    }
  }
  for (const bg of ["card", "float"]) {
    assert.equal(find(results, "light", "status-info", bg).ratio.toFixed(2), "3.02", `light status-info on ${bg} (D-158)`);
    assert.equal(find(copies[0].results, "light", "status-info", bg).ratio.toFixed(2), "3.06", `the finance copy's light status-info on ${bg} (D-151)`);
  }
  assert.equal(find(copies[0].results, "dark", "error", "float").ratio.toFixed(2), "4.57", "the finance copy's dark error on float (plan section 5)");
});
