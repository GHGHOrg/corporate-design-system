// The web's token outputs (iteration 11; spec.md 4.7; decisions.md D-108 to D-113, D-115, D-120): for the core and
// each pack, corp-<layer>.css (CSS custom properties, both themes) and corp-<layer>-light.json, -dark.json and
// -base.json; for Japanese, Simplified Chinese and Tamil, corp-core-type-<script>.css and .json (their line heights
// under :lang()). The font sheets are scripts/web-fonts.mjs's.
// Rules: every reference resolved (D-111); colors rgba(R, G, B, A) with commas, R, G and B from the hex, A the
// exact alpha or 1; type.*.size and type.*.line-height in rem (px ÷ 16, whole px only, so exact), every other
// dimension in px (D-59, D-112); numbers and weights bare; shadow.card a list of layers; deprecated tokens and family
// tokens left out (D-115, D-120); keys in token-file order; nothing from the tag, the date or the machine, so two
// runs give the same bytes (D-97). Built-in modules only.
// The platform-neutral parts, readLayers() and resolveValue(), are exported under neutral names; the Android change
// request moves them to a shared module if it reuses them (plan/iterations/11-generators.md, decision 1).
//
// As a command: node scripts/web-tokens.mjs --out <folder> [tokens folder]
//   writes every output into <folder>, prints each name and "web-tokens: ok".

import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { collect, readTokens, readPacks, resolveToken } from "./token-check.mjs";

export const TYPE_SCRIPTS = { japanese: ["ja"], "simplified-chinese": ["zh-Hans", "zh-SG", "zh-CN"], tamil: ["ta"] };
const REM = /^type\.[^.]+\.(size|line-height)$/;

// --- Platform-neutral: the layers and their references.

// [{ name, light, dark, base, scope }]: the core first, then each pack by name; scope holds the maps a layer's
// references resolve in (a pack's own tokens and the core's).
export function readLayers(dir) {
  const core = readTokens(dir);
  const layers = [{ name: "core", ...core, scope: core }];
  for (const [name, pack] of Object.entries(readPacks(dir))) {
    const scope = Object.fromEntries(["light", "dark", "base"].map((t) => [t, new Map([...core[t], ...pack[t]])]));
    layers.push({ name, light: pack.light, dark: pack.dark, base: pack.base, scope });
  }
  return layers;
}

// The literal value a token ends at, following its references.
export function resolveValue(tokens, name) {
  const { token, error } = resolveToken(tokens, name);
  if (error) throw new Error(error);
  return token.value;
}

// --- The web's forms.

export function numberText(n) {
  if (typeof n !== "number" || !Number.isFinite(n)) throw new Error(`${n}: not a number`);
  const text = String(n);
  if (/e/i.test(text)) throw new Error(`${n}: no plain decimal form`);
  return text;
}

// rem = px ÷ 16 for a whole px value, which always ends within four decimal places, so it is exact.
export function remOf(px) {
  if (!Number.isInteger(px)) throw new Error(`${px}px: not a whole number, so its rem is not exact (spec.md 4.7)`);
  return numberText(px / 16);
}

export function rgba(color) {
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color.hex ?? "");
  if (!hex) throw new Error(`${JSON.stringify(color.hex)}: not a 6-digit hex`);
  const [r, g, b] = hex.slice(1).map((h) => parseInt(h, 16));
  return `rgba(${r}, ${g}, ${b}, ${numberText(color.alpha ?? 1)})`;
}

function px(name, dimension) {
  if (dimension?.unit !== "px") throw new Error(`${name}: a dimension in ${dimension?.unit}, not px`);
  return dimension.value;
}

const SHADOW_PARTS = ["offsetX", "offsetY", "blur", "spread"];

// { css, json } for one token's resolved value.
function webValue(name, type, value) {
  switch (type) {
    case "color": {
      const text = rgba(value);
      return { css: text, json: { value: text } };
    }
    case "dimension": {
      const n = px(name, value);
      if (REM.test(name)) {
        const rem = remOf(n);
        return { css: `${rem}rem`, json: { value: Number(rem), unit: "rem" } };
      }
      return { css: `${numberText(n)}px`, json: { value: n, unit: "px" } };
    }
    case "number":
    case "fontWeight":
      return { css: numberText(value), json: { value } };
    case "shadow": {
      const layers = Array.isArray(value) ? value : [value];
      const json = layers.map((layer) => {
        if (layer.inset) throw new Error(`${name}: an inset shadow has no web output rule yet`);
        const parts = Object.fromEntries(SHADOW_PARTS.map((p) => [p, { value: px(`${name}.${p}`, layer[p]), unit: "px" }]));
        return { color: rgba(layer.color), ...parts };
      });
      const css = json.map((l) => `${SHADOW_PARTS.map((p) => `${numberText(l[p].value)}px`).join(" ")} ${l.color}`).join(", ");
      return { css, json: { value: json } };
    }
    default:
      throw new Error(`${name}: type ${type} has no web output rule yet`);
  }
}

