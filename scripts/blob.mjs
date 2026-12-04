// Git's blob hash in Node, so the checks need no git call (decisions.md D-84; intent-cr-01 section 5).
// A blob's id is SHA-1 of "blob <size>\0" followed by the content. Text is hashed as git stores it under
// .gitattributes' "* text=auto": CRLF turned to LF. A file is text when its first 8000 bytes hold no NUL byte,
// git's own test; .ttf files are binary either way (.gitattributes) and always hold NUL bytes.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export const isText = (bytes) => !bytes.subarray(0, 8000).includes(0);

export function toStored(bytes) {
  if (!isText(bytes)) return bytes;
  return Buffer.from(bytes.toString("latin1").replace(/\r\n/g, "\n"), "latin1");
}

export function gitBlob(bytes) {
  const stored = toStored(bytes);
  return createHash("sha1").update(`blob ${stored.length}\0`).update(stored).digest("hex");
}

export const gitBlobOfFile = (path) => gitBlob(readFileSync(path));
