// Tests of scripts/android-outputs.mjs (iteration 12, step 6; spec.md 4.7.2; decisions.md D-124): one stored zip per
// layer, its res/ tree from the token resources and the drawables, Lucide's licence at its root, the same bytes on
// every run.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { generateAndroidOutputs } from "./android-outputs.mjs";
import { generateAndroidTokens } from "./android-tokens.mjs";
import { generateIconOutputs } from "./icon-outputs.mjs";
import { readZip } from "./zip.mjs";
import { toStored } from "./blob.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "..", "tokens");
const iconsDir = join(here, "..", "icons");
const out = generateAndroidOutputs({ tokensDir, iconsDir });

test("one zip per layer, named corp-<layer>-android.zip (D-124), then one core copy per pack, corp-core-<pack>-android.zip (D-138)", () => {
  assert.deepEqual([...out.keys()], ["corp-core-android.zip", "corp-finance-android.zip", "corp-core-finance-android.zip"]);
  for (const zip of out.values()) assert.ok(Buffer.isBuffer(zip));
});

// Decision 4 (plan/iterations/14-palette-and-cascade.md section 10): the copy zip is proven by its bytes against the
// core's zip, which v1.5.0's Android build proved. Iteration 13, step 7 (D-151 as amended; plan decision 8): the
// finance palette file re-points error, success and info; night status-info stays #FF73B1FF, since steelblue-6 equals
// azure-6. Iteration 15 (D-160): and neutral, so the copy keeps the navy surfaces: eighteen colour lines differ besides
// line 2, nine in each theme (spec.md 4.7).
const REPOINTED_LINES = {
  "res/values/corp_core.xml": {
    corp_color_page: "#FFEBF0F8",
    corp_color_card: "#FFDFE7F6",
    corp_color_float: "#FFDFE7F6",
    corp_color_text_secondary: "#FF295C85",
    corp_color_divider: "#FFB0C4E8",
    corp_color_error: "#FF7F5714",
    corp_color_status_success: "#FF8B45FA",
    corp_color_status_info: "#FF5185C7",
    corp_color_icon_chevron: "#FF295C85",
  },
  "res/values-night/corp_core.xml": {
    corp_color_page: "#FF0A1A36",
    corp_color_card: "#FF0E2B47",
    corp_color_float: "#FF153D5A",
    corp_color_band: "#FF0A1A36",
    corp_color_text_secondary: "#FFB0C4E8",
    corp_color_divider: "#FF1C4F6C",
    corp_color_error: "#FFB7A182",
    corp_color_status_success: "#FF6E7CFD",
    corp_color_icon_chevron: "#FFB0C4E8",
  },
};
test("the finance pack's core copy zip: the core zip's entries in the same order, each byte-equal but line 2 of a values file and the eighteen re-pointed colours, line 2 still one comment with no -- (decision 4; spec.md 4.7.2)", () => {
  const [core, copy] = [readZip(out.get("corp-core-android.zip")), readZip(out.get("corp-core-finance-android.zip"))];
  assert.deepEqual(copy.names, core.names);
  let differing = 0;
  for (const name of core.names) {
    const [a, b] = [core.data(name), copy.data(name)];
    if (!/^res\/values[^/]*\/[^/]+\.xml$/.test(name)) {
      assert.ok(b.equals(a), `${name}: byte-equal`);
      continue;
    }
    const [x, y] = [a.toString("utf8").split("\n"), b.toString("utf8").split("\n")];
    assert.equal(y.length, x.length, `${name}: the same lines`);
    const changed = {};
    for (let i = 0; i < x.length; i++) {
      if (i === 1 || x[i] === y[i]) continue;
      const [cx, cy] = [x[i].match(/^ {4}<color name="([a-z0-9_]+)">#[0-9A-F]{8}<\/color>$/), y[i].match(/^ {4}<color name="([a-z0-9_]+)">(#[0-9A-F]{8})<\/color>$/)];
      assert.ok(cx && cy && cx[1] === cy[1], `${name} line ${i + 1}: only a colour's value differs`);
      changed[cy[1]] = cy[2];
    }
    assert.deepEqual(changed, REPOINTED_LINES[name] ?? {}, `${name}: every line but line 2 and the re-pointed colours`);
    // Line 2 is one comment, "<!-- " text " -->", its text on one line; checked without a regular expression, since
    // CodeQL's js/bad-tag-filter flags a regex over comments (alert #4 on #28; the line comes from split("\n")).
    const line = y[1];
    const isComment = line.length >= 9 && line.startsWith("<!-- ") && line.endsWith(" -->");
    assert.ok(isComment, `${name}: line 2 is one comment`);
    const inner = line.slice(5, -4);
    assert.ok(!["\n", "\r", "\u2028", "\u2029"].some((c) => inner.includes(c)), `${name}: the comment is on one line`);
    assert.ok(!inner.includes("--"), `${name}: the comment holds no --`);
    if (y[1] !== x[1]) {
      differing++;
      assert.match(y[1], /resolved through the finance pack/, `${name}: line 2 names the pack`);
    }
  }
  assert.equal(differing, 2, "values/ and values-night/ name the pack; the script folders, which hold no colour, are the core's own");
});

test("a re-pointing in the pack's palette file reaches its core copy zip, and not the core's (D-138)", () => {
  const dir = mkdtempSync(join(tmpdir(), "android-outputs-copies-"));
  try {
    const lit = (hex) => ({ $value: { colorSpace: "srgb", components: [1, 3, 5].map((i) => Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 10000) / 10000), hex } });
    const core = { color: { $type: "color", hue: { "navy-14": lit("#0A1A36") }, palette: { "primary-14": { $value: "{color.hue.navy-14}" } }, text: { $value: "{color.palette.primary-14}" } } };
    const pack = { finance: { color: { $type: "color", hue: { "green-10": lit("#1B6B1F") }, palette: { "gain-10": { $value: "{finance.color.hue.green-10}" } }, gain: { $value: "{finance.color.palette.gain-10}" } } } };
    for (const theme of ["light", "dark"]) writeFileSync(join(dir, `color.${theme}.tokens.json`), JSON.stringify(core));
    writeFileSync(join(dir, "base.tokens.json"), "{}");
    mkdirSync(join(dir, "finance"));
    for (const theme of ["light", "dark"]) writeFileSync(join(dir, "finance", `color.${theme}.tokens.json`), JSON.stringify(pack));
    writeFileSync(join(dir, "finance", "base.tokens.json"), "{}");
    writeFileSync(join(dir, "finance", "palette.tokens.json"), JSON.stringify({ color: { $type: "color", palette: { "primary-14": { $value: "{finance.color.hue.green-10}" } } } }));
    const made = generateAndroidOutputs({ tokensDir: dir, iconsDir });
    const text = (zip, path) => readZip(made.get(zip)).data(path).toString("utf8");
    assert.match(text("corp-core-android.zip", "res/values/corp_core.xml"), /<color name="corp_color_text">#FF0A1A36<\/color>/);
    assert.match(text("corp-core-finance-android.zip", "res/values/corp_core.xml"), /<color name="corp_color_text">#FF1B6B1F<\/color>/);
    assert.match(text("corp-core-finance-android.zip", "res/values-night/corp_core.xml"), /<color name="corp_color_text">#FF1B6B1F<\/color>/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("each zip holds its layer's res/ tree and, at its root beside it, LICENSE-lucide.txt as git stores it", () => {
  const licence = toStored(readFileSync(join(iconsDir, "LICENSE-lucide")));
  const tokens = generateAndroidTokens(tokensDir);
  const icons = generateIconOutputs(iconsDir);
  for (const layer of ["core", "finance"]) {
    const zip = readZip(out.get(`corp-${layer}-android.zip`));
    const expected = ["LICENSE-lucide.txt", ...[...tokens.get(layer).keys(), ...icons.get(layer).drawables.keys()].map((p) => `res/${p}`)].sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
    assert.deepEqual(zip.names, expected, layer);
    assert.ok(zip.data("LICENSE-lucide.txt").equals(licence), `${layer}: the licence`);
    for (const [path, text] of tokens.get(layer)) assert.equal(zip.data(`res/${path}`).toString("utf8"), text, `${layer}: res/${path}`);
    for (const [path, text] of icons.get(layer).drawables) assert.equal(zip.data(`res/${path}`).toString("utf8"), text, `${layer}: res/${path}`);
    for (const name of zip.names) assert.match(name, /^(LICENSE-lucide\.txt|res\/(values(-[A-Za-z0-9+]+)?|drawable)\/[a-z0-9_]+\.xml)$/, `${layer}: ${name}, the licence at the root or a resource file in a res/ folder, nothing else`);
  }
  const core = readZip(out.get("corp-core-android.zip")).names;
  for (const folder of ["values", "values-night", "values-ja", "values-b+zh+Hans", "values-ta", "drawable"]) assert.ok(core.some((n) => n.startsWith(`res/${folder}/`)), folder);
  assert.equal(core.filter((n) => n.startsWith("res/drawable/")).length, 18);
  assert.equal(readZip(out.get("corp-finance-android.zip")).names.filter((n) => n.startsWith("res/drawable/")).length, 3);
});

test("two runs give the same bytes", () => {
  const again = generateAndroidOutputs({ tokensDir, iconsDir });
  for (const [name, zip] of out) assert.ok(again.get(name).equals(zip), name);
});

test("the icons may be handed in, so a release builds them once", () => {
  const icons = generateIconOutputs(iconsDir);
  const handed = generateAndroidOutputs({ tokensDir, iconsDir, icons });
  for (const [name, zip] of out) assert.ok(handed.get(name).equals(zip), name);
});
