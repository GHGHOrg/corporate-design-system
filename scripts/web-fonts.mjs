// The web's font sheets (iteration 11; spec.md section 6; decisions.md D-114, D-116, D-117, D-119 to D-121): for each
// script, corp-core-fonts-asap-<script>.css and .json.
// - Aliases: every @font-face rule and every stack names a family as "Corp " plus its name exactly as in the lists,
//   so an installed font of the real name never matches; every src is url(), the release name, never local().
// - The latin sheet holds Asap's faces and sets on :root the 16 family variables: --corp-font-text and
//   --corp-font-condensed, the combined stacks (Asap, then each script file's second family in STACK_ORDER, each
//   once, then sans-serif), and the 14 --corp-type-<style>-family, each the stack its token points to. The Simplified
//   Chinese sheet sets the 16 again, Chinese before Japanese, under :lang(zh-Hans), :lang(zh-SG) and :lang(zh-CN);
//   the other sheets hold faces only.
// - Faces: style and weight from the lists; a variable file's weight and width from its fvar (Asap) or its list
//   (Noto Sans Tamil); font-display: swap; each script font's unicode-range its cmap ∩ BLOCKS for the scripts that
//   list it, plus the JOINERS it holds (a variation selector held if cmap format 14 lists it); Asap's faces none.
// - The JSON: { tokens, faces, licence }, real names only, no ranges (D-119 (6)).
// Nothing from the tag, the date or the machine. Built-in modules only.
//
// As a command: node scripts/web-fonts.mjs --out <folder> --files <script fonts folder>
//   writes the twelve files, prints each name and "web-fonts: ok".

import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { collect } from "./token-check.mjs";
import { readCmap, readFvar } from "./font-tables.mjs";
import { fontFiles, licenceFiles } from "./release-files.mjs";
import { TYPE_SCRIPTS } from "./web-tokens.mjs";
import { numberText } from "./token-layers.mjs";

export const SHEETS = ["latin", "greek", "cyrillic", "japanese", "simplified-chinese", "tamil"];
export const STACK_ORDER = ["greek", "cyrillic", "tamil", "japanese", "simplified-chinese"];
const CHINESE_FIRST = ["greek", "cyrillic", "tamil", "simplified-chinese", "japanese"];
export const aliasOf = (family) => `Corp ${family}`;

// spec.md section 6's block table, by script (Fira, listed for Greek and Cyrillic, takes both).
const r = (first, last) => [first, last];
const CJK = [
  r(0x4e00, 0x9fff), r(0x3400, 0x4dbf), r(0x20000, 0x2ffff), r(0x30000, 0x3ffff), r(0xf900, 0xfaff),
  r(0x3000, 0x303f), r(0x3040, 0x309f), r(0x30a0, 0x30ff), r(0x31f0, 0x31ff), r(0x1b000, 0x1b0ff),
  r(0x1b100, 0x1b12f), r(0x3200, 0x32ff), r(0x3300, 0x33ff), r(0xff00, 0xffef), r(0x2e80, 0x2eff),
  r(0x2f00, 0x2fdf), r(0x2ff0, 0x2fff), r(0x31c0, 0x31ef), r(0xfe30, 0xfe4f), r(0x1aff0, 0x1afff),
  r(0x1b130, 0x1b16f),
];
export const BLOCKS = {
  greek: [r(0x370, 0x3ff), r(0x1f00, 0x1fff)],
  cyrillic: [r(0x400, 0x4ff), r(0x500, 0x52f), r(0x2de0, 0x2dff), r(0xa640, 0xa69f), r(0x1c80, 0x1c8f), r(0x1e030, 0x1e08f)],
  tamil: [r(0xb80, 0xbff), r(0x11fc0, 0x11fff), r(0x964, 0x965)],
  japanese: CJK,
  "simplified-chinese": CJK,
};
export const JOINERS = [r(0x300, 0x36f), r(0x200c, 0x200d), r(0xfe00, 0xfe0f), r(0xe0100, 0xe01ef)];

