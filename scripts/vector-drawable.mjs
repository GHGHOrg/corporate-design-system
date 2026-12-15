// The converter of the system's SVG icons to Android vector drawables (iteration 12, step 5; spec.md 5; decisions.md
// D-47, D-83, D-86, D-124), and the lasting guard of D-83 on every drawable it writes.
// - It reads only what today's icons are: Lucide's header (24 × 24, viewBox 0 0 24 24, no fill, currentColor, stroke
//   2, round caps and joins), then self-closing path, circle, rect (with rx, ry) and line elements with their own
//   attributes. Anything else, another element, attribute, header value, a comment or text, is refused, naming the
//   file, so a new shape is never converted by a guess; a new kind is added, with its tests, when an icon needs it.
// - Each element becomes one <path>: path data is written again with explicit separators, every command and number
//   kept (an implicit repeat after M or m written as L or l); a circle as two arcs; a rect as lines, and as lines and
//   arcs where it has rx or ry (as SVG: a missing one takes the other as written, then each is clamped to its own
//   half side); a line as M and L.
// - The stroke is solid black (#FF000000), tinted by the icon roles (D-46, D-47); android:autoMirrored="true" only
//   when the icon's record mirrors (D-86). No fill attribute at all.
// - checkDrawable(): a viewport of 24 by 24, and on every path a strokeWidth of 2, round caps and joins and no fill.
// Built-in modules only.

import { numberText } from "./token-layers.mjs";

const ARGS = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
const TOKEN = /[\s,]*(?:([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?))/y;

// Path data written again with explicit separators: "M16 20V4a2 2 0 0 0-2-2" is "M16 20 V4 a2 2 0 0 0 -2 -2".
export function pathData(d) {
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < d.length) {
    if (/^[\s,]*$/.test(d.slice(TOKEN.lastIndex))) break;
    const at = TOKEN.lastIndex;
    const m = TOKEN.exec(d);
    if (!m) throw new Error(`path data "${d}": cannot read it at "${d.slice(at, at + 12)}"`);
    tokens.push(m[1] ? { command: m[1] } : { number: m[2] });
  }
  if (!tokens.length || !tokens[0].command) throw new Error(`path data "${d}": must start with a command`);
  const out = [];
  for (let i = 0; i < tokens.length; ) {
    const command = tokens[i++].command;
    const numbers = [];
    while (i < tokens.length && tokens[i].number !== undefined) numbers.push(tokens[i++].number);
    const n = ARGS[command.toUpperCase()];
    if (n === 0) {
      if (numbers.length) throw new Error(`path data "${d}": ${command} takes no numbers`);
      out.push(command);
      continue;
    }
    // Arc flags first, group by group, so compact flags ("0 01") are refused as flags, not miscounted.
    if (command.toUpperCase() === "A") {
      for (let g = 0; g < numbers.length; g += n) {
        for (const flag of numbers.slice(g + 3, g + 5)) {
          if (flag !== "0" && flag !== "1") throw new Error(`path data "${d}": an arc flag must be 0 or 1, has ${flag}`);
        }
      }
    }
    if (numbers.length === 0 || numbers.length % n !== 0) throw new Error(`path data "${d}": ${command} needs ${n} numbers per group, has ${numbers.length}`);
    for (let g = 0; g < numbers.length; g += n) {
      const group = numbers.slice(g, g + n);
      const letter = g > 0 && command === "M" ? "L" : g > 0 && command === "m" ? "l" : command;
      out.push(letter + group.map((x) => numberText(Number(x))).join(" "));
    }
  }
  return out.join(" ");
}

// A computed coordinate, free of floating-point noise (the icons hold at most 3 decimal places).
const n = (x) => numberText(Math.round(x * 1e6) / 1e6);

const ALLOWED = { path: ["d"], circle: ["cx", "cy", "r"], rect: ["x", "y", "width", "height", "rx", "ry"], line: ["x1", "y1", "x2", "y2"] };
const REQUIRED = { path: ["d"], circle: ["cx", "cy", "r"], rect: ["width", "height"], line: ["x1", "y1", "x2", "y2"] };

// One element as path data.
export function elementPath(tag, attrs) {
  const v = (name, fallback) => (attrs[name] === undefined ? fallback : Number(attrs[name]));
  switch (tag) {
    case "path":
      return pathData(attrs.d);
    case "circle": {
      const [cx, cy, r] = [v("cx"), v("cy"), v("r")];
      return `M${n(cx - r)} ${n(cy)} A${n(r)} ${n(r)} 0 1 0 ${n(cx + r)} ${n(cy)} A${n(r)} ${n(r)} 0 1 0 ${n(cx - r)} ${n(cy)} Z`;
    }
    case "rect": {
      const [x, y, w, h] = [v("x", 0), v("y", 0), v("width"), v("height")];
      const [rxAsWritten, ryAsWritten] = [v("rx"), v("ry")];
      if (rxAsWritten === undefined && ryAsWritten === undefined) return `M${n(x)} ${n(y)} H${n(x + w)} V${n(y + h)} H${n(x)} Z`;
      // As SVG does: a missing radius takes the other as written, then each is clamped to its own half side.
      const rx = Math.min(rxAsWritten ?? ryAsWritten, w / 2);
      const ry = Math.min(ryAsWritten ?? rxAsWritten, h / 2);
      const arc = (ex, ey) => `A${n(rx)} ${n(ry)} 0 0 1 ${n(ex)} ${n(ey)}`;
      return [
        `M${n(x + rx)} ${n(y)}`, `H${n(x + w - rx)}`, arc(x + w, y + ry),
        `V${n(y + h - ry)}`, arc(x + w - rx, y + h),
        `H${n(x + rx)}`, arc(x, y + h - ry),
        `V${n(y + ry)}`, arc(x + rx, y), "Z",
      ].join(" ");
    }
    case "line":
      return `M${n(v("x1"))} ${n(v("y1"))} L${n(v("x2"))} ${n(v("y2"))}`;
    default:
      throw new Error(`<${tag}> is not converted`);
  }
}

