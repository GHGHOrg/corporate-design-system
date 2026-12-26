// The hue steps (iteration 14, step 3; spec.md 4.2, The grid, Placement, Computed steps, Provisional;
// decisions.md D-135, D-136, D-137). One CIE L* grid for every ramp, taken from navy's 13 colours and the midpoints
// of its two widest gaps; today's colours placed on it by spec.md 4.2's Placement rule; every other step computed:
// between two placed colours, OKLCH hue (the shorter arc) and chroma interpolated linearly in the step's L*; beyond
// the outermost, the hue held and the chroma falling linearly to nothing at L* 100 and L* 0; OK lightness found by
// bisection, a fixed number of rounds, until the colour's CIE L* is the step's; a colour outside sRGB has its
// chroma lowered by bisection and is searched again; the result rounded to 8 bits. OKLCH is the method's space only:
// stored colours stay sRGB, the grid CIE L*. scripts/palette-check.mjs recomputes each provisional step with it,
// allowing 1 per 8-bit component, since engines may differ in the last bit.
// The conversions are the standard ones (sRGB of IEC 61966-2-1 with D65; CIE L* from Y; Björn Ottosson's OKLab),
// written from memory and tested by round trips and known values (scripts/hue-steps.test.mjs). Built-in modules only.
//
// As a command: node scripts/hue-steps.mjs core|finance
// prints the layer's `hue` and `palette` group lines in the token files' one-token-per-line layout, and writes
// nothing (plan/iterations/14-palette-and-cascade.md, section 10 decision 2).

import { resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";

export const PROVISIONAL_TEXT = "Provisional: computed (spec.md 4.2); replaced when its brand or pack owner approves a value";
export const LIGHTNESS_ROUNDS = 60;
export const CHROMA_ROUNDS = 50;
const EPSILON = 1e-9;

// sRGB, D65: hex to linear light and back (8 bits, halves up, clamped to 0..1).
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
export const hexToLinear = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
export const linearToHex = (rgb) => `#${rgb.map((c) => Math.round(Math.min(1, Math.max(0, toGamma(c))) * 255).toString(16).toUpperCase().padStart(2, "0")).join("")}`;
const inGamut = (rgb) => rgb.every((c) => c >= -EPSILON && c <= 1 + EPSILON);

// CIE L*, from the luminance Y alone (white Y = 1).
export function lStarOfLinear([r, g, b]) {
  const Y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const f = Y > 216 / 24389 ? Math.cbrt(Y) : ((24389 / 27) * Y + 16) / 116;
  return 116 * f - 16;
}
export const lStar = (hex) => lStarOfLinear(hexToLinear(hex));

// OKLab and OKLCH (Björn Ottosson, 2020).
export function oklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
export function oklch(hex) {
  const [L, a, b] = oklab(hexToLinear(hex));
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}
const cartesian = (L, C, h) => [L, C * Math.cos((h * Math.PI) / 180), C * Math.sin((h * Math.PI) / 180)];
export const lStarOfOklch = (L, C, h) => lStarOfLinear(fromOklab(cartesian(L, C, h)));
const hueBetween = (h1, h2, t) => (h1 + ((((h2 - h1 + 540) % 360) - 180) * t) + 360) % 360;

// The placed colours (spec.md 4.2, the placement table), lightest first; navy's 13 make the grid (D-07, D-08).
export const NAVY = ["#EBF0F8", "#E6ECF5", "#DFE7F6", "#B0C4E8", "#8AABC5", "#6291B9", "#376A9E", "#295C85", "#1C4F6C", "#153D5A", "#0E2B47", "#0A1A36", "#050D1C"];
export const PLACED = {
  core: {
    navy: NAVY,
    gold: ["#E0BC4A", "#C9A227"],
    bronze: ["#B7A182", "#7F5714"], // re-placed 2026-12-24 for the finance pack's error (D-151); was #E2BF8D, #7A541F
    indigo: ["#9FA8DA", "#3949AB"],
    orange: ["#FFB74D", "#A04F00"],
    purple: ["#CE93D8", "#7B1FA2"],
    blue: ["#81D4FA", "#01579B"],
    brown: ["#BCAAA4", "#6D4C41"],
    lime: ["#DCE775", "#5D6B00"],
    teal: ["#4DD0E1", "#00696F"],
    // The status ramps (D-150): each placed at its two roles' steps, light and dark.
    crimson: ["#B71824", "#FC928A"],
    amber: ["#A5721B", "#BA7F14"],
    emerald: ["#558D57", "#57A45B"],
    azure: ["#317FFF", "#73B1FF"],
    // The group brand team's five ramps (D-157): all 15 steps chosen, as intent-cr-10 section 2 lists them, never recomputed.
    coolgrey: ["#EEF0F2", "#EAECEE", "#E4E7EA", "#D1D5DB", "#C7CCD3", "#A3A7AD", "#898D91", "#777A7E", "#65676B", "#56585B", "#494B4D", "#393A3C", "#292A2B", "#1A1B1B", "#0D0D0D"],
    violetgrey: ["#EFEFF3", "#E9E9EE", "#E6E6EB", "#D4D4D9", "#C3C3C7", "#A7A7AA", "#8C8C8F", "#79797C", "#676769", "#58585A", "#4A4A4C", "#3A3A3B", "#2A2A2A", "#1B1B1B", "#0D0D0D"],
    softgrey: ["#F1F3F5", "#EAECEE", "#E5E7E9", "#D3D5D7", "#C2C3C5", "#A6A7A8", "#8B8C8E", "#797A7B", "#666768", "#585859", "#4A4A4B", "#3A3A3A", "#292A2A", "#1A1B1B", "#0D0D0D"],
    garnet: ["#FBF0F1", "#F8E8E9", "#F6E1E3", "#F2D2D5", "#EAB5BA", "#E1979E", "#D46A74", "#CC4D59", "#C32F3D", "#A32B35", "#88272E", "#692225", "#491B1C", "#2C1414", "#130B0B"],
    cerulean: ["#F0F4F8", "#E5EDF2", "#E1EAF0", "#C3D5E2", "#B4CADB", "#86AAC5", "#6895B6", "#4A80A8", "#2C6B99", "#285C83", "#244E6E", "#1E3D54", "#182C3B", "#121C24", "#0A0D10"],
  },
  finance: {
    green: ["#8FE08A", "#7FD47A", "#1B6B1F"],
    red: ["#FFC2BB", "#FFB4AB", "#B3261E"],
    // The finance pack's status ramps (D-151), the targets of its re-pointed success and info families.
    iris: ["#8B45FA", "#6E7CFD"],
    steelblue: ["#5185C7", "#73B1FF"],
  },
};

// The slot families and the ramp each points to (spec.md 4.2, Slot families; D-135, D-137).
export const FAMILIES = {
  core: [
    ["primary", "navy"], ["neutral", "softgrey"], ["action", "gold"], ["error", "crimson"], // neutral: D-158
    ["warning", "amber"], ["success", "emerald"], ["info", "azure"], // D-150
    ["data-1", "indigo"], ["data-2", "orange"], ["data-3", "purple"], ["data-4", "blue"], ["data-5", "brown"], ["data-6", "lime"], ["data-7", "teal"],
  ],
  finance: [["gain", "green"], ["loss", "red"]],
};

// The grid: navy's L*, lightest first, with the midpoint of each of its two widest gaps inserted (exact values;
// spec.md 4.2 lists them rounded).
export const GRID = (() => {
  const Ls = NAVY.map(lStar).sort((a, b) => b - a);
  const widest = Ls.slice(1).map((L, i) => ({ i, gap: Ls[i] - L })).sort((a, b) => b.gap - a.gap).slice(0, 2).map((g) => g.i);
  const grid = [];
  Ls.forEach((L, i) => {
    grid.push(L);
    if (widest.includes(i)) grid.push((L + Ls[i + 1]) / 2);
  });
  return grid;
})();

// spec.md 4.2's Placement rule, on L* values: each on the step whose L* is nearest; exactly halfway, the lighter;
// two on one step, the one further off takes the nearest free step on its own side (lighter if its L* is above the
// step's, darker if below). Returns each value's step, in the order given; throws where the rule says nothing.
export function placeLs(Ls) {
  const nearest = (L) => {
    let best = 0;
    for (let i = 1; i < GRID.length; i++) if (Math.abs(GRID[i] - L) < Math.abs(GRID[best] - L) - EPSILON) best = i;
    return best + 1;
  };
  const steps = Ls.map(nearest);
  const distance = (i) => Math.abs(Ls[i] - GRID[steps[i] - 1]);
  const movers = [];
  for (const step of new Set(steps)) {
    const sharing = steps.map((s, i) => (s === step ? i : -1)).filter((i) => i >= 0).sort((a, b) => distance(a) - distance(b));
    if (sharing.length < 2) continue;
    if (Math.abs(distance(sharing[0]) - distance(sharing[1])) <= EPSILON) throw new Error(`two colours are equally far from step ${step}; spec.md 4.2's Placement rule does not say which moves`);
    movers.push(...sharing.slice(1));
  }
  const taken = new Set(steps.filter((_, i) => !movers.includes(i)));
  for (const i of movers.sort((a, b) => distance(a) - distance(b))) {
    const lighter = Ls[i] > GRID[steps[i] - 1];
    let s = steps[i];
    do s += lighter ? -1 : 1;
    while (s >= 1 && s <= GRID.length && taken.has(s));
    if (s < 1 || s > GRID.length) throw new Error(`no free step on the ${lighter ? "lighter" : "darker"} side of step ${steps[i]}`);
    steps[i] = s;
    taken.add(s);
  }
  return steps;
}

// The same rule on colours: a Map of step -> hex, in step order.
export function place(hexes) {
  const steps = placeLs(hexes.map(lStar));
  return new Map(hexes.map((hex, i) => [steps[i], hex]).sort((a, b) => a[0] - b[0]));
}

// A ramp's 15 steps from its placed colours (a Map of step -> hex): each { step, hex, provisional, searches }, where
// searches holds each chroma and hue the lightness search ran with (the first, then the lowered one if any).
export function computeRamp(placed) {
  if (placed.size === 0) throw new Error("a ramp needs at least one placed colour");
  const anchors = [...placed]
    .map(([step, hex]) => {
      const [, C, h] = oklch(hex);
      return { step, L: lStar(hex), C, h };
    })
    .sort((a, b) => a.step - b.step);
  const first = anchors[0];
  const last = anchors.at(-1);
  return GRID.map((target, i) => {
    const step = i + 1;
    if (placed.has(step)) return { step, hex: placed.get(step), provisional: false, searches: [] };
    let C, h;
    if (step < first.step) [C, h] = [(first.C * (100 - target)) / (100 - first.L), first.h];
    else if (step > last.step) [C, h] = [(last.C * target) / last.L, last.h];
    else {
      const k = anchors.findIndex((a) => a.step > step);
      const [a, b] = [anchors[k - 1], anchors[k]];
      const t = (a.L - target) / (a.L - b.L);
      [C, h] = [a.C + (b.C - a.C) * t, hueBetween(a.h, b.h, t)];
    }
    const lightness = (chroma) => {
      let [lo, hi] = [0, 1];
      for (let n = 0; n < LIGHTNESS_ROUNDS; n++) {
        const mid = (lo + hi) / 2;
        if (lStarOfOklch(mid, chroma, h) < target) lo = mid;
        else hi = mid;
      }
      return fromOklab(cartesian((lo + hi) / 2, chroma, h));
    };
    const searches = [{ C, h }];
    let rgb = lightness(C);
    if (!inGamut(rgb)) {
      let [lo, hi] = [0, C];
      for (let n = 0; n < CHROMA_ROUNDS; n++) {
        const mid = (lo + hi) / 2;
        if (inGamut(lightness(mid))) lo = mid;
        else hi = mid;
      }
      searches.push({ C: lo, h });
      rgb = lightness(lo);
    }
    return { step, hex: linearToHex(rgb), provisional: true, searches };
  });
}

// A colour's components as the token files write them: hex / 255 to 4 decimals, trailing zeros dropped, whole
// numbers as 1.0 and 0.0.
export function componentsText(hex) {
  const parts = [1, 3, 5].map((i) => {
    const x = Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 10000) / 10000;
    return Number.isInteger(x) ? x.toFixed(1) : String(x);
  });
  return `[${parts.join(", ")}]`;
}

