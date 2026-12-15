// A minimal zip reader for the release fonts (decisions.md D-99; plan/iterations/07-readme-and-script-fonts.md step 4).
// Reads the central directory and returns an entry's bytes. Only stored (0) and deflated (8) entries, no ZIP64, no
// encryption; anything else is refused. Its output is always checked by git blob afterwards (scripts/font-check.mjs).
// And a writer for the Android outputs' zips (iteration 12, step 3; decisions.md D-124), whose bytes are fixed so a
// tag rebuilds to the same file whatever Node runs it: every entry stored (method 0), never deflated, since zlib's
// compressed bytes may change between Node versions; dated 1980-01-01 00:00; sorted by path in byte order; version
// made by and needed 1.0 (host 0), flags 0 (so no data descriptor and no UTF-8 flag: names in printable ASCII only),
// attributes 0; no extra fields, no comment, no ZIP64 (refused); a CRC-32 per entry from node:zlib's crc32() (on
// Node 26: 'hello' is 3610a686, empty is 0).
// Built-in modules only.

import { inflateRawSync, crc32 } from "node:zlib";

export function readZip(buf) {
  let eocd = buf.length - 22;
  const stop = Math.max(0, buf.length - 22 - 0xffff);
  while (eocd >= stop && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < stop) throw new Error("not a zip: no end of central directory");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  if (count === 0xffff || p === 0xffffffff) throw new Error("ZIP64 is not supported");
  const entries = new Map();
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("bad central directory entry");
    const flags = buf.readUInt16LE(p + 8);
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const usize = buf.readUInt32LE(p + 24);
    const nlen = buf.readUInt16LE(p + 28);
    const xlen = buf.readUInt16LE(p + 30);
    const clen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nlen);
    entries.set(name, { name, flags, method, csize, usize, local });
    p += 46 + nlen + xlen + clen;
  }
  const data = (name) => {
    const e = entries.get(name);
    if (!e) throw new Error(`${name} is not in the zip`);
    if (e.flags & 1) throw new Error(`${name} is encrypted`);
    if (e.method !== 0 && e.method !== 8) throw new Error(`${name}: compression method ${e.method} is not supported`);
    if (buf.readUInt32LE(e.local) !== 0x04034b50) throw new Error(`${name}: bad local header`);
    const start = e.local + 30 + buf.readUInt16LE(e.local + 26) + buf.readUInt16LE(e.local + 28);
    const raw = buf.subarray(start, start + e.csize);
    const out = e.method === 0 ? Buffer.from(raw) : inflateRawSync(raw);
    if (out.length !== e.usize) throw new Error(`${name}: ${out.length} bytes, the zip says ${e.usize}`);
    return out;
  };
  return { names: [...entries.keys()], data };
}

const VERSION = 10; // 1.0: stored entries only; host 0 in the "made by" field
const DOS_TIME = 0; // 00:00:00
const DOS_DATE = (0 << 9) | (1 << 5) | 1; // 1980-01-01
const LIMIT_32 = 0xffffffff; // a size or offset at or above it needs ZIP64
const LIMIT_16 = 0xffff; // an entry count at or above it needs ZIP64
// A relative path of one or more parts, each neither empty, "." nor "..", with no backslash, in printable ASCII only
// (0x21-0x7E): flags stay 0 (D-124), so there is no UTF-8 flag (bit 11), and a reader would take other bytes as CP437.
const safePath = (name) => typeof name === "string" && /^[\x21-\x7e]+$/.test(name) && !name.includes("\\") && name.split("/").every((part) => part !== "" && part !== "." && part !== "..");

// [{ name, data }] -> the zip's bytes, by D-124's rules; data is a string (written as UTF-8) or a Buffer.
export function writeZip(entries) {
  if (entries.length >= LIMIT_16) throw new Error(`${entries.length} entries: would need ZIP64, which is not written`);
  const seen = new Set();
  const files = entries.map(({ name, data }) => {
    if (!safePath(name)) throw new Error(`${JSON.stringify(name)}: not a safe path`);
    if (seen.has(name)) throw new Error(`${name}: two entries of one name`);
    seen.add(name);
    if (typeof data !== "string" && !Buffer.isBuffer(data)) throw new Error(`${name}: data must be a string or a Buffer`);
    const bytes = Buffer.isBuffer(data) ? data : Buffer.from(data, "utf8");
    if (bytes.length >= LIMIT_32) throw new Error(`${name}: ${bytes.length} bytes: would need ZIP64, which is not written`);
    return { name: Buffer.from(name, "utf8"), bytes, crc: crc32(bytes) >>> 0 };
  });
  files.sort((a, b) => Buffer.compare(a.name, b.name));

  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const f of files) {
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(VERSION, 4);
    local.writeUInt16LE(0, 6); // flags
    local.writeUInt16LE(0, 8); // method: stored
    local.writeUInt16LE(DOS_TIME, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(f.crc, 14);
    local.writeUInt32LE(f.bytes.length, 18);
    local.writeUInt32LE(f.bytes.length, 22);
    local.writeUInt16LE(f.name.length, 26);
    local.writeUInt16LE(0, 28); // extra field length
    locals.push(local, f.name, f.bytes);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(VERSION, 4); // made by
    central.writeUInt16LE(VERSION, 6); // needed
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(DOS_TIME, 12);
    central.writeUInt16LE(DOS_DATE, 14);
    central.writeUInt32LE(f.crc, 16);
    central.writeUInt32LE(f.bytes.length, 20);
    central.writeUInt32LE(f.bytes.length, 24);
    central.writeUInt16LE(f.name.length, 28);
    central.writeUInt16LE(0, 30); // extra field length
    central.writeUInt16LE(0, 32); // comment length
    central.writeUInt16LE(0, 34); // disk number
    central.writeUInt16LE(0, 36); // internal attributes
    central.writeUInt32LE(0, 38); // external attributes
    central.writeUInt32LE(offset, 42);
    centrals.push(central, f.name);

    offset += 30 + f.name.length + f.bytes.length;
    if (offset >= LIMIT_32) throw new Error(`the zip passes 4 GiB: would need ZIP64, which is not written`);
  }
  const directory = Buffer.concat(centrals);
  if (offset + directory.length >= LIMIT_32) throw new Error(`the zip passes 4 GiB: would need ZIP64, which is not written`);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4); // this disk
  end.writeUInt16LE(0, 6); // the directory's disk
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20); // comment length
  return Buffer.concat([...locals, directory, end]);
}
