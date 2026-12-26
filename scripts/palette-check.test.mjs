// Tests of scripts/palette-check.mjs (iteration 14, step 2; spec.md 4.1, 4.2; decisions.md D-134, D-136, D-137,
// D-139): the three colour tiers, hues, slots and roles, checked on made-up files. A made-up core and pack in the
// three tiers pass; each rule is shown failing with its message. The real files are checked from step 5 on, when
// they hold the tiers (plan/iterations/14-palette-and-cascade.md).

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { collect, readTokens, readPacks } from "./token-check.mjs";
import { STEPS, PROVISIONAL_TEXT, TIED_LITERALS, NONE_LITERALS, CHAINS, checkTiers, checkThemesAgree, checkRamps, checkAll, lockedItems } from "./palette-check.mjs";
import { PLACED, place, computeRamp } from "./hue-steps.mjs";

const here = dirname(fileURLToPath(import.meta.url));

const byte = (n) => n.toString(16).toUpperCase().padStart(2, "0");
const lit = (r, g, b, extra = {}) => ({ colorSpace: "srgb", components: [r, g, b].map((v) => Math.round((v / 255) * 10000) / 10000), hex: `#${byte(r)}${byte(g)}${byte(b)}`, ...extra });
const hexLit = (hex, extra = {}) => lit(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), extra);
const ref = (name) => ({ $value: `{${name}}` });
const steps = (fn) => Object.fromEntries(Array.from({ length: 15 }, (_, i) => fn(i + 1)));
const mark = { $description: PROVISIONAL_TEXT, $extensions: { corp: { provisional: true } } };
const none = () => ({ $value: lit(0, 0, 0, { alpha: 0 }) });

// Ramps as hue-steps computes them from today's placed colours: placed steps unmarked, computed ones marked.
const rampOf = (layer, word) => computeRamp(place(PLACED[layer][word]));
const rampHues = (layer, word) => Object.fromEntries(rampOf(layer, word).map((s) => [`${word}-${s.step}`, { $value: hexLit(s.hex), ...(s.provisional ? mark : {}) }]));
const NAVY_13 = rampOf("core", "navy")[12].hex;
const NAVY_14 = rampOf("core", "navy")[13].hex;

// A made-up core theme file in the three tiers: two ramps (navy, gold) as hue-steps computes them, white and black;
// the families primary, neutral and action; paper and ink; roles as references, two chains, a deprecated literal,
// the tied and "none" literals, and the card shadow tied to its slot.
function coreFile(theme) {
  const hue = {
    ...rampHues("core", "navy"),
    ...rampHues("core", "gold"),
    white: { $value: lit(255, 255, 255) },
    black: { $value: lit(0, 0, 0) },
  };
  const palette = {
    ...steps((n) => [`primary-${n}`, ref(`color.hue.navy-${n}`)]),
    ...steps((n) => [`neutral-${n}`, ref(`color.hue.navy-${n}`)]),
    ...steps((n) => [`action-${n}`, ref(`color.hue.gold-${n}`)]),
    paper: ref("color.hue.white"),
    ink: ref("color.hue.black"),
  };
  const navy14 = (alpha) => hexLit(NAVY_14, { alpha });
  const layer = (alpha) => ({ color: navy14(alpha), offsetX: { value: 0, unit: "px" }, offsetY: { value: 1, unit: "px" }, blur: { value: 3, unit: "px" }, spread: { value: 0, unit: "px" } });
  const tie = (slot) => ({ $extensions: { corp: { base: slot } } });
  return {
    color: {
      $type: "color",
      hue,
      palette,
      page: ref("color.palette.neutral-1"),
      "on-band": ref("color.palette.paper"),
      "focus-inverse": ref("color.on-band"),
      "button-text": ref("color.palette.primary-13"),
      "icon-action": ref("color.button-text"),
      "main-action": ref("color.palette.action-6"),
      gold: { $value: hexLit("#C9A227"), $deprecated: "Use {color.main-action}. Removed in v2.0.0." },
      "bar-pill": theme === "light" ? ref("color.palette.primary-11") : none(),
      "bar-line": theme === "light" ? none() : ref("color.palette.action-5"),
      press: { $value: navy14(0.1), ...tie("color.palette.primary-14") },
      "data-7": ref("color.palette.primary-9"),
    },
    shadow: { card: { $type: "shadow", ...tie("color.palette.primary-14"), $value: [layer(0.26), layer(0.16)] } },
  };
}

