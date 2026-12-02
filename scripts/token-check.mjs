// The design system's own checks on its token files (decisions.md D-04, D-21, D-48; ATS iteration 47 decision 5).
// Moved from ATS's TokenFilesTest: light and dark hold the same tokens of the same types; every color is a DTCG
// sRGB object whose hex matches its components; every reference resolves to a token of the same type; the card
// shadow has two layers in each theme. Built-in modules only, no packages.
//
// As a command: node scripts/token-check.mjs [tokens folder]   (default: tokens/ next to scripts/)
// prints each problem and exits 1 if there is any, else prints "token-check: ok" and exits 0.

import { readFileSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";

export const FILES = ["color.light.tokens.json", "color.dark.tokens.json", "base.tokens.json"];

// A DTCG token is an object with "$value"; a group passes its "$type" down to the tokens inside it.
export function collect(group, prefix = "", inherited = null, into = new Map()) {
  const type = typeof group.$type === "string" ? group.$type : inherited;
  for (const [key, child] of Object.entries(group)) {
    if (key.startsWith("$") || child === null || typeof child !== "object" || Array.isArray(child)) continue;
    const name = prefix === "" ? key : `${prefix}.${key}`;
    if ("$value" in child) {
      into.set(name, { type: typeof child.$type === "string" ? child.$type : type, value: child.$value });
    } else {
      collect(child, name, type, into);
    }
  }
  return into;
}

export function readTokens(dir) {
  const read = (name) => collect(JSON.parse(readFileSync(join(dir, name), "utf8")));
  return { light: read(FILES[0]), dark: read(FILES[1]), base: read(FILES[2]) };
}

const isReference = (value) => typeof value === "string" && value.startsWith("{");

// Follows a reference chain (at most 4 steps, as ATS did). Returns the token or an error text.
export function resolveToken(tokens, name) {
  let token = tokens.get(name);
  if (!token) return { error: `token ${name} does not exist` };
  for (let step = 0; step < 4; step++) {
    if (!isReference(token.value)) return { token };
    const target = token.value.slice(1, -1);
    token = tokens.get(target);
    if (!token) return { error: `${name} refers to ${target}, which does not exist` };
  }
  return isReference(token.value) ? { error: `${name}: reference chain longer than 4` } : { token };
}

// 1. Light and dark hold the same tokens, each of the same type.
export function checkSameTokens(light, dark) {
  const problems = [];
  for (const name of light.keys()) if (!dark.has(name)) problems.push(`${name} is in light but not in dark`);
  for (const name of dark.keys()) if (!light.has(name)) problems.push(`${name} is in dark but not in light`);
  for (const [name, token] of light) {
    if (dark.has(name) && dark.get(name).type !== token.type) {
      problems.push(`${name} is ${token.type} in light but ${dark.get(name).type} in dark`);
    }
  }
  return problems;
}

const toHex = (components) =>
  "#" + components.map((c) => Math.round(c * 255).toString(16).toUpperCase().padStart(2, "0")).join("");

// 2. Every color that is not a reference is a DTCG sRGB object: 3 components in 0..1, a 6-digit hex equal to
// the components, alpha in 0..1 when given.
export function checkColors(tokens, label) {
  const problems = [];
  for (const [name, token] of tokens) {
    if (token.type !== "color" || typeof token.value !== "object" || token.value === null) continue;
    const color = token.value;
    const where = `${label} ${name}`;
    if (color.colorSpace !== "srgb") problems.push(`${where}: colorSpace is ${color.colorSpace}, not srgb`);
    const c = color.components;
    if (!Array.isArray(c) || c.length !== 3 || c.some((x) => typeof x !== "number")) {
      problems.push(`${where}: components are not 3 numbers`);
      continue;
    }
    for (const x of c) if (x < 0 || x > 1) problems.push(`${where}: component ${x} is outside 0..1`);
    if (typeof color.hex !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(color.hex)) {
      problems.push(`${where}: hex ${color.hex} is not 6 digits`);
    } else if (color.hex.toUpperCase() !== toHex(c)) {
      problems.push(`${where}: hex ${color.hex} does not match its components (${toHex(c)})`);
    }
    if (color.alpha !== undefined && (typeof color.alpha !== "number" || color.alpha < 0 || color.alpha > 1)) {
      problems.push(`${where}: alpha ${color.alpha} is outside 0..1`);
    }
  }
  return problems;
}

// 3. Every reference resolves, and to a token of the same type.
export function checkReferences(tokens, label) {
  const problems = [];
  for (const [name, token] of tokens) {
    if (!isReference(token.value)) continue;
    const { token: target, error } = resolveToken(tokens, name);
    if (error) problems.push(`${label} ${error}`);
    else if (target.type !== token.type) problems.push(`${label} ${name} is ${token.type} but refers to a ${target.type}`);
  }
  return problems;
}

// 4. The card shadow has two layers (decisions.md D-08).
export function checkCardShadow(tokens, label) {
  const shadow = tokens.get("shadow.card");
  if (!shadow) return [`${label} has no shadow.card`];
  const problems = [];
  if (shadow.type !== "shadow") problems.push(`${label} shadow.card is ${shadow.type}, not shadow`);
  if (!Array.isArray(shadow.value) || shadow.value.length !== 2) problems.push(`${label} shadow.card does not have two layers`);
  return problems;
}

export function checkAll({ light, dark, base }) {
  return [
    ...checkSameTokens(light, dark),
    ...checkColors(light, "light"),
    ...checkColors(dark, "dark"),
    ...checkReferences(light, "light"),
    ...checkReferences(dark, "dark"),
    ...checkReferences(base, "base"),
    ...checkCardShadow(light, "light"),
    ...checkCardShadow(dark, "dark"),
  ];
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "tokens");
  const problems = checkAll(readTokens(dir));
  for (const problem of problems) console.log(`token-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log("token-check: ok");
}
