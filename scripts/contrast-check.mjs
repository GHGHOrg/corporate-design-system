// The design system's contrast check (spec.md section 3, rules 6 and 14; decisions.md D-57, D-63, D-80, D-82, D-98;
// intent-cr-01; plan/open-items.md OI-1). Tests every pair scripts/contrast-pairs.json lists against WCAG 2.2's
// contrast ratio, with the colours read from the token files by name, so a pair follows its tokens. A foreground
// drawn at an opacity (its own alpha times the pair's opacity) is blended over its background in sRGB first, as
// browsers draw it. A pack's colour is named in full (finance.color.gain) and measured on the core's surfaces
// (iteration 08). A translucent colour that passes is measured again with its alpha rounded to 8 bits, as Android's
// #AARRGGBB holds it (iteration 12, D-131; the rounding is scripts/token-layers.mjs's alphaByte(), which the Android
// generator uses too), so one that
// passes exactly but not once rounded fails. Since iteration 14, every pair is measured again on each pack's core copy
// (D-138). Since iteration 16 a pair may lie on a translucent layer over its background, such as a pressed row's
// (D-202, D-214), or on several, the first undermost (D-215: the pale current row under a hover or a press): they are
// blended first, and each layer's alpha is rounded in the second measurement too. Since iteration 17 a layer may take
// its alpha a number of times over, its `times` (D-219: twice, on the dark summary card).
// Built-in modules only, no packages.
//
// As a command: node scripts/contrast-check.mjs [tokens folder] [pairs file]
// prints each problem and exits 1 if there is any, else prints the known items (accepted exceptions, pairs waiting
// for a planned token), then "contrast-check: ok", and exits 0.

import { readFileSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { readTokens, readPacks, resolveToken } from "./token-check.mjs";
import { alphaByte, coreThrough } from "./token-layers.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const list = (x) => (Array.isArray(x) ? x : [x]);

// WCAG 2.x relative luminance of an sRGB colour given as components 0..1.
export function luminance([r, g, b]) {
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function ratio(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

// The foreground at alpha a over an opaque background, blended per component in sRGB.
export const blend = (fg, bg, a) => fg.map((c, i) => c * a + bg[i] * (1 - a));

// A colour token's full name: a core colour by its short name ("card" is color.card), a pack's colour in full
// ("finance.color.gain"; iteration 08, D-52).
export const fullName = (name) => (name.includes(".") ? name : `color.${name}`);

// A colour token's components and alpha in one theme, or an error text.
export function colourOf(tokens, name) {
  const { token, error } = resolveToken(tokens, fullName(name));
  if (error) return { error };
  if (token.type !== "color" || typeof token.value !== "object") return { error: `${fullName(name)} is not a colour` };
  return { components: token.value.components, alpha: token.value.alpha ?? 1 };
}

// A pair's layer in one theme: "press", a translucent colour token, or { colour, alpha }, one token's colour at another's
// alpha (D-214: on-chip-on at press's), with `times` that alpha so many times over (D-219: bar at twice press's).
// Returns { components, alpha, from }, from saying whose alpha it is, or an error.
function layerOf(tokens, layer) {
  const token = typeof layer === "string" ? layer : layer.alpha;
  const colour = colourOf(tokens, typeof layer === "string" ? layer : layer.colour);
  const own = colourOf(tokens, token);
  if (colour.error || own.error) return { error: colour.error ?? own.error };
  if (own.alpha >= 1) return { error: `${token} is not translucent, so it is a surface and no layer` };
  if (layer.times === undefined) return { components: colour.components, alpha: own.alpha, from: `${token}'s` };
  if (!Number.isFinite(layer.times) || layer.times <= 0) return { error: `a layer's times must be a number above 0, not ${JSON.stringify(layer.times)}` };
  const from = `${layer.times} times ${token}'s`;
  if (own.alpha * layer.times >= 1) return { error: `${from} alpha is 1 or more, so it is a surface and no layer` };
  return { components: colour.components, alpha: own.alpha * layer.times, from };
}
const layerName = (layer) => (typeof layer === "string" ? layer : `${layer.colour} at ${layer.times === undefined ? "" : `${layer.times} times `}${layer.alpha}'s alpha`);
// A pair's layers from the undermost up: none, one, or a list.
const layersOf = (t) => (t.layer === undefined ? [] : list(t.layer));

// Every single test the pairs file asks for: one foreground on one background in one theme.
export function expand(pairs) {
  return pairs.flatMap((p) => list(p.fg).flatMap((fg) => list(p.bg).flatMap((bg) => list(p.themes).map((theme) => ({ ...p, fg, bg, theme })))));
}

// Runs every test. Returns { problems, known, results } where results hold each measured ratio and, for a pair on a
// layer, `change`: the ratio of the surface with its uppermost layer to the surface without that one.
export function checkPairs(themes, pairs) {
  const problems = [];
  const known = [];
  const results = [];
  for (const t of expand(pairs)) {
    const at = t.opacity !== undefined ? ` at ${t.opacity}` : "";
    const what = `${t.theme} ${t.fg}${at} on ${layersOf(t).map((layer) => `${layerName(layer)} over `).reverse().join("")}${t.bg}`;
    const tokens = themes[t.theme];
    if (!tokens) {
      problems.push(`${what}: no theme ${t.theme}`);
      continue;
    }
    let fgName = t.fg;
    if (t.planned && !tokens.has(fullName(t.fg))) {
      if (t.today && tokens.has(fullName(t.today))) fgName = t.today;
      else {
        known.push(`${what}: skipped, ${t.fg} comes at ${t.planned}`);
        continue;
      }
    }
    const fg = colourOf(tokens, fgName);
    const bg = colourOf(tokens, t.bg);
    const layers = layersOf(t).map((layer) => layerOf(tokens, layer));
    const empty = Array.isArray(t.layer) && layers.length === 0 ? "its list of layers is empty" : undefined;
    const error = empty ?? fg.error ?? bg.error ?? layers.find((layer) => layer.error)?.error ?? (bg.alpha < 1 ? `${t.bg} is translucent, so it is a layer and no surface` : undefined);
    if (error) {
      problems.push(`${what}: ${error}`);
      continue;
    }
    // The pair with each alpha as given: the colours' own, or as Android holds them.
    const exact = (alpha) => alpha;
    const inBits = (alpha) => alphaByte(alpha) / 255;
    const under = (held, of = layers) => of.reduce((below, layer) => blend(layer.components, below, held(layer.alpha)), bg.components);
    const measure = (held) => ratio(blend(fg.components, under(held), held(fg.alpha) * (t.opacity ?? 1)), under(held));
    const value = measure(exact);
    const shown = `${what}${fgName !== t.fg ? ` (as ${fgName} until ${t.planned})` : ""}`;
    results.push({ ...t, ratio: value, ...(layers.length > 0 ? { change: ratio(under(exact), under(exact, layers.slice(0, -1))) } : {}) });
    if (value >= t.min) {
      // D-131: on Android the colour's own alpha is held in 8 bits, round(alpha × 255); measured again with it.
      const held = [...(fg.alpha < 1 ? [["its", fg.alpha]] : []), ...new Map(layers.map((layer) => [layer.from, layer.alpha]))];
      if (held.length === 0) continue;
      const rounded = measure(inBits);
      if (rounded >= t.min) continue;
      const hex = (alpha) => alphaByte(alpha).toString(16).toUpperCase().padStart(2, "0");
      const text = `${shown}: ${rounded.toFixed(2)}:1 with ${held.map(([whose, alpha]) => `${whose} alpha ${alpha} rounded to Android's ${alphaByte(alpha)}/255 (#${hex(alpha)})`).join(" and ")}`;
      if (t.exception) known.push(`${text}, below ${t.min}:1, accepted (${t.exception})`);
      else problems.push(`${text}, needs ${t.min}:1 (D-131)`);
      continue;
    }
    if (t.exception) known.push(`${shown}: ${value.toFixed(2)}:1, below ${t.min}:1, accepted (${t.exception})`);
    else problems.push(`${shown}: ${value.toFixed(2)}:1, needs ${t.min}:1 (${t.source})`);
  }
  return { problems, known, results };
}

export const readPairs = (path) => JSON.parse(readFileSync(path, "utf8")).pairs;

// Each theme holds the core's colours and every pack's, so a pack's pair is measured on the core's surfaces. Since
// iteration 14 (D-138; spec.md 4.7), every pair is measured again on each pack's core copy, the core seen through the
// pack's palette file (scripts/token-layers.mjs's coreThrough()); its problems and known items are named for it.
// Returns { problems, known, results, copies: [{ pack, results }] }.
export function checkAll(tokensDir, pairsPath) {
  const core = readTokens(tokensDir);
  const packs = readPacks(tokensDir);
  const pairs = readPairs(pairsPath);
  const withPacks = (coreTheme, theme) => new Map([...coreTheme, ...Object.values(packs).flatMap((p) => [...p[theme]])]);
  const own = checkPairs({ light: withPacks(core.light, "light"), dark: withPacks(core.dark, "dark") }, pairs);
  const copies = [];
  for (const [pack, tokens] of Object.entries(packs)) {
    const seen = (theme) => withPacks(coreThrough(core, tokens, theme), theme);
    const copy = checkPairs({ light: seen("light"), dark: seen("dark") }, pairs);
    const named = (text) => `the ${pack} pack's core copy: ${text}`;
    own.problems.push(...copy.problems.map(named));
    own.known.push(...copy.known.map(named));
    copies.push({ pack, results: copy.results });
  }
  return { ...own, copies };
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const tokensDir = process.argv[2] ?? join(here, "..", "tokens");
  const pairsPath = process.argv[3] ?? join(here, "contrast-pairs.json");
  const { problems, known, results, copies } = checkAll(tokensDir, pairsPath);
  for (const problem of problems) console.log(`contrast-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  for (const item of known) console.log(`contrast-check: known: ${item}`);
  const again = copies.map((c) => `; ${c.results.length} again on the ${c.pack} pack's core copy`).join("");
  console.log(`contrast-check: ok (${results.length} pairs measured${again})`);
}
