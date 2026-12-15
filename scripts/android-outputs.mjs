// Android's release files (iteration 12, step 6; spec.md 4.7.2; decisions.md D-124): one zip per layer,
// corp-<layer>-android.zip, holding a ready res/ tree (the values resources of scripts/android-tokens.mjs and the
// drawables of scripts/icon-outputs.mjs) and, at the zip's root beside it, LICENSE-lucide.txt as git stores it, so res/
// holds only resources and an app copies it whole (a .txt at res/'s top built without error on the Android Gradle
// Plugin 9.4.1, compileSdk 37, at iteration 12's step 8). Written by scripts/zip.mjs's writeZip(),
// stored with fixed bytes, so two runs give the same zip (D-97). The R names are checked once more across the layers'
// trees (D-127) before any zip is written. Built-in modules only.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generateAndroidTokens, checkResourceNames } from "./android-tokens.mjs";
import { generateIconOutputs } from "./icon-outputs.mjs";
import { writeZip } from "./zip.mjs";
import { toStored } from "./blob.mjs";

// Map of release name -> zip bytes; `icons` may be handed in (generateIconOutputs's result), so a release builds them
// once.
export function generateAndroidOutputs({ tokensDir, iconsDir, icons = generateIconOutputs(iconsDir) }) {
  const tokens = generateAndroidTokens(tokensDir);
  const problems = checkResourceNames(tokens);
  if (problems.length) throw new Error(problems.join("\n"));
  const licence = toStored(readFileSync(join(iconsDir, "LICENSE-lucide")));
  const layers = ["core", ...[...new Set([...tokens.keys(), ...icons.keys()])].filter((l) => l !== "core").sort()];
  const out = new Map();
  for (const layer of layers) {
    const files = [...(tokens.get(layer) ?? new Map()), ...(icons.get(layer)?.drawables ?? new Map())];
    out.set(`corp-${layer}-android.zip`, writeZip([{ name: "LICENSE-lucide.txt", data: licence }, ...files.map(([path, text]) => ({ name: `res/${path}`, data: text }))]));
  }
  return out;
}