// A made-up finance pack theme file: one ramp, one family, roles to its own slot and to a core slot, and cash's
// recorded chain into the core.
function financeFile() {
  return {
    finance: {
      color: {
        $type: "color",
        hue: rampHues("finance", "green"),
        palette: steps((n) => [`gain-${n}`, ref(`finance.color.hue.green-${n}`)]),
        gain: ref("finance.color.palette.gain-10"),
        "gain-on-summary": ref("color.palette.primary-4"),
        cash: ref("color.data-7"),
      },
    },
  };
}

// Builds the made-up files, applies an edit to their raw JSON, and runs checkAll.
function run(edit = () => {}) {
  const raw = { core: { light: coreFile("light"), dark: coreFile("dark") }, finance: { light: financeFile(), dark: financeFile() } };
  edit(raw);
  const core = { light: collect(raw.core.light), dark: collect(raw.core.dark), base: new Map() };
  const packs = { finance: { light: collect(raw.finance.light), dark: collect(raw.finance.dark), base: new Map() } };
  return checkAll(core, packs);
}
const hues = (raw, theme = "light") => raw.core[theme].color.hue;
const slots = (raw, theme = "light") => raw.core[theme].color.palette;
const roles = (raw, theme = "light") => raw.core[theme].color;
const inBoth = (raw, fn) => ["light", "dark"].forEach((theme) => fn(theme));
const expect = (problems, ...messages) => {
  for (const m of messages) assert.ok(problems.includes(m), `missing: ${m}\ngot:\n${problems.join("\n")}`);
};

// Iteration 14, step 5: the core's real theme files hold the three tiers (the finance pack's from step 6). Iteration
// 13, step 6: with the four status ramps (60 hues, 52 provisional), the three new families (45 slots) and the status
// roles on D-150's placed steps. Iteration 15, step 2: with the group brand team's five ramps, 75 hues, none provisional
// (D-157), each equal to its code in hue-steps' PLACED, which hue-steps.test.mjs holds to the accepted intent's table.
test("the real core theme files pass every tier rule: 287 hues (171 provisional), 212 slots, roles as references, the status roles on their placed steps, the five chosen ramps (D-134 to D-139, D-150, D-157)", () => {
  const core = readTokens(join(here, "..", "tokens"));
  const problems = [
    ...checkTiers(core.light, { layer: "core", theme: "light" }),
    ...checkTiers(core.dark, { layer: "core", theme: "dark" }),
    ...checkThemesAgree(core.light, core.dark, "core"),
    ...checkRamps(core.light, { layer: "core", theme: "light" }),
    ...checkRamps(core.dark, { layer: "core", theme: "dark" }),
  ];
  assert.deepEqual(problems, []);
  for (const theme of ["light", "dark"]) {
    const names = [...core[theme].keys()];
    const hues = names.filter((n) => n.startsWith("color.hue."));
    assert.equal(hues.length, 287, `${theme}: hues`);
    assert.equal(hues.filter((n) => core[theme].get(n).extensions?.corp?.provisional === true).length, 171, `${theme}: provisional hues`);
    assert.equal(names.filter((n) => n.startsWith("color.palette.")).length, 212, `${theme}: slots`);
    for (const word of ["coolgrey", "violetgrey", "softgrey", "garnet", "cerulean"]) {
      const ramp = Array.from({ length: 15 }, (_, i) => core[theme].get(`color.hue.${word}-${i + 1}`));
      assert.deepEqual(ramp.map((h) => h?.value.hex), PLACED.core[word], `${theme}: ${word}'s codes`);
      assert.ok(ramp.every((h) => h.extensions === undefined && h.description === undefined), `${theme}: ${word} carries no mark`);
    }
  }
  // The core's surfaces (D-158, D-159): neutral on softgrey, each role on its own step; dark band is page's slot, light band navy.
  const surfaces = {
    light: { page: "neutral-1", card: "neutral-3", float: "neutral-3", divider: "neutral-5", "text-secondary": "neutral-10", band: "primary-14" },
    dark: { page: "neutral-14", card: "neutral-13", float: "neutral-12", divider: "neutral-11", "text-secondary": "neutral-5", band: "neutral-14" },
  };
  for (const theme of ["light", "dark"]) {
    for (let n = 1; n <= 15; n++) assert.equal(core[theme].get(`color.palette.neutral-${n}`).value, `{color.hue.softgrey-${n}}`, `${theme}: neutral-${n}`);
    for (const [role, slot] of Object.entries(surfaces[theme])) assert.equal(core[theme].get(`color.${role}`).value, `{color.palette.${slot}}`, `${theme} ${role}`);
  }
  const steps = { light: { error: 10, "status-warning": 8, "status-success": 8, "status-info": 7 }, dark: { error: 6, "status-warning": 7, "status-success": 7, "status-info": 6 } };
  const family = { error: "error", "status-warning": "warning", "status-success": "success", "status-info": "info" };
  for (const theme of ["light", "dark"]) {
    for (const [role, step] of Object.entries(steps[theme])) {
      assert.equal(core[theme].get(`color.${role}`).value, `{color.palette.${family[role]}-${step}}`, `${theme} ${role}`);
      const hue = core[theme].get(`color.palette.${family[role]}-${step}`).value.slice(1, -1);
      assert.equal(core[theme].get(hue).extensions?.corp?.provisional, undefined, `${theme} ${role}: ${hue} is a placed step (D-150)`);
    }
  }
});

