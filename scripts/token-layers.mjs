// The token layers, platform-neutral (iteration 12, step 2a; plan/iterations/12-android-and-icons.md, section 10,
// decision 1): what every output generator reads, whatever the platform. Moved unchanged from scripts/web-tokens.mjs,
// as iteration 11 planned (plan/iterations/11-generators.md, decision 1); this file is their one home.
// - readLayers(): the core and each pack, each with the maps its references resolve in; since iteration 14 each
//   layer's own maps hold its roles only, without its hues and slots (D-138).
//   Since iteration 16 the core's base lists the spacing scale's steps by size, before its other spacing tokens (D-163).
//   Both readers give the core's sizes on one platform, "web" or "mobile", the core in Default and what a pack sees in
//   the density mode its density.json names (iteration 16; D-169, D-170; spec.md 4.1, 4.7); without a platform, the shared values.
// - readCopies(), coreThrough(): each pack's core copy, the core's roles resolved through the pack's palette file
//   (iteration 14, step 7; D-138).
// - resolveValue(): the literal value a token ends at, following its references (D-111).
// - numberText(): a number as plain decimal text, refusing one with no plain decimal form.
// - alphaByte(): an alpha as the 8 bits Android's #AARRGGBB holds, round(alpha × 255) with halves up (D-131); here, not
//   in the Android generator, so scripts/contrast-check.mjs and scripts/android-tokens.mjs share it without the check
//   loading a generator (iteration 12, step 4).
// - isLeftOut(), deprecationMark(): which deprecated names no output holds, and the mark the others carry (iteration
//   16; D-200).
// Built-in modules only.

import { readTokens, readPacks, readValueFiles, valuesFor, readModes, resolveToken, STEP, LEFT_OUT, DEPRECATED, NO_EQUAL } from "./token-check.mjs";

// A layer's hue and slot groups (iteration 14; spec.md 4.1, 4.2): `color.hue.*` and `color.palette.*` in the core,
// `<pack>.color.hue.*` and `<pack>.color.palette.*` in a pack.
export const isHueOrSlot = (layer, name) => {
  const prefix = layer === "core" ? "color." : `${layer}.color.`;
  return name.startsWith(`${prefix}hue.`) || name.startsWith(`${prefix}palette.`);
};
const rolesOnly = (layer, tokens) => new Map([...tokens].filter(([name]) => !isHueOrSlot(layer, name)));

// The core's base tokens with the spacing scale's steps (`space.<number>`) by size, from the place of the first
// `space.` token on, so before the tokens named by purpose (iteration 16; D-163; spec.md 4.4). JavaScript lists an
// object's whole-number keys first ("100" before "025"), so the token file's own order is lost when it is read. A
// step's name is its size times 25, so its number orders it. No other token moves.
function stepsBySize(tokens) {
  const steps = [...tokens].filter(([name]) => STEP.test(name)).sort(([a], [b]) => Number(a.slice(6)) - Number(b.slice(6)));
  if (steps.length === 0) return tokens;
  const rest = [...tokens].filter(([name]) => !STEP.test(name));
  const first = rest.findIndex(([name]) => name.startsWith("space."));
  return new Map(first < 0 ? [...rest, ...steps] : [...rest.slice(0, first), ...steps, ...rest.slice(first)]);
}

// The core's base tokens on one platform in one density mode (scripts/token-check.mjs's valuesFor(), which holds the
// order), the steps by size.
const baseReader = (dir, core, platform) => {
  const files = readValueFiles(dir);
  return (mode = "default") => stepsBySize(valuesFor(core.base, files, platform, mode));
};

