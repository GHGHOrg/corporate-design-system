// Tests of scripts/web-fonts.mjs (iteration 11, step 4; spec.md section 6; decisions.md D-116, D-117, D-119 to
// D-121): the six font sheets and their JSON. Asap's faces come from its real files in fonts/; the pull request
// checks never fetch, so each script font is a made-up file under its list's name, with a small cmap.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { generateFontSheets, aliasOf, unicodeRangeOf, BLOCKS, JOINERS, SHEETS } from "./web-fonts.mjs";
import { fontFiles, releaseFiles, licenceFiles } from "./release-files.mjs";
import { collect } from "./token-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const fontsDir = join(root, "fonts");
const tokensDir = join(root, "tokens");

// A made-up font: cmap format 12 holding the given characters, and format 14 listing the given selectors.
function fakeFont(codePoints, selectors) {
  const f12 = Buffer.alloc(16 + 12 * codePoints.length);
  f12.writeUInt16BE(12, 0);
  f12.writeUInt32BE(f12.length, 4);
  f12.writeUInt32BE(codePoints.length, 12);
  codePoints.forEach((c, i) => {
    f12.writeUInt32BE(c, 16 + 12 * i);
    f12.writeUInt32BE(c, 20 + 12 * i);
    f12.writeUInt32BE(i + 1, 24 + 12 * i);
  });
  const f14 = Buffer.alloc(10 + 11 * selectors.length);
  f14.writeUInt16BE(14, 0);
  f14.writeUInt32BE(f14.length, 2);
  f14.writeUInt32BE(selectors.length, 6);
  selectors.forEach((s, i) => f14.writeUIntBE(s, 10 + 11 * i, 3));
  const cmap = Buffer.alloc(4 + 16);
  cmap.writeUInt16BE(2, 2);
  cmap.writeUInt16BE(0, 4);
  cmap.writeUInt16BE(5, 6);
  cmap.writeUInt32BE(20, 8);
  cmap.writeUInt16BE(3, 12);
  cmap.writeUInt16BE(10, 14);
  cmap.writeUInt32BE(20 + f14.length, 16);
  const table = Buffer.concat([cmap, f14, f12]);
  const head = Buffer.alloc(28);
  head.writeUInt32BE(0x00010000, 0);
  head.writeUInt16BE(1, 4);
  head.write("cmap", 12, "latin1");
  head.writeUInt32BE(28, 20);
  head.writeUInt32BE(table.length, 24);
  return Buffer.concat([head, table]);
}

// Every made-up script font holds the same characters: Latin A, U+202F, a combining mark, ZWJ, Greek, Cyrillic,
// Tamil and its danda, kana, a Han character inside and one outside the BMP, an emoji; and lists FE00.
const HELD = [0x41, 0x300, 0x391, 0x416, 0x964, 0xb95, 0x200d, 0x202f, 0x3042, 0x8fbb, 0x1f600, 0x20bb7];
const filesDir = mkdtempSync(join(tmpdir(), "web-fonts-files-"));
for (const f of fontFiles(fontsDir).filter((f) => f.from === "fetched")) writeFileSync(join(filesDir, f.file), fakeFont(HELD, [0xfe00]));
const out = generateFontSheets({ fontsDir, tokensDir, filesDir });
const json = (script) => JSON.parse(out.get(`corp-core-fonts-asap-${script}.json`));
const css = (script) => out.get(`corp-core-fonts-asap-${script}.css`);
const faces = (text) => [...text.matchAll(/@font-face \{\n([\s\S]*?)\n\}/g)].map((m) => Object.fromEntries(m[1].split("\n").map((l) => /^  ([\w-]+): (.+);$/.exec(l).slice(1))));
const TEXT = '"Corp Asap", "Corp Fira Sans", "Corp Noto Sans Tamil", "Corp Glow Sans J Normal", "Corp Glow Sans SC Normal", sans-serif';
const CONDENSED = '"Corp Asap Condensed", "Corp Fira Sans Condensed", "Corp Noto Sans Tamil", "Corp Glow Sans J Condensed", "Corp Glow Sans SC Condensed", sans-serif';

