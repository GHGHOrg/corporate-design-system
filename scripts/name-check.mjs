// The design system's name check (decisions.md D-55; spec.md 4.1, ready for Figma, points 1, 3 and 5; intent-cr-01;
// plan/open-items.md OI-1). Every token name is lowercase words or digits joined by hyphens, digits their own
// segment (rule 1); names are unique once normalised, since Figma drops the second of two equal names (rule 3); every
// mode of a collection holds the same names and types (rule 5). A name already known to break a rule is listed in
// scripts/name-check-known.json with the open item that fixes it; the list only shrinks. Built-in modules only.
//
// Collections, as Figma will hold them (D-55 point 4): the core's light and dark files (two modes) and its base file;
// each pack folder (tokens/<pack>/ with the same three files) likewise; any other folder of .tokens.json files
// (tokens/scripts/, tokens/motion/) is one collection whose files are its modes. Rule 5 leaves out tokens/platforms/ and
// tokens/density/ (iteration 16; D-169), whose files hold a value only where it differs from the core base's: they are
// modes of that collection, and the script that feeds Figma fills in the common values (plan/open-items.md OI-8).
// scripts/token-check.mjs holds each of their names to the shared file and its type.
//
// As a command: node scripts/name-check.mjs [tokens folder] [known file]
// prints each problem and exits 1 if there is any, else prints the known items, then "name-check: ok", and exits 0.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { collect, FILES } from "./token-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const read = (path) => collect(JSON.parse(readFileSync(path, "utf8")));

// Rule 1: each dot-separated segment is words or digits joined by hyphens, each part all letters or all digits.
export const SEGMENT = /^([a-z]+|[0-9]+)(-([a-z]+|[0-9]+))*$/;
export const normalise = (name) => name.toLowerCase().replace(/[.\/\-_\s]+/g, ".");

const ONLY_DIFFERING = ["platforms", "density"];

// The collections in a tokens folder: { label, modes: { modeName: Map } }, with onlyDiffering where rule 5 does not hold.
export function readCollections(dir) {
  const layer = (folder, label) => {
    const out = [];
    const [light, dark, base] = FILES.map((f) => join(folder, f));
    if (existsSync(light) && existsSync(dark)) out.push({ label: `${label} colours`, modes: { light: read(light), dark: read(dark) } });
    if (existsSync(base)) out.push({ label: `${label} base`, modes: { base: read(base) } });
    return out;
  };
  const collections = layer(dir, "core");
  for (const name of readdirSync(dir).sort()) {
    const sub = join(dir, name);
    if (!statSync(sub).isDirectory()) continue;
    if (existsSync(join(sub, FILES[0]))) {
      collections.push(...layer(sub, name));
      continue;
    }
    const files = readdirSync(sub).filter((f) => f.endsWith(".tokens.json")).sort();
    if (files.length > 0) collections.push({ label: name, modes: Object.fromEntries(files.map((f) => [f.replace(/\.tokens\.json$/, ""), read(join(sub, f))])), ...(ONLY_DIFFERING.includes(name) ? { onlyDiffering: true } : {}) });
  }
  return collections;
}

// Rule 1 over every name.
export function checkForm(collection) {
  const names = new Set(Object.values(collection.modes).flatMap((m) => [...m.keys()]));
  const problems = [];
  for (const name of [...names].sort()) {
    const bad = name.split(".").filter((s) => !SEGMENT.test(s));
    if (bad.length > 0) problems.push({ rule: 1, name, text: `${collection.label} ${name}: segment ${bad.map((s) => `"${s}"`).join(", ")} is not lowercase words or digits joined by hyphens (D-55 rule 1)` });
  }
  return problems;
}

// Rule 3: unique once normalised, within a collection.
export function checkUnique(collection) {
  const names = [...new Set(Object.values(collection.modes).flatMap((m) => [...m.keys()]))].sort();
  const seen = new Map();
  const problems = [];
  for (const name of names) {
    const key = normalise(name);
    if (seen.has(key)) problems.push({ rule: 3, name, text: `${collection.label} ${name} and ${seen.get(key)} are the same name once normalised (D-55 rule 3)` });
    else seen.set(key, name);
  }
  return problems;
}

// Rule 5: every mode holds the same names, each of the same type; not where files hold only what differs.
export function checkModes(collection) {
  if (collection.onlyDiffering) return [];
  const entries = Object.entries(collection.modes);
  if (entries.length < 2) return [];
  const [firstName, first] = entries[0];
  const problems = [];
  for (const [modeName, mode] of entries.slice(1)) {
    for (const name of first.keys()) if (!mode.has(name)) problems.push({ rule: 5, name, text: `${collection.label} ${name} is in ${firstName} but not in ${modeName} (D-55 rule 5)` });
    for (const name of mode.keys()) if (!first.has(name)) problems.push({ rule: 5, name, text: `${collection.label} ${name} is in ${modeName} but not in ${firstName} (D-55 rule 5)` });
    for (const [name, token] of first) {
      if (mode.has(name) && mode.get(name).type !== token.type) problems.push({ rule: 5, name, text: `${collection.label} ${name} is ${token.type} in ${firstName} but ${mode.get(name).type} in ${modeName} (D-55 rule 5)` });
    }
  }
  return problems;
}

// Splits what the rules find into problems and known items; a known entry that no longer occurs is a problem too,
// so the list only shrinks.
export function applyKnown(found, known) {
  const isKnown = (f) => known.some((k) => k.name === f.name && k.rule === f.rule);
  const problems = found.filter((f) => !isKnown(f)).map((f) => f.text);
  const items = found.filter(isKnown).map((f) => `${f.text}; fixed at ${known.find((k) => k.name === f.name && k.rule === f.rule).fix}`);
  for (const k of known) {
    if (!found.some((f) => f.name === k.name && f.rule === k.rule)) problems.push(`${k.name} (rule ${k.rule}) is on the known list but no longer breaks it: remove it from name-check-known.json`);
  }
  return { problems, known: items };
}

export const readKnown = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")).known ?? [] : []);

export function checkAll(dir, known = []) {
  const found = readCollections(dir).flatMap((c) => [...checkForm(c), ...checkUnique(c), ...checkModes(c)]);
  return applyKnown(found, known);
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? join(here, "..", "tokens");
  const { problems, known } = checkAll(dir, readKnown(process.argv[3] ?? join(here, "name-check-known.json")));
  for (const problem of problems) console.log(`name-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  for (const item of known) console.log(`name-check: known: ${item}`);
  console.log("name-check: ok");
}