// Iteration 14, step 6: the finance pack's real theme files too, so the whole check passes on the real files (D-137).
// Iteration 13, step 7: with iris and steelblue (30 hues, 26 provisional), each placed step not provisional (D-151).
test("the real finance pack passes every tier rule: 60 hues (50 provisional), 30 slots, roles as references, iris's and steelblue's placed steps; and checkAll passes on the real files", () => {
  const dir = join(here, "..", "tokens");
  const core = readTokens(dir);
  const { finance } = readPacks(dir);
  const problems = [
    ...checkTiers(finance.light, { layer: "finance", theme: "light", core: core.light }),
    ...checkTiers(finance.dark, { layer: "finance", theme: "dark", core: core.dark }),
    ...checkThemesAgree(finance.light, finance.dark, "finance"),
    ...checkRamps(finance.light, { layer: "finance", theme: "light" }),
    ...checkRamps(finance.dark, { layer: "finance", theme: "dark" }),
  ];
  assert.deepEqual(problems, []);
  for (const theme of ["light", "dark"]) {
    const names = [...finance[theme].keys()];
    const hues = names.filter((n) => n.startsWith("finance.color.hue."));
    assert.equal(hues.length, 60, `${theme}: hues`);
    assert.equal(hues.filter((n) => finance[theme].get(n).extensions?.corp?.provisional === true).length, 50, `${theme}: provisional hues`);
    assert.equal(names.filter((n) => n.startsWith("finance.color.palette.")).length, 30, `${theme}: slots`);
    const placed = { "iris-8": "#8B45FA", "iris-7": "#6E7CFD", "steelblue-7": "#5185C7", "steelblue-6": "#73B1FF" };
    for (const [step, hex] of Object.entries(placed)) {
      const token = finance[theme].get(`finance.color.hue.${step}`);
      assert.equal(token.value.hex, hex, `${theme} ${step} (D-151)`);
      assert.equal(token.extensions?.corp?.provisional, undefined, `${theme} ${step}: placed, not provisional`);
    }
  }
  assert.deepEqual(checkAll(core, readPacks(dir)), []);
});

