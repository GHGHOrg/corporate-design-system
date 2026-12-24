// Telling the status colours apart (iteration 13, step 5; spec.md 4.2, Telling colours apart; decisions.md D-149,
// D-150). Each colour's hex is decoded to linear sRGB and seen four ways: as it is, and simulated for protanopia and
// deuteranopia (Viénot, Brettel and Mollon 1999, one 3×3 matrix each in linear sRGB) and tritanopia (Brettel, Viénot
// and Mollon 1997, two 3×3 matrices chosen by the sign against a separation normal), at full dichromacy. Each result
// is clipped to [0, 1], taken to XYZ (IEC 61966-2-1, D65) and to CIELAB D65, and each pair's difference is CIEDE2000
// with kL = kC = kH = 1. The floor is 10 (D-149): status against status and against the keep-apart list in all four
// ways, with no exceptions; status against the data colours and the pack's own colours as seen normally, a close pair
// passing only by the owner's recorded exception, the simulated values reported. The pairs are measured in each theme
// for the core and for each pack's core copy against its own roles. As a command it prints each problem and exits 1,
// else prints its known items (each status pair under 11, D-150) and "distinct-check: ok".
//
// The matrices are copied from libDaltonLens.c (raw.githubusercontent.com/DaltonLens/libDaltonLens/master/
// libDaltonLens.c, 13,155 bytes, SHA-256 6503e903876280e66e3fbaae983c0f647da502d1c555ac200e32cb04e2905999, the
// Unlicense; D-149), fetched again 2026-12-24 and its SHA-256 compared: the Viénot protan and deutan matrices (lines
// 228 to 237) and Brettel's tritan parameters (lines 139 to 151), which D-149 records as re-derived within 0.000005.

import { resolve as resolvePath, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readLayers, readCopies, resolveValue } from "./token-layers.mjs";

export const WAYS = ["normal", "protan", "deutan", "tritan"];
export const FLOOR = 10;
export const CLOSE = 11; // pairs under this are reported as close to the floor (D-150)
export const STATUS = ["color.error", "color.status-warning", "color.status-success", "color.status-info"];
export const KEEP_APART = ["color.text", "color.text-secondary", "color.icon-action", "color.link"];
export const DATA = Array.from({ length: 7 }, (_, i) => `color.data-${i + 1}`);
export const PACK_OWN = { finance: ["finance.color.gain", "finance.color.loss"] };
// The owner's recorded exceptions for data and pack pairs, each { label, theme, a, b, reason } (D-149); none today.
export const EXCEPTIONS = [];

const VIENOT_PROTAN = [[0.11238, 0.88762, 0.0], [0.11238, 0.88762, -0.0], [0.00401, -0.00401, 1.0]];
const VIENOT_DEUTAN = [[0.29275, 0.70725, 0.0], [0.29275, 0.70725, -0.0], [-0.02234, 0.02234, 1.0]];
const BRETTEL_TRITAN_1 = [[1.01277, 0.13548, -0.14826], [-0.01243, 0.86812, 0.14431], [0.07589, 0.805, 0.11911]];
const BRETTEL_TRITAN_2 = [[0.93678, 0.18979, -0.12657], [0.06154, 0.81526, 0.1232], [-0.37562, 1.12767, 0.24796]];
const BRETTEL_TRITAN_NORMAL = [0.03901, -0.02788, -0.01113];

const times = (m, v) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clip = (v) => v.map((x) => Math.min(1, Math.max(0, x)));
const SIMULATE = {
  normal: (v) => v,
  protan: (v) => clip(times(VIENOT_PROTAN, v)),
  deutan: (v) => clip(times(VIENOT_DEUTAN, v)),
  tritan: (v) => clip(times(dot(v, BRETTEL_TRITAN_NORMAL) >= 0 ? BRETTEL_TRITAN_1 : BRETTEL_TRITAN_2, v)),
};

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const linearOf = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
// IEC 61966-2-1 (sRGB) linear RGB to XYZ, D65; CIELAB with D65's white.
const XYZ_OF_RGB = [[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]];
const D65 = [0.95047, 1.0, 1.08883];

export function labOf(hex, way) {
  const xyz = times(XYZ_OF_RGB, SIMULATE[way](linearOf(hex))).map((v, k) => v / D65[k]);
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  const [fx, fy, fz] = xyz.map(f);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

// CIEDE2000, kL = kC = kH = 1 (Sharma, Wu and Dalal, Color Res. Appl. 30(1), 2005).
export function deltaE00([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cb = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);
  const hueOf = (a, b) => (a === 0 && b === 0 ? 0 : (Math.atan2(b, a) * deg + 360) % 360);
  const h1p = hueOf(a1p, b1);
  const h2p = hueOf(a2p, b2);
  const dLp = L2 - L1;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    dhp = h2p - h1p;
    if (dhp > 180) dhp -= 360;
    else if (dhp < -180) dhp += 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad);
  const Lbp = (L1 + L2) / 2;
  const Cbp = (C1p + C2p) / 2;
  let hbp = h1p + h2p;
  if (C1p * C2p !== 0) hbp = Math.abs(h1p - h2p) <= 180 ? hbp / 2 : hbp < 360 ? (hbp + 360) / 2 : (hbp - 360) / 2;
  const T = 1 - 0.17 * Math.cos((hbp - 30) * rad) + 0.24 * Math.cos(2 * hbp * rad) + 0.32 * Math.cos((3 * hbp + 6) * rad) - 0.2 * Math.cos((4 * hbp - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hbp - 275) / 25) ** 2));
  const RC = 2 * Math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7));
  const SL = 1 + (0.015 * (Lbp - 50) ** 2) / Math.sqrt(20 + (Lbp - 50) ** 2);
  const SC = 1 + 0.045 * Cbp;
  const SH = 1 + 0.015 * Cbp * T;
  const RT = -Math.sin(2 * dTheta * rad) * RC;
  return Math.sqrt((dLp / SL) ** 2 + (dCp / SC) ** 2 + (dHp / SH) ** 2 + RT * (dCp / SC) * (dHp / SH));
}

