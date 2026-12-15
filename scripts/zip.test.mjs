// Tests of scripts/zip.mjs's writer (iteration 12, step 3; decisions.md D-124; plan/iterations/12-android-and-icons.md):
// every rule of D-124 read back from the bytes, known CRC-32 values (not only the writer against itself), two runs and
// two input orders giving the same bytes, readZip() returning each entry unchanged, and the refusals.

import { test } from "node:test";
import assert from "node:assert/strict";
import { writeZip, readZip } from "./zip.mjs";

const DOS_DATE_1980_01_01 = (0 << 9) | (1 << 5) | 1; // 0x0021: year 1980, month 1, day 1
const LOCAL = 0x04034b50, CENTRAL = 0x02014b50, END = 0x06054b50;

// Walks the zip's own structures: the end record, the central directory, each local header.
function parse(buf) {
  const end = buf.length - 22;
  assert.equal(buf.readUInt32LE(end), END, "the end record is the last 22 bytes: no comment");
  const count = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  const entries = [];
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(p), CENTRAL);
    const nlen = buf.readUInt16LE(p + 28);
    const e = {
      madeBy: buf.readUInt16LE(p + 4), needed: buf.readUInt16LE(p + 6), flags: buf.readUInt16LE(p + 8), method: buf.readUInt16LE(p + 10),
      time: buf.readUInt16LE(p + 12), date: buf.readUInt16LE(p + 14), crc: buf.readUInt32LE(p + 16), csize: buf.readUInt32LE(p + 20),
      usize: buf.readUInt32LE(p + 24), xlen: buf.readUInt16LE(p + 30), clen: buf.readUInt16LE(p + 32), disk: buf.readUInt16LE(p + 34),
      internal: buf.readUInt16LE(p + 36), external: buf.readUInt32LE(p + 38), local: buf.readUInt32LE(p + 42),
      name: buf.toString("utf8", p + 46, p + 46 + nlen),
    };
    const l = e.local;
    assert.equal(buf.readUInt32LE(l), LOCAL, `${e.name}: local header`);
    e.localHeader = { needed: buf.readUInt16LE(l + 4), flags: buf.readUInt16LE(l + 6), method: buf.readUInt16LE(l + 8), time: buf.readUInt16LE(l + 10), date: buf.readUInt16LE(l + 12), crc: buf.readUInt32LE(l + 14), csize: buf.readUInt32LE(l + 18), usize: buf.readUInt32LE(l + 22), xlen: buf.readUInt16LE(l + 28), name: buf.toString("utf8", l + 30, l + 30 + buf.readUInt16LE(l + 26)) };
    entries.push(e);
    p += 46 + nlen + e.xlen + e.clen;
  }
  return { entries, commentLength: buf.readUInt16LE(end + 20), endCount: count, endTotal: buf.readUInt16LE(end + 8) };
}

const SAMPLE = [
  { name: "res/values/corp_core.xml", data: "<resources/>\n" },
  { name: "LICENSE-lucide.txt", data: Buffer.from("ISC License\n") },
  { name: "res/drawable/corp_ic_date.xml", data: "<vector/>\n" },
  { name: "hello.txt", data: "hello" },
  { name: "empty.txt", data: "" },
];

test("known CRC-32 values: 'hello' is 3610a686 and empty is 0 (not only the writer against itself)", () => {
  const { entries } = parse(writeZip(SAMPLE));
  const byName = Object.fromEntries(entries.map((e) => [e.name, e]));
  assert.equal(byName["hello.txt"].crc, 0x3610a686);
  assert.equal(byName["hello.txt"].localHeader.crc, 0x3610a686);
  assert.equal(byName["empty.txt"].crc, 0);
  assert.equal(byName["empty.txt"].usize, 0);
});

