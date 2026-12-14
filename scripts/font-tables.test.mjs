// Tests of scripts/font-tables.mjs (iteration 11, step 2; decisions.md D-117, D-119): the reader of a font's table
// directory, its cmap (formats 4 and 12 for characters, format 14 for variation selectors) and its fvar. The real
// files are Asap's, in fonts/; the pull request checks never fetch, so the other formats are shown on made-up fonts.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFontTables, readCmap, readFvar } from "./font-tables.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const fontsDir = join(here, "..", "fonts");
const asap = readFileSync(join(fontsDir, "Asap[wdth,wght].ttf"));
const asapItalic = readFileSync(join(fontsDir, "Asap-Italic[wdth,wght].ttf"));
const asapCondensed = readFileSync(join(fontsDir, "AsapCondensed-Regular.ttf"));

// --- Made-up fonts: an sfnt header and table directory around the given tables (checksums left 0, unread).
function sfnt(tables, signature = 0x00010000) {
  const tags = Object.keys(tables).sort();
  const head = Buffer.alloc(12 + 16 * tags.length);
  head.writeUInt32BE(signature, 0);
  head.writeUInt16BE(tags.length, 4);
  let offset = head.length;
  const bodies = [];
  tags.forEach((tag, i) => {
    const data = tables[tag];
    const padded = Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)]);
    head.write(tag, 12 + 16 * i, "latin1");
    head.writeUInt32BE(offset, 12 + 16 * i + 8);
    head.writeUInt32BE(data.length, 12 + 16 * i + 12);
    bodies.push(padded);
    offset += padded.length;
  });
  return Buffer.concat([head, ...bodies]);
}

// A cmap table holding the given subtables: [{ platform, encoding, data }].
function cmap(subtables) {
  const head = Buffer.alloc(4 + 8 * subtables.length);
  head.writeUInt16BE(0, 0);
  head.writeUInt16BE(subtables.length, 2);
  let offset = head.length;
  subtables.forEach((s, i) => {
    head.writeUInt16BE(s.platform, 4 + 8 * i);
    head.writeUInt16BE(s.encoding, 4 + 8 * i + 2);
    head.writeUInt32BE(offset, 4 + 8 * i + 4);
    offset += s.data.length;
  });
  return Buffer.concat([head, ...subtables.map((s) => s.data)]);
}

// Format 4 with idRangeOffset 0: each segment maps start..end to (c + delta) mod 65536; the closing 0xFFFF
// segment is added.
function format4(segments) {
  const segs = [...segments, { start: 0xffff, end: 0xffff, delta: 1 }];
  const n = segs.length;
  const b = Buffer.alloc(16 + 8 * n);
  b.writeUInt16BE(4, 0);
  b.writeUInt16BE(b.length, 2);
  b.writeUInt16BE(n * 2, 6);
  segs.forEach((s, i) => {
    b.writeUInt16BE(s.end, 14 + 2 * i);
    b.writeUInt16BE(s.start, 16 + 2 * n + 2 * i);
    b.writeUInt16BE(s.delta & 0xffff, 16 + 4 * n + 2 * i);
    b.writeUInt16BE(0, 16 + 6 * n + 2 * i);
  });
  return b;
}

// Format 12: groups of start..end mapped from startGlyph on.
function format12(groups) {
  const b = Buffer.alloc(16 + 12 * groups.length);
  b.writeUInt16BE(12, 0);
  b.writeUInt32BE(b.length, 4);
  b.writeUInt32BE(groups.length, 12);
  groups.forEach((g, i) => {
    b.writeUInt32BE(g.start, 16 + 12 * i);
    b.writeUInt32BE(g.end, 16 + 12 * i + 4);
    b.writeUInt32BE(g.glyph, 16 + 12 * i + 8);
  });
  return b;
}

