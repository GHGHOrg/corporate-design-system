// The design system's checks on its icon files and records (decisions.md D-84, D-85, D-88 to D-95, D-98; spec.md 5
// and 5.1; intent-cr-01; plan/open-items.md OI-1). Each tier keeps a hashes.json and a meanings.json: the core in
// icons/, each pack in icons/<pack>/ (a folder that holds its own hashes.json). Every icon and licence file is
// compared with its git blob; nothing is downloaded. Built-in modules only, no packages.
//
// As a command: node scripts/icon-check.mjs [icons folder]   (default: icons/ next to scripts/)
// prints each problem and exits 1 if there is any, else prints the known items (icons on their way to another tier,
// D-98), then "icon-check: ok", and exits 0.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { gitBlobOfFile } from "./blob.mjs";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

// The three sources in their order (D-88), each with the folder its SVGs sit in inside a tier.
export const SOURCES = { lucide: "lucide", "material-symbols": "material-symbols", fluent: "fluent" };
export const iconPath = (record) => `${SOURCES[record.source] ?? record.source}/${record.file}.svg`;
const iconId = (record) => `${record.source}/${record.file}`;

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

// 1. Every file hashes.json lists exists and matches its git blob; no file of the tier is left out (D-84).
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

// 2. Every record holds the fields required now (D-95, D-98; the owner's A, iteration 06 step 4), and each optional
// field has its form: a non-Lucide icon names its fallback reason; a deprecated one names its replacement; one on
// its way out names where to and the open item that moves it.
export function checkRecordFields(records, label) {
  const problems = [];
  for (const [i, r] of records.entries()) {
    const who = `${label} ${typeof r.file === "string" ? r.file : `record ${i + 1}`}`;
    for (const field of ["file", "meaning", "use", "source", "release"]) {
      if (typeof r[field] !== "string" || r[field].trim() === "") problems.push(`${who}: no ${field}`);
    }
    if (typeof r.mirror !== "boolean") problems.push(`${who}: no mirror (true or false)`);
    if (typeof r.source === "string" && !(r.source in SOURCES)) problems.push(`${who}: source ${r.source} is not one of ${Object.keys(SOURCES).join(", ")} (D-88)`);
    if (typeof r.source === "string" && r.source !== "lucide" && (typeof r.fallbackReason !== "string" || r.fallbackReason.trim() === "")) {
      problems.push(`${who}: a ${r.source} icon without its fallback reason (D-88)`);
    }
    if (r.deprecated !== undefined && (typeof r.deprecated !== "object" || typeof r.deprecated.replacement !== "string")) {
      problems.push(`${who}: deprecated without a replacement (D-94)`);
    }
    if (r.leaving !== undefined && (typeof r.leaving !== "object" || typeof r.leaving.to !== "string" || !/^OI-\d+$/.test(r.leaving.by ?? ""))) {
      problems.push(`${who}: leaving needs "to" (a pack or "app") and "by" (an open item, OI-n) (D-98)`);
    }
  }
  return problems;
}

// 3. Within a tier: each record's SVG exists, and no two records share a meaning or an icon (D-90).
export function checkRecordsInTier(folder, records, label) {
  const problems = [];
  const meanings = new Map();
  const icons = new Map();
  for (const r of records) {
    if (typeof r.file !== "string" || typeof r.source !== "string") continue;
    if (!existsSync(join(folder, iconPath(r)))) problems.push(`${label} ${r.file}: ${label}/${iconPath(r)} does not exist`);
    if (meanings.has(r.meaning)) problems.push(`${label}: meaning ${r.meaning} is held by ${meanings.get(r.meaning)} and ${r.file}`);
    else meanings.set(r.meaning, r.file);
    if (icons.has(iconId(r))) problems.push(`${label}: ${iconId(r)} has two records`);
    else icons.set(iconId(r), r.file);
  }
  return problems;
}

// 4. The core's records cover exactly the icons icons.json lists (icons.json keeps its format until OI-9).
export function checkCoreList(iconsJson, records) {
  const listed = new Set((iconsJson.icons ?? []).map((icon) => icon.file));
  const recorded = new Set(records.map((r) => r.file));
  return [
    ...[...listed].filter((file) => !recorded.has(file)).map((file) => `icons.json lists ${file}, meanings.json has no record of it`),
    ...[...recorded].filter((file) => !listed.has(file)).map((file) => `meanings.json records ${file}, icons.json does not list it`),
  ];
}