test("six sheets, each a CSS and a JSON file, each CSS opening with a comment naming its fonts and licence", () => {
  assert.deepEqual(SHEETS, ["latin", "greek", "cyrillic", "japanese", "simplified-chinese", "tamil"]);
  assert.deepEqual([...out.keys()].sort(), SHEETS.flatMap((s) => [`corp-core-fonts-asap-${s}.css`, `corp-core-fonts-asap-${s}.json`]).sort());
  const licence = { latin: "OFL-asap.txt", greek: "OFL-fira-sans.txt", cyrillic: "OFL-fira-sans.txt", japanese: "OFL-glow-sans.txt", "simplified-chinese": "OFL-glow-sans.txt", tamil: "OFL-noto-sans-tamil.txt" };
  for (const s of SHEETS) {
    const first = css(s).split("\n")[0];
    assert.match(first, new RegExp(`^/\\* Corporate Design System: the ${s} font sheet \\(spec\\.md section 6\\)\\. Fonts: .+\\. Licence: ${licence[s].replaceAll(".", "\\.")}, SIL Open Font License 1\\.1\\. Generated from the font lists; do not edit\\. \\*/$`));
    assert.equal(json(s).licence, licence[s]);
    for (const [name, text] of [[`${s}.css`, css(s)], [`${s}.json`, out.get(`corp-core-fonts-asap-${s}.json`)]]) {
      assert.ok(text.endsWith("\n") && !text.includes("\r"), `${name}: LF, one final line end`);
      assert.doesNotMatch(text, /v\d+\.\d+\.\d+|\b20\d\d-\d\d-\d\d\b/, `${name}: no tag and no date`);
    }
  }
});

