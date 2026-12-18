// Tests of scripts/hue-steps.mjs (iteration 14, step 3; spec.md 4.2; decisions.md D-135, D-136, D-137): the
// conversions, the grid, the placement rule, the computed steps and the printout of the hue and slot groups.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  hexToLinear,
  linearToHex,
  lStarOfLinear,
  lStar,
  oklab,
  fromOklab,
  oklch,
  lStarOfOklch,
  GRID,
  NAVY,
  PLACED,
  FAMILIES,
  placeLs,
  place,
  computeRamp,
  componentsText,
  groupLines,
  PROVISIONAL_TEXT,
} from "./hue-steps.mjs";
import { collect } from "./token-check.mjs";
import { checkTiers } from "./palette-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const near = (actual, expected, within, what) => assert.ok(Math.abs(actual - expected) <= within, `${what}: ${actual} is not within ${within} of ${expected}`);

test("the conversions: white and black, 18% grey's L*, sRGB red in OKLCH, and round trips", () => {
  // 1e-5: the luminance coefficients as published (0.2126729, 0.7151522, 0.072175) sum to 1.0000001.
  near(lStar("#FFFFFF"), 100, 1e-5, "white's L*");
  near(lStar("#000000"), 0, 1e-9, "black's L*");
  near(lStarOfLinear([0.18, 0.18, 0.18]), 116 * Math.cbrt(0.18) - 16, 1e-5, "18% grey's L*");
  near(lStarOfLinear([0.18, 0.18, 0.18]), 49.496, 0.001, "18% grey's L*");
  const white = oklab(hexToLinear("#FFFFFF"));
  near(white[0], 1, 1e-6, "white's OK lightness");
  near(white[1], 0, 1e-6, "white's a");
  near(white[2], 0, 1e-6, "white's b");
  // sRGB red is oklch(0.628 0.2577 29.23) in CSS Color 4's examples (a value from memory, not a look-up).
  const [L, C, h] = oklch("#FF0000");
  near(L, 0.628, 0.001, "red's OK lightness");
  near(C, 0.2577, 0.001, "red's OK chroma");
  near(h, 29.23, 0.05, "red's OK hue");
  for (let v = 0; v < 256; v++) {
    const hex = `#${v.toString(16).toUpperCase().padStart(2, "0").repeat(3)}`;
    assert.equal(linearToHex(hexToLinear(hex)), hex, `sRGB round trip of ${hex}`);
  }
  for (const hex of Object.values(PLACED).flatMap((layer) => Object.values(layer).flat())) {
    assert.equal(linearToHex(fromOklab(oklab(hexToLinear(hex)))), hex, `OKLab round trip of ${hex}`);
  }
});

test("the grid: navy's 13 colours and the midpoints of its two widest gaps, steps 4 and 8, as spec.md 4.2 lists them", () => {
  assert.equal(GRID.length, 15);
  assert.deepEqual(GRID.map((g) => g.toFixed(1)), ["94.6", "93.2", "91.5", "85.1", "78.8", "68.4", "58.4", "51.0", "43.6", "37.5", "31.6", "24.4", "16.9", "9.6", "3.6"]);
  for (let i = 1; i < 15; i++) assert.ok(GRID[i] < GRID[i - 1], `step ${i + 1} is darker than step ${i}`);
  assert.equal(NAVY.length, 13);
  const navySteps = [...place(NAVY).keys()].sort((a, b) => a - b);
  assert.deepEqual(navySteps, [1, 2, 3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]);
  for (const [step, hex] of place(NAVY)) near(lStar(hex), GRID[step - 1], 1e-9, `navy ${hex} on step ${step}`);
  near(GRID[3], (GRID[2] + GRID[4]) / 2, 1e-9, "step 4 the midpoint of steps 3 and 5");
  near(GRID[7], (GRID[6] + GRID[8]) / 2, 1e-9, "step 8 the midpoint of steps 7 and 9");
});