const HEADER = { xmlns: "http://www.w3.org/2000/svg", width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" };

// The attributes of an attribute string, refusing anything else in it.
function attributes(text, where) {
  const attrs = {};
  const rest = text.replace(/([A-Za-z][\w:-]*)="([^"]*)"/g, (_, name, value) => {
    attrs[name] = value;
    return "";
  });
  if (rest.trim() !== "") throw new Error(`${where}: cannot read "${rest.trim()}"`);
  return attrs;
}

// An SVG's elements, [{ tag, attrs }], after checking its header is Lucide's; label names the file in each refusal.
export function parseSvg(text, label) {
  const m = /^\s*<svg\s([^>]*)>\s*((?:<[a-z]+\s[^<>]*\/>\s*)*)<\/svg>\s*$/.exec(text.replace(/\r\n/g, "\n"));
  if (!m) throw new Error(`${label}: cannot read it as one <svg> holding self-closing elements only`);
  const header = attributes(m[1], `${label}: the <svg> header`);
  for (const name of Object.keys(header)) if (!(name in HEADER)) throw new Error(`${label}: the <svg> header's attribute ${name} is not converted`);
  for (const [name, value] of Object.entries(HEADER)) {
    if (header[name] === undefined) throw new Error(`${label}: the <svg> header lacks ${name}`);
    if (header[name] !== value) throw new Error(`${label}: the <svg> header's ${name} is "${header[name]}", not "${value}"`);
  }
  const elements = [];
  for (const [, tag, body] of m[2].matchAll(/<([a-z]+)\s([^<>]*)\/>/g)) {
    if (!ALLOWED[tag]) throw new Error(`${label}: <${tag}> is not converted`);
    const attrs = attributes(body, `${label}: <${tag}>`);
    for (const name of Object.keys(attrs)) if (!ALLOWED[tag].includes(name)) throw new Error(`${label}: <${tag}> attribute ${name} is not converted`);
    for (const name of REQUIRED[tag]) if (attrs[name] === undefined) throw new Error(`${label}: <${tag}> needs ${name}`);
    elements.push({ tag, attrs });
  }
  if (!elements.length) throw new Error(`${label}: no element to convert`);
  return elements;
}

// The vector drawable of one SVG icon; name is its system name (its meaning), source its file, mirror its record's.
export function toVectorDrawable(text, { name, source, mirror = false }) {
  const paths = parseSvg(text, source).map(({ tag, attrs }) => {
    let data;
    try {
      data = elementPath(tag, attrs);
    } catch (e) {
      throw new Error(`${source}: ${e.message}`);
    }
    return [
      "    <path",
      `        android:pathData="${data}"`,
      '        android:strokeColor="#FF000000"',
      '        android:strokeWidth="2"',
      '        android:strokeLineCap="round"',
      '        android:strokeLineJoin="round" />',
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<!-- Corporate Design System: the ${name} icon (Lucide ${source}) as an Android vector drawable (spec.md 5). Generated from icons/; do not edit. -->`,
    '<vector xmlns:android="http://schemas.android.com/apk/res/android"',
    '    android:width="24dp"',
    '    android:height="24dp"',
    '    android:viewportWidth="24"',
    `    android:viewportHeight="24"${mirror ? '\n    android:autoMirrored="true"' : ""}>`,
    ...paths,
    "</vector>",
    "",
  ].join("\n");
}

const androidAttrs = (text) => Object.fromEntries([...text.matchAll(/android:(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));

// The lasting guard of D-83: problems with one drawable's viewport and strokes, each naming label.
export function checkDrawable(xml, label) {
  const problems = [];
  const want = (attrs, name, value) => {
    if (attrs[name] === undefined) problems.push(`${label}: ${name} missing, not "${value}" (D-83)`);
    else if (attrs[name] !== value) problems.push(`${label}: ${name} "${attrs[name]}", not "${value}" (D-83)`);
  };
  const vector = /<vector\b([^>]*)>/.exec(xml);
  if (!vector) return [`${label}: no <vector> element (D-83)`];
  const root = androidAttrs(vector[1]);
  want(root, "viewportWidth", "24");
  want(root, "viewportHeight", "24");
  const paths = [...xml.matchAll(/<path\b([^>]*?)\/>/g)];
  if (!paths.length) problems.push(`${label}: no <path> element (D-83)`);
  for (const [, body] of paths) {
    const attrs = androidAttrs(body);
    want(attrs, "strokeWidth", "2");
    want(attrs, "strokeLineCap", "round");
    want(attrs, "strokeLineJoin", "round");
    if (attrs.fillColor !== undefined) problems.push(`${label}: a fill (fillColor); the icons have none (D-83)`);
  }
  return problems;
}
