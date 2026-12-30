// Android's token outputs (iteration 12, step 4; spec.md 4.7.2; decisions.md D-122, D-125 to D-132): for the core and
// each pack, the values resources of its `res/` tree, one file per folder named after the layer, so two layers' trees
// copy into one app without a clash: values/corp_<layer>.xml (the light colours, and the dimens, floats and integers,
// none of which differs by theme) and values-night/corp_<layer>.xml (the dark colours only); for the core also
// values-<qualifier>/corp_core.xml with the line heights of Japanese, Simplified Chinese and Tamil (D-108's shape,
// D-132), under the core's names; since iteration 14, each pack's core copy of them (D-138). The zips are
// scripts/android-outputs.mjs's.
// Rules: names `corp_` plus the token's name with each . and - as _ (D-127); every reference resolved (D-111); a colour
// #AARRGGBB, RRGGBB from the hex and AA = round(alpha × 255), halves up (D-131); a dimension in dp, type.*.size and
// type.*.line-height in sp (D-59, D-69), the number as in the token file; a fontWeight an <integer>, refused unless a
// whole number from 1 to 1000; a number a float item, <item type="dimen" format="float"> (D-128, D-133); family
// tokens, shadow.card and the 22 names deprecated before any output carried them left out (D-125, D-126, D-129), every
// other deprecated name kept, a comment with its mark on the line before it (D-200; iteration 16); a theme file may hold colours only, since
// values-night/ holds colours only; resources in token-file order; UTF-8, LF; nothing from the tag, the date or the
// machine, so two runs give the same bytes (D-97). Built-in modules only.

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { collect } from "./token-check.mjs";
import { readLayers, readCopies, resolveValue, numberText, alphaByte, isLeftOut, deprecationMark } from "./token-layers.mjs";
import { TYPE_SCRIPTS } from "./web-tokens.mjs";

// Each script with a type output and its Android qualifier (D-132), drawn from the web's list so the two keep the
// same scripts; the web's tags are its own (TYPE_SCRIPTS).
const ANDROID_QUALIFIER = { japanese: "ja", "simplified-chinese": "b+zh+Hans", tamil: "ta" };

// { script: qualifier } for each script, refusing one with no qualifier, naming it.
export function qualifiersFor(scripts, qualifiers) {
  return Object.fromEntries(
    scripts.map((script) => {
      if (!qualifiers[script]) throw new Error(`${script}: a script with a type output and no Android qualifier (spec.md 4.7.2, D-132)`);
      return [script, qualifiers[script]];
    }),
  );
}

// Built when this module loads, on purpose: a script given a type output without an Android qualifier stops every
// generator and the rebuild that import this file, until its qualifier is chosen.
export const QUALIFIERS = qualifiersFor(Object.keys(TYPE_SCRIPTS), ANDROID_QUALIFIER);

const SP = /^type\.[^.]+\.(size|line-height)$/;

export const resourceName = (name) => `corp_${name.replace(/[.-]/g, "_")}`;

const byte = (n) => n.toString(16).toUpperCase().padStart(2, "0");

export function androidColor(color) {
  const hex = /^#([0-9a-f]{6})$/i.exec(color.hex ?? "");
  if (!hex) throw new Error(`${JSON.stringify(color.hex)}: not a 6-digit hex`);
  return `#${byte(alphaByte(color.alpha ?? 1))}${hex[1].toUpperCase()}`;
}

function px(name, dimension) {
  if (dimension?.unit !== "px") throw new Error(`${name}: a dimension in ${dimension?.unit}, not px`);
  return dimension.value;
}

// One resource element for one token's resolved value.
function element(name, type, value) {
  const id = resourceName(name);
  switch (type) {
    case "color":
      return `<color name="${id}">${androidColor(value)}</color>`;
    case "dimension":
      return `<dimen name="${id}">${numberText(px(name, value))}${SP.test(name) ? "sp" : "dp"}</dimen>`;
    case "number":
      return `<item name="${id}" type="dimen" format="float">${numberText(value)}</item>`;
    case "fontWeight":
      if (!Number.isInteger(value) || value < 1 || value > 1000) throw new Error(`${name}: a fontWeight of ${value} is not a whole number from 1 to 1000`);
      return `<integer name="${id}">${numberText(value)}</integer>`;
    default:
      throw new Error(`${name}: type ${type} has no Android output rule yet`);
  }
}

// The lines of a map's tokens, in file order, without the names left out, family tokens or shadow.card: an element each,
// a deprecated token's with its mark as a comment on the line before (D-200; spec.md 4.7.2).
function elements(tokens, scope, { themed = false } = {}) {
  const list = [];
  for (const [name, token] of tokens) {
    if (isLeftOut(name, token) || token.type === "fontFamily" || token.type === "shadow") continue;
    if (themed && token.type !== "color") throw new Error(`${name}: a ${token.type} in a theme file; only colours differ by theme on Android (values-night/ holds colours only)`);
    const mark = deprecationMark(name, token, resourceName);
    if (mark) list.push(`    <!-- ${mark} -->`);
    list.push(`    ${element(name, token.type, resolveValue(scope, name))}`);
  }
  return list;
}

