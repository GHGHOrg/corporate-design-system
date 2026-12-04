// A minimal zip reader for the release fonts (decisions.md D-99; plan/iterations/07-readme-and-script-fonts.md step 4).
// Reads the central directory and returns an entry's bytes. Only stored (0) and deflated (8) entries, no ZIP64, no
// encryption; anything else is refused. Its output is always checked by git blob afterwards (scripts/font-check.mjs).
// Built-in modules only.

import { inflateRawSync } from "node:zlib";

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