test("D-124's rules, read back from the bytes: stored, 1980-01-01 00:00, fixed version, flags and attributes, no extra fields, data descriptors or comment", () => {
  const { entries, commentLength, endCount, endTotal } = parse(writeZip(SAMPLE));
  assert.equal(commentLength, 0, "no comment");
  assert.equal(endCount, SAMPLE.length);
  assert.equal(endTotal, SAMPLE.length);
  for (const e of entries) {
    for (const h of [e, e.localHeader]) {
      assert.equal(h.method, 0, `${e.name}: stored (method 0), never deflated`);
      assert.equal(h.flags, 0, `${e.name}: flags 0, so no data descriptor (bit 3) and no other flag`);
      assert.equal(h.time, 0, `${e.name}: 00:00:00`);
      assert.equal(h.date, DOS_DATE_1980_01_01, `${e.name}: 1980-01-01`);
      assert.equal(h.xlen, 0, `${e.name}: no extra field`);
      assert.equal(h.needed, 10, `${e.name}: version needed 1.0, stored entries only`);
      assert.equal(h.csize, h.usize, `${e.name}: stored, so its size as written equals its size`);
    }
    assert.equal(e.madeBy, 10, `${e.name}: version made by fixed (1.0, host 0)`);
    assert.equal(e.clen, 0, `${e.name}: no entry comment`);
    assert.equal(e.disk, 0);
    assert.equal(e.internal, 0, `${e.name}: internal attributes 0`);
    assert.equal(e.external, 0, `${e.name}: external attributes 0`);
    assert.equal(e.localHeader.name, e.name);
    assert.equal(e.localHeader.crc, e.crc);
  }
});

test("entries are sorted by path in byte order, whatever order they come in", () => {
  const names = parse(writeZip(SAMPLE)).entries.map((e) => e.name);
  assert.deepEqual(names, ["LICENSE-lucide.txt", "empty.txt", "hello.txt", "res/drawable/corp_ic_date.xml", "res/values/corp_core.xml"]);
  const local = parse(writeZip(SAMPLE)).entries.map((e) => e.local);
  assert.deepEqual(local, [...local].sort((a, b) => a - b), "the local headers follow the same order");
});

test("two runs, and two input orders, give the same bytes", () => {
  const a = writeZip(SAMPLE);
  const b = writeZip(SAMPLE);
  const c = writeZip([...SAMPLE].reverse());
  assert.ok(a.equals(b), "two runs");
  assert.ok(a.equals(c), "two input orders");
});

test("readZip returns each entry unchanged; a string is written as UTF-8", () => {
  const zip = readZip(writeZip([...SAMPLE, { name: "utf8.txt", data: "Größe – 日本\n" }]));
  for (const { name, data } of SAMPLE) assert.ok(zip.data(name).equals(Buffer.from(data)), name);
  assert.equal(zip.data("utf8.txt").toString("utf8"), "Größe – 日本\n");
  assert.equal(zip.names.length, SAMPLE.length + 1);
});

// A name outside printable ASCII (0x21-0x7E) is refused: flags stay 0 (D-124), so no UTF-8 flag (bit 11), and a
// reader would take its bytes as CP437.
test("refused: two entries of one name, an unsafe path (a non-ASCII name or a space included), data that is neither text nor bytes, and anything that would need ZIP64", () => {
  assert.throws(() => writeZip([{ name: "a.txt", data: "1" }, { name: "a.txt", data: "2" }]), /a\.txt: two entries of one name/);
  for (const name of ["/abs.txt", "../up.txt", "res/../up.txt", "res\\back.txt", "res//empty.txt", "", "res/", "./a.txt", "res/größe.xml", "res/a b.xml", "res/tab\t.xml"]) {
    assert.throws(() => writeZip([{ name, data: "x" }]), /not a safe path/, JSON.stringify(name));
  }
  assert.throws(() => writeZip([{ name: "n.txt", data: 1 }]), /n\.txt: data must be a string or a Buffer/);
  assert.throws(() => writeZip(Array.from({ length: 0xffff }, (_, i) => ({ name: `f${i}`, data: "" }))), /65535 entries: would need ZIP64/);
});