test("the lists: 15 steps, the provisional text, the listed literals and the recorded chains (spec.md 4.2, D-139)", () => {
  assert.equal(STEPS, 15);
  assert.equal(PROVISIONAL_TEXT, "Provisional: computed (spec.md 4.2); replaced when its brand or pack owner approves a value");
  assert.deepEqual(TIED_LITERALS, ["color.press", "color.hover", "color.scrim", "shadow.card"]);
  assert.deepEqual(NONE_LITERALS, { light: ["color.bar-line"], dark: ["color.bar-pill"] });
  assert.deepEqual(CHAINS, {
    "color.icon-action": "color.button-text",
    "color.icon-chevron": "color.text-secondary",
    "color.icon-band": "color.on-band",
    "color.focus-inverse": "color.on-band",
    "finance.color.cash": "color.data-7",
  });
});

test("a made-up core and pack in the three tiers pass", () => {
  assert.deepEqual(run(), []);
});

test("a ramp is exactly 15 steps, 1 to 15, and a hue outside a ramp is only white or black (D-134)", () => {
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      delete hues(raw, t)["navy-15"];
      delete slots(raw, t)["primary-15"];
      delete slots(raw, t)["neutral-15"];
      hues(raw, t)["gold-16"] = { $value: lit(1, 1, 0) };
      hues(raw, t).grey = { $value: lit(9, 9, 9) };
      raw.finance[t].finance.color.hue.white = { $value: lit(255, 255, 255) };
    }),
  );
  expect(
    problems,
    "core light ramp navy: step 15 missing; a ramp has exactly 15 steps, 1 to 15 (D-134)",
    "core light color.hue.gold-16: step 16 is outside 1 to 15 (D-134)",
    "core light color.hue.grey: a hue outside a ramp; only color.hue.white and color.hue.black are (D-134)",
    "finance light finance.color.hue.white: a hue outside a ramp; a pack's hues all sit in ramps (D-134)",
  );
});

test("a step number has no leading zero, in a hue, a slot or a family's number (spec.md 4.1: <word>-<n>, n from 1 to 15; D-134)", () => {
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      hues(raw, t)["navy-01"] = { $value: lit(9, 9, 9) };
      slots(raw, t)["primary-01"] = ref("color.hue.navy-1");
      slots(raw, t)["data-01-3"] = ref("color.hue.navy-3");
    }),
  );
  expect(
    problems,
    "core light color.hue.navy-01: a hue outside a ramp; only color.hue.white and color.hue.black are (D-134)",
    "core light color.palette.primary-01: not a slot name (<family>-<n>, paper or ink) (D-134)",
    "core light color.palette.data-01-3: not a slot name (<family>-<n>, paper or ink) (D-134)",
  );
});

test("a hue is a literal, never a reference: not to a hue, a slot or a role (D-134)", () => {
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      hues(raw, t)["navy-2"] = ref("color.hue.navy-3");
      hues(raw, t)["navy-3"] = ref("color.palette.primary-3");
      hues(raw, t)["navy-5"] = ref("color.page");
    }),
  );
  for (const n of [2, 3, 5]) expect(problems, `core dark color.hue.navy-${n}: a hue is a literal, never a reference (spec.md 4.1, D-134)`);
});

test("white is #FFFFFF and black #000000, opaque (spec.md 4.1)", () => {
  const problems = run((raw) => inBoth(raw, (t) => (hues(raw, t).black = { $value: lit(1, 1, 1) })));
  expect(problems, "core light color.hue.black: white is #FFFFFF and black #000000, opaque (spec.md 4.1)");
});

test("hues and slots are the same in both theme files (D-134)", () => {
  const problems = run((raw) => {
    hues(raw, "dark")["navy-6"] = { $value: lit(1, 2, 3) };
    slots(raw, "dark")["action-2"] = ref("color.hue.navy-2");
  });
  expect(
    problems,
    "core color.hue.navy-6 differs between light and dark; hues and slots are the same in both theme files (D-134)",
    "core color.palette.action-2 differs between light and dark; hues and slots are the same in both theme files (D-134)",
  );
  assert.deepEqual(checkThemesAgree(collect(coreFile("light")), collect(coreFile("dark")), "core"), []);
});