// Format 14: each selector with a default-UVS table of the given base ranges (an empty list writes no table).
function format14(records) {
  const head = Buffer.alloc(10 + 11 * records.length);
  head.writeUInt16BE(14, 0);
  head.writeUInt32BE(records.length, 6);
  const tails = [];
  let offset = head.length;
  records.forEach((r, i) => {
    head.writeUIntBE(r.selector, 10 + 11 * i, 3);
    if (r.bases.length) {
      const t = Buffer.alloc(4 + 4 * r.bases.length);
      t.writeUInt32BE(r.bases.length, 0);
      r.bases.forEach((base, j) => {
        t.writeUIntBE(base, 4 + 4 * j, 3);
        t.writeUInt8(0, 4 + 4 * j + 3);
      });
      head.writeUInt32BE(offset, 10 + 11 * i + 3);
      tails.push(t);
      offset += t.length;
    }
  });
  const b = Buffer.concat([head, ...tails]);
  b.writeUInt32BE(b.length, 2);
  return b;
}

const madeUp = () =>
  sfnt({
    cmap: cmap([
      { platform: 0, encoding: 5, data: format14([{ selector: 0xfe00, bases: [0x8fbb] }, { selector: 0xe0100, bases: [0x8fbb] }, { selector: 0xfe0f, bases: [] }]) },
      { platform: 3, encoding: 1, data: format4([{ start: 0x41, end: 0x43, delta: 10 }, { start: 0x60, end: 0x61, delta: -0x60 }]) },
      { platform: 3, encoding: 10, data: format12([{ start: 0x41, end: 0x43, glyph: 75 }, { start: 0x61, end: 0x61, glyph: 1 }, { start: 0x20bb7, end: 0x20bb7, glyph: 9 }]) },
    ]),
  });

// --- The real files.
test("Asap's two variable files: a cmap holding Latin but not U+202F (D-50), and fvar with wght and wdth", () => {
  for (const font of [asap, asapItalic]) {
    const { codePoints, formats } = readCmap(font);
    assert.ok(formats.length > 0, "at least one cmap format read");
    const held = new Set(codePoints);
    for (const c of [0x41, 0x7a, 0x30, 0xe9]) assert.ok(held.has(c), `U+${c.toString(16).toUpperCase().padStart(4, "0")} held`);
    assert.equal(held.has(0x202f), false, "Asap lacks U+202F (spec.md section 3, rule 3)");
    assert.deepEqual([...codePoints].sort((a, b) => a - b), codePoints, "code points sorted");
    const axes = readFvar(font);
    assert.deepEqual(axes.map((a) => a.tag).sort(), ["wdth", "wght"]);
    for (const a of axes) assert.ok(a.min <= a.default && a.default <= a.max, `${a.tag}: min <= default <= max`);
  }
});

test("a static Asap Condensed file: a cmap, and no fvar", () => {
  assert.ok(readCmap(asapCondensed).codePoints.includes(0x41));
  assert.deepEqual(readFvar(asapCondensed), []);
});

test("where a file holds both formats 4 and 12, they agree within the BMP", () => {
  for (const font of [asap, asapItalic, asapCondensed, madeUp()]) {
    const { byFormat } = readCmap(font);
    if (byFormat[4] && byFormat[12]) assert.deepEqual(byFormat[12].filter((c) => c <= 0xffff), byFormat[4]);
  }
});

// --- Made-up fonts.
test("formats 4 and 12 on a made-up font: the characters mapped, glyph 0 left out", () => {
  const { codePoints, byFormat, formats } = readCmap(madeUp());
  // 0x60 maps to glyph 0 (0x60 - 0x60) in format 4, so it is not held; format 12 never lists it.
  assert.deepEqual(byFormat[4], [0x41, 0x42, 0x43, 0x61]);
  assert.deepEqual(byFormat[12], [0x41, 0x42, 0x43, 0x61, 0x20bb7]);
  assert.deepEqual(codePoints, [0x41, 0x42, 0x43, 0x61, 0x20bb7]);
  assert.deepEqual(formats, [4, 12, 14]);
});

test("format 14 on a made-up font: every selector it lists counts as held, with or without a default table", () => {
  const { selectors } = readCmap(madeUp());
  assert.deepEqual(selectors, [0xfe00, 0xfe0f, 0xe0100]);
});