test("the placement rule: today's colours on spec.md 4.2's steps, with its distances; none 3 L* off", () => {
  const table = {
    core: {
      gold: { "#E0BC4A": [5, "1.3"], "#C9A227": [6, "0.1"] },
      bronze: { "#E2BF8D": [5, "0.5"], "#7A541F": [10, "1.3"] },
      indigo: { "#9FA8DA": [6, "1.3"], "#3949AB": [10, "2.4"] },
      orange: { "#FFB74D": [5, "0.7"], "#A04F00": [9, "0.8"] },
      purple: { "#CE93D8": [6, "0.3"], "#7B1FA2": [11, "1.9"] },
      blue: { "#81D4FA": [5, "2.3"], "#01579B": [10, "1.2"] },
      brown: { "#BCAAA4": [6, "2.5"], "#6D4C41": [10, "1.9"] },
      lime: { "#DCE775": [3, "2.7"], "#5D6B00": [9, "1.1"] },
      teal: { "#4DD0E1": [5, "1.4"], "#00696F": [10, "2.5"] },
    },
    finance: {
      green: { "#8FE08A": [4, "2.7"], "#7FD47A": [5, "0.9"], "#1B6B1F": [10, "1.8"] },
      red: { "#FFC2BB": [4, "1.4"], "#FFB4AB": [5, "1.3"], "#B3261E": [10, "2.2"] },
    },
  };
  assert.deepEqual(Object.keys(PLACED.core), ["navy", ...Object.keys(table.core)]);
  assert.deepEqual(Object.keys(PLACED.finance), Object.keys(table.finance));
  assert.deepEqual(PLACED.core.navy, NAVY);
  let largest = 0;
  for (const layer of ["core", "finance"]) {
    for (const [ramp, rows] of Object.entries(table[layer])) {
      assert.deepEqual([...PLACED[layer][ramp]].sort(), Object.keys(rows).sort(), `${ramp}'s colours`);
      const steps = place(PLACED[layer][ramp]);
      for (const [hex, [step, distance]] of Object.entries(rows)) {
        assert.equal(steps.get(step), hex, `${ramp} ${hex} on step ${step}`);
        const d = Math.abs(lStar(hex) - GRID[step - 1]);
        assert.equal(d.toFixed(1), distance, `${ramp} ${hex}'s distance`);
        largest = Math.max(largest, d);
      }
    }
  }
  assert.ok(largest < 3, `largest distance ${largest}`);
  near(largest, 2.74, 0.005, "the largest distance, the finance pack's #8FE08A");
  assert.equal(Object.values(PLACED.core).flat().length, 31, "31 placed colours in the core");
  assert.equal(Object.values(PLACED.finance).flat().length, 6, "6 in the finance pack");
});