test("hues and slots are the same in both theme files in their provisional mark and $description too (D-134, D-136)", () => {
  const problems = run((raw) => {
    const { $extensions, $description, ...bare } = hues(raw, "dark")["navy-4"];
    hues(raw, "dark")["navy-4"] = bare;
    slots(raw, "dark")["primary-2"] = { ...slots(raw, "dark")["primary-2"], $description: "Another text." };
  });
  expect(
    problems,
    "core color.hue.navy-4 differs between light and dark; hues and slots are the same in both theme files (D-134)",
    "core color.palette.primary-2 differs between light and dark; hues and slots are the same in both theme files (D-134)",
  );
});

test("a slot refers to a hue, step n to step n, its family to one ramp, all 15; paper is white and ink black (D-134)", () => {
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      const s = slots(raw, t);
      s["primary-1"] = { $value: lit(1, 1, 1) };
      s["primary-2"] = ref("color.page");
      s["primary-3"] = ref("color.hue.navy-4");
      s["primary-15"] = ref("color.hue.gold-15");
      delete s["action-9"];
      s.paper = ref("color.hue.black");
      s.primary = ref("color.hue.navy-1");
      raw.finance[t].finance.color.palette.paper = ref("color.hue.white");
    }),
  );
  expect(
    problems,
    "core light color.palette.primary-1: a slot is a reference to a hue, not a literal (D-134)",
    "core light color.palette.primary-2: refers to color.page, not a hue; a slot refers to a hue (D-134)",
    "core light color.palette.primary-3: points to step 4 of navy; slot 3 points to step 3 (D-134)",
    "core light slot family primary: points to more than one ramp (gold, navy) (D-134)",
    "core light slot family action: slot 9 missing; a family has the 15 slots 1 to 15 (D-134)",
    "core light color.palette.paper: points to color.hue.black; paper is color.hue.white and ink color.hue.black (D-134)",
    "core light color.palette.primary: not a slot name (<family>-<n>, paper or ink) (D-134)",
    "finance light finance.color.palette.paper: not a slot name (<family>-<n>) (D-134)",
  );
});

test("a role is a reference to a slot, or along a recorded chain, with one role hop at most (D-139)", () => {
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      const r = roles(raw, t);
      r.page = { $value: lit(1, 1, 1) };
      r["button-text"] = ref("color.hue.navy-13");
      r["main-action"] = ref("color.gold");
      r["on-band"] = ref("color.data-7");
    }),
  );
  expect(
    problems,
    "core light color.page: a literal; a role is a reference to a slot, except the listed literals (spec.md 4.2, D-139)",
    "core light color.button-text: refers to the hue color.hue.navy-13, past its slot (D-139)",
    "core light color.main-action: refers to color.gold, which is no slot; a role refers to another role only along a recorded chain (D-139)",
    "core light color.on-band: refers to color.data-7, which is no slot; a role refers to another role only along a recorded chain (D-139)",
    "core light color.focus-inverse: refers to color.on-band, which refers to color.data-7 and not to a slot; a path holds at most one role hop (D-139)",
    "core light color.icon-action: refers to color.button-text, which refers to color.hue.navy-13 and not to a slot; a path holds at most one role hop (D-139)",
  );
});

test("a pack's slot may point to a core hue, its role to a core slot, and to a core role only along a recorded chain (D-139)", () => {
  const toCore = run((raw) => inBoth(raw, (t) => (raw.finance[t].finance.color.palette = steps((n) => [`gain-${n}`, ref(`color.hue.gold-${n}`)]))));
  assert.deepEqual(toCore, [], "a pack's whole family on a core ramp");
  const mixed = run((raw) => inBoth(raw, (t) => (raw.finance[t].finance.color.palette["gain-2"] = ref("color.hue.gold-2"))));
  expect(mixed, "finance light slot family gain: points to more than one ramp (gold, green) (D-134)");
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      raw.finance[t].finance.color.gain = ref("color.page");
      raw.finance[t].finance.color["gain-on-summary"] = ref("finance.color.hue.green-4");
    }),
  );
  expect(
    problems,
    "finance light finance.color.gain: refers to color.page, which is no slot; a role refers to another role only along a recorded chain (D-139)",
    "finance light finance.color.gain-on-summary: refers to the hue finance.color.hue.green-4, past its slot (D-139)",
  );
});