test("aliases: 'Corp ' plus the family name exactly as in fonts.json; every face's family an alias, every src url() only", () => {
  assert.equal(aliasOf("Glow Sans J Normal"), "Corp Glow Sans J Normal");
  const listed = new Set(fontFiles(fontsDir).map((f) => f.family));
  const releaseNames = new Set(releaseFiles(fontsDir).map((f) => f.name));
  const declared = new Set();
  for (const s of SHEETS) {
    for (const face of faces(css(s))) {
      const family = JSON.parse(face["font-family"]);
      assert.ok(listed.has(family.replace(/^Corp /, "")) && family.startsWith("Corp "), `${s}: ${family}`);
      declared.add(family);
      const src = /^url\("([^"]+)"\) format\("(truetype|opentype)"\)$/.exec(face.src);
      assert.ok(src, `${s}: src ${face.src}`);
      assert.ok(releaseNames.has(src[1]), `${s}: ${src[1]} is a release file`);
      assert.equal(src[2], src[1].endsWith(".otf") ? "opentype" : "truetype");
      assert.equal(face["font-display"], "swap");
    }
    assert.doesNotMatch(css(s), /local\(/);
  }
  const root = /^:root \{\n([\s\S]*?)\n\}$/m.exec(css("latin"))[1];
  const used = new Set([...root.matchAll(/"(Corp [^"]+)"/g)].map((m) => m[1]));
  assert.equal(used.size, 9, "nine aliases in the stacks (Noto Sans Tamil in both)");
  for (const alias of used) assert.ok(declared.has(alias), `${alias} has an @font-face rule in some sheet`);
});

test("the latin sheet: Asap's eight faces, ranges from fvar, no unicode-range; the 16 family variables on :root", () => {
  const latin = faces(css("latin"));
  assert.equal(latin.length, 8);
  const variable = latin.filter((f) => f["font-weight"] === "100 900");
  assert.equal(variable.length, 2);
  for (const f of variable) assert.equal(f["font-stretch"], "75% 125%");
  assert.deepEqual(latin.map((f) => f["font-style"]).sort(), ["italic", "italic", "italic", "italic", "normal", "normal", "normal", "normal"]);
  for (const f of latin) assert.equal(f["unicode-range"], undefined);
  const statics = latin.filter((f) => f["font-weight"] !== "100 900");
  for (const f of statics) assert.equal(f["font-stretch"], undefined);
  const root = /^:root \{\n([\s\S]*?)\n\}$/m.exec(css("latin"))[1].split("\n");
  assert.equal(root.length, 16);
  assert.equal(root[0], `  --corp-font-text: ${TEXT};`);
  assert.equal(root[1], `  --corp-font-condensed: ${CONDENSED};`);
  const latinTokens = collect(JSON.parse(readFileSync(join(tokensDir, "scripts", "latin.tokens.json"), "utf8")));
  const families = [...latinTokens].filter(([, t]) => t.type === "fontFamily");
  assert.equal(families.length, 16);
  for (const [i, [name, token]] of families.entries()) {
    const expected = token.value === "{font.condensed}" || name === "font.condensed" ? CONDENSED : TEXT;
    assert.equal(root[i], `  --corp-${name.replaceAll(".", "-")}: ${expected};`, name);
  }
});

test("the Simplified Chinese sheet sets all 16 family variables again, Chinese first, under :lang(zh-…)", () => {
  const zh = css("simplified-chinese");
  const m = /^:root:lang\(zh-Hans\),\n:lang\(zh-Hans\),\n:root:lang\(zh-SG\),\n:lang\(zh-SG\),\n:root:lang\(zh-CN\),\n:lang\(zh-CN\) \{\n([\s\S]*?)\n\}$/m.exec(zh);
  assert.ok(m, "the :lang() block");
  const lines = m[1].split("\n");
  assert.equal(lines.length, 16);
  const swap = (s) => s.replace('"Corp Glow Sans J Normal", "Corp Glow Sans SC Normal"', '"Corp Glow Sans SC Normal", "Corp Glow Sans J Normal"').replace('"Corp Glow Sans J Condensed", "Corp Glow Sans SC Condensed"', '"Corp Glow Sans SC Condensed", "Corp Glow Sans J Condensed"');
  const latinRoot = /^:root \{\n([\s\S]*?)\n\}$/m.exec(css("latin"))[1].split("\n");
  assert.deepEqual(lines, latinRoot.map(swap));
  for (const s of ["greek", "cyrillic", "japanese", "tamil"]) assert.doesNotMatch(css(s), /--corp-|:lang\(/, `${s}: faces only`);
});

test("ranges: each script face's unicode-range is its cmap ∩ the block table, plus the joining characters it holds", () => {
  const expected = {
    greek: "U+0300, U+0391, U+0416, U+200D, U+FE00",
    cyrillic: "U+0300, U+0391, U+0416, U+200D, U+FE00",
    tamil: "U+0300, U+0964, U+0B95, U+200D, U+FE00",
    japanese: "U+0300, U+200D, U+3042, U+8FBB, U+FE00, U+20BB7",
    "simplified-chinese": "U+0300, U+200D, U+3042, U+8FBB, U+FE00, U+20BB7",
  };
  for (const [s, range] of Object.entries(expected)) {
    for (const face of faces(css(s))) assert.equal(face["unicode-range"], range, `${s}: ${face["font-family"]}`);
  }
  assert.equal(unicodeRangeOf([0x370, 0x371, 0x372, 0x400, 0xe0100, 0xe0101]), "U+0370-0372, U+0400, U+E0100-E0101");
  assert.deepEqual(JOINERS, [[0x300, 0x36f], [0x200c, 0x200d], [0xfe00, 0xfe0f], [0xe0100, 0xe01ef]]);
  assert.deepEqual(Object.keys(BLOCKS).sort(), ["cyrillic", "greek", "japanese", "simplified-chinese", "tamil"]);
  assert.deepEqual(BLOCKS.japanese, BLOCKS["simplified-chinese"]);
});

test("Noto Sans Tamil's face: weight and width from its list (100 to 900, 62.5% to 100%)", () => {
  const [face] = faces(css("tamil"));
  assert.equal(face["font-family"], '"Corp Noto Sans Tamil"');
  assert.equal(face.src, 'url("NotoSansTamil.wdth.wght.ttf") format("truetype")');
  assert.equal(face["font-weight"], "100 900");
  assert.equal(face["font-stretch"], "62.5% 100%");
});

test("the JSON keeps the real names: the combined stacks in latin's, Chinese first in the Chinese sheet's, none in the others", () => {
  const latin = json("latin");
  assert.deepEqual(Object.keys(latin), ["tokens", "faces", "licence"]);
  assert.deepEqual(latin.tokens["font.text"], { value: ["Asap", "Fira Sans", "Noto Sans Tamil", "Glow Sans J Normal", "Glow Sans SC Normal"] });
  assert.deepEqual(latin.tokens["type.tab.family"], { value: ["Asap Condensed", "Fira Sans Condensed", "Noto Sans Tamil", "Glow Sans J Condensed", "Glow Sans SC Condensed"] });
  assert.deepEqual(json("simplified-chinese").tokens["font.text"].value.slice(3), ["Glow Sans SC Normal", "Glow Sans J Normal"]);
  for (const s of ["greek", "cyrillic", "japanese", "tamil"]) assert.deepEqual(json(s).tokens, {});
  for (const s of SHEETS) {
    const text = out.get(`corp-core-fonts-asap-${s}.json`);
    assert.doesNotMatch(text, /Corp |sans-serif/, `${s}: real names only`);
  }
  assert.deepEqual(latin.faces[0], { family: "Asap", file: "Asap.wdth.wght.ttf", style: "normal", weight: [100, 900], width: [75, 125] });
  assert.deepEqual(json("tamil").faces[0], { family: "Noto Sans Tamil", file: "NotoSansTamil.wdth.wght.ttf", style: "normal", weight: [100, 900], width: [62.5, 100] });
  assert.deepEqual(json("japanese").faces[1], { family: "Glow Sans J Normal", file: "GlowSansJ-Normal-Book.otf", style: "normal", weight: 500, width: 100 });
  assert.deepEqual(new Set(SHEETS.map((s) => json(s).licence)), new Set(licenceFiles(fontsDir).map((l) => l.name)));
});

test("as a command: --out and --files write the six sheets; two runs at different tags give identical bytes", () => {
  const dirs = [mkdtempSync(join(tmpdir(), "web-fonts-a-")), mkdtempSync(join(tmpdir(), "web-fonts-b-"))];
  try {
    for (const [i, dir] of dirs.entries()) {
      const env = { ...process.env, GITHUB_REF_NAME: ["v1.4.0", "v9.9.9"][i] };
      const run = spawnSync(process.execPath, [join(here, "web-fonts.mjs"), "--out", dir, "--files", filesDir], { encoding: "utf8", env });
      assert.equal(run.status, 0, run.stderr);
      assert.match(run.stdout, /web-fonts: ok/);
    }
    const names = readdirSync(dirs[0]).sort();
    assert.equal(names.length, 12);
    for (const name of names) {
      assert.ok(readFileSync(join(dirs[0], name)).equals(readFileSync(join(dirs[1], name))), name);
      assert.equal(readFileSync(join(dirs[0], name), "utf8"), out.get(name));
    }
  } finally {
    for (const d of dirs) rmSync(d, { recursive: true, force: true });
  }
});

test("a script font missing from the files folder is named", () => {
  const empty = mkdtempSync(join(tmpdir(), "web-fonts-empty-"));
  try {
    assert.throws(() => generateFontSheets({ fontsDir, tokensDir, filesDir: empty }), /FiraSans-Regular\.ttf: missing from the files folder/);
  } finally {
    rmSync(empty, { recursive: true, force: true });
  }
});

test.after(() => rmSync(filesDir, { recursive: true, force: true }));
