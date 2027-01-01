// Tests of scripts/android-tokens.mjs (iteration 12, step 4; spec.md 4.7.2; decisions.md D-122, D-125 to D-132): the
// values resources per layer, made from the real token files and from made-up ones.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { generateAndroidTokens, generateAndroidCopies, resourceName, androidColor, QUALIFIERS, qualifiersFor, checkResourceNames } from "./android-tokens.mjs";
import { TYPE_SCRIPTS } from "./web-tokens.mjs";
import { LEFT_OUT } from "./token-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");
const out = generateAndroidTokens(tokensDir);
const core = out.get("core");
const finance = out.get("finance");
// [kind, name, attributes, text] of every resource element in a file.
const elements = (xml) => [...xml.matchAll(/^    <(color|dimen|integer|item) name="([^"]+)"([^>]*)>([^<]*)<\/\1>$/gm)].map((m) => ({ kind: m[1], name: m[2], attrs: m[3], text: m[4] }));
const value = (xml, name) => elements(xml).find((e) => e.name === name);

test("the real token files give the planned files, each a resources file ending in one line end, LF only", () => {
  assert.deepEqual([...out.keys()], ["core", "finance"]);
  assert.deepEqual([...core.keys()], ["values/corp_core.xml", "values-night/corp_core.xml", "values-ja/corp_core.xml", "values-b+zh+Hans/corp_core.xml", "values-ta/corp_core.xml"]);
  assert.deepEqual([...finance.keys()], ["values/corp_finance.xml", "values-night/corp_finance.xml"]);
  for (const layer of out.values()) {
    for (const [path, xml] of layer) {
      assert.ok(xml.startsWith('<?xml version="1.0" encoding="utf-8"?>\n'), path);
      assert.match(xml, /\n<resources>\n[\s\S]*\n<\/resources>\n$/, path);
      assert.ok(!xml.includes("\r"), `${path}: LF only`);
      assert.ok(!xml.endsWith("\n\n"), `${path}: one line end`);
      for (const [, comment] of xml.matchAll(/<!--([\s\S]*?)-->/g)) assert.ok(!comment.includes("--"), `${path}: no "--" inside a comment`);
    }
  }
});

test("the qualifiers: one for each script with a type output, drawn from the same list (D-108, D-132)", () => {
  assert.deepEqual(Object.keys(QUALIFIERS), Object.keys(TYPE_SCRIPTS));
  assert.deepEqual(QUALIFIERS, { japanese: "ja", "simplified-chinese": "b+zh+Hans", tamil: "ta" });
});

test("a script with a type output and no Android qualifier is refused, naming it (QUALIFIERS is built so when the module loads)", () => {
  assert.deepEqual(qualifiersFor(["japanese"], { japanese: "ja", tamil: "ta" }), { japanese: "ja" });
  assert.throws(() => qualifiersFor(["japanese", "korean"], { japanese: "ja" }), /^Error: korean: a script with a type output and no Android qualifier \(spec\.md 4\.7\.2, D-132\)$/);
});

test("names: corp_ plus the token's name, each . and - as _ (D-127)", () => {
  assert.equal(resourceName("color.link"), "corp_color_link");
  assert.equal(resourceName("finance.color.gain"), "corp_finance_color_gain");
  assert.equal(resourceName("type.big-figure-fallback.line-height"), "corp_type_big_figure_fallback_line_height");
  for (const layer of out.values()) for (const [path, xml] of layer) for (const e of elements(xml)) assert.match(e.name, /^corp_[a-z0-9_]+$/, `${path}: ${e.name}`);
  assert.ok(value(core.get("values/corp_core.xml"), "corp_color_link"));
  assert.ok(value(finance.get("values/corp_finance.xml"), "corp_finance_color_gain"));
});