// [[name, { css, json }]] for a map's tokens, in file order, without deprecated or family tokens.
function entries(tokens, scope) {
  const list = [];
  for (const [name, token] of tokens) {
    if (token.deprecated !== undefined || token.type === "fontFamily") continue;
    list.push([name, webValue(name, token.type, resolveValue(scope, name))]);
  }
  return list;
}

const cssName = (name) => `--corp-${name.replaceAll(".", "-")}`;
const declarations = (list, indent) => list.map(([name, v]) => `${indent}${cssName(name)}: ${v.css};`);
const cssBlock = (selectors, lines, indent = "") => `${selectors.map((s) => indent + s).join(",\n")} {\n${lines.join("\n")}\n${indent}}`;
const jsonFile = (list) => `${JSON.stringify({ tokens: Object.fromEntries(list.map(([name, v]) => [name, v.json])) }, null, 2)}\n`;

export function layerOutputs(layer) {
  const base = entries(layer.base, layer.scope.base);
  const light = entries(layer.light, layer.scope.light);
  const dark = entries(layer.dark, layer.scope.dark);
  const header = `/* Corporate Design System: the ${layer.name} layer's tokens as CSS custom properties (spec.md 4.7). Generated from the token files; do not edit. */`;
  const css = [
    header,
    cssBlock([":root"], declarations(base, "  ")),
    cssBlock([":root", '[data-corp-theme="light"]'], ["  color-scheme: light;", ...declarations(light, "  ")]),
    cssBlock(['[data-corp-theme="dark"]'], ["  color-scheme: dark;", ...declarations(dark, "  ")]),
    `@media (prefers-color-scheme: dark) {\n${cssBlock([':root:not([data-corp-theme="light"])'], ["    color-scheme: dark;", ...declarations(dark, "    ")], "  ")}\n}`,
  ].join("\n\n");
  return new Map([
    [`corp-${layer.name}.css`, `${css}\n`],
    [`corp-${layer.name}-light.json`, jsonFile(light)],
    [`corp-${layer.name}-dark.json`, jsonFile(dark)],
    [`corp-${layer.name}-base.json`, jsonFile(base)],
  ]);
}

export function typeOutputs(script, scriptTokens) {
  const langs = TYPE_SCRIPTS[script];
  const lineHeights = new Map([...scriptTokens].filter(([name]) => /^type\.[^.]+\.line-height$/.test(name)));
  const list = entries(lineHeights, scriptTokens);
  const header = `/* Corporate Design System: ${script} line heights under :lang(), the core's names (spec.md 4.7, D-108). Generated from the token files; do not edit. */`;
  const selectors = langs.flatMap((lang) => [`:root:lang(${lang})`, `:lang(${lang})`]);
  return new Map([
    [`corp-core-type-${script}.css`, `${header}\n\n${cssBlock(selectors, declarations(list, "  "))}\n`],
    [`corp-core-type-${script}.json`, jsonFile(list)],
  ]);
}

// Map of file name -> text, every token output of the tokens folder.
export function generateWebTokens(dir) {
  const files = new Map();
  for (const layer of readLayers(dir)) for (const [name, text] of layerOutputs(layer)) files.set(name, text);
  for (const script of Object.keys(TYPE_SCRIPTS)) {
    const path = join(dir, "scripts", `${script}.tokens.json`);
    if (!existsSync(path)) continue;
    for (const [name, text] of typeOutputs(script, collect(JSON.parse(readFileSync(path, "utf8"))))) files.set(name, text);
  }
  return files;
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--out");
  if (at < 0 || !args[at + 1]) {
    console.log("usage: node scripts/web-tokens.mjs --out <folder> [tokens folder]");
    process.exit(2);
  }
  const outDir = resolvePath(args[at + 1]);
  const rest = args.filter((_, i) => i !== at && i !== at + 1);
  const dir = resolvePath(rest[0] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "tokens"));
  mkdirSync(outDir, { recursive: true });
  for (const [name, text] of generateWebTokens(dir)) {
    writeFileSync(join(outDir, name), text);
    console.log(name);
  }
  console.log("web-tokens: ok");
}