const inAny = (ranges, c) => ranges.some(([a, b]) => c >= a && c <= b);
const hex = (c) => c.toString(16).toUpperCase().padStart(4, "0");

// "U+0370-0372, U+0400" from sorted code points.
export function unicodeRangeOf(codePoints) {
  const parts = [];
  for (let i = 0; i < codePoints.length; ) {
    let j = i;
    while (j + 1 < codePoints.length && codePoints[j + 1] === codePoints[j] + 1) j++;
    parts.push(i === j ? `U+${hex(codePoints[i])}` : `U+${hex(codePoints[i])}-${hex(codePoints[j])}`);
    i = j + 1;
  }
  return parts.join(", ");
}

// The code points a script font's face covers: its cmap ∩ its scripts' blocks, plus the joining characters it holds.
export function rangeOf(bytes, scripts) {
  const { codePoints, selectors } = readCmap(bytes);
  const blocks = scripts.flatMap((s) => BLOCKS[s] ?? []);
  const held = [...new Set([...codePoints, ...selectors])].sort((a, b) => a - b);
  return held.filter((c) => inAny(blocks, c) || inAny(JOINERS, c));
}

function faceOf(font, bytes) {
  let m;
  if ((m = /^(normal|italic) (\d+)$/.exec(font.style))) return { style: m[1], weight: Number(m[2]), width: 100 };
  if ((m = /^variable, wght ([\d.]+) to ([\d.]+), wdth ([\d.]+) to ([\d.]+)$/.exec(font.style))) {
    return { style: "normal", weight: [Number(m[1]), Number(m[2])], width: [Number(m[3]), Number(m[4])] };
  }
  if ((m = /^(normal|italic)$/.exec(font.style))) {
    const axes = readFvar(bytes());
    const wght = axes.find((a) => a.tag === "wght");
    const wdth = axes.find((a) => a.tag === "wdth");
    if (!wght) throw new Error(`${font.file}: listed as variable, but its fvar has no wght axis`);
    return { style: m[1], weight: [wght.min, wght.max], width: wdth ? [wdth.min, wdth.max] : 100 };
  }
  throw new Error(`${font.file}: style ${JSON.stringify(font.style)} not understood`);
}

const asList = (v) => (Array.isArray(v) ? v : [v]);
const quoted = (families) => `${families.map((f) => `"${aliasOf(f)}"`).join(", ")}, sans-serif`;

// The 16 family tokens with their families, in the latin file's order: [[name, families]].
function familyTokens(tokensDir, order) {
  const read = (s) => collect(JSON.parse(readFileSync(join(tokensDir, "scripts", `${s}.tokens.json`), "utf8")));
  const latin = read("latin");
  const scripts = Object.fromEntries(STACK_ORDER.map((s) => [s, read(s)]));
  const stack = (key) => {
    const families = [...asList(latin.get(key).value)];
    for (const s of order) for (const f of asList(scripts[s].get(key).value).slice(1)) if (!families.includes(f)) families.push(f);
    return families;
  };
  const stacks = { "font.text": stack("font.text"), "font.condensed": stack("font.condensed") };
  const list = [];
  for (const [name, token] of latin) {
    if (token.type !== "fontFamily") continue;
    if (name in stacks) {
      list.push([name, stacks[name]]);
      continue;
    }
    const target = /^\{(.+)\}$/.exec(token.value)?.[1];
    if (!(target in stacks)) throw new Error(`${name}: refers to ${token.value}, not font.text or font.condensed`);
    for (const s of STACK_ORDER) if (scripts[s].get(name)?.value !== token.value) throw new Error(`${name}: ${s} refers elsewhere than latin`);
    list.push([name, stacks[target]]);
  }
  return list;
}

const variables = (list, indent) => list.map(([name, families]) => `${indent}--corp-${name.replaceAll(".", "-")}: ${quoted(families)};`);
const range = (v, unit = "") => (Array.isArray(v) ? `${numberText(v[0])}${unit} ${numberText(v[1])}${unit}` : `${numberText(v)}${unit}`);

