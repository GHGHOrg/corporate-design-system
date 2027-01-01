// The design system's own checks on its token files (decisions.md D-04, D-21, D-48; ATS iteration 47 decision 5).
// Moved from ATS's TokenFilesTest: light and dark hold the same tokens of the same types; every color is a DTCG
// sRGB object whose hex matches its components; every reference resolves to a token of the same type; the card
// shadow has two layers in each theme. Built-in modules only, no packages.
// Iteration 08 (decisions.md D-52, D-54, D-102): an industry pack (a folder of tokens/ holding the same three files)
// is checked with the core: its light and dark hold the same tokens, its colors are sound, every token sits under
// the pack's own top group, its references resolve within the pack or into the core, and the core never refers to
// a pack. A deprecated token reads "Use {name}. Removed in vX.Y.Z.", keeps its own literal value, and its
// replacement exists with an equal value (a number against a color's alpha for opacity.pressed, D-58).
// Iteration 10 (decisions.md D-106; spec.md 4.1): each pack states its brand model in a file of its own,
// pack.json, exactly {"model": "<value>"} with one of three values; a pack without one, or with another value or
// another key, is refused.
// Iteration 16 (decisions.md D-162, D-164; spec.md 4.4): the spacing scale's steps are sound, and every spacing token
// of the core refers to one. Lines of chips keep their touch areas apart (D-177). A deprecated token with no equal
// value says so in a second form, for two names (D-199); the list of the 22 names the outputs leave out is sound (D-200).
// The platform and density files hold only what differs, only names on their closed lists, and final values that keep
// the rules on touch areas, gutters and side margins (D-169, D-210). A branded-house or endorsed pack names its density
// mode in density.json, exactly {"mode": "<value>"} with one of four values; a house-of-brands pack has none (D-170, D-172).
//
// As a command: node scripts/token-check.mjs [tokens folder]   (default: tokens/ next to scripts/)
// prints each problem and exits 1 if there is any, else prints "token-check: ok" and exits 0.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";

export const FILES = ["color.light.tokens.json", "color.dark.tokens.json", "base.tokens.json"];

