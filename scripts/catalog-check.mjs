// The Component Catalog's check (iteration 08 step 8; plan/iterations/08-core-pack-and-brand.md section 5, the owner's
// B): the catalog draws from the release files, so it cannot drift from them again (iteration 06's findings 1 to 8).
// - Tokens: its <style id="catalog-tokens"> holds :root (base sizes), .panel (light colours) and .panel.dark (dark
//   colours), each custom property named after a token of the core or a pack as the web outputs name it (--corp- and
//   dots as hyphens: --corp-color-main-action, --corp-finance-color-gain; D-109), with that token's value in that
//   theme, and never a deprecated token.
// - Variables (iteration 11, D-109): every var(--…) names a variable the catalog declares; outside the token block
//   the catalog's own variables are named --catalog-….
// - Icons: its <script id="catalog-icons" type="application/json"> maps "lucide/<name>" (icons/lucide/) and
//   "<pack>/lucide/<name>" (icons/<pack>/lucide/) to markup equal to the file's own, byte for byte once whitespace
//   is set aside.
// - Fonts: nothing from Google Fonts; every @font-face file is in fonts/ (spec.md rule 3).
// - Layers: a section marked data-layer="core" and one marked data-layer="finance", so the pack's part can be lifted
//   out when packs and their models arrive.
// - Scripts: no call that parses text as HTML (innerHTML, outerHTML, insertAdjacentHTML, document.write).
// Built-in modules only, no packages.
//
// As a command: node scripts/catalog-check.mjs [catalog file] [repository folder]
// prints each problem and exits 1 if there is any, else prints "catalog-check: ok" and exits 0.

import { readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { readTokens, readPacks, resolveToken } from "./token-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));

// A token's CSS name, as in the web outputs (spec.md 4.7, D-109): --corp- and its dotted name with dots as hyphens.
export const cssName = (token) => `--corp-${token.replace(/\./g, "-")}`;

// Every layer's tokens, merged per theme: the core's and each pack's.
export function readLayers(root) {
  const dir = join(root, "tokens");
  const core = readTokens(dir);
  const packs = Object.values(readPacks(dir));
  const merge = (part) => new Map([core[part], ...packs.map((p) => p[part])].flatMap((m) => [...m]));
  return { light: merge("light"), dark: merge("dark"), base: merge("base") };
}

// The token block: :root, .panel and .panel.dark, each as a Map of custom property to its written value.
export function tokenBlock(html) {
  const m = html.match(/<style id="catalog-tokens">([\s\S]*?)<\/style>/);
  if (!m) return null;
  const css = m[1];
  const rule = (re) => {
    const found = css.match(re);
    const out = new Map();
    if (!found) return out;
    for (const decl of found[1].split(";")) {
      const d = decl.match(/^\s*(--[a-z0-9-]+)\s*:\s*([\s\S]+?)\s*$/);
      if (d) out.set(d[1], d[2]);
    }
    return out;
  };
  return { base: rule(/:root\s*\{([^}]*)\}/), light: rule(/(?:^|[\s}])\.panel\s*\{([^}]*)\}/), dark: rule(/\.panel\.dark\s*\{([^}]*)\}/) };
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const colour = (v) => (v.alpha === undefined || v.alpha === 1 ? v.hex.toUpperCase() : `rgba(${rgb(v.hex).join(", ")}, ${v.alpha})`);
const px = (d) => `${d.value}${d.unit}`;

// A token's value written as the catalog writes it in CSS.
export function written(token) {
  const v = token.value;
  if (token.type === "color") return colour(v);
  if (token.type === "dimension") return px(v);
  if (token.type === "number") return String(v);
  if (token.type === "shadow") return v.map((l) => `${px(l.offsetX)} ${px(l.offsetY)} ${px(l.blur)} ${px(l.spread)} ${colour(l.color)}`).join(", ");
  return null;
}

const same = (a, b) => a.replace(/\s+/g, " ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").replace(/\s*,\s*/g, ", ").toUpperCase() === b.replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ").toUpperCase();

export function checkTokens(block, layers) {
  if (!block) return ['no <style id="catalog-tokens"> block: the catalog draws from the token files'];
  const problems = [];
  const byCss = (part) => new Map([...layers[part].keys()].map((name) => [cssName(name), name]));
  for (const part of ["base", "light", "dark"]) {
    const names = byCss(part);
    const other = part === "base" ? byCss("light") : byCss("base");
    for (const [prop, value] of block[part]) {
      const name = names.get(prop);
      if (!name) {
        problems.push(other.has(prop) ? `${part} ${prop}: ${other.get(prop)} belongs in ${part === "base" ? ".panel and .panel.dark" : ":root"}` : `${part} ${prop} is no token of the core or a pack`);
        continue;
      }
      const token = layers[part].get(name);
      if ("deprecated" in token) {
        problems.push(`${part} ${prop} is the deprecated ${name}; the catalog draws the final names`);
        continue;
      }
      const { token: final, error } = resolveToken(layers[part], name);
      if (error) {
        problems.push(`${part} ${prop}: ${error}`);
        continue;
      }
      const expected = written(final);
      if (expected === null) problems.push(`${part} ${prop}: a ${final.type} token is not drawn from the block`);
      else if (!same(value, expected)) problems.push(`${part} ${prop} is ${value}, the token ${name} is ${expected}`);
    }
  }
  return problems;
}

