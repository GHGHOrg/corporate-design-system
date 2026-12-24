// The colour tiers' check (iteration 14; intent/intent-cr-09-palette-and-cascade.md outcome 2; spec.md 4.1, 4.2;
// decisions.md D-134, D-136, D-137, D-139). Each theme file of the core and of each pack holds three tiers:
// hues (`<layer>color.hue.*`), literals in closed ramps of exactly 15 steps, `<word>-<n>`, plus the core's white
// and black; slots (`<layer>color.palette.*`), each a reference to a hue, a family's slot n to step n of one ramp,
// the core's paper and ink to white and black; and roles, each a reference to a slot, or to another role along a
// recorded chain, with at most one role hop on any path. The listed literals keep their own alpha, tied to a slot of
// their file by `$extensions.corp.base`; the "none" pair is #000000 at alpha 0 and untied; deprecated colours are
// left to token-check's check 7. Hues and slots are the same in both theme files. A computed step is marked by
// `$extensions.corp.provisional` and its `$description`, and recomputed from its ramp's placed steps by
// scripts/hue-steps.mjs within 1 per 8-bit component; a placed step sits on its step by spec.md 4.2's Placement rule
// (both since step 3). Files are read through token-check's collect() and
// readPacks(), with no second parser (plan/iterations/14-palette-and-cascade.md, section 10 decision 1).
// Built-in modules only.
//
// As a command: node scripts/palette-check.mjs [tokens folder]   (default: tokens/ next to scripts/)
// prints each problem and exits 1 if there is any, else prints what it counted and "palette-check: ok".

import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { readTokens, readPacks } from "./token-check.mjs";
import { PROVISIONAL_TEXT, lStar, placeLs, computeRamp } from "./hue-steps.mjs";

export const STEPS = 15;
export { PROVISIONAL_TEXT };

// The core's listed literals (spec.md 4.2, Literals; D-139): tied to a slot, in both themes; and the "none" pair.
export const TIED_LITERALS = ["color.press", "color.hover", "color.scrim", "shadow.card"];
export const NONE_LITERALS = { light: ["color.bar-line"], dark: ["color.bar-pill"] };

// The recorded role-to-role references (spec.md 4.2, References between roles; D-46, D-103, D-139).
export const CHAINS = {
  "color.icon-action": "color.button-text",
  "color.icon-chevron": "color.text-secondary",
  "color.icon-band": "color.on-band",
  "color.focus-inverse": "color.on-band",
  "finance.color.cash": "color.data-7",
};

// `locked` (D-144): on slots only, only true, on every slot of a family or none, `paper` and `ink` each alone.
const CORP_KEYS = ["base", "provisional", "locked"];
const isReference = (value) => typeof value === "string" && value.startsWith("{") && value.endsWith("}");
const target = (token) => token.value.slice(1, -1);
const prefixOf = (layer) => (layer === "core" ? "color." : `${layer}.color.`);
// A step number has no leading zero: navy-1, never navy-01 (spec.md 4.1: `<word>-<n>`, n from 1 to 15).
const stepOf = (rest) => rest.match(/^([a-z]+)-([1-9]\d*)$/);
const sameColour = (a, b) => String(a.hex).toUpperCase() === String(b.hex).toUpperCase() && JSON.stringify(a.components) === JSON.stringify(b.components);