test("the placement rule's two cases on made-up L*: a tie goes to the lighter step; a shared step sends the one further off to the nearest free step on its own side", () => {
  const mid = (GRID[0] + GRID[1]) / 2;
  assert.deepEqual(placeLs([mid]), [1], "exactly halfway: the lighter step");
  assert.deepEqual(placeLs([GRID[4] - 0.1, GRID[4] + 0.5]), [5, 4], "the one above step 5's L* and further off goes lighter");
  assert.deepEqual(placeLs([GRID[4] + 0.1, GRID[4] - 0.5]), [5, 6], "the one below goes darker");
  assert.deepEqual(placeLs([GRID[3] + 0.0, GRID[4] - 0.1, GRID[4] + 0.5]), [4, 5, 3], "step 4 taken: the next free lighter step, 3");
  assert.throws(() => placeLs([GRID[4] - 0.3, GRID[4] + 0.3]), /equally far from step 5; spec\.md 4\.2's Placement rule does not say which moves/);
});

test("the computed steps: placed colours kept, every computed step on its grid L*, each ramp darker step by step, two runs identical", () => {
  let computed = 0;
  for (const layer of ["core", "finance"]) {
    for (const [ramp, colours] of Object.entries(PLACED[layer])) {
      const placed = place(colours);
      const steps = computeRamp(placed);
      assert.deepEqual(computeRamp(placed), steps, `${ramp}: two runs identical`);
      assert.equal(steps.length, 15);
      for (const s of steps) {
        if (placed.has(s.step)) {
          assert.equal(s.hex, placed.get(s.step), `${ramp} ${s.step} placed`);
          assert.equal(s.provisional, false);
        } else {
          computed++;
          assert.equal(s.provisional, true);
          near(lStar(s.hex), GRID[s.step - 1], 0.5, `${ramp} ${s.step} ${s.hex} on its grid L*`);
        }
      }
      for (let i = 1; i < 15; i++) assert.ok(lStar(steps[i].hex) < lStar(steps[i - 1].hex), `${ramp} step ${i + 1} (${steps[i].hex}) darker than step ${i} (${steps[i - 1].hex})`);
    }
  }
  assert.equal(computed, 119 + 24, "119 computed steps in the core, 24 in the finance pack");
});

// What the bisection needs (spec.md 4.2): along each search, sampled at 1001 points of OK lightness 0 to 1, "L* below
// the step's target" holds at every point up to one crossing and at none after it, so each halving keeps the
// crossing inside. Near OK lightness 0, at a search's chroma, a colour lies far outside sRGB and L* may fall for a
// stretch; the test also requires every such fall to stay below the darkest step's L* (step 15, 3.6), so it can
// mislead no search, and reports the highest L* at which one occurs.
test("along every search the method makes, L* crosses the step's target once, and any fall in L* lies below every target (spec.md 4.2)", () => {
  let searches = 0;
  let falls = 0;
  let highest = -Infinity;
  for (const layer of ["core", "finance"]) {
    for (const [ramp, colours] of Object.entries(PLACED[layer])) {
      for (const s of computeRamp(place(colours)).filter((x) => x.provisional)) {
        const target = GRID[s.step - 1];
        for (const { C, h } of s.searches) {
          searches++;
          const Ls = Array.from({ length: 1001 }, (_, i) => lStarOfOklch(i / 1000, C, h));
          const below = Ls.map((L) => L < target);
          const crossing = below.indexOf(false);
          assert.ok(crossing > 0, `${ramp} ${s.step}: no crossing of L* ${target}`);
          assert.ok(below.slice(crossing).every((b) => !b), `${ramp} ${s.step}: L* falls back below ${target} after OK lightness ${crossing / 1000} (chroma ${C}, hue ${h})`);
          for (let i = 1; i <= 1000; i++) {
            if (Ls[i] >= Ls[i - 1]) continue;
            falls++;
            highest = Math.max(highest, Ls[i - 1]);
            assert.ok(Ls[i - 1] < GRID[14], `${ramp} ${s.step}: L* falls from ${Ls[i - 1]} at OK lightness ${i / 1000}, not below every target`);
          }
        }
      }
    }
  }
  assert.ok(searches >= 143, `${searches} searches`);
  console.log(`hue-steps: ${searches} searches; ${falls} sampled falls in L*, the highest from L* ${highest === -Infinity ? "none" : highest.toFixed(3)}`);
});

test("componentsText writes a colour's components as the token files do, checked against every literal in them", () => {
  assert.equal(componentsText("#0A1A36"), "[0.0392, 0.102, 0.2118]");
  assert.equal(componentsText("#FFFFFF"), "[1.0, 1.0, 1.0]");
  assert.equal(componentsText("#000000"), "[0.0, 0.0, 0.0]");
  let seen = 0;
  for (const file of ["color.light.tokens.json", "color.dark.tokens.json", "finance/color.light.tokens.json", "finance/color.dark.tokens.json"]) {
    const text = readFileSync(join(here, "..", "tokens", file), "utf8");
    for (const m of text.matchAll(/"components": (\[[^\]]*\]), (?:"alpha": [^,]+, )?"hex": "(#[0-9A-F]{6})"/g)) {
      assert.equal(componentsText(m[2]), m[1], `${file} ${m[2]}`);
      seen++;
    }
  }
  assert.ok(seen > 100, `${seen} literals compared`);
});