// An SVG's inner markup with whitespace set aside, so a file and its copy in the catalog compare equal.
const inner = (svg) => {
  const start = svg.indexOf(">", svg.indexOf("<svg"));
  const body = svg.includes("<svg") ? svg.slice(start + 1, svg.lastIndexOf("</svg>")) : svg;
  return body.replace(/\s+/g, " ").replace(/\s*\/>/g, "/>").replace(/>\s+</g, "><").trim();
};

export function checkIcons(html, root) {
  const m = html.match(/<script id="catalog-icons" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) return ['no <script id="catalog-icons"> block: the catalog draws its icons from icons/'];
  const problems = [];
  for (const [key, markup] of Object.entries(JSON.parse(m[1]))) {
    const rel = `icons/${key}.svg`;
    const path = join(root, rel);
    if (!/^([a-z0-9-]+\/)?lucide\/[a-z0-9-]+$/.test(key) || !existsSync(path)) {
      problems.push(`icon ${key}: no file ${rel}`);
      continue;
    }
    if (inner(markup) !== inner(readFileSync(path, "utf8"))) problems.push(`icon ${key} differs from ${rel}`);
  }
  return problems;
}

export function checkFonts(html, root) {
  const problems = [];
  if (/fonts\.(googleapis|gstatic)\.com/.test(html)) problems.push("the catalog loads a font from Google; spec.md rule 3: the system's fonts come from fonts/");
  for (const m of html.matchAll(/@font-face\s*\{[^}]*?src:\s*([^;}]+)/g)) {
    for (const u of m[1].matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
      const url = u[1];
      if (!url.startsWith("../fonts/")) problems.push(`font ${url} is not in fonts/ (spec.md rule 3)`);
      else if (!existsSync(join(root, "fonts", decodeURIComponent(url.slice("../fonts/".length))))) problems.push(`font ${url} is not in fonts/`);
    }
  }
  return problems;
}

// The catalog's own scripts never parse text as HTML (CodeQL js/xss-through-dom on pull request #17): elements are
// built with DOM calls, an icon's markup is parsed as SVG, and text goes in as text. A JSON data block is not a script.
const HTML_SINKS = ["innerHTML", "outerHTML", "insertAdjacentHTML", "document.write"];
export function checkScripts(html) {
  const problems = [];
  // Tags in any case, and a closing tag with anything before its ">" (CodeQL js/bad-tag-filter on pull request #17).
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)) {
    if (/type\s*=\s*["']?application\/json/i.test(m[1] ?? "")) continue;
    for (const sink of HTML_SINKS) if (m[2].includes(sink)) problems.push(`the catalog's script parses text as HTML (${sink}); build elements with DOM calls`);
  }
  return problems;
}

// Every var(--…) names a custom property the catalog declares somewhere (a style block or a style attribute), so a
// rename that misses a use cannot pass silently (D-109, iteration 11).
export function checkVars(html) {
  const defined = new Set([...html.matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)].map((m) => m[1]));
  const used = new Set([...html.matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)].map((m) => m[1]));
  return [...used].filter((name) => !defined.has(name)).map((name) => `var(${name}) names no variable the catalog defines`);
}

// Outside the token block, every custom property the catalog declares is its own and named --catalog-… (D-109).
export function checkOwnNames(html) {
  const rest = html.replace(/<style id="catalog-tokens">[\s\S]*?<\/style>/, "");
  const declared = new Set([...rest.matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)].map((m) => m[1]));
  return [...declared].filter((name) => !name.startsWith("--catalog-")).map((name) => `${name}: the catalog's own variables are named --catalog-… (D-109)`);
}

export function checkLayers(html) {
  return ["core", "finance"].filter((l) => !html.includes(`data-layer="${l}"`)).map((l) => `no section marked data-layer="${l}"`);
}

export function checkAll(catalogPath, root) {
  const html = readFileSync(catalogPath, "utf8");
  return [...checkTokens(tokenBlock(html), readLayers(root)), ...checkIcons(html, root), ...checkFonts(html, root), ...checkLayers(html), ...checkScripts(html), ...checkVars(html), ...checkOwnNames(html)];
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolvePath(process.argv[3] ?? join(here, ".."));
  const file = resolvePath(process.argv[2] ?? join(root, "catalog", "component-catalog.html"));
  const problems = checkAll(file, root);
  for (const problem of problems) console.log(`catalog-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log("catalog-check: ok");
}