// 5. Across tiers (D-89, D-90, D-98): a pack never holds an icon the core holds, unless the core's record says it is
// leaving for that pack; a meaning has one icon and an icon one meaning wherever they appear; packs may share an
// icon with the same meaning; a deprecated icon's replacement exists in its tier or the core.
export function checkAcrossTiers(tiers) {
  const problems = [];
  const core = tiers.find((t) => t.name === "core");
  const coreIcons = new Map((core?.records ?? []).map((r) => [iconId(r), r]));
  const byMeaning = new Map();
  const byIcon = new Map();
  for (const tier of tiers) {
    for (const r of tier.records) {
      if (typeof r.file !== "string" || typeof r.source !== "string") continue;
      if (tier.name !== "core" && coreIcons.has(iconId(r)) && coreIcons.get(iconId(r)).leaving?.to !== tier.name) {
        problems.push(`${tier.label} ${r.file}: the core already holds ${iconId(r)} (D-89)`);
      }
      const m = byMeaning.get(r.meaning);
      if (m && m.icon !== iconId(r)) problems.push(`meaning ${r.meaning}: ${m.label} uses ${m.icon}, ${tier.label} uses ${iconId(r)} (D-90)`);
      else if (!m) byMeaning.set(r.meaning, { icon: iconId(r), label: tier.label });
      const n = byIcon.get(iconId(r));
      if (n && n.meaning !== r.meaning) problems.push(`${iconId(r)}: ${n.label} means ${n.meaning}, ${tier.label} means ${r.meaning} (D-90)`);
      else if (!n) byIcon.set(iconId(r), { meaning: r.meaning, label: tier.label });
    }
  }
  for (const tier of tiers) {
    const here = new Set([...tier.records, ...(core?.records ?? [])].map((r) => r.file));
    for (const r of tier.records) {
      if (r.deprecated && typeof r.deprecated.replacement === "string" && !here.has(r.deprecated.replacement)) {
        problems.push(`${tier.label} ${r.file}: deprecated for ${r.deprecated.replacement}, which does not exist (D-94)`);
      }
    }
  }
  return problems;
}

// The known items: every icon on its way to another tier (D-98), reported on each run.
export function knownItems(tiers) {
  return tiers.flatMap((tier) =>
    tier.records.filter((r) => r.leaving).map((r) => `${tier.label} ${r.file} (${r.meaning}) leaves for ${r.leaving.to === "app" ? "the app" : `the ${r.leaving.to} pack`} at ${r.leaving.by}`),
  );
}

export function readTiers(dir) {
  const { core, packs } = findTiers(dir);
  return [core, ...packs].map((tier) => {
    const path = join(tier.folder, "meanings.json");
    return { ...tier, hasRecords: existsSync(path), records: existsSync(path) ? readJson(path).icons ?? [] : [] };
  });
}

export function checkAll(dir) {
  if (!existsSync(join(dir, "hashes.json"))) return [`no hashes.json in ${dir}`];
  const tiers = readTiers(dir);
  const skip = new Set(tiers.filter((t) => t.name !== "core").map((t) => t.name));
  const problems = [];
  for (const tier of tiers) {
    problems.push(...checkHashes(tier.folder, readJson(join(tier.folder, "hashes.json")), tier.label, tier.name === "core" ? skip : new Set()));
    if (!tier.hasRecords) {
      problems.push(`${tier.label} has no meanings.json`);
      continue;
    }
    problems.push(...checkRecordFields(tier.records, tier.label), ...checkRecordsInTier(tier.folder, tier.records, tier.label));
  }
  if (existsSync(join(dir, "icons.json"))) problems.push(...checkCoreList(readJson(join(dir, "icons.json")), tiers[0].records));
  problems.push(...checkAcrossTiers(tiers));
  return problems;
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolvePath(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "icons"));
  const problems = checkAll(dir);
  for (const problem of problems) console.log(`icon-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  for (const item of knownItems(readTiers(dir))) console.log(`icon-check: known: ${item}`);
  console.log("icon-check: ok");
}