// A DTCG token is an object with "$value"; a group passes its "$type" down to the tokens inside it. A token's own
// $extensions and $description are kept as `extensions` and `description` when it has them (iteration 14: the
// palette check reads the `corp` extension and the provisional text, spec.md 4.1, 4.2); no generator writes them.
export function collect(group, prefix = "", inherited = null, into = new Map()) {
  const type = typeof group.$type === "string" ? group.$type : inherited;
  for (const [key, child] of Object.entries(group)) {
    if (key.startsWith("$") || child === null || typeof child !== "object" || Array.isArray(child)) continue;
    const name = prefix === "" ? key : `${prefix}.${key}`;
    if ("$value" in child) {
      const token = { type: typeof child.$type === "string" ? child.$type : type, value: child.$value };
      if ("$deprecated" in child) token.deprecated = child.$deprecated;
      if ("$extensions" in child) token.extensions = child.$extensions;
      if (typeof child.$description === "string") token.description = child.$description;
      into.set(name, token);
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

// The industry packs: every folder of the tokens folder that holds the core's first file (tokens/scripts/ and
// tokens/motion/ hold other files and are not packs). Keyed by folder name, which is the pack's top group. Each
// pack also carries its pack.json as text (packJson), or null when it has none (D-106), and its palette file, where
// it re-points core slots (iteration 14; spec.md 4.1, the cascade; D-134), collected as tokens (palette), or null.
export const PACK_FILE = "pack.json";
export const PALETTE_FILE = "palette.tokens.json";

export function readPacks(dir) {
  const packs = {};
  for (const name of readdirSync(dir).sort()) {
    const sub = join(dir, name);
    if (!(statSync(sub).isDirectory() && existsSync(join(sub, FILES[0])))) continue;
    const packFile = join(sub, PACK_FILE);
    const paletteFile = join(sub, PALETTE_FILE);
    packs[name] = {
      ...readTokens(sub),
      packJson: existsSync(packFile) ? readFileSync(packFile, "utf8") : null,
      palette: existsSync(paletteFile) ? collect(JSON.parse(readFileSync(paletteFile, "utf8"))) : null,
    };
  }
  return packs;
}

// Check 8 (D-106; spec.md 4.1): a pack's pack.json is exactly {"model": "<value>"}, the value one of MODELS.
// JSON.parse keeps the last of two equal keys, so "model" is also counted in the text itself.
export const MODELS = ["branded-house", "endorsed", "house-of-brands"];

export function checkPackModel(name, text) {
  const where = `${name} pack`;
  if (text === null || text === undefined) return [`${where}: no pack.json; a pack states its brand model there (spec.md 4.1, D-106)`];
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return [`${where}: pack.json is not valid JSON (${error.message}) (D-106)`];
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) return [`${where}: pack.json is not an object {"model": "<value>"} (D-106)`];
  if ((text.match(/"model"\s*:/g) ?? []).length > 1) return [`${where}: pack.json names "model" more than once (D-106)`];
  const problems = Object.keys(data)
    .filter((key) => key !== "model")
    .map((key) => `${where}: pack.json holds ${JSON.stringify(key)}; it holds only "model" (D-106)`);
  if (!("model" in data)) problems.push(`${where}: pack.json has no model (D-106)`);
  else if (!MODELS.includes(data.model)) {
    problems.push(`${where}: pack.json's model ${JSON.stringify(data.model)} is not branded-house, endorsed or house-of-brands (D-106)`);
  }
  return problems;
}

// Check 9 (D-113; iteration 11): a pack's name, its folder and top group, is one word of lower-case letters and
// digits, starting with a letter, and none of the words the output file names reserve (core, whose names a pack of
// that name would take, and light, dark, base, type, fonts; android and icon since iteration 12, which put them right
// after the layer, D-124), so every release name (corp-<layer>[-<part>].<ext>) reads one way. The same rule holds for
// a brand's name (plan/open-items.md OI-10).
export const RESERVED_NAMES = ["core", "light", "dark", "base", "type", "fonts", "android", "icon"];

export function checkPackName(name) {
  if (!/^[a-z][a-z0-9]*$/.test(name)) return [`${name} pack: its name must be one word of lower-case letters and digits, starting with a letter, so release names read one way (D-113)`];
  if (RESERVED_NAMES.includes(name)) return [`${name} pack: its name is a reserved word of the release names (${RESERVED_NAMES.join(", ")}) (D-113)`];
  return [];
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

// 1. Light and dark hold the same tokens, of the same types, in the same order (D-04, extended in iteration 08: a
// generator that reads both themes may pair them by position). Run over every theme pair, the core's and each pack's.
export function checkSameTokens(light, dark) {
  const problems = [];
  for (const name of light.keys()) if (!dark.has(name)) problems.push(`${name} is in light but not in dark`);
  for (const name of dark.keys()) if (!light.has(name)) problems.push(`${name} is in dark but not in light`);
  for (const [name, token] of light) {
    if (dark.has(name) && dark.get(name).type !== token.type) {
      problems.push(`${name} is ${token.type} in light but ${dark.get(name).type} in dark`);
    }
  }
  if (problems.length === 0) {
    const [l, d] = [[...light.keys()], [...dark.keys()]];
    const at = l.findIndex((name, i) => name !== d[i]);
    if (at >= 0) problems.push(`light and dark list their tokens in another order from ${l[at]} (light) and ${d[at]} (dark) on (D-04)`);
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

const merge = (...maps) => new Map(maps.flatMap((m) => [...m]));
const PARTS = ["light", "dark", "base"];

// The core slots a pack may re-point in its palette file (spec.md 4.1, Allowed re-pointings; D-134; D-151 as
// amended): the four status families, and since iteration 15 `neutral`, the core's surfaces (D-160), 75 slots. The
// locks' core minimum stays the four (CORE_MINIMUM, below). The list's ceiling, every core family and single slot not locked, is
// reached by later change requests; `paper` and `ink` join only by one (D-154 (1)).
export const STATUS_FAMILIES = ["error", "warning", "success", "info"];
export const ALLOWED_REPOINTINGS = [...STATUS_FAMILIES, "neutral"].flatMap((family) => Array.from({ length: 15 }, (_, i) => `color.palette.${family}-${i + 1}`));
const SINGLE_SLOTS = ["color.palette.paper", "color.palette.ink"];

// D-154: what a palette file's re-pointings may hold. Each token's $type is color; each is a reference to a hue of
// the core or the pack, never a slot, a role or a literal; a re-pointed family points slot n to step n of one ramp,
// with all 15 slots; a single slot (paper, ink) points to white, black or one step of a ramp.
function checkRepointings(core, pack, name, tokens) {
  const problems = [];
  const at = `${name} pack: ${PALETTE_FILE}`;
  const families = new Map();
  for (const token of tokens) {
    const { type, value } = pack.palette.get(token);
    // Every slot written counts as present, whatever else fails on it.
    const slot = SINGLE_SLOTS.includes(token) ? null : token.match(/^color\.palette\.(.+)-(\d+)$/);
    if (slot) {
      if (!families.has(slot[1])) families.set(slot[1], { steps: new Set(), ramps: new Set() });
      families.get(slot[1]).steps.add(Number(slot[2]));
    }
    if (type !== "color") { problems.push(`${at} ${token} is ${type}, not color; a palette file holds colours only (D-154)`); continue; }
    if (!isReference(value)) { problems.push(`${at} ${token} is a literal; a re-pointing refers to a hue, never a slot, a role or a literal (D-154)`); continue; }
    const target = value.slice(1, -1);
    if (!target.startsWith("color.hue.") && !target.startsWith(`${name}.color.hue.`)) {
      problems.push(`${at} ${token} refers to ${target}, not a hue; a re-pointing refers to a hue, never a slot, a role or a literal (D-154)`);
      continue;
    }
    if (!core.light.has(target) && !pack.light.has(target)) { problems.push(`${at} ${token} refers to ${target}, which is no hue in the core or the ${name} pack (D-154)`); continue; }
    if (!slot) continue;
    const step = target.match(/^(.+)-(\d+)$/);
    if (!step) { problems.push(`${at} ${token} refers to ${target}, which is no ramp step; a family's slot n points to step n of one ramp (D-154)`); continue; }
    families.get(slot[1]).ramps.add(step[1]);
    if (step[2] !== slot[2]) problems.push(`${at} ${token} points to step ${step[2]} of ${step[1]}; slot ${slot[2]} points to step ${slot[2]} (D-154)`);
  }
  for (const [family, { steps, ramps }] of families) {
    const missing = Array.from({ length: 15 }, (_, i) => i + 1).filter((n) => !steps.has(n));
    if (missing.length > 0) problems.push(`${at} family ${family}: slot${missing.length > 1 ? "s" : ""} ${missing.join(", ")} missing; a re-pointed family has all 15 slots (spec.md 4.1, D-154)`);
    if (ramps.size > 1) problems.push(`${at} family ${family} points to ${ramps.size} ramps (${[...ramps].join(", ")}); a re-pointed family points to one (D-154)`);
  }
  return problems;
}

// 5. A pack, checked with the core (D-52): light and dark hold the same tokens; its colors are sound; every token
// sits under the pack's own top group; its references resolve, within the pack or into the core. Since iteration 14
// (D-134): its palette file holds re-pointings of core slots only, each on the allowed list; since iteration 13
// (D-154), each following the palette file's rules. `allowed` is for tests of a single slot's rule, which no
// allowed list holds today.
export function checkPack(core, pack, name, allowed = ALLOWED_REPOINTINGS) {
  const problems = [
    ...checkSameTokens(pack.light, pack.dark).map((p) => `${name} pack: ${p}`),
    ...checkColors(pack.light, `${name} light`),
    ...checkColors(pack.dark, `${name} dark`),
  ];
  for (const part of PARTS) {
    for (const token of pack[part].keys()) {
      if (!token.startsWith(`${name}.`)) problems.push(`${name} ${part} ${token} is not under the pack's top group ${name}. (D-52)`);
    }
    const within = part === "base" ? merge(core.base, pack.base) : merge(core[part], core.base, pack[part], pack.base);
    for (const [token, value] of pack[part]) {
      if (!isReference(value.value)) continue;
      const { token: target, error } = resolveToken(within, token);
      if (error) problems.push(`${name} ${part} ${error}`);
      else if (target.type !== value.type) problems.push(`${name} ${part} ${token} is ${value.type} but refers to a ${target.type}`);
    }
  }
  const allowedHere = [];
  for (const [token, entry] of pack.palette ?? new Map()) {
    if (entry.extensions?.corp && typeof entry.extensions.corp === "object" && "locked" in entry.extensions.corp) {
      problems.push(`${name} pack: ${PALETTE_FILE} ${token} carries $extensions.corp.locked; a palette file never holds a lock (D-144)`);
    }
  }
  const lockedByCore = coreLocked(core.light);
  if (lockedByCore.size > 0 && pack.palette) {
    problems.push(...checkLockedRepointings([...lockedByCore], [...pack.palette.keys()], { lockedBy: "the core", layer: `${name} pack`, file: PALETTE_FILE }));
  }
  for (const token of (pack.palette ?? new Map()).keys()) {
    const isCoreSlot = token.startsWith("color.palette.") && core.light.has(token);
    if (!isCoreSlot) {
      problems.push(`${name} pack: ${PALETTE_FILE} holds ${token}, which is no core slot; it holds re-pointings of core slots only (spec.md 4.1, D-134)`);
    } else if (!allowed.includes(token)) {
      problems.push(`${name} pack: ${PALETTE_FILE} re-points ${token}, which is not on the allowed list (the four status families error, warning, success and info, and neutral; spec.md 4.1, D-151, D-160)`);
    } else {
      allowedHere.push(token);
    }
  }
  if (allowedHere.length > 0) problems.push(...checkRepointings(core, pack, name, allowedHere));
  return problems;
}

// 6. The core never refers to a pack (D-52).
export function checkCoreRefersToNoPack(core, packNames) {
  const problems = [];
  for (const part of PARTS) {
    for (const [name, token] of core[part]) {
      if (!isReference(token.value)) continue;
      const target = token.value.slice(1, -1);
      const pack = packNames.find((p) => target.startsWith(`${p}.`));
      if (pack) problems.push(`core ${part} ${name} refers to ${target}, in the ${pack} pack; the core never refers to a pack (D-52)`);
    }
  }
  return problems;
}

export const DEPRECATED = /^Use \{([^}]+)\}\. Removed in v\d+\.\d+\.\d+\.$/;
// The second form (iteration 16; D-199; spec.md 4.1): no token has an equal value, so the text names the token whose
// rule takes its place. Only for the names on this short list; a new one needs a decision.
export const NO_EQUAL = /^No equal value; see \{([^}]+)\}\. Removed in v\d+\.\d+\.\d+\.$/;
export const NO_EQUAL_NAMES = ["layout.max-width", "layout.max-width-wide"];

// The value a token stands for once its references are followed, written so two equal values compare equal.
function settled(tokens, name) {
  const { token, error } = resolveToken(tokens, name);
  if (error) return { error };
  const v = token.value;
  if (token.type === "color" && v && typeof v === "object") return { type: "color", key: `${String(v.hex).toUpperCase()}@${v.alpha ?? 1}`, alpha: v.alpha ?? 1 };
  return { type: token.type, key: JSON.stringify(v), number: typeof v === "number" ? v : undefined };
}

// 7. Every deprecated token (D-54): its text names its replacement and the release that removes it; it keeps its
// own literal value; the replacement exists, in the core or a pack, with an equal value in every theme. A number
// that gives way to a color (opacity.pressed to press, D-58) must equal that color's alpha. A text in the second form
// (NO_EQUAL, above) is refused off its short list, when the token it names does not exist, and when that has an equal
// value after all (D-199).
export function checkDeprecations(core, packs = {}) {
  const problems = [];
  const layers = [["core", core], ...Object.entries(packs)];
  const scope = (part) => {
    const all = layers.flatMap(([, l]) => (part === "base" ? [l.base] : [l[part], l.base]));
    return merge(...all);
  };
  for (const [layer, tokens] of layers) {
    for (const part of PARTS) {
      for (const [name, token] of tokens[part]) {
        if (!("deprecated" in token)) continue;
        const where = `${layer} ${part} ${name}`;
        const text = typeof token.deprecated === "string" ? token.deprecated : "";
        const listed = NO_EQUAL_NAMES.includes(name);
        const noEqual = NO_EQUAL.exec(text);
        const match = noEqual ?? DEPRECATED.exec(text);
        if (!match) {
          problems.push(`${where}: $deprecated is not "Use {name}. Removed in vX.Y.Z."${listed ? ' nor "No equal value; see {name}. Removed in vX.Y.Z." (D-54, D-199)' : " (D-54)"}`);
          continue;
        }
        if (noEqual && !listed) {
          problems.push(`${where}: "No equal value" is only for the names on its short list (${NO_EQUAL_NAMES.join(", ")}); a new one needs a decision (spec.md 4.1, D-199)`);
          continue;
        }
        if (isReference(token.value)) problems.push(`${where}: a deprecated token keeps its own literal value, not a reference (D-54)`);
        const replacement = match[1];
        // Where to compare: a theme token in its own theme; a base token in base, or, when its replacement is a
        // theme token (opacity.pressed to press), in both themes.
        const contexts = part !== "base" ? [part] : scope("base").has(replacement) ? ["base"] : ["light", "dark"];
        if (!contexts.every((c) => scope(c).has(replacement))) {
          problems.push(noEqual ? `${where}: the token it names, ${replacement}, does not exist (D-199)` : `${where}: its replacement ${replacement} does not exist (D-54)`);
          continue;
        }
        const own = settled(tokens[part], name);
        for (const theme of contexts) {
          const other = settled(scope(theme), replacement);
          if (own.error || other.error) {
            problems.push(`${where}: ${own.error ?? other.error}`);
          } else if (noEqual) {
            if (own.type === other.type && own.key === other.key) problems.push(`${where}: its text says no equal value, but ${replacement} has the same, so it reads "Use {${replacement}}. Removed in vX.Y.Z." (spec.md 4.1, D-199)`);
          } else if (own.type === "number" && other.type === "color") {
            if (own.number !== other.alpha) problems.push(`${where}: ${own.number} differs from ${replacement}'s alpha ${other.alpha} in ${theme} (D-54, D-58)`);
          } else if (own.type !== other.type) {
            problems.push(`${where}: is ${own.type} but its replacement ${replacement} is ${other.type} (D-54)`);
          } else if (own.key !== other.key) {
            problems.push(`${where}: value ${own.key} differs from ${replacement}'s ${other.key} in ${theme} (D-54)`);
          }
        }
      }
    }
  }
  return problems;
}

// A pack's own files beside its token files, iteration 13 (D-146, D-148): locks.json and endorsement.json. Read here
// alone, as text, never by readPacks(), which the generators' reader (token-layers.mjs) calls: no generator reads them.
// Since iteration 16 density.json too (D-170), which the generators do read, through readModes() below.
export const LOCKS_FILE = "locks.json";
export const ENDORSEMENT_FILE = "endorsement.json";
export const DENSITY_FILE = "density.json";
export const CORE_MINIMUM = STATUS_FAMILIES; // the four status families, spec.md 4.1 (D-148 (2))
export const PLACES = ["about"]; // spec.md 4.1's closed list (D-146 (1))
export const FORMS = ["words-with-symbol", "words-only", "symbol-only", "full-logo"]; // D-146
const SHOWS_MARK = ["branded-house", "endorsed"];

export function readPackFiles(dir) {
  const files = {};
  const text = (path) => (existsSync(path) ? readFileSync(path, "utf8") : null);
  for (const name of readdirSync(dir).sort()) {
    const sub = join(dir, name);
    if (!(statSync(sub).isDirectory() && existsSync(join(sub, FILES[0])))) continue;
    files[name] = { locks: text(join(sub, LOCKS_FILE)), endorsement: text(join(sub, ENDORSEMENT_FILE)), density: text(join(sub, DENSITY_FILE)) };
  }
  return files;
}

const modelOf = (packJson) => {
  try {
    return JSON.parse(packJson).model;
  } catch {
    return undefined; // check 8 reports it
  }
};

// Parses a pack file that must be one JSON object with exactly one key; returns { value } or { problem }.
function parseOneKey(text, at, key, shape, decision) {
  if (text.charCodeAt(0) === 0xfeff) return { problem: `${at} starts with a byte-order mark (${decision})` };
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return { problem: `${at} is not JSON (${decision})` };
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return { problem: `${at} is not exactly ${shape} (${decision})` };
  const extra = Object.keys(value).find((k) => k !== key);
  if (extra) return { problem: `${at} holds the key ${extra}; only ${key} (${decision})` };
  if ((text.match(new RegExp(`"${key}"\\s*:`, "g")) ?? []).length > 1) return { problem: `${at} holds "${key}" twice (${decision})` };
  return { value: value[key] };
}

// The core's slot families and single slots, read from its theme file.
function coreSlotNames(coreLight) {
  const names = new Set();
  for (const name of coreLight.keys()) {
    if (!name.startsWith("color.palette.")) continue;
    const rest = name.slice("color.palette.".length);
    const family = rest.match(/^(.+)-([1-9]\d*)$/);
    names.add(family ? family[1] : rest);
  }
  return names;
}

// What the core locks by D-144's mark: each family whose every slot carries it, and each single slot that does.
export function coreLocked(coreLight) {
  const slots = new Map();
  for (const [name, token] of coreLight) {
    if (!name.startsWith("color.palette.")) continue;
    const rest = name.slice("color.palette.".length);
    const family = rest.match(/^(.+)-([1-9]\d*)$/);
    const key = family ? family[1] : rest;
    if (!slots.has(key)) slots.set(key, []);
    slots.get(key).push(token.extensions?.corp?.locked === true);
  }
  return new Set([...slots].filter(([, marks]) => marks.every(Boolean)).map(([key]) => key));
}

// 10. A pack's locks.json (D-148): exactly {"locked": [...]}, read with pack.json's model; each name a core slot family
// or paper or ink, once; never one the core already locks; the core minimum present, a family the core locks
// counting as present.
export function checkLocks(name, packJson, text, coreLight) {
  const at = `${name} pack: ${LOCKS_FILE}`;
  const model = modelOf(packJson);
  if (model === "house-of-brands") return text === null ? [] : [`${at} in a house-of-brands pack, which locks nothing visible (S38, D-148)`];
  if (!SHOWS_MARK.includes(model)) return [];
  if (text === null) return [`${name} pack: no ${LOCKS_FILE}; a branded-house or endorsed pack locks the core minimum (spec.md 4.1, D-148)`];
  const { value, problem } = parseOneKey(text, at, "locked", '{"locked": [...]}', "D-148");
  if (problem) return [problem];
  if (!Array.isArray(value)) return [`${at} is not exactly {"locked": [...]} (D-148)`];
  const problems = [];
  const known = coreSlotNames(coreLight);
  const byCore = coreLocked(coreLight);
  const seen = new Set();
  for (const item of value) {
    if (seen.has(item)) { problems.push(`${at} names ${item} twice (D-148)`); continue; }
    seen.add(item);
    if (typeof item !== "string" || !known.has(item)) problems.push(`${at} names ${item}, which is no core slot family nor paper or ink (D-148)`);
    else if (byCore.has(item)) problems.push(`${at} names ${item}, which the core already locks; a repeat (D-148 (4))`);
  }
  for (const family of CORE_MINIMUM) {
    if (!seen.has(family) && !byCore.has(family)) problems.push(`${at} lacks ${family} of the core minimum (${CORE_MINIMUM.join(", ")}; spec.md 4.1, D-148)`);
  }
  return problems;
}

// The lock check (D-148 (3)): a lower layer's re-pointings against a lock list, naming the family, the layer that
// locks it and the file. Takes both as arguments, so it is tested before brands exist (OI-10).
export function checkLockedRepointings(locked, repointed, { lockedBy, layer, file }) {
  const problems = [];
  for (const token of repointed) {
    const rest = token.startsWith("color.palette.") ? token.slice("color.palette.".length) : null;
    if (rest === null) continue;
    const family = rest.match(/^(.+)-([1-9]\d*)$/);
    if (family && locked.includes(family[1])) problems.push(`${layer}: ${file} re-points ${token}, in the family ${family[1]}, which ${lockedBy} locks (D-148)`);
    else if (!family && locked.includes(rest)) problems.push(`${layer}: ${file} re-points ${token}, which ${lockedBy} locks (D-148)`);
  }
  return problems;
}

// 11. A pack's endorsement.json (D-146): exactly {"places": {"<place>": [<forms>]}}, read with pack.json's model;
// each place on spec.md 4.1's list, about among them; each list of forms not empty, each form one of the four, once.
export function checkEndorsement(name, packJson, text) {
  const at = `${name} pack: ${ENDORSEMENT_FILE}`;
  const model = modelOf(packJson);
  if (model === "house-of-brands") return text === null ? [] : [`${at} in a house-of-brands pack, which shows no mark (S38, D-146)`];
  if (!SHOWS_MARK.includes(model)) return [];
  if (text === null) return [`${name} pack: no ${ENDORSEMENT_FILE}; a branded-house or endorsed pack names where it shows the mark (spec.md 4.1, D-146)`];
  const shape = '{"places": {"<place>": [<forms>]}}';
  const { value, problem } = parseOneKey(text, at, "places", shape, "D-146");
  if (problem) return [problem];
  if (!value || typeof value !== "object" || Array.isArray(value)) return [`${at} is not exactly ${shape} (D-146)`];
  const problems = [];
  for (const [place, forms] of Object.entries(value)) {
    if (!PLACES.includes(place)) { problems.push(`${at} names the place ${place}, which is not on spec.md 4.1's list (${PLACES.join(", ")}) (D-146)`); continue; }
    if (!Array.isArray(forms)) { problems.push(`${at} is not exactly ${shape} (D-146)`); continue; }
    if (forms.length === 0) problems.push(`${at} lists no form for ${place} (D-146)`);
    const seen = new Set();
    for (const form of forms) {
      if (seen.has(form)) { problems.push(`${at} lists ${form} twice for ${place} (D-146)`); continue; }
      seen.add(form);
      if (!FORMS.includes(form)) problems.push(`${at} lists the form ${form} for ${place}, which is not one of the four (${FORMS.join(", ")}; D-146)`);
    }
  }
  if (!("about" in value)) problems.push(`${at} has no about; every such pack shows the mark on its About screen (spec.md 4.1, D-146)`);
  return problems;
}

// 12. The spacing scale, and the core's spacing tokens (iteration 16; D-162, D-164; spec.md 4.4). A step,
// `space.<number>`, holds its own size in px, and its name is that size times 25. Every other dimension of the core
// refers to a step, but for the sizes listed here, which are no spacing, bar.line-gap (3, a size the scale does not
// have), the type sizes and line heights, and a deprecated token, which keeps its own value. The list is closed: a
// new token fails until it refers to a step or is put on it (plan/iterations/16-spacing-density-grid.md, decision 2).
export const STEP = /^space\.\d+$/;
export const stepName = (size) => `space.${size === 0 ? "0" : String(size * 25).padStart(3, "0")}`;
export const NO_STEP = ["bar.line-gap"];
export const NOT_SPACING = [
  "radius.default", "radius.checkbox",
  "space.touch",
  "icon.size", "icon.size-small", "icon.size-dense",
  "bar.height", "bar.pill-min-width", "bar.line-width", "bar.line-height", "bar.text-only-height", "bar.icon-only-height",
  "breakpoint.medium", "breakpoint.expanded", "breakpoint.large", "breakpoint.extra-large",
  "layout.column-min-width", "layout.column-max-width",
  "rail.width", "focus.ring-width",
  "button.large-height", "button.medium-height", "button.small-height", "button.outline",
  "tab.indicator-height", "tab.indicator-width",
  "field.height", "field.dense-height", "field.dense-width", "field.outline", "field.focus-outline", "field.mark-size", "field.dense-mark-size",
  "chip.height", "chip.check-size",
  "checkbox.size", "checkbox.outline", "checkbox.dense-size", "checkbox.dense-outline", "checkbox.mark-size",
  "radio.size", "radio.outline", "radio.dot",
  "row.dense-read-height", "row.indicator-width",
  "tile.min-width",
  "layer.menu-width", "layer.choice-max-width", "layer.blocked-outline",
  "band.height",
  "picker.cell", "picker.dense-cell",
];

export function checkSpacing(base) {
  const problems = [];
  for (const [name, token] of base) {
    if (STEP.test(name)) {
      const size = token.type === "dimension" && !isReference(token.value) && token.value?.unit === "px" ? token.value.value : undefined;
      if (typeof size !== "number") problems.push(`base ${name}: a step holds its own size in px (spec.md 4.4, D-162)`);
      else if (name !== stepName(size)) problems.push(`base ${name} is ${size}, so its name is ${stepName(size)}: a step's name is its size times 25 (spec.md 4.4, D-162)`);
      continue;
    }
    if (token.type !== "dimension" || name.startsWith("type.") || token.deprecated !== undefined || NO_STEP.includes(name)) continue;
    const target = isReference(token.value) ? token.value.slice(1, -1) : null;
    const toStep = target !== null && STEP.test(target);
    if (NOT_SPACING.includes(name)) {
      if (toStep) problems.push(`base ${name} is on the list NOT_SPACING, yet refers to ${target}, a step of the scale (spec.md 4.4, D-164)`);
    } else if (target === null) {
      problems.push(`base ${name} has a value of its own; a spacing token refers to a step of the scale, and a size that is not spacing is on the list NOT_SPACING (spec.md 4.4, D-164)`);
    } else if (!toStep) problems.push(`base ${name} refers to ${target}, not to a step of the scale (spec.md 4.4, D-164)`);
  }
  return problems;
}

// 13. Two lines of chips keep their touch areas apart: chip.height and chip.row-gap together are at least space.touch
// (iteration 16; D-177 (2); spec.md 7.3). `label` names the values checked.
export function checkChipLines(base, label = "base") {
  if (!base.has("chip.height") || !base.has("chip.row-gap")) return [];
  const [height, gap, touch] = ["chip.height", "chip.row-gap", "space.touch"].map((name) => resolveToken(base, name).token?.value?.value);
  if (height + gap >= touch) return [];
  return [`${label} chip.height (${height}) and chip.row-gap (${gap}) are ${height + gap} together, under space.touch (${touch}): the touch areas of two lines of chips would overlap (spec.md 7.3, D-177)`];
}

// 14. The names the outputs leave out (iteration 16; D-125, D-200; spec.md 4.7): those deprecated before any output
// carried them. Every other deprecated name stays in the outputs, marked (scripts/token-layers.mjs). The list only
// shrinks, as a MAJOR release removes the tokens (plan/open-items.md OI-9): a name on it that is no deprecated token
// is refused, so no current token can go missing from the outputs by it.
export const LEFT_OUT = [
  "color.gold", "color.on-gold", "color.accent",
  "color.gain", "color.loss", "color.gain-on-summary", "color.loss-on-summary",
  "color.slice-cash", "color.slice-1", "color.slice-2", "color.slice-3", "color.slice-4", "color.slice-5", "color.slice-6",
  "field.ratio-width", "chip.gap", "donut.size", "donut.ring", "donut.swatch", "donut.gap-degrees",
  "opacity.pressed", "opacity.unavailable-lot",
];

export function checkLeftOut(core, packs = {}) {
  const maps = [core, ...Object.values(packs)].flatMap((layer) => PARTS.map((part) => layer[part]));
  return LEFT_OUT.filter((name) => {
    const held = maps.filter((m) => m.has(name)).map((m) => m.get(name));
    return held.length === 0 || held.some((token) => token.deprecated === undefined);
  }).map((name) => `${name} is on the list LEFT_OUT, the names the outputs leave out, but is no deprecated token; take it off the list (spec.md 4.7, D-200)`);
}

// 15. The platform and density files (iteration 16; D-168, D-169, D-174, D-210; spec.md 4.1): tokens/platforms/ holds
// web's and mobile's own values, tokens/density/ each mode's (Default's are base.tokens.json's) and, in
// <mode>.<platform>.tokens.json, a platform's value for one mode. Each holds a value only where it differs, under the
// core's name, and only for the names on its closed list. A pack's own files of this kind come with the first pack
// that needs them; until then one in a pack's folder is refused, never ignored
// (plan/iterations/16-spacing-density-grid.md, decisions 1 and 5).
export const PLATFORMS = ["web", "mobile"];
export const MODES = ["compact", "default", "comfortable", "sparse"];
export const PLATFORM_TOKENS = [
  "breakpoint.medium", "breakpoint.expanded", "breakpoint.large", "breakpoint.extra-large",
  "layout.column-min-width", "layout.column-max-width", "tile.min-width",
  "button.large-height", "button.medium-height", "button.small-height",
  "button.large-padding", "button.medium-padding", "button.small-padding", "button.text-padding",
  "field.height", "field.padding", "field.dense-height", "field.dense-padding",
  "chip.height", "chip.padding", "chip.row-gap", "layer.menu-item-padding",
];
export const DENSITY_TOKENS = ["space.margin", "space.gap", "space.inset", "layout.gutter-medium", "layout.gutter-expanded"];

const TOKENS = ".tokens.json";
const VALUE_FILES = {
  platforms: { required: PLATFORMS.map((p) => p + TOKENS), optional: [] },
  density: { required: MODES.filter((m) => m !== "default").map((m) => m + TOKENS), optional: MODES.flatMap((m) => PLATFORMS.map((p) => `${m}.${p}${TOKENS}`)) },
};
const isValueFile = (folder, file) => VALUE_FILES[folder].required.includes(file) || VALUE_FILES[folder].optional.includes(file);
export const modeName = (mode) => `${mode[0].toUpperCase()}${mode.slice(1)} mode`;

// { platforms, density, inPacks }: each folder's files by name, collected, or null for a file that is not one of its
// own; and [pack, name] for each platforms or density folder, or file named like theirs, in a pack's folder.
export function readValueFiles(dir) {
  const folder = (name) => {
    const at = join(dir, name);
    if (!existsSync(at)) return {};
    return Object.fromEntries(readdirSync(at).sort().map((file) => [file, isValueFile(name, file) ? collect(JSON.parse(readFileSync(join(at, file), "utf8"))) : null]));
  };
  const words = [...PLATFORMS, ...MODES];
  const inPacks = readdirSync(dir).sort().filter((name) => existsSync(join(dir, name, FILES[0]))).flatMap((pack) =>
    readdirSync(join(dir, pack)).sort()
      .filter((name) => name in VALUE_FILES || (name.endsWith(TOKENS) && name.slice(0, -TOKENS.length).split(/[.-]/).some((word) => words.includes(word))))
      .map((name) => [pack, name]));
  return { platforms: folder("platforms"), density: folder("density"), inPacks };
}

// The core's sizes on one platform in one mode, in base.tokens.json's order: shared, then the density mode, then the
// platform, then the platform's value for that mode; the last one that holds a value wins (D-169 (2)). A value
// replaces the shared token's value alone, so its deprecation stays.
export function valuesFor(base, files, platform, mode = "default") {
  const ofMode = files.density[mode + TOKENS];
  if (mode !== "default" && !ofMode) throw new Error(`no tokens/density/${mode}${TOKENS}, so ${modeName(mode)} has no values (spec.md 4.1, D-169)`);
  const values = new Map(base);
  for (const file of [ofMode, files.platforms[platform + TOKENS], files.density[`${mode}.${platform}${TOKENS}`]]) {
    for (const [name, token] of file ?? []) if (values.has(name)) values.set(name, { ...values.get(name), type: token.type, value: token.value });
  }
  return values;
}

// A name on both lists is reported, not refused: there a platform's value wins in every mode (D-174 (2)).
export const listedTwice = (platform = PLATFORM_TOKENS, density = DENSITY_TOKENS) =>
  platform.filter((name) => density.includes(name)).map((name) => `${name} is on both lists, the platform files' and the density modes': a platform's value for it wins in every mode, unless the platform has a value for that mode (spec.md 4.1, D-174)`);

function checkValueFile(base, folder, file, tokens) {
  const problems = [];
  const [first, platform] = file.slice(0, -TOKENS.length).split(".");
  const allowed = folder === "platforms" ? PLATFORM_TOKENS : platform ? [...PLATFORM_TOKENS, ...DENSITY_TOKENS] : DENSITY_TOKENS;
  for (const [name, token] of tokens) {
    const at = `tokens/${folder}/${file} ${name}`;
    if (STEP.test(name)) problems.push(`${at} is a step of the scale, whose value is the same everywhere (spec.md 4.1, 4.4, D-169)`);
    else if (!allowed.includes(name)) {
      problems.push(folder === "platforms" && DENSITY_TOKENS.includes(name)
        ? `${at} is one of the density modes' five; a platform's own value for it is held for one mode, in tokens/density/<mode>.${first}${TOKENS} (spec.md 4.1, D-210)`
        : `${at} is not on the closed list of what this file may hold (spec.md 4.1, D-169, D-210)`);
    } else if (!base.has(name)) problems.push(`${at} is not in base.tokens.json, the shared file (spec.md 4.1, D-169)`);
    else if (base.get(name).type !== token.type) problems.push(`${at} is ${token.type}, but ${base.get(name).type} in base.tokens.json (spec.md 4.1, D-169)`);
    else if (NOT_SPACING.includes(name)) {
      if (isReference(token.value) || token.value?.unit !== "px" || typeof token.value.value !== "number") problems.push(`${at} is a size, so it holds its own value in px (spec.md 4.1)`);
    } else {
      const target = isReference(token.value) ? token.value.slice(1, -1) : "";
      if (!STEP.test(target) || !base.has(target)) problems.push(`${at} is spacing, so it refers to a step of the scale (spec.md 4.1, D-164, D-174)`);
    }
  }
  return problems;
}

export function checkValueFiles(base, files) {
  const problems = [];
  for (const [folder, { required }] of Object.entries(VALUE_FILES)) {
    for (const file of required) if (!(file in files[folder])) problems.push(`no tokens/${folder}/${file} (spec.md 4.1, D-169)`);
    for (const [file, tokens] of Object.entries(files[folder])) {
      if (tokens !== null) problems.push(...checkValueFile(base, folder, file, tokens));
      else {
        problems.push(`tokens/${folder}/${file} is no ${folder === "platforms"
          ? "platform's file: the platforms are web and mobile"
          : "density mode's file: they are compact, comfortable and sparse, each with .web or .mobile after it for one platform, and default.web and default.mobile; base.tokens.json holds Default"} (spec.md 4.1, D-169)`);
      }
    }
  }
  if (problems.length > 0) return problems;

  // A value that changes nothing: compared with what the same platform and mode have without its file.
  for (const folder of Object.keys(VALUE_FILES)) {
    for (const [file, tokens] of Object.entries(files[folder])) {
      const [first, second] = file.slice(0, -TOKENS.length).split(".");
      const without = second ? valuesFor(base, { ...files, density: { ...files.density, [file]: undefined } }, second, first) : base;
      const held = second ? valuesFor(base, files, second, first) : new Map([...base, ...tokens]);
      for (const name of tokens.keys()) {
        if (settled(without, name).key === settled(held, name).key) problems.push(`tokens/${folder}/${file} ${name} is what it would be without it; a file holds a value only where it differs (spec.md 4.1, D-169)`);
      }
    }
  }

  // The final values on each platform in each mode, one line for the same fault in several.
  const faults = new Map();
  const shared = checkChipLines(base, "").map((text) => text.trimStart()); // check 13 reports it
  for (const platform of PLATFORMS) {
    for (const mode of MODES) {
      const values = valuesFor(base, files, platform, mode);
      const size = (name) => (values.has(name) ? resolveToken(values, name).token?.value?.value : undefined);
      const texts = checkChipLines(values, "").map((text) => text.trimStart()).filter((text) => !shared.includes(text));
      for (const name of ["layout.gutter-medium", "layout.gutter-expanded"]) {
        if (size(name) < size("space.gap")) texts.push(`${name} (${size(name)}) is smaller than space.gap (${size("space.gap")}) (spec.md 4.4, D-179)`);
      }
      // Half of what the touch area is larger than the icon; from expanded up the gutter is the side margin (D-183).
      const least = (size("space.touch") - size("icon.size")) / 2;
      for (const name of ["space.margin", "layout.gutter-expanded"]) {
        if (size(name) < least) texts.push(`${name} (${size(name)}) is under ${least}, the least side margin: with less, a back arrow's touch area leaves the screen (spec.md 7.5, D-184)`);
      }
      for (const text of texts) faults.set(text, [...(faults.get(text) ?? []), `${platform} in ${modeName(mode)}`]);
    }
  }
  return [...problems, ...[...faults].map(([text, where]) => `${where.join(", ")}: ${text}`)];
}

const checkValuesInPacks = (inPacks) =>
  inPacks.map(([pack, name]) => `${pack} pack: ${name}: a pack's own platform and density values come with the first pack that needs them, by a change request (spec.md 4.1; plan/iterations/16-spacing-density-grid.md, decision 5)`);

// 16. A pack's density.json (iteration 16; D-170 to D-172; spec.md 4.1): exactly {"mode": "<value>"}, read with
// pack.json's model; the value one of the four modes, written out even when it is Default.
export function checkDensity(name, packJson, text) {
  const at = `${name} pack: ${DENSITY_FILE}`;
  const model = modelOf(packJson);
  if (model === "house-of-brands") return text === null ? [] : [`${at} in a house-of-brands pack, whose brands each start from Default (spec.md 4.1, D-172)`];
  if (!SHOWS_MARK.includes(model)) return [];
  if (text === null) return [`${name} pack: no ${DENSITY_FILE}; a branded-house or endorsed pack names its density mode there, Default too (spec.md 4.1, D-170)`];
  const { value, problem } = parseOneKey(text, at, "mode", '{"mode": "<value>"}', "D-170");
  if (problem) return [problem];
  if (value === undefined) return [`${at} has no mode (D-170)`];
  if (!MODES.includes(value)) return [`${at}'s mode ${JSON.stringify(value)} is not one of the four (${MODES.join(", ")}; spec.md 4.1, D-170)`];
  return [];
}

// { finance: "default" }: each pack's density mode, for the generators (scripts/token-layers.mjs). A house-of-brands pack
// is in Default (D-172), and so is a pack with no model, which check 8 refuses. A file check 16 refuses stops the
// generator with the check's words: it never falls back to Default unseen.
export function readModes(dir) {
  return Object.fromEntries(Object.entries(readPacks(dir)).map(([name, { packJson }]) => {
    const at = join(dir, name, DENSITY_FILE);
    const text = existsSync(at) ? readFileSync(at, "utf8") : null;
    const [problem] = checkDensity(name, packJson, text);
    if (problem) throw new Error(problem);
    return [name, SHOWS_MARK.includes(modelOf(packJson)) ? JSON.parse(text).mode : "default"];
  }));
}

// packFiles: readPackFiles()'s result. A pack it does not name is read as having none of the files, so a branded-house
// or endorsed pack is refused for each (checks 10 and 11, iteration 13 step 7; check 16); leaving it out never passes one.
// valueFiles: readValueFiles()'s result; left out, each platform and density file counts as missing (check 15).
export function checkAll({ light, dark, base }, packs = {}, packFiles = {}, valueFiles = { platforms: {}, density: {}, inPacks: [] }) {
  const core = { light, dark, base };
  const filesOf = (name) => ({ locks: null, endorsement: null, density: null, ...packFiles[name] });
  return [
    ...checkSameTokens(light, dark),
    ...checkColors(light, "light"),
    ...checkColors(dark, "dark"),
    ...checkReferences(light, "light"),
    ...checkReferences(dark, "dark"),
    ...checkReferences(base, "base"),
    ...checkCardShadow(light, "light"),
    ...checkCardShadow(dark, "dark"),
    ...checkSpacing(base),
    ...checkChipLines(base),
    ...Object.entries(packs).flatMap(([name, pack]) => checkPack(core, pack, name)),
    ...checkCoreRefersToNoPack(core, Object.keys(packs)),
    ...checkDeprecations(core, packs),
    ...checkLeftOut(core, packs),
    ...Object.entries(packs).flatMap(([name, pack]) => checkPackModel(name, pack.packJson)),
    ...Object.keys(packs).flatMap(checkPackName),
    ...Object.entries(packs).flatMap(([name, pack]) => checkLocks(name, pack.packJson, filesOf(name).locks, light)),
    ...Object.entries(packs).flatMap(([name, pack]) => checkEndorsement(name, pack.packJson, filesOf(name).endorsement)),
    ...Object.entries(packs).flatMap(([name, pack]) => checkDensity(name, pack.packJson, filesOf(name).density)),
    ...checkValueFiles(base, valueFiles),
    ...checkValuesInPacks(valueFiles.inPacks),
  ];
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "tokens");
  const problems = checkAll(readTokens(dir), readPacks(dir), readPackFiles(dir), readValueFiles(dir));
  for (const problem of problems) console.log(`token-check: ${problem}`);
  if (problems.length > 0) process.exit(1);
  for (const item of listedTwice()) console.log(`token-check: known: ${item}`);
  console.log("token-check: ok");
}
