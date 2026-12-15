// The icons' outputs (iteration 12, step 5; spec.md 4.7, 5; decisions.md D-122, D-123, D-124, D-86, D-83): for the core
// and each pack, from its meanings.json (the core's icons/meanings.json, a pack's icons/<pack>/meanings.json):
// - an SVG per icon, corp-<layer>-icon-<meaning>.svg, its source file byte for byte as git stores it (LF), renamed only;
// - a vector drawable per icon, drawable/corp_ic_<meaning>.xml in the core and drawable/corp_<layer>_ic_<meaning>.xml in
//   a pack, each - as _, written by scripts/vector-drawable.mjs, autoMirrored where the record mirrors, each checked by
//   the lasting guard of D-83 before it is returned;
// - an icon whose record has `leaving` (D-98) left out of its layer's outputs (D-123), by that field, never a list;
// - a meaning that would give an invalid drawable or SVG name (not lower-case words joined by hyphens) refused.
// The system name is the icon's meaning (D-122). Nothing from the tag, the date or the machine, so two runs give the
// same bytes (D-97). The Android zips are scripts/android-outputs.mjs's. Built-in modules only.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { toStored } from "./blob.mjs";
import { toVectorDrawable, checkDrawable } from "./vector-drawable.mjs";

export const svgName = (layer, meaning) => `corp-${layer}-icon-${meaning}.svg`;
export const drawableName = (layer, meaning) => `corp_${layer === "core" ? "" : `${layer}_`}ic_${meaning.replaceAll("-", "_")}`;

// [{ name, dir }]: the core (the icons folder itself), then each pack folder holding a meanings.json, by name.
function layersOf(iconsDir) {
  const packs = readdirSync(iconsDir)
    .filter((name) => statSync(join(iconsDir, name)).isDirectory() && existsSync(join(iconsDir, name, "meanings.json")))
    .sort();
  return [{ name: "core", dir: iconsDir }, ...packs.map((name) => ({ name, dir: join(iconsDir, name) }))];
}

// Map of layer -> { svgs: Map of release name -> text, drawables: Map of res path -> text, sources: Map of release
// name -> the source file, relative to its layer's folder }.
export function generateIconOutputs(iconsDir) {
  const out = new Map();
  for (const { name: layer, dir } of layersOf(iconsDir)) {
    const records = JSON.parse(readFileSync(join(dir, "meanings.json"), "utf8")).icons;
    const svgs = new Map();
    const drawables = new Map();
    const sources = new Map();
    const meanings = new Set();
    for (const record of records) {
      if (record.leaving) continue;
      // A meaning names a drawable (lower-case letters, digits and _ only, as Android's resource file names) and an SVG
      // (letters, digits and - on the release), so it is lower-case words joined by hyphens, starting with a letter.
      const drawable = drawableName(layer, record.meaning ?? "");
      if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(record.meaning ?? "") || !/^[a-z][a-z0-9_]*$/.test(drawable)) {
        throw new Error(`${layer}: the meaning ${JSON.stringify(record.meaning)} gives no valid drawable or SVG name (a meaning is lower-case words joined by hyphens, D-122)`);
      }
      if (meanings.has(record.meaning)) throw new Error(`${layer}: the meaning ${record.meaning} twice`);
      meanings.add(record.meaning);
      const source = `${record.source}/${record.file}.svg`;
      const path = join(dir, source);
      if (!existsSync(path)) throw new Error(`${layer}: ${record.file}.svg, the source of ${record.meaning}, is not in ${record.source}/`);
      const text = toStored(readFileSync(path)).toString("utf8");
      const svg = svgName(layer, record.meaning);
      svgs.set(svg, text);
      sources.set(svg, source);
      const res = `drawable/${drawable}.xml`;
      const xml = toVectorDrawable(text, { name: record.meaning, source: record.file, mirror: record.mirror === true });
      const problems = checkDrawable(xml, `${layer} ${res}`);
      if (problems.length) throw new Error(problems.join("\n"));
      drawables.set(res, xml);
    }
    out.set(layer, { svgs, drawables, sources });
  }
  return out;
}