const hueLine = (pad, name, hex, provisional) =>
  `${pad}"${name}": { "$value": { "colorSpace": "srgb", "components": ${componentsText(hex)}, "hex": "${hex}" }${provisional ? `, "$description": "${PROVISIONAL_TEXT}", "$extensions": { "corp": { "provisional": true } }` : ""} },`;
const lastWithoutComma = (lines) => [...lines.slice(0, -1), lines.at(-1).replace(/,$/, "")];

// A layer's `hue` and `palette` groups, one line per token, in the token files' layout: the core's under `color`
// (groups at 4 spaces, tokens at 6), a pack's under `<pack>.color` (6 and 8). Each group ends "}," since the roles
// follow it.
export function groupLines(layer) {
  if (!PLACED[layer]) throw new Error(`no placed colours for the layer ${layer}`);
  const pad = " ".repeat(layer === "core" ? 4 : 6);
  const inner = `${pad}  `;
  const prefix = layer === "core" ? "color.hue." : `${layer}.color.hue.`;
  const hues = [];
  for (const [ramp, colours] of Object.entries(PLACED[layer])) {
    for (const s of computeRamp(place(colours))) hues.push(hueLine(inner, `${ramp}-${s.step}`, s.hex, s.provisional));
  }
  if (layer === "core") hues.push(hueLine(inner, "white", "#FFFFFF", false), hueLine(inner, "black", "#000000", false));
  const slots = [];
  for (const [family, ramp] of FAMILIES[layer]) {
    for (let n = 1; n <= GRID.length; n++) slots.push(`${inner}"${family}-${n}": { "$value": "{${prefix}${ramp}-${n}}" },`);
  }
  if (layer === "core") slots.push(`${inner}"paper": { "$value": "{color.hue.white}" },`, `${inner}"ink": { "$value": "{color.hue.black}" },`);
  return [`${pad}"hue": {`, ...lastWithoutComma(hues), `${pad}},`, `${pad}"palette": {`, ...lastWithoutComma(slots), `${pad}},`];
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const layer = process.argv[2];
  if (!PLACED[layer]) {
    console.log("usage: node scripts/hue-steps.mjs core|finance");
    process.exit(1);
  }
  console.log(groupLines(layer).join("\n"));
}