test("colours: #AARRGGBB, RRGGBB from the hex, AA = round(alpha × 255) halves up (D-131; alphaByte() in token-layers.test.mjs)", () => {
  assert.equal(androidColor({ hex: "#0a1a36", alpha: 0.5 }), "#800A1A36");
  assert.equal(androidColor({ hex: "#000000", alpha: 0.05 }), "#0D000000");
  assert.equal(androidColor({ hex: "#FFFFFF", alpha: 0.06 }), "#0FFFFFFF");
  assert.equal(androidColor({ hex: "#EBF0F8" }), "#FFEBF0F8");
  assert.throws(() => androidColor({ hex: "#FFF" }), /not a 6-digit hex/);
  for (const e of elements(core.get("values/corp_core.xml")).filter((e) => e.kind === "color")) assert.match(e.text, /^#[0-9A-F]{8}$/, e.name);
});

test("the real translucent colours' alpha bytes: press 1A, hover 0D and 0F, scrim 80 and 99, bar-line and bar-pill 00 (D-131)", () => {
  const aa = (path, name) => value(core.get(path), name).text.slice(1, 3);
  const light = "values/corp_core.xml";
  const dark = "values-night/corp_core.xml";
  assert.equal(aa(light, "corp_color_press"), "1A", "light press 0.1");
  assert.equal(aa(dark, "corp_color_press"), "1A", "dark press 0.1");
  assert.equal(aa(light, "corp_color_hover"), "0D", "light hover 0.05");
  assert.equal(aa(dark, "corp_color_hover"), "0F", "dark hover 0.06");
  assert.equal(aa(light, "corp_color_scrim"), "80", "light scrim 0.5, 127.5 rounded up");
  assert.equal(aa(dark, "corp_color_scrim"), "99", "dark scrim 0.6");
  assert.equal(aa(light, "corp_color_bar_line"), "00", "light bar-line 0");
  assert.equal(aa(dark, "corp_color_bar_pill"), "00", "dark bar-pill 0");
  const translucent = [...out.values()].flatMap((files) => [...files.values()].flatMap((xml) => elements(xml).filter((e) => e.kind === "color" && !e.text.startsWith("#FF"))));
  assert.equal(translucent.length, 8, "exactly these eight translucent colours across every layer");
});

test("the 22 names on the fixed list are in no output (D-125, D-200)", () => {
  assert.equal(LEFT_OUT.length, 22);
  for (const [layer, files] of out) for (const [path, xml] of files) for (const name of LEFT_OUT) assert.equal(value(xml, resourceName(name)), undefined, `${layer} ${path}: ${name}`);
});

// Iteration 16, step 7 (D-200; spec.md 4.7.2): a name deprecated after an output carried it stays, marked.
test("a deprecated name off the list stays with its value, a comment on the line before it, wherever it is declared (D-200)", () => {
  const marked = (xml) => xml.split("\n").flatMap((l, i, all) => (l.includes("Deprecated") ? [[l, all[i + 1]]] : []));
  const expected = [
    ["    <!-- Deprecated. No equal value; see corp_layout_content_share. Removed in v2.0.0. -->", '    <dimen name="corp_layout_max_width">1040dp</dimen>'],
    ["    <!-- Deprecated. No equal value; see corp_layout_content_share. Removed in v2.0.0. -->", '    <dimen name="corp_layout_max_width_wide">1600dp</dimen>'],
    ["    <!-- Deprecated. Use corp_space_100. Removed in v2.0.0. -->", '    <dimen name="corp_band_side">4dp</dimen>'],
  ];
  for (const files of [core, generateAndroidCopies(tokensDir).get("finance")]) {
    for (const [path, xml] of files) assert.deepEqual(marked(xml), path === "values/corp_core.xml" ? expected : [], path);
  }
  for (const [path, xml] of finance) assert.deepEqual(marked(xml), [], path);
});

test("units by role: dimensions in dp, type sizes and line heights in sp, the number as in the token file (D-59, D-69)", () => {
  const values = core.get("values/corp_core.xml");
  assert.equal(value(values, "corp_type_body_size").text, "16sp");
  assert.equal(value(values, "corp_type_body_line_height").text, "24sp");
  assert.equal(value(values, "corp_bar_line_height").text, "3dp", "a line height outside type stays dp");
  assert.equal(value(values, "corp_checkbox_dense_outline").text, "1.5dp");
  for (const e of elements(values).filter((e) => e.kind === "dimen")) {
    const sp = /^corp_type_[a-z0-9_]+_(size|line_height)$/.test(e.name);
    assert.match(e.text, sp ? /^\d+(\.\d+)?sp$/ : /^\d+(\.\d+)?dp$/, e.name);
  }
});

// Iteration 16, step 2 (D-162, D-163; spec.md 4.4): the 16 steps by size, before the purpose tokens, in the core's zip
// and in the pack's core copy.
test("the spacing scale: 16 steps by size, before the purpose tokens; space.0 is 0dp (D-163)", () => {
  const steps = [["0", "0dp"], ["025", "1dp"], ["050", "2dp"], ["100", "4dp"], ["150", "6dp"], ["200", "8dp"], ["300", "12dp"], ["400", "16dp"], ["500", "20dp"], ["600", "24dp"], ["800", "32dp"], ["1000", "40dp"], ["1200", "48dp"], ["1600", "64dp"], ["2000", "80dp"], ["2400", "96dp"]];
  for (const [what, files] of [["core", core], ["finance copy", generateAndroidCopies(tokensDir).get("finance")]]) {
    const space = elements(files.get("values/corp_core.xml")).filter((e) => e.name.startsWith("corp_space_"));
    assert.deepEqual(space.slice(0, 16).map((e) => [e.name.slice("corp_space_".length), e.text]), steps, what);
    assert.deepEqual(space.slice(16).map((e) => e.name), ["corp_space_margin", "corp_space_gap", "corp_space_inset", "corp_space_touch"], what);
  }
});

test("numbers are float items written exactly; weights are integers (D-128)", () => {
  const values = core.get("values/corp_core.xml");
  assert.deepEqual(value(values, "corp_opacity_disabled"), { kind: "item", name: "corp_opacity_disabled", attrs: ' type="dimen" format="float"', text: "0.38" });
  assert.equal(value(values, "corp_chart_donut_label_threshold").text, "0.05");
  assert.equal(value(values, "corp_icon_stroke").kind, "item");
  assert.equal(value(finance.get("values/corp_finance.xml"), "corp_finance_donut_gap_degrees").kind, "item");
  assert.deepEqual(value(values, "corp_type_body_weight"), { kind: "integer", name: "corp_type_body_weight", attrs: "", text: "400" });
  const items = elements(values).filter((e) => e.kind === "item").map((e) => e.name).sort();
  assert.deepEqual(items, ["corp_chart_donut_label_threshold", "corp_icon_stroke", "corp_layout_content_share", "corp_opacity_disabled", "corp_opacity_unavailable"], "the core's five current number tokens, no deprecated one");
  assert.equal(elements(values).filter((e) => e.kind === "integer").length, 14, "the 14 weights");
});

test("left out: the 22 names, the family tokens and shadow.card (D-125, D-126, D-129)", () => {
  for (const layer of out.values()) {
    for (const [path, xml] of layer) {
      for (const gone of ["color.gold", "color.accent", "color.gain", "opacity.pressed", "opacity.unavailable-lot", "donut.gap-degrees", "chip.gap", "color.slice-1", "font.asap", "font.asap-condensed", "type.body.family", "shadow.card"]) {
        assert.ok(!value(xml, resourceName(gone)), `${path}: ${gone} left out`);
      }
      assert.doesNotMatch(xml, /family|shadow/, `${path}: no family or shadow resource`);
    }
  }
});

test("values-night holds colours only; the script folders hold line heights only, 14 each, in sp", () => {
  for (const [path, xml] of [["core", core.get("values-night/corp_core.xml")], ["finance", finance.get("values-night/corp_finance.xml")]]) {
    const all = elements(xml);
    assert.ok(all.length > 0, path);
    assert.ok(all.every((e) => e.kind === "color"), `${path}: colours only`);
  }
  const lightNames = elements(core.get("values/corp_core.xml")).filter((e) => e.kind === "color").map((e) => e.name);
  assert.deepEqual(elements(core.get("values-night/corp_core.xml")).map((e) => e.name), lightNames, "dark holds the same colours in the same order");
  for (const qualifier of Object.values(QUALIFIERS)) {
    const all = elements(core.get(`values-${qualifier}/corp_core.xml`));
    assert.equal(all.length, 14, qualifier);
    for (const e of all) {
      assert.equal(e.kind, "dimen", `${qualifier}: ${e.name}`);
      assert.match(e.name, /^corp_type_[a-z0-9_]+_line_height$/, qualifier);
      assert.match(e.text, /^\d+(\.\d+)?sp$/, qualifier);
    }
  }
  assert.equal(value(core.get("values-ja/corp_core.xml"), "corp_type_screen_title_line_height").text, "32sp");
  assert.equal(value(core.get("values-ta/corp_core.xml"), "corp_type_big_figure_line_height").text, "52sp");
});

test("no two resources of one name in one R class in one folder, across every layer (D-127)", () => {
  assert.deepEqual(checkResourceNames(out), []);
  const xml = (inner) => `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${inner}\n</resources>\n`;
  const clash = new Map([
    ["a", new Map([["values/corp_a.xml", xml('    <color name="corp_x">#FF000000</color>')]])],
    ["b", new Map([["values/corp_b.xml", xml('    <color name="corp_x">#FFFFFFFF</color>')]])],
  ]);
  assert.deepEqual(checkResourceNames(clash), ["R.color.corp_x: twice in values/ (values/corp_a.xml, values/corp_b.xml)"]);
  const sameClass = new Map([["a", new Map([["values/corp_a.xml", xml('    <dimen name="corp_y">1dp</dimen>\n    <item name="corp_y" type="dimen" format="float">0.5</item>')]])]]);
  assert.deepEqual(checkResourceNames(sameClass), ["R.dimen.corp_y: twice in values/ (values/corp_a.xml, values/corp_a.xml)"], "a float item is in R.dimen");
  const otherFolder = new Map([["a", new Map([["values/corp_a.xml", xml('    <color name="corp_x">#FF000000</color>')], ["values-night/corp_a.xml", xml('    <color name="corp_x">#FFFFFFFF</color>')]])]]);
  assert.deepEqual(checkResourceNames(otherFolder), [], "one name in values/ and values-night/ is its light and dark value");
});

test("two runs give the same bytes", () => {
  const again = generateAndroidTokens(tokensDir);
  for (const [layer, files] of out) for (const [path, xml] of files) assert.equal(again.get(layer).get(path), xml, `${layer} ${path}`);
});

// --- Made-up token files.
function makeTokens({ light = {}, dark = light, base = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "android-tokens-"));
  writeFileSync(join(dir, "color.light.tokens.json"), JSON.stringify(light));
  writeFileSync(join(dir, "color.dark.tokens.json"), JSON.stringify(dark));
  writeFileSync(join(dir, "base.tokens.json"), JSON.stringify(base));
  mkdirSync(join(dir, "scripts"));
  return dir;
}
const color = (hex, alpha) => ({ $type: "color", $value: { colorSpace: "srgb", components: [0, 0, 0], ...(alpha === undefined ? {} : { alpha }), hex } });
const weight = (v) => ({ type: { body: { weight: { $type: "fontWeight", $value: v } } } });