test("a listed literal stays literal, tied to a slot of its file whose colour it takes (D-139)", () => {
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      const r = roles(raw, t);
      r.hover = { $value: hexLit(NAVY_14, { alpha: 0.05 }) };
      r.scrim = { $value: hexLit(NAVY_13, { alpha: 0.5 }), $extensions: { corp: { base: "color.palette.primary-14" } } };
      r.press = { $value: "{color.palette.primary-14}" };
      raw.core[t].shadow.card.$extensions.corp.base = "color.page";
    }),
  );
  expect(
    problems,
    "core light color.hover: a listed literal is tied to its slot by $extensions.corp.base (D-139)",
    `core light color.scrim: its colour ${NAVY_13} differs from its base color.palette.primary-14's ${NAVY_14} (D-139)`,
    "core light color.press: a listed literal keeps its own alpha and stays literal (D-139)",
    "core light shadow.card: its base color.page is no slot in this file (D-139)",
  );
  assert.deepEqual([NAVY_13, NAVY_14], ["#0E2B47", "#0A1A36"], "the fixture's navy-13 and navy-14 are today's");
  const layer = run((raw) => inBoth(raw, (t) => (raw.core[t].shadow.card.$value[1].color = hexLit(NAVY_13, { alpha: 0.16 }))));
  expect(layer, `core light shadow.card layer 2: its colour ${NAVY_13} differs from its base color.palette.primary-14's ${NAVY_14} (D-139)`);
});

test("the none pair is #000000 at alpha 0 and untied; a base sits only on a listed literal (spec.md 4.2, D-139)", () => {
  const problems = run((raw) => {
    roles(raw, "light")["bar-line"] = { $value: lit(0, 0, 0, { alpha: 0.5 }) };
    roles(raw, "dark")["bar-pill"] = { ...none(), $extensions: { corp: { base: "color.palette.ink" } } };
    inBoth(raw, (t) => (roles(raw, t).page = { ...ref("color.palette.neutral-1"), $extensions: { corp: { base: "color.palette.neutral-1" } } }));
  });
  expect(
    problems,
    'core light color.bar-line: the "none" literal is #000000 at alpha 0 (spec.md 4.2)',
    'core dark color.bar-pill: the "none" literal carries no base (spec.md 4.2)',
    "core light color.page: carries $extensions.corp.base; only a listed literal does (D-139)",
  );
});

test("the provisional mark: on a ramp's hue only, true, with its $description; no other corp key (D-136; spec.md 4.1)", () => {
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      hues(raw, t)["navy-8"] = { ...hues(raw, t)["navy-8"], $extensions: { corp: { provisional: "yes" } }, $description: PROVISIONAL_TEXT };
      hues(raw, t)["gold-3"] = { ...hues(raw, t)["gold-3"], $extensions: { corp: { provisional: true } }, $description: "Computed." };
      hues(raw, t).white = { ...hues(raw, t).white, ...mark };
      slots(raw, t)["primary-4"] = { ...slots(raw, t)["primary-4"], ...mark };
      roles(raw, t).page = { ...roles(raw, t).page, ...mark };
      hues(raw, t)["navy-9"] = { ...hues(raw, t)["navy-9"], $extensions: { corp: { tint: 1 } } };
    }),
  );
  expect(
    problems,
    'core light color.hue.navy-8: $extensions.corp.provisional is "yes", not true (D-136)',
    `core light color.hue.gold-3: a provisional step's $description is "${PROVISIONAL_TEXT}" (spec.md 4.2, D-136)`,
    "core light color.hue.white: only a ramp's hue is marked provisional (D-136)",
    "core light color.palette.primary-4: only a ramp's hue is marked provisional (D-136)",
    "core light color.page: only a ramp's hue is marked provisional (D-136)",
    "core light color.hue.navy-9: $extensions.corp holds tint; only base, provisional and locked (spec.md 4.1)",
  );
});