function faceCss(font, face, unicodeRange) {
  const lines = [
    `  font-family: "${aliasOf(font.family)}";`,
    `  src: url("${font.name}") format("${font.name.endsWith(".otf") ? "opentype" : "truetype"}");`,
    `  font-style: ${face.style};`,
    `  font-weight: ${range(face.weight)};`,
    ...(face.width === 100 ? [] : [`  font-stretch: ${range(face.width, "%")};`]),
    "  font-display: swap;",
    ...(unicodeRange === undefined ? [] : [`  unicode-range: ${unicodeRange};`]),
  ];
  return `@font-face {\n${lines.join("\n")}\n}`;
}

// Map of file name -> text: the six sheets and their JSON.
export function generateFontSheets({ fontsDir, tokensDir, filesDir }) {
  const fonts = fontFiles(fontsDir);
  const licences = licenceFiles(fontsDir);
  const families = familyTokens(tokensDir, STACK_ORDER);
  const chineseFirst = familyTokens(tokensDir, CHINESE_FIRST);
  const files = new Map();
  for (const sheet of SHEETS) {
    const own = fonts.filter((f) => f.scripts.includes(sheet));
    const licence = licences.find((l) => l.scripts.includes(sheet));
    if (!licence) throw new Error(`${sheet}: no licence`);
    const blocks = [];
    const faces = [];
    for (const font of own) {
      const path = font.path ?? join(filesDir, font.file);
      const bytes = () => {
        if (!existsSync(path)) throw new Error(`${font.file}: missing from the files folder`);
        return readFileSync(path);
      };
      const face = faceOf(font, bytes);
      const unicodeRange = font.from === "fetched" ? unicodeRangeOf(rangeOf(bytes(), font.scripts)) : undefined;
      blocks.push(faceCss(font, face, unicodeRange));
      faces.push({ family: font.family, file: font.name, style: face.style, weight: face.weight, width: face.width });
    }
    let tokens = [];
    if (sheet === "latin") {
      tokens = families;
      blocks.push(`:root {\n${variables(families, "  ").join("\n")}\n}`);
    } else if (sheet === "simplified-chinese") {
      tokens = chineseFirst;
      const selectors = TYPE_SCRIPTS["simplified-chinese"].flatMap((lang) => [`:root:lang(${lang})`, `:lang(${lang})`]);
      blocks.push(`${selectors.join(",\n")} {\n${variables(chineseFirst, "  ").join("\n")}\n}`);
    }
    const names = [...new Set(own.map((f) => f.family))].join(", ");
    const header = `/* Corporate Design System: the ${sheet} font sheet (spec.md section 6). Fonts: ${names}. Licence: ${licence.name}, SIL Open Font License 1.1. Generated from the font lists; do not edit. */`;
    files.set(`corp-core-fonts-asap-${sheet}.css`, `${[header, ...blocks].join("\n\n")}\n`);
    const json = { tokens: Object.fromEntries(tokens.map(([name, list]) => [name, { value: list }])), faces, licence: licence.name };
    files.set(`corp-core-fonts-asap-${sheet}.json`, `${JSON.stringify(json, null, 2)}\n`);
  }
  return files;
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const value = (flag) => {
    const at = args.indexOf(flag);
    return at >= 0 ? args[at + 1] : undefined;
  };
  const outDir = value("--out");
  const filesDir = value("--files");
  if (!outDir || !filesDir) {
    console.log("usage: node scripts/web-fonts.mjs --out <folder> --files <script fonts folder>");
    process.exit(2);
  }
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  mkdirSync(resolvePath(outDir), { recursive: true });
  for (const [name, text] of generateFontSheets({ fontsDir: join(root, "fonts"), tokensDir: join(root, "tokens"), filesDir: resolvePath(filesDir) })) {
    writeFileSync(join(resolvePath(outDir), name), text);
    console.log(name);
  }
  console.log("web-fonts: ok");
}