test("made-up files: a reference resolved, alpha 0.5, 0.05 and 0.06 rounded, a deprecated token marked in both themes", () => {
  const dir = makeTokens({
    light: { color: { a: color("#102030", 0.5), b: { $type: "color", $value: "{color.a}" }, c: color("#000000", 0.05), d: color("#FFFFFF", 0.06), old: { ...color("#FFFFFF"), $deprecated: "Use {color.a}. Removed in v9.0.0." } } },
    base: { space: { $type: "dimension", one: { $value: { value: 4, unit: "px" } } }, opacity: { $type: "number", half: { $value: 0.5 } } },
  });
  try {
    const made = generateAndroidTokens(dir).get("core");
    assert.deepEqual([...made.keys()], ["values/corp_core.xml", "values-night/corp_core.xml"]);
    const values = made.get("values/corp_core.xml");
    assert.equal(value(values, "corp_color_a").text, "#80102030");
    assert.equal(value(values, "corp_color_b").text, "#80102030");
    assert.equal(value(values, "corp_color_c").text, "#0D000000");
    assert.equal(value(values, "corp_color_d").text, "#0FFFFFFF");
    for (const [path, xml] of made) assert.ok(xml.includes('    <!-- Deprecated. Use corp_color_a. Removed in v9.0.0. -->\n    <color name="corp_color_old">#FFFFFFFF</color>\n'), path);
    assert.equal(value(values, "corp_space_one").text, "4dp");
    assert.equal(value(values, "corp_opacity_half").text, "0.5");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("made-up files refused: a weight outside 1 to 1000 or not whole, an unknown type, a non-colour in a theme file", () => {
  for (const bad of [0, 1001, 450.5]) {
    const dir = makeTokens({ base: weight(bad) });
    try {
      assert.throws(() => generateAndroidTokens(dir), { message: `type.body.weight: a fontWeight of ${bad} is not a whole number from 1 to 1000` });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  const odd = makeTokens({ base: { x: { $type: "duration", $value: { value: 1, unit: "s" } } } });
  try {
    assert.throws(() => generateAndroidTokens(odd), /x: type duration has no Android output rule yet/);
  } finally {
    rmSync(odd, { recursive: true, force: true });
  }
  const themed = makeTokens({ light: { gap: { $type: "dimension", $value: { value: 4, unit: "px" } } } });
  try {
    assert.throws(() => generateAndroidTokens(themed), /gap: a dimension in a theme file; only colours differ by theme on Android \(values-night\/ holds colours only\)/);
  } finally {
    rmSync(themed, { recursive: true, force: true });
  }
});