// Iteration 13, step 4 (D-144): the lock mark, `"$extensions": {"corp": {"locked": true}}`.
const lockSlot = (raw, t, name, value = true) => (slots(raw, t)[name] = { ...slots(raw, t)[name], $extensions: { corp: { locked: value } } });
const lockFamily = (raw, t, word) => { for (let n = 1; n <= 15; n++) lockSlot(raw, t, `${word}-${n}`); };

test("D-144: the lock mark on every slot of a family, or on paper or ink alone, in both themes, passes, and lockedItems lists them", () => {
  const problems = run((raw) => inBoth(raw, (t) => { lockFamily(raw, t, "action"); lockSlot(raw, t, "paper"); }));
  assert.deepEqual(problems, []);
  const file = coreFile("light");
  for (let n = 1; n <= 15; n++) file.color.palette[`action-${n}`] = { ...file.color.palette[`action-${n}`], $extensions: { corp: { locked: true } } };
  file.color.palette.paper = { ...file.color.palette.paper, $extensions: { corp: { locked: true } } };
  assert.deepEqual(lockedItems(collect(file), "core"), ["action", "paper"]);
  assert.deepEqual(lockedItems(collect(coreFile("light")), "core"), []);
  assert.deepEqual(lockedItems(readTokens(join(here, "..", "tokens")).light, "core"), [], "the core locks nothing (D-148: locks are per industry)");
});

test("D-144 (1) to (3): the mark only on slots, only true, on every slot of a family or none; in one theme only it fails as a slot that differs", () => {
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      hues(raw, t)["navy-3"] = { ...hues(raw, t)["navy-3"], $extensions: { corp: { locked: true } } };
      roles(raw, t).page = { ...roles(raw, t).page, $extensions: { corp: { locked: true } } };
      lockSlot(raw, t, "action-2", "yes");
      lockSlot(raw, t, "neutral-1", false);
    }),
  );
  expect(
    problems,
    "core light color.hue.navy-3: carries $extensions.corp.locked; only a slot does (D-144)",
    "core light color.page: carries $extensions.corp.locked; only a slot does (D-144)",
    'core light color.palette.action-2: $extensions.corp.locked is "yes", not true (D-144)',
    "core light color.palette.neutral-1: $extensions.corp.locked is false, not true; a slot not locked carries no locked field (D-144)",
    "core light slot family action: 1 of 15 slots carry $extensions.corp.locked; a family is locked on every slot or none (D-144)",
    "core light slot family neutral: 1 of 15 slots carry $extensions.corp.locked; a family is locked on every slot or none (D-144)",
  );
  const oneTheme = run((raw) => lockFamily(raw, "light", "action"));
  expect(oneTheme, "core color.palette.action-1 differs between light and dark; hues and slots are the same in both theme files (D-134)");
});

// Iteration 14, step 3: the two rules that need the colour maths (scripts/hue-steps.mjs; spec.md 4.2; D-135, D-136).
const shift = (hex, by) => `#${byte(Math.min(255, parseInt(hex.slice(1, 3), 16) + by))}${hex.slice(3)}`;

