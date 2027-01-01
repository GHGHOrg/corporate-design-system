// Tests of scripts/web-tokens.mjs (iteration 11, step 3; spec.md 4.7; decisions.md D-108 to D-113, D-115): the
// layer outputs (corp-<layer>.css and its light, dark and base JSON) and the type outputs for Japanese, Simplified
// Chinese and Tamil, made from the real token files and from made-up ones.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { generateWebTokens, rgba, remOf, TYPE_SCRIPTS } from "./web-tokens.mjs";
import { readTokens, LEFT_OUT } from "./token-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");

// Iteration 14, step 7 (D-138; spec.md 4.7, 4.7.1): each pack's core copies. A made-up core and pack whose palette file
// re-points the core's slot primary-14 to the pack's hue (as scripts/token-layers.test.mjs's).
function writeRepointed(dir) {
  const lit = (hex) => ({ $value: { colorSpace: "srgb", components: [1, 3, 5].map((i) => Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 10000) / 10000), hex } });
  const core = { color: { $type: "color", hue: { "navy-14": lit("#0A1A36") }, palette: { "primary-14": { $value: "{color.hue.navy-14}" } }, text: { $value: "{color.palette.primary-14}" } } };
  const pack = { finance: { color: { $type: "color", hue: { "green-10": lit("#1B6B1F") }, palette: { "gain-10": { $value: "{finance.color.hue.green-10}" } }, gain: { $value: "{finance.color.palette.gain-10}" } } } };
  for (const theme of ["light", "dark"]) writeFileSync(join(dir, `color.${theme}.tokens.json`), JSON.stringify(core));
  writeFileSync(join(dir, "base.tokens.json"), "{}");
  mkdirSync(join(dir, "finance"));
  for (const theme of ["light", "dark"]) writeFileSync(join(dir, "finance", `color.${theme}.tokens.json`), JSON.stringify(pack));
  writeFileSync(join(dir, "finance", "base.tokens.json"), "{}");
  writeFileSync(join(dir, "finance", "palette.tokens.json"), JSON.stringify({ color: { $type: "color", palette: { "primary-14": { $value: "{finance.color.hue.green-10}" } } } }));
}

// Iteration 13, step 7 (D-151 as amended; plan decision 6): the finance palette file re-points error, success and
// info, so the copy differs from the core in exactly those roles' values: light error, status-success and
// status-info, dark error and status-success; dark status-info stays rgba(115, 177, 255, 1), steelblue-6 = azure-6.
// Iteration 15 (D-160): and neutral, so the copy keeps the navy surfaces; nine values in each theme (spec.md 4.7).
const REPOINTED = {
  light: {
    "color.page": "rgba(235, 240, 248, 1)",
    "color.card": "rgba(223, 231, 246, 1)",
    "color.float": "rgba(223, 231, 246, 1)",
    "color.text-secondary": "rgba(41, 92, 133, 1)",
    "color.divider": "rgba(176, 196, 232, 1)",
    "color.error": "rgba(127, 87, 20, 1)",
    "color.status-success": "rgba(139, 69, 250, 1)",
    "color.status-info": "rgba(81, 133, 199, 1)",
    "color.icon-chevron": "rgba(41, 92, 133, 1)",
  },
  dark: {
    "color.page": "rgba(10, 26, 54, 1)",
    "color.card": "rgba(14, 43, 71, 1)",
    "color.float": "rgba(21, 61, 90, 1)",
    "color.band": "rgba(10, 26, 54, 1)",
    "color.text-secondary": "rgba(176, 196, 232, 1)",
    "color.divider": "rgba(28, 79, 108, 1)",
    "color.error": "rgba(183, 161, 130, 1)",
    "color.status-success": "rgba(110, 124, 253, 1)",
    "color.icon-chevron": "rgba(176, 196, 232, 1)",
  },
  base: {},
};
// The CSS copy's lines that differ from the core's, each judged: only a re-pointed role's value may differ, and only
// to its own theme's value. A line's theme is its block's: base in the plain :root, else the block's color-scheme;
// a "}" at the line start closes the block (spec.md 4.7, D-110).
function cssCopyDiffs(core, copy) {
  const [a, b] = [core.split("\n"), copy.split("\n")];
  let theme = "base";
  const allowed = (line) => {
    const m = line.match(/^ +--corp-color-([a-z-]+): (rgba\([^)]+\));$/);
    return m && REPOINTED[theme][`color.${m[1]}`] === m[2];
  };
  const differing = [], problems = [];
  for (let i = 1; i < a.length; i++) {
    const scheme = b[i].match(/^ +color-scheme: (light|dark);$/);
    if (scheme) theme = scheme[1];
    else if (b[i].startsWith("}")) theme = "base";
    if (a[i] === b[i]) continue;
    if (!(allowed(b[i]) && a[i].replace(/:.*/, "") === b[i].replace(/:.*/, ""))) problems.push(`line ${i + 1}: not a re-pointed role's value in its block: ${b[i].trim()}`);
    differing.push(b[i].trim());
  }
  return { differing, problems };
}

