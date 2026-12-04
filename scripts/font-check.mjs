// The design system's checks on its font files (decisions.md D-12; spec.md section 6; intent-cr-01; plan/open-items.md
// OI-1). Each font list (fonts/fonts.json, and later one per script under fonts/scripts/) names its files with their
// git blobs; nothing is fetched. Built-in modules only, no packages.
//
// As a command: node scripts/font-check.mjs [fonts folder]   (default: fonts/ next to scripts/)
// prints each problem and exits 1 if there is any, else prints "font-check: ok" and exits 0.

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

export function checkAll(dir) {
  const lists = findLists(dir);
  if (lists.length === 0) return [`no fonts.json in ${dir}`];
  return lists.flatMap((folder) => {
    const label = relative(dirname(dir), folder).replace(/\\/g, "/");
    const list = readList(folder);
    return [...checkListed(folder, list, label), ...checkUnlisted(folder, list, label), ...checkLicence(folder, list, label)];
  });
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolvePath(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "fonts"));
  const problems = checkAll(dir);
  for (const problem of problems) console.log(`font-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log("font-check: ok");
}