// A pair's difference in each way of seeing.
export function measure(hexA, hexB) {
  return Object.fromEntries(WAYS.map((way) => [way, deltaE00(labOf(hexA, way), labOf(hexB, way))]));
}

// A pair judged against the floor. `every`: all four ways count (status against status, and against the keep-apart
// list); else only as seen normally counts, and a recorded exception lets a close pair pass, reported as known.
// `lowest` is the pair's value that the floor is judged on, and its way of seeing (step 13, plan section 12, finding 1).
export function judge({ label, theme, a, b, values, every, exceptions = EXCEPTIONS }) {
  const at = `${label} ${theme}`;
  const problems = [];
  const known = [];
  if (every) {
    const [way, value] = WAYS.map((w) => [w, values[w]]).reduce((low, next) => (next[1] < low[1] ? next : low));
    if (value < FLOOR) problems.push(`${at}: ${a} vs ${b} is ${value.toFixed(2)} in ${way}, under the floor of ${FLOOR} (D-149)`);
    else if (value < CLOSE) known.push(`${at}: ${a} vs ${b} ${value.toFixed(2)} in ${way}, under ${CLOSE}, close to the floor (D-150)`);
    return { problems, known, lowest: { label, theme, a, b, value, way, every: true } };
  }
  if (values.normal < FLOOR) {
    const exception = exceptions.find((e) => e.label === label && e.theme === theme && e.a === a && e.b === b);
    if (exception) known.push(`${at}: ${a} vs ${b} ${values.normal.toFixed(2)} as seen normally, an exception: ${exception.reason} (D-149)`);
    else problems.push(`${at}: ${a} vs ${b} is ${values.normal.toFixed(2)} as seen normally, under the floor of ${FLOOR}, and no exception is recorded (D-149)`);
  }
  return { problems, known, lowest: { label, theme, a, b, value: values.normal, way: "normal", every: false } };
}

// The --lowest flag's line for one pair; worded apart from the known items, so their "close to the floor" count holds.
export const lowestLine = (p) => `${p.label} ${p.theme}: ${p.a} vs ${p.b} ${p.value.toFixed(2)} ${p.every ? `in ${p.way} (all four ways)` : "as seen normally"}`;

// One set of colours (a layer's resolved roles in one theme): the four status colours against each other, the
// keep-apart list, the data colours and the pack's own colours.
function checkSet(label, theme, colourOf, own) {
  const problems = [];
  const known = [];
  const pairs = [];
  const missing = [...STATUS, ...KEEP_APART, ...DATA, ...own].filter((name) => colourOf(name) === null);
  if (missing.length) return { problems: missing.map((name) => `${label} ${theme}: ${name} does not resolve to a colour (D-149)`), known, pairs };
  const add = (r) => { problems.push(...r.problems); known.push(...r.known); pairs.push(r.lowest); };
  for (let i = 0; i < STATUS.length; i++) {
    for (let j = i + 1; j < STATUS.length; j++) add(judge({ label, theme, a: STATUS[i], b: STATUS[j], values: measure(colourOf(STATUS[i]), colourOf(STATUS[j])), every: true }));
    for (const other of KEEP_APART) add(judge({ label, theme, a: STATUS[i], b: other, values: measure(colourOf(STATUS[i]), colourOf(other)), every: true }));
    for (const other of [...DATA, ...own]) add(judge({ label, theme, a: STATUS[i], b: other, values: measure(colourOf(STATUS[i]), colourOf(other)), every: false }));
  }
  return { problems, known, pairs };
}

const colourIn = (scope) => (name) => {
  if (!scope.has(name)) return null;
  try {
    const value = resolveValue(scope, name);
    return value && typeof value === "object" && typeof value.hex === "string" ? value.hex.toUpperCase() : null;
  } catch {
    return null;
  }
};

// The core in each theme, and each pack's core copy in each theme against its own roles. `pairs`: every pair's
// lowest value and way (judge's `lowest`), in the order measured.
export function checkAll(dir) {
  const problems = [];
  const known = [];
  const pairs = [];
  const core = readLayers(dir)[0];
  const add = (r) => { problems.push(...r.problems); known.push(...r.known); pairs.push(...r.pairs); };
  for (const theme of ["light", "dark"]) add(checkSet("core", theme, colourIn(core.scope[theme]), []));
  for (const copy of readCopies(dir)) {
    for (const theme of ["light", "dark"]) add(checkSet(`${copy.pack} copy`, theme, colourIn(copy.scope[theme]), PACK_OWN[copy.pack] ?? []));
  }
  return { problems, known, pairs };
}

// node scripts/distinct-check.mjs [folder] [--lowest]: --lowest adds every pair's lowest value before "ok".
if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith("--")) ?? join(dirname(fileURLToPath(import.meta.url)), "..", "tokens");
  const { problems, known, pairs } = checkAll(dir);
  for (const problem of problems) console.log(`distinct-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  for (const item of known) console.log(`distinct-check: known: ${item}`);
  if (args.includes("--lowest")) for (const p of pairs) console.log(`distinct-check: lowest: ${lowestLine(p)}`);
  console.log("distinct-check: ok");
}
