// Reads what the generators need from a font file (iteration 11; decisions.md D-117, D-119): its table directory,
// its cmap (formats 4 and 12 for the characters it holds, format 14 for the variation selectors it lists) and its
// fvar (each variation axis's tag, minimum, default and maximum). TrueType and OpenType (CFF) files alike, since both
// keep these tables the same way; a WOFF file or a font collection is refused, and any other cmap format for Unicode
// characters is reported, never guessed. Built-in modules only.
// Format 14: a variation selector counts as held if format 14 lists it, since formats 4 and 12 need not (spec.md
// section 6; plan/iterations/11-generators.md, step 2).
//
// As a command: node scripts/font-tables.mjs <font file> [...] prints each file's cmap formats, the number of
// characters and selectors and its axes, and "font-tables: ok"; a broken file is named with its problem, exit 1.

import { readFileSync } from "node:fs";
import { basename, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";

const SIGNATURES = new Map([
  [0x00010000, "TrueType"],
  [0x4f54544f, "OpenType"], // "OTTO"
  [0x74727565, "TrueType"], // "true"
]);

// The table directory: Map of tag -> { offset, length }, each checked to lie inside the file.
export function readFontTables(bytes) {
  if (bytes.length < 12) throw new Error(`too short to be a font (${bytes.length} bytes)`);
  const signature = bytes.readUInt32BE(0);
  if (signature === 0x774f4646 || signature === 0x774f4632) throw new Error("a WOFF file, not read: give the TrueType or OpenType file");
  if (signature === 0x74746366) throw new Error("a font collection (ttcf), not read");
  if (!SIGNATURES.has(signature)) throw new Error("not a TrueType or OpenType font");
  const count = bytes.readUInt16BE(4);
  if (bytes.length < 12 + 16 * count) throw new Error(`too short for its ${count} tables`);
  const tables = new Map();
  for (let i = 0; i < count; i++) {
    const at = 12 + 16 * i;
    const tag = bytes.toString("latin1", at, at + 4);
    const offset = bytes.readUInt32BE(at + 8);
    const length = bytes.readUInt32BE(at + 12);
    if (offset + length > bytes.length) throw new Error(`${tag}: past the end of the file`);
    tables.set(tag, { offset, length });
  }
  return tables;
}

function tableOf(bytes, tag) {
  const entry = readFontTables(bytes).get(tag);
  return entry ? bytes.subarray(entry.offset, entry.offset + entry.length) : null;
}

function need(table, end, what) {
  if (end > table.length) throw new Error(`${what}: past its end`);
}

// Unicode character subtables: platform 0 (any encoding but 5, the variation selectors), platform 3 encodings 1
// (BMP) and 10 (full range). Format 14 sits at platform 0, encoding 5.
const isUnicodeChars = (platform, encoding) => (platform === 0 && encoding !== 5) || (platform === 3 && (encoding === 1 || encoding === 10));

function format4(sub, held) {
  need(sub, 14, "cmap format 4");
  const segments = sub.readUInt16BE(6) / 2;
  const ends = 14, starts = 16 + 2 * segments, deltas = 16 + 4 * segments, rangeOffsets = 16 + 6 * segments;
  need(sub, rangeOffsets + 2 * segments, "cmap format 4");
  for (let i = 0; i < segments; i++) {
    const start = sub.readUInt16BE(starts + 2 * i);
    const end = sub.readUInt16BE(ends + 2 * i);
    const delta = sub.readUInt16BE(deltas + 2 * i);
    const rangeOffset = sub.readUInt16BE(rangeOffsets + 2 * i);
    for (let c = start; c <= end && c !== 0xffff; c++) {
      let glyph;
      if (rangeOffset === 0) glyph = (c + delta) & 0xffff;
      else {
        const at = rangeOffsets + 2 * i + rangeOffset + 2 * (c - start);
        need(sub, at + 2, "cmap format 4");
        glyph = sub.readUInt16BE(at);
        if (glyph !== 0) glyph = (glyph + delta) & 0xffff;
      }
      if (glyph !== 0) held.add(c);
    }
  }
}

function format12(sub, held) {
  need(sub, 16, "cmap format 12");
  const groups = sub.readUInt32BE(12);
  need(sub, 16 + 12 * groups, "cmap format 12");
  for (let i = 0; i < groups; i++) {
    const start = sub.readUInt32BE(16 + 12 * i);
    const end = sub.readUInt32BE(16 + 12 * i + 4);
    const glyph = sub.readUInt32BE(16 + 12 * i + 8);
    if (end > 0x10ffff || end < start) throw new Error("cmap format 12: a group outside Unicode");
    for (let c = start; c <= end; c++) if (glyph + (c - start) !== 0) held.add(c);
  }
}

function format14(sub, selectors) {
  need(sub, 10, "cmap format 14");
  const records = sub.readUInt32BE(6);
  need(sub, 10 + 11 * records, "cmap format 14");
  for (let i = 0; i < records; i++) selectors.add(sub.readUIntBE(10 + 11 * i, 3));
}

const sorted = (set) => [...set].sort((a, b) => a - b);

// { codePoints, selectors, formats, byFormat }: the characters held (formats 4 and 12 together), the variation
// selectors format 14 lists, the formats read, and each character format's own list.
export function readCmap(bytes) {
  const cmap = tableOf(bytes, "cmap");
  if (!cmap) throw new Error("no cmap table");
  need(cmap, 4, "cmap");
  const count = cmap.readUInt16BE(2);
  need(cmap, 4 + 8 * count, "cmap");
  const byFormat = {};
  const selectors = new Set();
  const formats = new Set();
  let unicode = false;
  for (let i = 0; i < count; i++) {
    const platform = cmap.readUInt16BE(4 + 8 * i);
    const encoding = cmap.readUInt16BE(4 + 8 * i + 2);
    const offset = cmap.readUInt32BE(4 + 8 * i + 4);
    need(cmap, offset + 2, "cmap");
    const sub = cmap.subarray(offset);
    const format = sub.readUInt16BE(0);
    if (platform === 0 && encoding === 5) {
      if (format !== 14) throw new Error(`cmap format ${format} not read (variation selectors)`);
      format14(sub, selectors);
      formats.add(14);
    } else if (isUnicodeChars(platform, encoding)) {
      unicode = true;
      if (format !== 4 && format !== 12) throw new Error(`cmap format ${format} not read (platform ${platform}, encoding ${encoding})`);
      const held = (byFormat[format] ??= new Set());
      (format === 4 ? format4 : format12)(sub, held);
      formats.add(format);
    }
  }
  if (!unicode) throw new Error("no Unicode subtable in cmap");
  const all = new Set();
  for (const set of Object.values(byFormat)) for (const c of set) all.add(c);
  const lists = Object.fromEntries(Object.entries(byFormat).map(([f, set]) => [f, sorted(set)]));
  return { codePoints: sorted(all), selectors: sorted(selectors), formats: sorted(formats), byFormat: lists };
}

// [{ tag, min, default, max }] from fvar, values exact (16.16 fixed point); [] for a file with no fvar.
export function readFvar(bytes) {
  const fvar = tableOf(bytes, "fvar");
  if (!fvar) return [];
  need(fvar, 16, "fvar");
  const axesAt = fvar.readUInt16BE(4);
  const count = fvar.readUInt16BE(8);
  const size = fvar.readUInt16BE(10);
  need(fvar, axesAt + size * count, "fvar");
  const fixed = (at) => fvar.readInt32BE(at) / 65536;
  const axes = [];
  for (let i = 0; i < count; i++) {
    const at = axesAt + size * i;
    axes.push({ tag: fvar.toString("latin1", at, at + 4), min: fixed(at + 4), default: fixed(at + 8), max: fixed(at + 12) });
  }
  return axes.sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));
}

export function summary(bytes) {
  const { codePoints, selectors, formats } = readCmap(bytes);
  const axes = readFvar(bytes);
  const axesText = axes.length ? axes.map((a) => `${a.tag} ${a.min}..${a.max}`).join(", ") : "none";
  return `cmap formats ${formats.join(", ")}; ${codePoints.length} characters; ${selectors.length} variation selectors; axes ${axesText}`;
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let failed = false;
  for (const file of process.argv.slice(2)) {
    try {
      console.log(`${basename(file)}: ${summary(readFileSync(file))}`);
    } catch (e) {
      console.log(`${basename(file)}: ${e.message}`);
      failed = true;
    }
  }
  if (failed) process.exit(1);
  console.log("font-tables: ok");
}
