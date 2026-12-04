// The design system's checks on its icon files (decisions.md D-84, D-85; spec.md 5 and 5.1; intent-cr-01;
// plan/open-items.md OI-1). Each tier keeps a hashes.json: the core in icons/, each pack in icons/<pack>/ (a folder
// that holds its own hashes.json). Every icon and licence file is compared with its git blob; nothing is downloaded.
// Built-in modules only, no packages.
//
// As a command: node scripts/icon-check.mjs [icons folder]   (default: icons/ next to scripts/)
// prints each problem and exits 1 if there is any, else prints "icon-check: ok" and exits 0.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { gitBlobOfFile } from "./blob.mjs";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

// The tiers: the core (the folder itself) and each pack (a sub-folder with its own hashes.json).
export function findTiers(dir) {
  const packs = readdirSync(dir)
    .filter((name) => statSync(join(dir, name)).isDirectory() && existsSync(join(dir, name, "hashes.json")))
    .sort();
  return { core: { name: "core", folder: dir, label: "icons" }, packs: packs.map((name) => ({ name, folder: join(dir, name), label: `icons/${name}` })) };
}

// Every file of a tier, as a path with "/", leaving out its .json records and any pack folder inside it.
export function tierFiles(folder, skip = new Set()) {
  const out = [];
  const walk = (sub) => {
    for (const name of readdirSync(join(folder, sub))) {
      const rel = sub === "" ? name : `${sub}/${name}`;
      const path = join(folder, rel);
      if (statSync(path).isDirectory()) {
        if (!skip.has(rel)) walk(rel);
      } else if (!name.endsWith(".json")) {
        out.push(rel);
      }
    }
  };
  walk("");
  return out.sort();
}

// 1. Every file hashes.json lists exists and matches its git blob; no file of the tier is left out.
export function checkHashes(folder, hashes, label, skip = new Set()) {
  const problems = [];
  if (!Array.isArray(hashes.files) || hashes.files.length === 0) return [`${label}/hashes.json lists no files`];
  const listed = new Set();
  for (const entry of hashes.files) {
    if (typeof entry.file !== "string" || typeof entry.gitBlob !== "string") {
      problems.push(`${label}/hashes.json: an entry has no file or no gitBlob`);
      continue;
    }
    listed.add(entry.file);
    const path = join(folder, entry.file);
    if (!existsSync(path)) {
      problems.push(`${label}/${entry.file} is listed but missing`);
      continue;
    }
    const blob = gitBlobOfFile(path);
    if (blob !== entry.gitBlob) problems.push(`${label}/${entry.file}: git blob ${blob}, hashes.json says ${entry.gitBlob}`);
  }
  for (const file of tierFiles(folder, skip)) if (!listed.has(file)) problems.push(`${label}/${file} is not in hashes.json`);
  return problems;
}

export function checkAll(dir) {
  const { core, packs } = findTiers(dir);
  if (!existsSync(join(dir, "hashes.json"))) return [`no hashes.json in ${dir}`];
  const skip = new Set(packs.map((pack) => pack.name));
  return [
    ...checkHashes(core.folder, readJson(join(core.folder, "hashes.json")), core.label, skip),
    ...packs.flatMap((pack) => checkHashes(pack.folder, readJson(join(pack.folder, "hashes.json")), pack.label)),
  ];
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolvePath(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "icons"));
  const problems = checkAll(dir);
  for (const problem of problems) console.log(`icon-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log("icon-check: ok");
}