const resources = (what, lines) => `<?xml version="1.0" encoding="utf-8"?>\n<!-- Corporate Design System: ${what} as Android resources (spec.md 4.7.2). Generated from the token files; do not edit. -->\n<resources>\n${lines.join("\n")}\n</resources>\n`;

// Map of res path -> text for one layer's values and values-night. A pack's core copy (layer.pack set;
// scripts/token-layers.mjs's readCopies()) keeps the core's file and resource names; only its comment, line 2, names
// the pack (iteration 14; D-138; spec.md 4.7.2).
export function layerResources(layer) {
  const file = `corp_${layer.name}.xml`;
  const light = elements(layer.light, layer.scope.light, { themed: true });
  const dark = elements(layer.dark, layer.scope.dark, { themed: true });
  const base = elements(layer.base, layer.scope.base);
  const through = layer.pack ? `, resolved through the ${layer.pack} pack,` : "";
  return new Map([
    [`values/${file}`, resources(`the ${layer.name} layer's tokens, light and theme-free${through}`, [...light, ...base])],
    [`values-night/${file}`, resources(`the ${layer.name} layer's dark colours${through}`, dark)],
  ]);
}

// Map of res path -> text for one script's line heights, under the core's names (D-108's shape).
export function scriptResources(script, scriptTokens) {
  const lineHeights = new Map([...scriptTokens].filter(([name]) => /^type\.[^.]+\.line-height$/.test(name)));
  return new Map([[`values-${QUALIFIERS[script]}/corp_core.xml`, resources(`${script} line heights, the core's names`, elements(lineHeights, scriptTokens))]]);
}

// Map of res path -> text for the script folders of the tokens folder, under the core's names.
function scriptFolders(dir) {
  const out = new Map();
  for (const script of Object.keys(QUALIFIERS)) {
    const path = join(dir, "scripts", `${script}.tokens.json`);
    if (!existsSync(path)) continue;
    for (const [name, text] of scriptResources(script, collect(JSON.parse(readFileSync(path, "utf8"))))) out.set(name, text);
  }
  return out;
}

// Map of layer name -> Map of res path -> text, for every layer of the tokens folder, with mobile's values (iteration
// 16; D-169).
export function generateAndroidTokens(dir) {
  const out = new Map();
  for (const layer of readLayers(dir, { platform: "mobile" })) out.set(layer.name, layerResources(layer));
  const core = out.get("core");
  for (const [name, text] of scriptFolders(dir)) core.set(name, text);
  return out;
}

// Map of pack name -> Map of res path -> text: each pack's core copy (iteration 14; D-138; spec.md 4.7.2), everything
// the core's values hold, resolved through the pack, under the core's file and resource names; its script folders,
// which hold no colour, are the core's own. Taken in place of the core's, never beside it, so its names are not
// checked against the layers' (checkResourceNames()).
export function generateAndroidCopies(dir) {
  const scripts = scriptFolders(dir);
  return new Map(readCopies(dir, { platform: "mobile" }).map((copy) => [copy.pack, new Map([...layerResources(copy), ...scripts])]));
}

// The R class each resource element goes to: a float item is a dimen (D-128).
const R_CLASS = { color: "color", dimen: "dimen", integer: "integer" };
function rClass(kind, attrs) {
  if (kind !== "item") return R_CLASS[kind];
  return /\btype="([a-z]+)"/.exec(attrs)?.[1];
}

// The R names a values file declares: ["R.color.corp_color_link", …], a float item as R.dimen.
export const resourcesOf = (xml) => [...xml.matchAll(/<(color|dimen|integer|item) name="([^"]+)"([^>]*)>/g)].map((m) => `R.${rClass(m[1], m[3])}.${m[2]}`);

// Problems where one R.<class>.<name> appears twice in one folder (values/, values-night/, …), across every layer, so
// an app copying the trees into one res/ gets a clash (D-127). One name in values/ and values-night/ is its light and
// dark value, not a clash.
export function checkResourceNames(layers) {
  const seen = new Map();
  const problems = [];
  for (const files of layers.values()) {
    for (const [path, xml] of files) {
      const folder = path.slice(0, path.indexOf("/") + 1);
      for (const key of resourcesOf(xml)) {
        const at = `${key} ${folder}`;
        if (seen.has(at)) problems.push(`${key}: twice in ${folder} (${seen.get(at)}, ${path})`);
        else seen.set(at, path);
      }
    }
  }
  return problems;
}
