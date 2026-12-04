// The design system's checks on its font files (decisions.md D-12, D-99; spec.md section 6; intent-cr-01, intent-cr-02;
// plan/open-items.md OI-1, OI-6). Each font list names its files with their git blobs; nothing is fetched.
// - fonts/fonts.json (Asap): the files are committed beside it and each must match its blob.
// - fonts/scripts/<script>/fonts.json: the files live on the release, never committed (D-99). Each entry names its
//   url (and inZip for a file taken from a zip); given a folder of downloaded files (--files), each must match its
//   blob there.
// Built-in modules only, no packages.
//
// As a command: node scripts/font-check.mjs [fonts folder] [--files <folder of downloaded script fonts>]
// (default: fonts/ next to scripts/) prints each problem and exits 1 if there is any, else prints "font-check: ok".

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { gitBlobOfFile } from "./blob.mjs";

// Every folder that holds a fonts.json: the folder itself and each folder under scripts/ (spec.md section 6).
export function findLists(dir) {
  const lists = [];
  if (existsSync(join(dir, "fonts.json"))) lists.push(dir);
  const scripts = join(dir, "scripts");
  if (existsSync(scripts)) {
    for (const name of readdirSync(scripts)) {
      const sub = join(scripts, name);
      if (statSync(sub).isDirectory() && existsSync(join(sub, "fonts.json"))) lists.push(sub);
    }
  }
  return lists;
}

export const readList = (folder) => JSON.parse(readFileSync(join(folder, "fonts.json"), "utf8"));

// A list whose files live on the release (D-99): every entry names a url.
export const isReleaseList = (list) => Array.isArray(list.fonts) && list.fonts.length > 0 && list.fonts.every((f) => typeof f.url === "string");

// 1b. A release list (D-99): each entry has file, gitBlob and an https url; no file of its own is committed beside it;
// given the downloaded files, each must match its blob.
export function checkReleaseList(folder, list, label, filesDir = null) {
  const problems = [];
  for (const font of list.fonts) {
    const who = `${label} ${typeof font.file === "string" ? font.file : "an entry"}`;
    if (typeof font.file !== "string" || typeof font.gitBlob !== "string" || !/^[0-9a-f]{40}$/.test(font.gitBlob)) {
      problems.push(`${who}: needs a file and a 40-digit gitBlob`);
      continue;
    }
    if (!/^https:\/\//.test(font.url)) problems.push(`${who}: its url is not https`);
    if (font.inZip !== undefined && (typeof font.inZip !== "string" || !/\.zip$/.test(font.url))) problems.push(`${who}: inZip needs a .zip url`);
    // GitHub keeps only letters, digits, . - and _ in an asset's name (it turned [ , ] into dots at v1.1.1), so a
    // file named otherwise names its asset, and the asset name holds only those characters.
    const safe = /^[A-Za-z0-9._-]+$/;
    if (!safe.test(font.file) && font.asset === undefined) problems.push(`${who}: GitHub renames this file on a release; give it an asset name`);
    if (font.asset !== undefined && (typeof font.asset !== "string" || !safe.test(font.asset))) problems.push(`${who}: its asset name holds characters GitHub changes`);
    if (filesDir) {
      const path = join(filesDir, font.file);
      if (!existsSync(path)) problems.push(`${who}: not among the downloaded files`);
      else if (gitBlobOfFile(path) !== font.gitBlob) problems.push(`${who}: downloaded file's git blob ${gitBlobOfFile(path)}, fonts.json says ${font.gitBlob}`);
    }
  }
  for (const name of readdirSync(folder)) {
    if (/\.(ttf|otf|woff2?)$/i.test(name)) problems.push(`${label}/${name} is committed; script fonts live on the release (D-99)`);
  }
  return problems;
}

// 1. Every listed file exists and its git blob equals the one the list records.
export function checkListed(folder, list, label) {
  const problems = [];
  if (!Array.isArray(list.fonts) || list.fonts.length === 0) return [`${label}: fonts.json lists no fonts`];
  for (const font of list.fonts) {
    if (typeof font.file !== "string" || typeof font.gitBlob !== "string") {
      problems.push(`${label}: an entry has no file or no gitBlob`);
      continue;
    }
    const path = join(folder, font.file);
    if (!existsSync(path)) {
      problems.push(`${label}/${font.file} is listed but missing`);
      continue;
    }
    const blob = gitBlobOfFile(path);
    if (blob !== font.gitBlob) problems.push(`${label}/${font.file}: git blob ${blob}, fonts.json says ${font.gitBlob}`);
  }
  return problems;
}

// 2. No font file in the folder is left out of its list.
export function checkUnlisted(folder, list, label) {
  const listed = new Set((list.fonts ?? []).map((font) => font.file));
  return readdirSync(folder)
    .filter((name) => /\.(ttf|otf|woff2?)$/i.test(name) && !listed.has(name))
    .map((name) => `${label}/${name} is not in fonts.json`);
}

// 3. The licence the list names ships beside it (spec.md section 6: it ships with each app).
export function checkLicence(folder, list, label) {
  const file = typeof list.licence === "string" ? list.licence.split(/[,\s]/)[0] : "";
  if (file === "") return [`${label}: fonts.json names no licence file`];
  return existsSync(join(folder, file)) ? [] : [`${label}/${file}, the licence fonts.json names, is missing`];
}

export function checkAll(dir, filesDir = null) {
  const lists = findLists(dir);
  if (lists.length === 0) return [`no fonts.json in ${dir}`];
  return lists.flatMap((folder) => {
    const label = relative(dirname(dir), folder).replace(/\\/g, "/");
    const list = readList(folder);
    const files = isReleaseList(list) ? checkReleaseList(folder, list, label, filesDir) : [...checkListed(folder, list, label), ...checkUnlisted(folder, list, label)];
    return [...files, ...checkLicence(folder, list, label)];
  });
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--files");
  const filesDir = at >= 0 ? resolvePath(args[at + 1]) : null;
  const rest = at >= 0 ? args.filter((_, i) => i !== at && i !== at + 1) : args;
  const dir = resolvePath(rest[0] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "fonts"));
  const problems = checkAll(dir, filesDir);
  for (const problem of problems) console.log(`font-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log("font-check: ok");
}