// One theme file of one layer. For a pack, `core` is the core's file of the same theme: a pack's slot may point to a
// core hue, and its role to a core slot, or to a core role along a recorded chain (D-139).
export function checkTiers(tokens, { layer, theme, core = null }) {
  const problems = [];
  const own = prefixOf(layer);
  const hue = `${own}hue.`;
  const slot = `${own}palette.`;
  const scope = core ? new Map([...core, ...tokens]) : tokens;
  const isHue = (name) => name.startsWith(hue) || (core !== null && name.startsWith("color.hue."));
  const isSlot = (name) => name.startsWith(slot) || (core !== null && name.startsWith("color.palette."));
  const ramps = new Map();
  const families = new Map();
  const tied = layer === "core" ? TIED_LITERALS : [];
  const nones = layer === "core" ? NONE_LITERALS[theme] ?? [] : [];

  for (const [name, token] of tokens) {
    const where = `${layer} ${theme} ${name}`;
    const corp = token.extensions?.corp;
    if (corp && typeof corp === "object") {
      for (const key of Object.keys(corp)) if (!CORP_KEYS.includes(key)) problems.push(`${where}: $extensions.corp holds ${key}; only base, provisional and locked (spec.md 4.1)`);
    }
    const marked = corp && typeof corp === "object" && "provisional" in corp;
    const based = corp && typeof corp === "object" && "base" in corp;
    const lockMark = corp && typeof corp === "object" && "locked" in corp;
    if (lockMark && !name.startsWith(slot)) problems.push(`${where}: carries $extensions.corp.locked; only a slot does (D-144)`);

    if (name.startsWith(hue)) {
      const rest = name.slice(hue.length);
      const step = stepOf(rest);
      const inRamp = step && Number(step[2]) >= 1 && Number(step[2]) <= STEPS;
      if (isReference(token.value)) problems.push(`${where}: a hue is a literal, never a reference (spec.md 4.1, D-134)`);
      if (step && !inRamp) problems.push(`${where}: step ${Number(step[2])} is outside 1 to ${STEPS} (D-134)`);
      else if (inRamp) {
        const word = step[1];
        if (!ramps.has(word)) ramps.set(word, new Set());
        ramps.get(word).add(Number(step[2]));
      } else if (layer === "core" && (rest === "white" || rest === "black")) {
        const v = token.value;
        const want = rest === "white" ? "#FFFFFF" : "#000000";
        if (!v || typeof v !== "object" || String(v.hex).toUpperCase() !== want || (v.alpha !== undefined && v.alpha !== 1)) {
          problems.push(`${where}: white is #FFFFFF and black #000000, opaque (spec.md 4.1)`);
        }
      } else if (layer === "core") problems.push(`${where}: a hue outside a ramp; only color.hue.white and color.hue.black are (D-134)`);
      else problems.push(`${where}: a hue outside a ramp; a pack's hues all sit in ramps (D-134)`);
      if (marked) {
        if (!inRamp) problems.push(`${where}: only a ramp's hue is marked provisional (D-136)`);
        else if (corp.provisional !== true) problems.push(`${where}: $extensions.corp.provisional is ${JSON.stringify(corp.provisional)}, not true (D-136)`);
        else if (token.description !== PROVISIONAL_TEXT) problems.push(`${where}: a provisional step's $description is "${PROVISIONAL_TEXT}" (spec.md 4.2, D-136)`);
      }
      if (based) problems.push(`${where}: carries $extensions.corp.base; only a listed literal does (D-139)`);
      continue;
    }

    if (marked) problems.push(`${where}: only a ramp's hue is marked provisional (D-136)`);

    if (name.startsWith(slot)) {
      const rest = name.slice(slot.length);
      // A family is a word, or a word and numbers (data-1); its slot is the family and a step: data-1-15.
      const named = rest.match(/^([a-z]+(?:-[1-9]\d*)*)-([1-9]\d*)$/);
      const step = named && Number(named[2]) >= 1 && Number(named[2]) <= STEPS ? named : null;
      const single = layer === "core" && (rest === "paper" || rest === "ink");
      if (lockMark && corp.locked !== true) {
        problems.push(`${where}: $extensions.corp.locked is ${JSON.stringify(corp.locked)}, not true${corp.locked === false ? "; a slot not locked carries no locked field" : ""} (D-144)`);
      }
      if (step) {
        const family = step[1];
        if (!families.has(family)) families.set(family, { steps: new Set(), ramps: new Set(), locked: 0 });
        families.get(family).steps.add(Number(step[2]));
        if (lockMark) families.get(family).locked++;
      } else if (!single) {
        problems.push(`${where}: not a slot name (<family>-<n>${layer === "core" ? ", paper or ink" : ""}) (D-134)`);
      }
      if (based) problems.push(`${where}: carries $extensions.corp.base; only a listed literal does (D-139)`);
      if (!isReference(token.value)) {
        problems.push(`${where}: a slot is a reference to a hue, not a literal (D-134)`);
        continue;
      }
      const to = target(token);
      if (!isHue(to)) {
        problems.push(`${where}: refers to ${to}, not a hue; a slot refers to a hue (D-134)`);
        continue;
      }
      if (single) {
        const want = rest === "paper" ? "color.hue.white" : "color.hue.black";
        if (to !== want) problems.push(`${where}: points to ${to}; paper is color.hue.white and ink color.hue.black (D-134)`);
        continue;
      }
      const toStep = stepOf(to.slice(to.lastIndexOf(".") + 1));
      if (step && toStep) {
        families.get(step[1])?.ramps.add(toStep[1]);
        if (Number(toStep[2]) !== Number(step[2])) problems.push(`${where}: points to step ${Number(toStep[2])} of ${toStep[1]}; slot ${Number(step[2])} points to step ${Number(step[2])} (D-134)`);
      } else if (step) {
        problems.push(`${where}: points to ${to}, outside a ramp; slot n points to step n of one ramp (D-134)`);
      }
      continue;
    }

    if (token.type !== "color" && token.type !== "shadow") continue;
    if (token.deprecated !== undefined) continue;

    if (tied.includes(name)) {
      if (isReference(token.value)) {
        problems.push(`${where}: a listed literal keeps its own alpha and stays literal (D-139)`);
        continue;
      }
      if (!based) {
        problems.push(`${where}: a listed literal is tied to its slot by $extensions.corp.base (D-139)`);
        continue;
      }
      const base = corp.base;
      const baseToken = typeof base === "string" && base.startsWith(slot) ? tokens.get(base) : undefined;
      if (!baseToken) {
        problems.push(`${where}: its base ${base} is no slot in this file (D-139)`);
        continue;
      }
      const baseHue = isReference(baseToken.value) ? scope.get(target(baseToken)) : undefined;
      if (!baseHue || isReference(baseHue.value)) continue; // the slot's own problem is reported on the slot
      const colours = token.type === "shadow" ? (Array.isArray(token.value) ? token.value.map((l) => l?.color) : []) : [token.value];
      colours.forEach((c, i) => {
        if (c && typeof c === "object" && !sameColour(c, baseHue.value)) {
          const at = token.type === "shadow" ? `${where} layer ${i + 1}` : where;
          problems.push(`${at}: its colour ${String(c.hex).toUpperCase()} differs from its base ${base}'s ${String(baseHue.value.hex).toUpperCase()} (D-139)`);
        }
      });
      continue;
    }

    if (nones.includes(name)) {
      const v = token.value;
      if (!v || typeof v !== "object" || String(v.hex).toUpperCase() !== "#000000" || v.alpha !== 0) problems.push(`${where}: the "none" literal is #000000 at alpha 0 (spec.md 4.2)`);
      if (based) problems.push(`${where}: the "none" literal carries no base (spec.md 4.2)`);
      continue;
    }

    if (based) problems.push(`${where}: carries $extensions.corp.base; only a listed literal does (D-139)`);
    if (!isReference(token.value)) {
      problems.push(`${where}: a literal; a role is a reference to a slot, except the listed literals (spec.md 4.2, D-139)`);
      continue;
    }
    const to = target(token);
    if (isSlot(to)) continue;
    if (isHue(to)) {
      problems.push(`${where}: refers to the hue ${to}, past its slot (D-139)`);
      continue;
    }
    if (CHAINS[name] !== to) {
      problems.push(`${where}: refers to ${to}, which is no slot; a role refers to another role only along a recorded chain (D-139)`);
      continue;
    }
    const next = scope.get(to);
    if (next && !(isReference(next.value) && isSlot(target(next)))) {
      const onward = isReference(next.value) ? target(next) : "a literal";
      problems.push(`${where}: refers to ${to}, which refers to ${onward} and not to a slot; a path holds at most one role hop (D-139)`);
    }
  }

  for (const [word, found] of ramps) {
    const missing = Array.from({ length: STEPS }, (_, i) => i + 1).filter((n) => !found.has(n));
    if (missing.length) problems.push(`${layer} ${theme} ramp ${word}: step${missing.length > 1 ? "s" : ""} ${missing.join(", ")} missing; a ramp has exactly ${STEPS} steps, 1 to ${STEPS} (D-134)`);
  }
  for (const [family, { steps, ramps: words, locked }] of families) {
    if (locked > 0 && locked < steps.size) problems.push(`${layer} ${theme} slot family ${family}: ${locked} of ${STEPS} slots carry $extensions.corp.locked; a family is locked on every slot or none (D-144)`);
    const missing = Array.from({ length: STEPS }, (_, i) => i + 1).filter((n) => !steps.has(n));
    if (missing.length) problems.push(`${layer} ${theme} slot family ${family}: slot${missing.length > 1 ? "s" : ""} ${missing.join(", ")} missing; a family has the ${STEPS} slots 1 to ${STEPS} (D-134)`);
    if (words.size > 1) problems.push(`${layer} ${theme} slot family ${family}: points to more than one ramp (${[...words].sort().join(", ")}) (D-134)`);
  }
  return problems;
}

