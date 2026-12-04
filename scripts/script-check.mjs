// The design system's checks on the script token files (decisions.md D-68, D-69, D-101; spec.md 4.1, 4.3; intent-cr-02;
// plan/open-items.md OI-6). tokens/scripts/ holds one file per script; each holds every `type` token of
// base.tokens.json with the script's font stacks and its group's line heights. Built-in modules only, no packages.
// (The same names and types in every file, D-55 rule 5, is scripts/name-check.mjs's.)
//
// As a command: node scripts/script-check.mjs [tokens folder]   (default: tokens/ next to scripts/)
// prints each problem and exits 1 if there is any, else prints "script-check: ok" and exits 0.

import { existsSync, readFileSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { collect, resolveToken, checkReferences } from "./token-check.mjs";

// The scripts and their groups (D-68, D-101).
export const GROUPS = { latin: "english-like", greek: "english-like", cyrillic: "english-like", japanese: "dense", "simplified-chinese": "dense", tamil: "tall" };

const read = (path) => collect(JSON.parse(readFileSync(path, "utf8")));

export function readScripts(dir) {
  const scripts = {};
  for (const name of Object.keys(GROUPS)) {
    const path = join(dir, "scripts", `${name}.tokens.json`);
    if (existsSync(path)) scripts[name] = read(path);
  }
  return { base: read(join(dir, "base.tokens.json")), scripts };
}

const typeNames = (tokens) => [...tokens.keys()].filter((n) => n.startsWith("type."));
const valueOf = (tokens, name) => {
  const { token, error } = resolveToken(tokens, name);
  return error ? { error } : { value: JSON.stringify(token.value) };
};

// 1. All six files are there.
export function checkPresent(scripts) {
  return Object.keys(GROUPS).filter((n) => !scripts[n]).map((n) => `tokens/scripts/${n}.tokens.json is missing`);
}

// 2. Latin equals base.tokens.json's type tokens, value for value once references are followed.
export function checkLatin(base, latin) {
  const problems = [];
  for (const name of typeNames(base)) {
    const a = valueOf(base, name);
    const b = latin.has(name) ? valueOf(latin, name) : { error: "missing" };
    if (a.error || b.error) problems.push(`latin ${name}: ${b.error ?? a.error}`);
    else if (a.value !== b.value) problems.push(`latin ${name} is ${b.value}, base has ${a.value}`);
  }
  return problems;
}

// 3. Every script keeps base's sizes and weights; scripts of one group share every line height (D-69).
export function checkGroups(base, scripts) {
  const problems = [];
  const firstOfGroup = {};
  for (const [script, tokens] of Object.entries(scripts)) {
    for (const name of typeNames(base).filter((n) => /\.(size|weight)$/.test(n))) {
      const a = valueOf(base, name).value;
      const b = tokens.has(name) ? valueOf(tokens, name).value : undefined;
      if (a !== b) problems.push(`${script} ${name} is ${b}, base has ${a}: only family and line height change by script`);
    }
    const group = GROUPS[script];
    if (!firstOfGroup[group]) {
      firstOfGroup[group] = script;
      continue;
    }
    const other = scripts[firstOfGroup[group]];
    for (const name of typeNames(base).filter((n) => n.endsWith(".line-height"))) {
      const a = valueOf(other, name).value;
      const b = tokens.has(name) ? valueOf(tokens, name).value : undefined;
      if (a !== b) problems.push(`${script} ${name} is ${b}, ${firstOfGroup[group]} has ${a}: one ${group} group, one set of line heights`);
    }
  }
  return problems;
}

// 4. Every font stack starts with Asap, or Asap Condensed in the condensed stack (spec.md section 6).
export function checkStacks(scripts) {
  const problems = [];
  for (const [script, tokens] of Object.entries(scripts)) {
    for (const [name, first] of [["font.text", "Asap"], ["font.condensed", "Asap Condensed"]]) {
      const t = tokens.get(name);
      const stack = t === undefined ? [] : [t.value].flat();
      if (stack[0] !== first) problems.push(`${script} ${name} starts with ${JSON.stringify(stack[0])}, not "${first}"`);
    }
  }
  return problems;
}

export function checkAll({ base, scripts }) {
  return [
    ...checkPresent(scripts),
    ...(scripts.latin ? checkLatin(base, scripts.latin) : []),
    ...checkGroups(base, scripts),
    ...checkStacks(scripts),
    ...Object.entries(scripts).flatMap(([script, tokens]) => checkReferences(tokens, script)),
  ];
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "tokens");
  const problems = checkAll(readScripts(dir));
  for (const problem of problems) console.log(`script-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log("script-check: ok");
}