test("the printout: each group's lines in the files' layout, one per token, which parse and pass the tier rules", () => {
  assert.deepEqual(FAMILIES.core, [
    ["primary", "navy"], ["neutral", "navy"], ["action", "gold"], ["error", "bronze"],
    ["data-1", "indigo"], ["data-2", "orange"], ["data-3", "purple"], ["data-4", "blue"], ["data-5", "brown"], ["data-6", "lime"], ["data-7", "teal"],
  ]);
  assert.deepEqual(FAMILIES.finance, [["gain", "green"], ["loss", "red"]]);
  const core = groupLines("core");
  assert.deepEqual(groupLines("core"), core, "two runs identical");
  assert.equal(core.length, 2 + 152 + 2 + 167);
  assert.equal(core[0], '    "hue": {');
  assert.equal(core[1], '      "navy-1": { "$value": { "colorSpace": "srgb", "components": [0.9216, 0.9412, 0.9725], "hex": "#EBF0F8" } },');
  assert.match(core[4], /^ {6}"navy-4": \{ "\$value": \{ "colorSpace": "srgb", "components": \[[0-9., ]+\], "hex": "#[0-9A-F]{6}" \}, "\$description": "Provisional: computed \(spec\.md 4\.2\); replaced when its brand or pack owner approves a value", "\$extensions": \{ "corp": \{ "provisional": true \} \} \},$/);
  assert.equal(core[151], '      "white": { "$value": { "colorSpace": "srgb", "components": [1.0, 1.0, 1.0], "hex": "#FFFFFF" } },');
  assert.equal(core[152], '      "black": { "$value": { "colorSpace": "srgb", "components": [0.0, 0.0, 0.0], "hex": "#000000" } }');
  assert.equal(core[153], "    },");
  assert.equal(core[154], '    "palette": {');
  assert.equal(core[155], '      "primary-1": { "$value": "{color.hue.navy-1}" },');
  assert.equal(core.at(-3), '      "paper": { "$value": "{color.hue.white}" },');
  assert.equal(core.at(-2), '      "ink": { "$value": "{color.hue.black}" }');
  assert.equal(core.at(-1), "    },");
  assert.equal(core.filter((l) => l.includes(PROVISIONAL_TEXT)).length, 119);

  const finance = groupLines("finance");
  assert.equal(finance.length, 2 + 30 + 2 + 30);
  assert.equal(finance[0], '      "hue": {');
  assert.match(finance[1], /^ {8}"green-1": \{ "\$value": /);
  assert.equal(finance[31], "      },");
  assert.equal(finance[33], '        "gain-1": { "$value": "{finance.color.hue.green-1}" },');
  assert.equal(finance.filter((l) => l.includes(PROVISIONAL_TEXT)).length, 24);

  // Wrapped as a theme file, the lines parse and pass the tier rules (the roles are checked at steps 5 and 6).
  const wrap = (lines, open, close) => JSON.parse(`${open}\n${lines.join("\n").replace(/,$/, "")}\n${close}`);
  const coreTokens = collect(wrap(core, '{ "color": { "$type": "color",', "} }"));
  assert.equal(coreTokens.size, 152 + 167);
  assert.deepEqual(checkTiers(coreTokens, { layer: "core", theme: "light" }), []);
  const financeTokens = collect(wrap(finance, '{ "finance": { "color": { "$type": "color",', "} } }"));
  assert.equal(financeTokens.size, 60);
  assert.deepEqual(checkTiers(financeTokens, { layer: "finance", theme: "light", core: coreTokens }), []);
});

test("the command prints a layer's lines and nothing else, and refuses an unknown layer", () => {
  const script = join(here, "hue-steps.mjs");
  const core = spawnSync(process.execPath, [script, "core"], { encoding: "utf8" });
  assert.equal(core.status, 0, core.stderr);
  assert.equal(core.stdout, `${groupLines("core").join("\n")}\n`);
  const finance = spawnSync(process.execPath, [script, "finance"], { encoding: "utf8" });
  assert.equal(finance.stdout, `${groupLines("finance").join("\n")}\n`);
  const bad = spawnSync(process.execPath, [script, "retail"], { encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(bad.stdout + bad.stderr, /usage: node scripts\/hue-steps\.mjs core\|finance/);
});