// Hues and slots are the same in both theme files (D-134; spec.md 4.1): equal values, extensions (the provisional
// mark) and descriptions, name by name. Which tokens each file holds, and their order, is token-check's check 1.
export function checkThemesAgree(light, dark, layer) {
  const own = prefixOf(layer);
  const problems = [];
  const same = (a, b) => JSON.stringify([a.value, a.extensions ?? null, a.description ?? null]) === JSON.stringify([b.value, b.extensions ?? null, b.description ?? null]);
  for (const [name, token] of light) {
    if (!(name.startsWith(`${own}hue.`) || name.startsWith(`${own}palette.`)) || !dark.has(name)) continue;
    if (!same(token, dark.get(name))) problems.push(`${layer} ${name} differs between light and dark; hues and slots are the same in both theme files (D-134)`);
  }
  return problems;
}

// The two rules that need the colour maths (iteration 14, step 3; scripts/hue-steps.mjs; spec.md 4.2; D-135, D-136),
// on each whole ramp of one theme file (a ramp missing a step, or a step that is no literal colour, is checkTiers'
// problem and is left out here): its placed steps, those not marked provisional, sit on their steps by spec.md 4.2's
// Placement rule; and each provisional step equals the step computed from the placed ones, within 1 per 8-bit
// component, since engines may differ in the last bit.
export function checkRamps(tokens, { layer, theme }) {
  const problems = [];
  const hue = `${prefixOf(layer)}hue.`;
  const ramps = new Map();
  for (const [name, token] of tokens) {
    if (!name.startsWith(hue)) continue;
    const step = stepOf(name.slice(hue.length));
    if (!step || Number(step[2]) > STEPS) continue;
    const v = token.value;
    const ok = v && typeof v === "object" && typeof v.hex === "string" && /^#[0-9A-Fa-f]{6}$/.test(v.hex);
    if (!ramps.has(step[1])) ramps.set(step[1], { steps: new Map(), sound: true });
    const ramp = ramps.get(step[1]);
    if (!ok) ramp.sound = false;
    else ramp.steps.set(Number(step[2]), { name, hex: v.hex.toUpperCase(), marked: token.extensions?.corp?.provisional === true });
  }
  for (const [word, { steps, sound }] of ramps) {
    if (!sound || steps.size !== STEPS) continue;
    const placed = [...steps].filter(([, s]) => !s.marked);
    if (placed.length === 0) {
      problems.push(`${layer} ${theme} ramp ${word}: no placed colour, so its provisional steps cannot be recomputed (D-136)`);
      continue;
    }
    let where;
    try {
      where = placeLs(placed.map(([, s]) => lStar(s.hex)));
    } catch (error) {
      problems.push(`${layer} ${theme} ramp ${word}: ${error.message} (D-135)`);
      continue;
    }
    placed.forEach(([step, s], i) => {
      if (where[i] !== step) problems.push(`${layer} ${theme} ${s.name}: a placed colour (unmarked), whose step by spec.md 4.2's Placement rule is ${where[i]} (D-135)`);
    });
    const computed = computeRamp(new Map(placed.map(([step, s]) => [step, s.hex])));
    for (const [step, s] of steps) {
      if (!s.marked) continue;
      const want = computed[step - 1].hex;
      const off = [1, 3, 5].some((i) => Math.abs(parseInt(s.hex.slice(i, i + 2), 16) - parseInt(want.slice(i, i + 2), 16)) > 1);
      if (off) problems.push(`${layer} ${theme} ${s.name}: ${s.hex} is more than 1 off the computed ${want} in a component (D-136)`);
    }
  }
  return problems;
}