// [{ name, light, dark, base, scope }]: the core first, then each pack by name. light, dark and base hold the
// layer's tokens without its hues and slots, so every generator writes roles only (D-138; spec.md 4.7, Roles only);
// scope holds the maps a layer's references resolve in, whole (a pack's own tokens and the core's, hues and slots
// included), so every role still resolves to its value. The core is in Default, and the core a pack's tokens refer to in
// the mode of the pack's density.json (scripts/token-check.mjs's readModes()).
export function readLayers(dir, { platform } = {}) {
  const modes = readModes(dir);
  const core = readTokens(dir);
  const baseIn = baseReader(dir, core, platform);
  core.base = baseIn();
  const own = (layer, tokens) => Object.fromEntries(["light", "dark", "base"].map((t) => [t, rolesOnly(layer, tokens[t])]));
  const layers = [{ name: "core", ...own("core", core), scope: core }];
  for (const [name, pack] of Object.entries(readPacks(dir))) {
    const seen = { ...core, base: baseIn(modes[name]) };
    const scope = Object.fromEntries(["light", "dark", "base"].map((t) => [t, new Map([...seen[t], ...pack[t]])]));
    layers.push({ name, ...own(name, pack), scope });
  }
  return layers;
}

// The core's tokens of one part as a pack sees them (D-134, D-138; spec.md 4.1, the cascade): the pack's palette file
// re-points core slots, each by the core's slot name, so its tokens replace the core's of the same name, in place
// (a Map keeps a key's first position). Base holds no slots: it is the core's as given, in the pack's density mode where
// readCopies() asks.
export function coreThrough(core, pack, part) {
  if (part === "base" || !pack.palette) return new Map(core[part]);
  return new Map([...core[part], ...pack.palette]);
}

// Each pack's core copy (iteration 14; D-138; spec.md 4.7): [{ name: "core", pack, light, dark, base, scope }], one
// per pack by name: the core's roles, as readLayers() gives them, resolved through the pack's palette file. Its scope
// holds the core seen through the pack and the pack's own tokens, so a re-pointing to a pack's hue resolves. While no
// pack re-points anything, a copy resolves every role as the core does. Its sizes are those of the pack's density mode
// (iteration 16; D-169, D-170).
export function readCopies(dir, { platform } = {}) {
  const modes = readModes(dir);
  const themes = readTokens(dir);
  const baseIn = baseReader(dir, themes, platform);
  return Object.entries(readPacks(dir)).map(([pack, tokens]) => {
    const core = { ...themes, base: baseIn(modes[pack]) };
    const seen = Object.fromEntries(["light", "dark", "base"].map((t) => [t, coreThrough(core, tokens, t)]));
    const scope = Object.fromEntries(["light", "dark", "base"].map((t) => [t, new Map([...seen[t], ...tokens[t]])]));
    return { name: "core", pack, ...Object.fromEntries(["light", "dark", "base"].map((t) => [t, rolesOnly("core", seen[t])])), scope };
  });
}

// The literal value a token ends at, following its references.
export function resolveValue(tokens, name) {
  const { token, error } = resolveToken(tokens, name);
  if (error) throw new Error(error);
  return token.value;
}

// Whether the outputs leave a token out for its deprecation: only the 22 names on the fixed list, deprecated before any
// output carried them. Every other deprecated name stays, with its value and its mark (D-115, D-200; spec.md 4.7).
export const isLeftOut = (name, token) => token.deprecated !== undefined && LEFT_OUT.includes(name);

// A deprecated token's mark as text for a comment, "Deprecated. Use <name>. Removed in v2.0.0.", the token it names
// written by `form` in the file's own way; undefined for a current token. A text in neither of the two forms of spec.md
// 4.1 is refused, so nothing else can reach a comment.
export function deprecationMark(name, token, form) {
  if (token.deprecated === undefined) return undefined;
  const match = DEPRECATED.exec(token.deprecated) ?? NO_EQUAL.exec(token.deprecated);
  if (!match) throw new Error(`${name}: $deprecated is in neither of its two forms (spec.md 4.1): ${JSON.stringify(token.deprecated)}`);
  return `Deprecated. ${token.deprecated.replace(`{${match[1]}}`, () => form(match[1]))}`;
}

export function numberText(n) {
  if (typeof n !== "number" || !Number.isFinite(n)) throw new Error(`${n}: not a number`);
  const text = String(n);
  if (/e/i.test(text)) throw new Error(`${n}: no plain decimal form`);
  return text;
}

// An 8-bit alpha, round(alpha × 255) with halves up (JavaScript's Math.round), as Android's #AARRGGBB holds it (D-131).
export const alphaByte = (alpha) => Math.round(alpha * 255);