test("the CSS copy check refuses a re-pointed value in the other theme's block (the advisor's nit, step 7 follow-up)", () => {
  const out = generateWebTokens(tokensDir);
  const [core, copy] = [out.get("corp-core.css"), out.get("corp-core-finance.css")];
  const lines = copy.split("\n");
  const dark = lines.findIndex((l, i) => i > lines.findIndex((x) => x.includes("color-scheme: dark;")) && l.includes("--corp-color-error:"));
  lines[dark] = lines[dark].replace(REPOINTED.dark["color.error"], REPOINTED.light["color.error"]);
  const { problems } = cssCopyDiffs(core, lines.join("\n"));
  assert.deepEqual(problems, [`line ${dark + 1}: not a re-pointed role's value in its block: --corp-color-error: ${REPOINTED.light["color.error"]};`]);
});

test("each pack's core copies: corp-core-<pack>.css and its three JSON files, the core's own but for the CSS's first line, which names the pack, and the re-pointed roles' values (D-138; spec.md 4.7.1)", () => {
  const out = generateWebTokens(tokensDir);
  for (const part of [".css", "-light.json", "-dark.json", "-base.json"]) {
    const [core, copy] = [out.get(`corp-core${part}`), out.get(`corp-core-finance${part}`)];
    assert.ok(copy, `corp-core-finance${part} is made`);
    if (part === ".css") {
      const [a, b] = [core.split("\n"), copy.split("\n")];
      assert.equal(b.length, a.length, "the same lines");
      assert.notEqual(b[0], a[0]);
      assert.match(b[0], /^\/\* Corporate Design System: the core layer's tokens, resolved through the finance pack, as CSS custom properties \(spec\.md 4\.7\)\. Generated from the token files; do not edit\. \*\/$/);
      // The light values sit in the light block, the dark ones in each dark block; every other line is the core's own.
      const { differing, problems } = cssCopyDiffs(core, copy);
      assert.deepEqual(problems, []);
      const darkBlocks = (core.match(/--corp-color-error:/g) ?? []).length - 1;
      assert.equal(differing.length, 9 + 9 * darkBlocks, `every line but the first and the re-pointed roles: ${differing.join(" | ")}`);
    } else {
      const theme = part.slice(1, -5);
      const [x, y] = [JSON.parse(core), JSON.parse(copy)];
      const changed = {};
      for (const key of new Set([...Object.keys(x.tokens), ...Object.keys(y.tokens)])) {
        if (JSON.stringify(x.tokens[key]) !== JSON.stringify(y.tokens[key])) changed[key] = y.tokens[key]?.value;
      }
      assert.deepEqual(changed, REPOINTED[theme], `corp-core-finance${part}: the core's own but the re-pointed roles`);
      assert.deepEqual({ ...y, tokens: null }, { ...x, tokens: null }, `corp-core-finance${part}: the same outside its tokens`);
    }
  }
});

test("a re-pointing in the pack's palette file reaches its core copy, and not the core's own outputs (D-138)", () => {
  const dir = mkdtempSync(join(tmpdir(), "web-tokens-copies-"));
  try {
    writeRepointed(dir);
    const out = generateWebTokens(dir);
    for (const theme of ["light", "dark"]) {
      assert.deepEqual(JSON.parse(out.get(`corp-core-${theme}.json`)).tokens, { "color.text": { value: "rgba(10, 26, 54, 1)" } });
      assert.deepEqual(JSON.parse(out.get(`corp-core-finance-${theme}.json`)).tokens, { "color.text": { value: "rgba(27, 107, 31, 1)" } });
    }
    assert.match(out.get("corp-core-finance.css"), /--corp-color-text: rgba\(27, 107, 31, 1\);/);
    assert.doesNotMatch(out.get("corp-core.css"), /rgba\(27, 107, 31, 1\)/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
const out = generateWebTokens(tokensDir);
const json = (name) => JSON.parse(out.get(name));
const cssVar = (css, name) => {
  const start = `  --corp-${name.replaceAll(".", "-")}: `;
  const line = css.split("\n").find((l) => l.startsWith(start));
  return line?.slice(start.length, line.indexOf(";"));
};
// The body of the CSS block whose selector line(s) end in exactly `selector {`.
const block = (css, selector) => {
  const start = css.indexOf(`${selector} {\n`);
  if (start < 0) return undefined;
  const indent = selector.match(/^ */)[0];
  const body = css.slice(start + selector.length + 3);
  return body.slice(0, body.indexOf(`\n${indent}}`));
};

// An output without its deprecation marks, the one place where a release's number and, in the JSON, a token's {name} may
// stand (D-200; iteration 16): the rest of the file is still checked for both.
const unmarked = (text) => text.replace(/ \/\* Deprecated\. [^*\n]* \*\/$/gm, "").replace(/,\n {6}"deprecated": "[^"\n]*"(?=\n {4}\})/g, "");

const EXPECTED_FILES = [
  "corp-core.css", "corp-core-light.json", "corp-core-dark.json", "corp-core-base.json",
  "corp-finance.css", "corp-finance-light.json", "corp-finance-dark.json", "corp-finance-base.json",
  "corp-core-type-japanese.css", "corp-core-type-japanese.json",
  "corp-core-type-simplified-chinese.css", "corp-core-type-simplified-chinese.json",
  "corp-core-type-tamil.css", "corp-core-type-tamil.json",
  // The finance pack's core copies (iteration 14, D-138).
  "corp-core-finance.css", "corp-core-finance-light.json", "corp-core-finance-dark.json", "corp-core-finance-base.json",
];

// --- The real files.
test("the real token files give exactly the planned outputs, each ending in one line end, LF only", () => {
  assert.deepEqual([...out.keys()].sort(), [...EXPECTED_FILES].sort());
  for (const [name, text] of out) {
    assert.ok(text.endsWith("\n") && !text.endsWith("\n\n"), `${name}: one final line end`);
    assert.ok(!text.includes("\r"), `${name}: LF only`);
    assert.doesNotMatch(unmarked(text), /v\d+\.\d+\.\d+|\b20\d\d-\d\d-\d\d\b/, `${name}: no tag and no date but in a mark`);
    assert.doesNotMatch(unmarked(text), /deprecated/i, `${name}: a mark in no other form`);
  }
});

test("the CSS's blocks and selectors (spec.md 4.7, D-110): plain :root, light, dark, dark by the system", () => {
  for (const layer of ["core", "finance"]) {
    const css = out.get(`corp-${layer}.css`);
    const heads = [...css.matchAll(/^(\S.*) \{$/gm)].map((m) => m[1]);
    assert.deepEqual(heads, [":root", '[data-corp-theme="light"]', '[data-corp-theme="dark"]', "@media (prefers-color-scheme: dark)"], `${layer}: block heads (a selector list's last line)`);
    assert.match(css, /^:root,\n\[data-corp-theme="light"\] \{$/m);
    assert.match(css, /^@media \(prefers-color-scheme: dark\) \{\n  :root:not\(\[data-corp-theme="light"\]\) \{$/m);
    const light = block(css, ':root,\n[data-corp-theme="light"]');
    const dark = block(css, '[data-corp-theme="dark"]');
    const system = block(css, '  :root:not([data-corp-theme="light"])');
    assert.match(light, /^  color-scheme: light;$/m);
    assert.match(dark, /^  color-scheme: dark;$/m);
    assert.match(system, /^    color-scheme: dark;$/m);
    // The system's dark block equals the dark block, indented once more.
    assert.equal(system, dark.split("\n").map((l) => `  ${l}`).join("\n"));
  }
});

test("values the same in both themes sit only in the plain :root block; colors and the shadow only in the theme blocks", () => {
  const css = out.get("corp-core.css");
  const base = block(css, ":root");
  const light = block(css, ':root,\n[data-corp-theme="light"]');
  assert.match(base, /--corp-space-margin: 12px;/);
  assert.match(base, /--corp-type-body-line-height: 1\.5rem;/);
  assert.doesNotMatch(base, /rgba|color-scheme/);
  assert.doesNotMatch(light, /--corp-space-|--corp-type-/);
  assert.match(light, /--corp-shadow-card: /);
  assert.equal(Object.keys(json("corp-core-base.json").tokens).includes("shadow.card"), false);
  assert.ok("shadow.card" in json("corp-core-light.json").tokens);
});

test("colors: rgba(R, G, B, A) with commas, from the hex, A the exact alpha or 1 (D-112)", () => {
  const css = out.get("corp-core.css");
  assert.equal(cssVar(css, "color.page"), "rgba(241, 243, 245, 1)");
  assert.equal(cssVar(out.get("corp-core-finance.css"), "color.page"), "rgba(235, 240, 248, 1)", "the finance copy keeps navy (D-160)");
  assert.equal(cssVar(css, "color.press"), "rgba(10, 26, 54, 0.1)");
  assert.equal(cssVar(css, "color.bar-line"), "rgba(0, 0, 0, 0)");
  assert.equal(json("corp-core-light.json").tokens["color.hover"].value, "rgba(10, 26, 54, 0.05)");
  assert.equal(rgba({ colorSpace: "srgb", components: [1, 0.5, 0], hex: "#FF8000" }), "rgba(255, 128, 0, 1)");
  assert.equal(rgba({ colorSpace: "srgb", components: [1, 0.5, 0], alpha: 0.26, hex: "#FF8000" }), "rgba(255, 128, 0, 0.26)");
});

test("references are resolved, within a layer and into the core (D-111)", () => {
  for (const theme of ["light", "dark"]) {
    const t = json(`corp-core-${theme}.json`).tokens;
    assert.equal(t["color.icon-action"].value, t["color.button-text"].value, `${theme}: icon-action`);
    const f = json(`corp-finance-${theme}.json`).tokens;
    assert.equal(f["finance.color.cash"].value, t["color.data-7"].value, `${theme}: finance.color.cash`);
  }
  for (const text of out.values()) assert.doesNotMatch(unmarked(text), /\{[a-z][\w.-]*\}/, "no reference left but in a mark's text");
});

test("units by role: type sizes and line heights in rem, every other dimension in px (D-59, D-112)", () => {
  const base = json("corp-core-base.json").tokens;
  const raw = readTokens(tokensDir).base;
  assert.deepEqual(base["type.body.size"], { value: 1, unit: "rem" });
  assert.deepEqual(base["type.note.size"], { value: 0.75, unit: "rem" });
  assert.deepEqual(base["type.body.line-height"], { value: 1.5, unit: "rem" });
  assert.deepEqual(base["bar.line-height"], { value: 3, unit: "px" }, "a line height outside type stays px");
  assert.deepEqual(base["checkbox.dense-outline"], { value: 1.5, unit: "px" });
  assert.equal(cssVar(out.get("corp-core.css"), "checkbox.dense-outline"), "1.5px");
  for (const [name, entry] of Object.entries(base)) {
    if (entry.unit !== "rem") continue;
    assert.ok(/^type\.[^.]+\.(size|line-height)$/.test(name), `${name}: rem only for type sizes and line heights`);
    assert.equal(entry.value * 16, raw.get(name).value.value, `${name}: rem × 16 equals px exactly`);
  }
  for (const text of [...out.values()]) assert.doesNotMatch(text, /\d\.\d*0(rem|px)\b|\d\.(rem|px)\b/, "no trailing zeros");
  assert.equal(remOf(13), "0.8125");
  assert.equal(remOf(24), "1.5");
  assert.throws(() => remOf(0.1), /not exact/);
});

test("numbers and weights are bare numbers; the shadow is a list of layers, in CSS one box-shadow value", () => {
  const base = json("corp-core-base.json").tokens;
  assert.deepEqual(base["opacity.disabled"], { value: 0.38 });
  assert.deepEqual(base["type.body.weight"], { value: 400 });
  const light = json("corp-core-light.json").tokens["shadow.card"].value;
  assert.deepEqual(light[0], { color: "rgba(10, 26, 54, 0.26)", offsetX: { value: 0, unit: "px" }, offsetY: { value: 1, unit: "px" }, blur: { value: 3, unit: "px" }, spread: { value: 0, unit: "px" } });
  assert.equal(light.length, 2);
  assert.equal(cssVar(out.get("corp-core.css"), "shadow.card"), "0px 1px 3px 0px rgba(10, 26, 54, 0.26), 0px 4px 12px 0px rgba(10, 26, 54, 0.16)");
});

test("the 22 names on the fixed list and the family tokens are left out of every output (D-115, D-120, D-200)", () => {
  for (const [name, text] of out) {
    for (const gone of LEFT_OUT) {
      assert.ok(!text.includes(`"${gone}"`) && !text.includes(`--corp-${gone.replaceAll(".", "-")}:`), `${name}: ${gone} left out`);
    }
    assert.doesNotMatch(text, /family|--corp-font-|"font\./, `${name}: no family token`);
  }
});

// Iteration 16, step 7 (D-200; spec.md 4.7.1): a name deprecated after an output carried it stays, marked.
test("a deprecated name off the list stays with its value, marked: a comment after it in the CSS, a field in the JSON, nowhere else (D-200)", () => {
  const texts = { "band.side": "Use {space.100}. Removed in v2.0.0.", "layout.max-width": "No equal value; see {layout.content-share}. Removed in v2.0.0.", "layout.max-width-wide": "No equal value; see {layout.content-share}. Removed in v2.0.0." };
  for (const file of ["corp-core", "corp-core-finance"]) {
    const lines = out.get(`${file}.css`).split("\n");
    assert.deepEqual(lines.filter((l) => l.includes("Deprecated")), [
      "  --corp-layout-max-width: 1040px; /* Deprecated. No equal value; see --corp-layout-content-share. Removed in v2.0.0. */",
      "  --corp-layout-max-width-wide: 1600px; /* Deprecated. No equal value; see --corp-layout-content-share. Removed in v2.0.0. */",
      "  --corp-band-side: 4px; /* Deprecated. Use --corp-space-100. Removed in v2.0.0. */",
    ], `${file}.css`);
    const tokens = json(`${file}-base.json`).tokens;
    assert.deepEqual(tokens["band.side"], { value: 4, unit: "px", deprecated: texts["band.side"] });
    const marked = Object.entries(tokens).filter(([, e]) => "deprecated" in e).map(([n, e]) => [n, e.deprecated]);
    assert.deepEqual(Object.fromEntries(marked), texts, `${file}-base.json`);
  }
  for (const [name, text] of out) if (!/^corp-core(-finance)?(-base\.json|\.css)$/.test(name)) assert.doesNotMatch(text, /deprecated/i, `${name}: no mark`);
});

test("the JSON's shape: {\"tokens\": {…}}, each entry an object with \"value\", keys in token-file order (D-112)", () => {
  for (const name of EXPECTED_FILES.filter((n) => n.endsWith(".json"))) {
    const data = json(name);
    assert.deepEqual(Object.keys(data), ["tokens"], name);
    for (const [key, entry] of Object.entries(data.tokens)) {
      assert.ok(entry && typeof entry === "object" && "value" in entry, `${name}: ${key}`);
    }
  }
  const order = [...readTokens(tokensDir).light.keys()].filter((k) => k in json("corp-core-light.json").tokens);
  assert.deepEqual(Object.keys(json("corp-core-light.json").tokens), order);
});

test("type outputs: line heights only, under the core's names, scoped by :lang() (D-108)", () => {
  assert.deepEqual(TYPE_SCRIPTS, { japanese: ["ja"], "simplified-chinese": ["zh-Hans", "zh-SG", "zh-CN"], tamil: ["ta"] });
  const ja = out.get("corp-core-type-japanese.css");
  assert.match(ja, /^:root:lang\(ja\),\n:lang\(ja\) \{$/m);
  const zh = out.get("corp-core-type-simplified-chinese.css");
  assert.match(zh, /^:root:lang\(zh-Hans\),\n:lang\(zh-Hans\),\n:root:lang\(zh-SG\),\n:lang\(zh-SG\),\n:root:lang\(zh-CN\),\n:lang\(zh-CN\) \{$/m);
  for (const script of Object.keys(TYPE_SCRIPTS)) {
    const css = out.get(`corp-core-type-${script}.css`);
    const vars = [...css.matchAll(/^  (--[\w-]+): (.+);$/gm)];
    assert.equal(vars.length, 14, `${script}: 14 line heights`);
    for (const [, name, value] of vars) {
      assert.match(name, /^--corp-type-[a-z-]+-line-height$/);
      assert.match(value, /^\d+(\.\d+)?rem$/);
    }
    const data = json(`corp-core-type-${script}.json`).tokens;
    assert.equal(Object.keys(data).length, 14);
  }
  assert.deepEqual(json("corp-core-type-japanese.json").tokens["type.screen-title.line-height"], { value: 2, unit: "rem" });
  assert.deepEqual(json("corp-core-type-tamil.json").tokens["type.big-figure.line-height"], { value: 3.25, unit: "rem" });
});

// Iteration 16, step 2 (D-162, D-163; spec.md 4.4): the 16 steps by size, before the purpose tokens, in the core's
// outputs and in the pack's core copy. JavaScript puts whole-number keys such as "100" before "025" and "050", so the
// readers sort them (scripts/token-layers.mjs).
test("the spacing scale: 16 steps by size, before the purpose tokens, in the CSS and the JSON; space.0 is 0px and 0 with px (D-163)", () => {
  const steps = [["0", 0], ["025", 1], ["050", 2], ["100", 4], ["150", 6], ["200", 8], ["300", 12], ["400", 16], ["500", 20], ["600", 24], ["800", 32], ["1000", 40], ["1200", 48], ["1600", 64], ["2000", 80], ["2400", 96]];
  const names = [...steps.map(([name]) => name), "margin", "gap", "inset", "touch"];
  for (const file of ["corp-core", "corp-core-finance"]) {
    const css = out.get(`${file}.css`);
    assert.deepEqual([...css.matchAll(/^ {2}--corp-space-([a-z0-9]+): /gm)].map((m) => m[1]), names, `${file}.css`);
    const tokens = json(`${file}-base.json`).tokens;
    assert.deepEqual(Object.keys(tokens).filter((k) => k.startsWith("space.")), names.map((n) => `space.${n}`), `${file}-base.json`);
    for (const [name, size] of steps) {
      assert.equal(cssVar(css, `space.${name}`), `${size}px`, `${file}.css space.${name}`);
      assert.deepEqual(tokens[`space.${name}`], { value: size, unit: "px" }, `${file}-base.json space.${name}`);
    }
  }
});

// --- Made-up token files.
function makeTokens({ light = {}, dark = light, base = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "web-tokens-"));
  writeFileSync(join(dir, "color.light.tokens.json"), JSON.stringify(light));
  writeFileSync(join(dir, "color.dark.tokens.json"), JSON.stringify(dark));
  writeFileSync(join(dir, "base.tokens.json"), JSON.stringify(base));
  mkdirSync(join(dir, "scripts"));
  return dir;
}
const color = (hex, alpha) => ({ $type: "color", $value: { colorSpace: "srgb", components: [0, 0, 0], ...(alpha === undefined ? {} : { alpha }), hex } });

test("made-up files: a reference chain resolved, a deprecated token marked in each block, a deprecation in other words refused, an unknown type refused", () => {
  const dir = makeTokens({
    light: { color: { a: color("#102030"), b: { $type: "color", $value: "{color.a}" }, c: { $type: "color", $value: "{color.b}" }, old: { ...color("#FFFFFF"), $deprecated: "Use {color.a}. Removed in v9.0.0." } } },
    base: { space: { $type: "dimension", one: { $value: { value: 4, unit: "px" } } } },
  });
  try {
    const made = generateWebTokens(dir);
    assert.deepEqual([...made.keys()].sort(), ["corp-core-base.json", "corp-core-dark.json", "corp-core-light.json", "corp-core.css"]);
    const light = JSON.parse(made.get("corp-core-light.json")).tokens;
    assert.deepEqual(Object.keys(light), ["color.a", "color.b", "color.c", "color.old"]);
    assert.equal(light["color.c"].value, "rgba(16, 32, 48, 1)");
    assert.deepEqual(light["color.old"], { value: "rgba(255, 255, 255, 1)", deprecated: "Use {color.a}. Removed in v9.0.0." });
    const marks = made.get("corp-core.css").split("\n").filter((l) => l.includes("color-old")).map((l) => l.trim());
    assert.deepEqual(marks, Array(3).fill("--corp-color-old: rgba(255, 255, 255, 1); /* Deprecated. Use --corp-color-a. Removed in v9.0.0. */"), "light, dark and dark by the system");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const loose = makeTokens({ base: { space: { $type: "dimension", old: { $value: { value: 4, unit: "px" }, $deprecated: "gone */ soon" } } } });
  try {
    assert.throws(() => generateWebTokens(loose), { message: 'space.old: $deprecated is in neither of its two forms (spec.md 4.1): "gone */ soon"' });
  } finally {
    rmSync(loose, { recursive: true, force: true });
  }
  const odd = makeTokens({ base: { x: { $type: "duration", $value: { value: 1, unit: "s" } } } });
  try {
    assert.throws(() => generateWebTokens(odd), /x: type duration has no web output rule yet/);
  } finally {
    rmSync(odd, { recursive: true, force: true });
  }
});

test("as a command: --out writes every file; two runs at different tags give identical bytes (D-97)", () => {
  const dirs = [mkdtempSync(join(tmpdir(), "web-tokens-a-")), mkdtempSync(join(tmpdir(), "web-tokens-b-"))];
  try {
    for (const [i, dir] of dirs.entries()) {
      const env = { ...process.env, GITHUB_REF_NAME: ["v1.4.0", "v9.9.9"][i], SOURCE_DATE_EPOCH: String(1e9 + i) };
      const run = spawnSync(process.execPath, [join(here, "web-tokens.mjs"), "--out", dir], { encoding: "utf8", env });
      assert.equal(run.status, 0, run.stderr);
      assert.match(run.stdout, /web-tokens: ok/);
    }
    const [a, b] = dirs.map((d) => readdirSync(d).sort());
    assert.deepEqual(a, [...EXPECTED_FILES].sort());
    assert.deepEqual(a, b);
    for (const name of a) assert.ok(readFileSync(join(dirs[0], name)).equals(readFileSync(join(dirs[1], name))), name);
    for (const name of a) assert.equal(readFileSync(join(dirs[0], name), "utf8"), out.get(name), `${name}: the command writes what generateWebTokens makes`);
  } finally {
    for (const d of dirs) rmSync(d, { recursive: true, force: true });
  }
});