test("format 4's glyph-array path on a made-up font: entries read through the range offset, a glyph-0 entry left out", () => {
  // Two segments: 0x50..0x52 read through glyphIdArray [5, 0, 7] with delta 2, then the closing 0xFFFF segment.
  // Layout for 2 segments: endCode at 14, startCode at 20, idDelta at 24, idRangeOffset at 28, glyphIdArray at 32;
  // segment 0's range offset is 32 - 28 = 4. Delta is added to a non-zero entry only, so 0x51 stays glyph 0.
  const b = Buffer.alloc(38);
  b.writeUInt16BE(4, 0);
  b.writeUInt16BE(b.length, 2);
  b.writeUInt16BE(4, 6);
  b.writeUInt16BE(0x52, 14);
  b.writeUInt16BE(0xffff, 16);
  b.writeUInt16BE(0x50, 20);
  b.writeUInt16BE(0xffff, 22);
  b.writeUInt16BE(2, 24);
  b.writeUInt16BE(1, 26);
  b.writeUInt16BE(4, 28);
  b.writeUInt16BE(0, 30);
  [5, 0, 7].forEach((g, k) => b.writeUInt16BE(g, 32 + 2 * k));
  const { byFormat } = readCmap(sfnt({ cmap: cmap([{ platform: 3, encoding: 1, data: b }]) }));
  assert.deepEqual(byFormat[4], [0x50, 0x52]);
});

test("a truncated format 12 or 14 table, and a format 12 group past U+10FFFF, fail with their message", () => {
  const twelve = format12([{ start: 0x41, end: 0x41, glyph: 1 }]);
  twelve.writeUInt32BE(5, 12);
  const fourteen = format14([{ selector: 0xfe00, bases: [] }]);
  fourteen.writeUInt32BE(3, 6);
  const font = (platform, encoding, data) => sfnt({ cmap: cmap([{ platform, encoding, data }]) });
  assert.throws(() => readCmap(font(3, 10, twelve)), /cmap format 12: past its end/);
  assert.throws(() => readCmap(font(0, 5, fourteen)), /cmap format 14: past its end/);
  assert.throws(() => readCmap(font(3, 10, format12([{ start: 0x10fffe, end: 0x110000, glyph: 1 }]))), /cmap format 12: a group outside Unicode/);
});

test("a broken or unsupported file fails with its message", () => {
  assert.throws(() => readFontTables(Buffer.alloc(8)), /too short/);
  assert.throws(() => readFontTables(sfnt({ cmap: cmap([]) }, 0x774f4646)), /WOFF/);
  assert.throws(() => readFontTables(sfnt({ cmap: cmap([]) }, 0x74746366)), /collection/);
  assert.throws(() => readFontTables(sfnt({ cmap: cmap([]) }, 0x12345678)), /not a TrueType or OpenType font/);
  const shortTable = sfnt({ cmap: cmap([]) });
  shortTable.writeUInt32BE(99999, 12 + 12);
  assert.throws(() => readFontTables(shortTable), /cmap: past the end of the file/);
  assert.throws(() => readCmap(sfnt({ head: Buffer.alloc(54) })), /no cmap table/);
  const format6 = Buffer.alloc(10);
  format6.writeUInt16BE(6, 0);
  assert.throws(() => readCmap(sfnt({ cmap: cmap([{ platform: 3, encoding: 1, data: format6 }]) })), /cmap format 6 not read/);
  assert.throws(() => readCmap(sfnt({ cmap: cmap([{ platform: 1, encoding: 0, data: format6 }]) })), /no Unicode subtable/);
});

test("as a command: prints each file's formats, counts and axes and exits 0; exits 1 naming a broken file", () => {
  const ok = spawnSync(process.execPath, [join(here, "font-tables.mjs"), join(fontsDir, "Asap[wdth,wght].ttf")], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /Asap\[wdth,wght\]\.ttf: cmap formats [\d, ]+; \d+ characters; \d+ variation selectors; axes wdth \d+(\.\d+)?\.\.\d+(\.\d+)?, wght \d+\.\.\d+/);
  assert.match(ok.stdout, /font-tables: ok/);
  const dir = mkdtempSync(join(tmpdir(), "font-tables-"));
  try {
    const bad = join(dir, "Bad.ttf");
    writeFileSync(bad, Buffer.alloc(8));
    const fail = spawnSync(process.execPath, [join(here, "font-tables.mjs"), bad], { encoding: "utf8" });
    assert.equal(fail.status, 1);
    assert.match(fail.stdout, /Bad\.ttf: too short/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
