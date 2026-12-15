// The token layers, platform-neutral (iteration 12, step 2a; plan/iterations/12-android-and-icons.md, section 10,
// decision 1): what every output generator reads, whatever the platform. Moved unchanged from scripts/web-tokens.mjs,
// as iteration 11 planned (plan/iterations/11-generators.md, decision 1); this file is their one home.
// - readLayers(): the core and each pack, each with the maps its references resolve in.
// - resolveValue(): the literal value a token ends at, following its references (D-111).
// - numberText(): a number as plain decimal text, refusing one with no plain decimal form.
// - alphaByte(): an alpha as the 8 bits Android's #AARRGGBB holds, round(alpha × 255) with halves up (D-131); here, not
//   in the Android generator, so scripts/contrast-check.mjs and scripts/android-tokens.mjs share it without the check
//   loading a generator (iteration 12, step 4).
// Built-in modules only.

import { readTokens, readPacks, resolveToken } from "./token-check.mjs";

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

export function numberText(n) {
  if (typeof n !== "number" || !Number.isFinite(n)) throw new Error(`${n}: not a number`);
  const text = String(n);
  if (/e/i.test(text)) throw new Error(`${n}: no plain decimal form`);
  return text;
}

// An 8-bit alpha, round(alpha × 255) with halves up (JavaScript's Math.round), as Android's #AARRGGBB holds it (D-131).
export const alphaByte = (alpha) => Math.round(alpha * 255);