test("a provisional step is recomputed from its ramp's placed steps, within 1 per 8-bit component (D-136)", () => {
  const gold1 = rampOf("core", "gold")[0];
  assert.equal(gold1.provisional, true);
  const within = run((raw) => inBoth(raw, (t) => (hues(raw, t)["gold-1"] = { $value: hexLit(shift(gold1.hex, -1)), ...mark })));
  assert.deepEqual(within, [], "1 off in a component passes");
  const off = run((raw) => inBoth(raw, (t) => (hues(raw, t)["gold-1"] = { $value: hexLit(shift(gold1.hex, -2)), ...mark })));
  expect(off, `core light color.hue.gold-1: ${shift(gold1.hex, -2)} is more than 1 off the computed ${gold1.hex} in a component (D-136)`);
  const finance = run((raw) => inBoth(raw, (t) => (raw.finance[t].finance.color.hue["green-1"] = { $value: hexLit("#000000"), ...mark })));
  expect(finance, `finance light finance.color.hue.green-1: #000000 is more than 1 off the computed ${rampOf("finance", "green")[0].hex} in a component (D-136)`);
});

test("a placed step, unmarked, is on its step by spec.md 4.2's Placement rule (D-135)", () => {
  const problems = run((raw) =>
    inBoth(raw, (t) => {
      const [one, two] = [hues(raw, t)["navy-1"], hues(raw, t)["navy-2"]];
      hues(raw, t)["navy-1"] = two;
      hues(raw, t)["navy-2"] = one;
    }),
  );
  expect(
    problems,
    "core light color.hue.navy-1: a placed colour (unmarked), whose step by spec.md 4.2's Placement rule is 2 (D-135)",
    "core light color.hue.navy-2: a placed colour (unmarked), whose step by spec.md 4.2's Placement rule is 1 (D-135)",
  );
});

test("a ramp with no placed step cannot be recomputed, and says so (D-136)", () => {
  const problems = run((raw) => inBoth(raw, (t) => {
    for (const [name, token] of Object.entries(hues(raw, t))) if (name.startsWith("gold-")) hues(raw, t)[name] = { ...token, ...mark };
  }));
  expect(problems, "core light ramp gold: no placed colour, so its provisional steps cannot be recomputed (D-136)");
});

test("checkRamps checks one theme file's ramps; a ramp missing a step is left to checkTiers", () => {
  assert.deepEqual(checkRamps(collect(coreFile("light")), { layer: "core", theme: "light" }), []);
  const file = coreFile("dark");
  delete file.color.hue["gold-15"];
  assert.deepEqual(checkRamps(collect(file), { layer: "core", theme: "dark" }), []);
});

test("checkTiers checks one theme file of one layer", () => {
  assert.deepEqual(checkTiers(collect(coreFile("light")), { layer: "core", theme: "light" }), []);
  const pack = collect(financeFile());
  assert.deepEqual(checkTiers(pack, { layer: "finance", theme: "dark", core: collect(coreFile("dark")) }), []);
});

test("the command exits 1 and names the problem on a broken folder, 0 on a sound one", () => {
  const script = join(here, "palette-check.mjs");
  const dir = mkdtempSync(join(tmpdir(), "palette-check-"));
  try {
    const write = (light, dark) => {
      writeFileSync(join(dir, "color.light.tokens.json"), JSON.stringify(light));
      writeFileSync(join(dir, "color.dark.tokens.json"), JSON.stringify(dark));
      writeFileSync(join(dir, "base.tokens.json"), "{}");
    };
    mkdirSync(join(dir, "finance"));
    writeFileSync(join(dir, "finance", "color.light.tokens.json"), JSON.stringify(financeFile()));
    writeFileSync(join(dir, "finance", "color.dark.tokens.json"), JSON.stringify(financeFile()));
    writeFileSync(join(dir, "finance", "base.tokens.json"), "{}");
    writeFileSync(join(dir, "finance", "pack.json"), '{"model": "endorsed"}');
    write(coreFile("light"), coreFile("dark"));
    const good = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
    assert.equal(good.status, 0, good.stdout + good.stderr);
    assert.match(good.stdout, /palette-check: ok/);
    assert.match(good.stdout, /palette-check: known: locked: core none; finance none/, "D-144 (5): the locked families and single slots listed");
    const broken = coreFile("light");
    broken.color.page = { $value: lit(1, 1, 1) };
    write(broken, coreFile("dark"));
    const bad = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /palette-check: core light color\.page: a literal; a role is a reference to a slot/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