export function checkAll(core, packs = {}) {
  return [
    ...checkTiers(core.light, { layer: "core", theme: "light" }),
    ...checkTiers(core.dark, { layer: "core", theme: "dark" }),
    ...checkThemesAgree(core.light, core.dark, "core"),
    ...checkRamps(core.light, { layer: "core", theme: "light" }),
    ...checkRamps(core.dark, { layer: "core", theme: "dark" }),
    ...Object.entries(packs).flatMap(([name, pack]) => [
      ...checkTiers(pack.light, { layer: name, theme: "light", core: core.light }),
      ...checkTiers(pack.dark, { layer: name, theme: "dark", core: core.dark }),
      ...checkThemesAgree(pack.light, pack.dark, name),
      ...checkRamps(pack.light, { layer: name, theme: "light" }),
      ...checkRamps(pack.dark, { layer: name, theme: "dark" }),
    ]),
  ];
}

// D-144 (5): the families and single slots a layer's file locks, each family once (every slot carries the mark).
export function lockedItems(tokens, layer) {
  const slot = `${prefixOf(layer)}palette.`;
  const items = [];
  for (const [name, token] of tokens) {
    if (!name.startsWith(slot) || token.extensions?.corp?.locked !== true) continue;
    const rest = name.slice(slot.length);
    const family = rest.match(/^(.+)-([1-9]\d*)$/);
    const item = family ? family[1] : rest;
    if (!items.includes(item)) items.push(item);
  }
  return items;
}

