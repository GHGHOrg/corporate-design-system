// The token layers, platform-neutral (iteration 12, step 2a; plan/iterations/12-android-and-icons.md, section 10,
// decision 1): what every output generator reads, whatever the platform. Moved unchanged from scripts/web-tokens.mjs,
// as iteration 11 planned (plan/iterations/11-generators.md, decision 1); this file is their one home.
// - readLayers(): the core and each pack, each with the maps its references resolve in; since iteration 14 each
//   layer's own maps hold its roles only, without its hues and slots (D-138).
// - resolveValue(): the literal value a token ends at, following its references (D-111).
// - numberText(): a number as plain decimal text, refusing one with no plain decimal form.
// - alphaByte(): an alpha as the 8 bits Android's #AARRGGBB holds, round(alpha × 255) with halves up (D-131); here, not
//   in the Android generator, so scripts/contrast-check.mjs and scripts/android-tokens.mjs share it without the check
//   loading a generator (iteration 12, step 4).
// Built-in modules only.

import { readTokens, readPacks, resolveToken } from "./token-check.mjs";

// A layer's hue and slot groups (iteration 14; spec.md 4.1, 4.2): `color.hue.*` and `color.palette.*` in the core,
// `<pack>.color.hue.*` and `<pack>.color.palette.*` in a pack.
export const isHueOrSlot = (layer, name) => {
  const prefix = layer === "core" ? "color." : `${layer}.color.`;
  return name.startsWith(`${prefix}hue.`) || name.startsWith(`${prefix}palette.`);
};
const rolesOnly = (layer, tokens) => new Map([...tokens].filter(([name]) => !isHueOrSlot(layer, name)));

// [{ name, light, dark, base, scope }]: the core first, then each pack by name. light, dark and base hold the
// layer's tokens without its hues and slots, so every generator writes roles only (D-138; spec.md 4.7, Roles only);
// scope holds the maps a layer's references resolve in, whole (a pack's own tokens and the core's, hues and slots
// included), so every role still resolves to its value.
export function readLayers(dir) {
  const core = readTokens(dir);
  const own = (layer, tokens) => Object.fromEntries(["light", "dark", "base"].map((t) => [t, rolesOnly(layer, tokens[t])]));
  const layers = [{ name: "core", ...own("core", core), scope: core }];
  for (const [name, pack] of Object.entries(readPacks(dir))) {
    const scope = Object.fromEntries(["light", "dark", "base"].map((t) => [t, new Map([...core[t], ...pack[t]])]));
    layers.push({ name, ...own(name, pack), scope });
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