// What the command reports as known, per layer: its hues (and how many are provisional), slots and roles.
function counts(tokens, layer) {
  const own = prefixOf(layer);
  let hues = 0, provisional = 0, slots = 0, roles = 0;
  for (const [name, token] of tokens) {
    if (name.startsWith(`${own}hue.`)) {
      hues++;
      if (token.extensions?.corp?.provisional === true) provisional++;
    } else if (name.startsWith(`${own}palette.`)) slots++;
    else if (token.type === "color" && token.deprecated === undefined) roles++;
  }
  return `${layer}: ${hues} hues (${provisional} provisional), ${slots} slots, ${roles} roles`;
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "tokens");
  const core = readTokens(dir);
  const packs = readPacks(dir);
  const problems = checkAll(core, packs);
  for (const problem of problems) console.log(`palette-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log(`palette-check: known: ${[counts(core.light, "core"), ...Object.entries(packs).map(([n, p]) => counts(p.light, n))].join("; ")}`);
  const locks = [["core", lockedItems(core.light, "core")], ...Object.entries(packs).map(([n, p]) => [n, lockedItems(p.light, n)])];
  console.log(`palette-check: known: locked: ${locks.map(([n, items]) => `${n} ${items.length ? items.join(", ") : "none"}`).join("; ")}`);
  console.log("palette-check: ok");
}
