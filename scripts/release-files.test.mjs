// Tests of scripts/release-files.mjs (iteration 11, step 4; spec.md section 6; decisions.md D-99, D-118, D-121): the
// release-name rule, the licences merged by blob and named by typeface, the 37 unique release names, and
// stageAll(), which stages every file and checks it before anything is uploaded.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { gitBlob } from "./blob.mjs";
import { releaseNameOf, typefaceOf, licenceFiles, fontFiles, releaseFiles, stageAll, stageThenUpload, committedBlob, mergeOutputs, iconLicenceFiles } from "./release-files.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const fontsDir = join(here, "..", "fonts");
const iconsDir = join(here, "..", "icons");

// --- The real lists.
test("the release-name rule: [ and , become ., ] is dropped; other names unchanged", () => {
  assert.equal(releaseNameOf("Asap[wdth,wght].ttf"), "Asap.wdth.wght.ttf");
  assert.equal(releaseNameOf("Asap-Italic[wdth,wght].ttf"), "Asap-Italic.wdth.wght.ttf");
  assert.equal(releaseNameOf("NotoSansTamil[wdth,wght].ttf"), "NotoSansTamil.wdth.wght.ttf");
  assert.equal(releaseNameOf("FiraSans-Regular.ttf"), "FiraSans-Regular.ttf");
});

test("the rule applied to every listed file gives that list's release name (its asset, where it has one)", () => {
  const fonts = fontFiles(fontsDir);
  for (const f of fonts) assert.equal(f.name, releaseNameOf(f.file), f.file);
  assert.equal(fonts.find((f) => f.file === "NotoSansTamil[wdth,wght].ttf").name, "NotoSansTamil.wdth.wght.ttf");
  assert.equal(fonts.filter((f) => f.from === "repository").length, 8, "Asap's eight files");
  assert.equal(fonts.filter((f) => f.from === "fetched").length, 25, "the script fonts, Fira once");
  assert.deepEqual(fonts.find((f) => f.file === "FiraSans-Regular.ttf").scripts, ["cyrillic", "greek"]);
});

test("the licences: four by blob, named OFL- plus the typeface in lower case with hyphens (D-121)", () => {
  const licences = licenceFiles(fontsDir);
  assert.deepEqual(licences.map((l) => l.name), ["OFL-asap.txt", "OFL-fira-sans.txt", "OFL-glow-sans.txt", "OFL-noto-sans-tamil.txt"]);
  const by = Object.fromEntries(licences.map((l) => [l.name, l.scripts]));
  assert.deepEqual(by["OFL-asap.txt"], ["latin"]);
  assert.deepEqual(by["OFL-fira-sans.txt"], ["cyrillic", "greek"]);
  assert.deepEqual(by["OFL-glow-sans.txt"], ["japanese", "simplified-chinese"]);
  assert.deepEqual(by["OFL-noto-sans-tamil.txt"], ["tamil"]);
  for (const l of licences) assert.equal(l.gitBlob, gitBlob(readFileSync(l.path)), l.name);
  assert.equal(typefaceOf(["Glow Sans J Normal", "Glow Sans J Condensed", "Glow Sans SC Normal", "Glow Sans SC Condensed"]), "Glow Sans");
  assert.equal(typefaceOf(["Asap", "Asap Condensed"]), "Asap");
});

test("38 release names today besides the outputs, all unique: Asap's 8, the script fonts' 25, the 4 font licences and LICENSE-lucide.txt (D-124)", () => {
  const files = releaseFiles(fontsDir, iconsDir);
  assert.equal(files.length, 38);
  assert.equal(new Set(files.map((f) => f.name)).size, 38);
  for (const f of files) assert.match(f.name, /^[A-Za-z0-9._-]+$/, f.name);
  const lucide = files.find((f) => f.name === "LICENSE-lucide.txt");
  assert.equal(lucide.kind, "licence");
  assert.equal(lucide.gitBlob, gitBlob(readFileSync(join(iconsDir, "LICENSE-lucide"))));
  assert.equal(releaseFiles(fontsDir).length, 37, "without an icons folder, the fonts and their licences alone");
});

// --- Made-up lists.
const bytes = (text) => Buffer.from(`\0font ${text}`);
function makeFonts({ scriptFonts = [{ file: "Made[wght].ttf", family: "Made Sans", style: "normal 400" }], licenceText = "OFL made\n", extra = [] } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "release-files-"));
  const fonts = join(dir, "fonts");
  const files = join(dir, "files");
  mkdirSync(join(fonts, "scripts", "made"), { recursive: true });
  mkdirSync(files);
  const asap = bytes("asap");
  writeFileSync(join(fonts, "Asap-Regular.ttf"), asap);
  writeFileSync(join(fonts, "OFL-asap.txt"), "OFL asap\n");
  writeFileSync(join(fonts, "fonts.json"), JSON.stringify({ licence: "OFL-asap.txt, SIL OFL 1.1", fonts: [{ file: "Asap-Regular.ttf", family: "Asap", style: "normal 400", gitBlob: gitBlob(asap) }] }));
  writeFileSync(join(fonts, "scripts", "made", "OFL.txt"), licenceText);
  const list = [...scriptFonts, ...extra].map((f) => {
    const b = bytes(f.file);
    writeFileSync(join(files, f.file), b);
    return { url: `https://example.test/${f.file}`, gitBlob: gitBlob(b), ...f };
  });
  writeFileSync(join(fonts, "scripts", "made", "fonts.json"), JSON.stringify({ script: "made", licence: "OFL.txt, SIL OFL 1.1", fonts: list }));
  // A made-up folder is no git repository: its "committed" blobs are the licences' blobs as written here.
  const blobs = new Map([[join(fonts, "OFL-asap.txt"), gitBlob(Buffer.from("OFL asap\n"))], [join(fonts, "scripts", "made", "OFL.txt"), gitBlob(Buffer.from(licenceText))]]);
  const committed = (path) => {
    if (!blobs.has(path)) throw new Error(`${path}: not committed at HEAD`);
    return blobs.get(path);
  };
  return { dir, fonts, files, committed };
}

test("two different files with the same release name are refused, naming both", () => {
  const m = makeFonts({ extra: [{ file: "Made.wght.ttf", family: "Made Sans", style: "normal 700" }] });
  try {
    assert.throws(() => releaseFiles(m.fonts), /Made\.wght\.ttf: the release name of both Made\[wght\]\.ttf and Made\.wght\.ttf/);
  } finally {
    rmSync(m.dir, { recursive: true, force: true });
  }
});

test("a list's asset that differs from the rule is refused", () => {
  const m = makeFonts({ scriptFonts: [{ file: "Made[wght].ttf", asset: "Made-wght.ttf", family: "Made Sans", style: "normal 400" }] });
  try {
    assert.throws(() => releaseFiles(m.fonts), /Made\[wght\]\.ttf: its asset Made-wght\.ttf is not the rule's Made\.wght\.ttf/);
  } finally {
    rmSync(m.dir, { recursive: true, force: true });
  }
});

test("stageAll() stages fonts, licences and outputs under their release names, each checked", () => {
  const m = makeFonts();
  const stage = join(m.dir, "stage");
  try {
    const staged = stageAll({ fontsDir: m.fonts, filesDir: m.files, outputs: new Map([["corp-core.css", ":root {}\n"]]), stageDir: stage, committed: m.committed });
    assert.deepEqual(staged.map((s) => s.name), ["Asap-Regular.ttf", "Made.wght.ttf", "OFL-asap.txt", "OFL-made-sans.txt", "corp-core.css"]);
    assert.deepEqual(readdirSync(stage).sort(), staged.map((s) => s.name).sort());
    assert.equal(readFileSync(join(stage, "corp-core.css"), "utf8"), ":root {}\n");
  } finally {
    rmSync(m.dir, { recursive: true, force: true });
  }
});

test("a failing case uploads nothing: stageAll() throws on a bad file, and the upload is never called", async () => {
  const m = makeFonts();
  const stage = join(m.dir, "stage");
  let uploads = 0;
  const upload = async () => {
    uploads++;
  };
  try {
    writeFileSync(join(m.files, "Made[wght].ttf"), bytes("changed"));
    await assert.rejects(() => stageThenUpload({ fontsDir: m.fonts, filesDir: m.files, outputs: new Map(), stageDir: stage, committed: m.committed }, upload), /Made\[wght\]\.ttf: git blob [0-9a-f]{40}, the list says [0-9a-f]{40}/);
    writeFileSync(join(m.files, "Made[wght].ttf"), bytes("Made[wght].ttf"));
    await assert.rejects(() => stageThenUpload({ fontsDir: m.fonts, filesDir: m.files, outputs: new Map([["Made.wght.ttf", "x"]]), stageDir: stage, committed: m.committed }, upload), /Made\.wght\.ttf: an output with the release name of the font Made\[wght\]\.ttf/);
    rmSync(join(m.files, "Made[wght].ttf"));
    await assert.rejects(() => stageThenUpload({ fontsDir: m.fonts, filesDir: m.files, outputs: new Map(), stageDir: stage, committed: m.committed }, upload), /Made\[wght\]\.ttf: missing from/);
    assert.equal(uploads, 0);
    writeFileSync(join(m.files, "Made[wght].ttf"), bytes("Made[wght].ttf"));
    await stageThenUpload({ fontsDir: m.fonts, filesDir: m.files, outputs: new Map(), stageDir: stage, committed: m.committed }, upload);
    assert.equal(uploads, 1, "the upload runs once everything is staged and checked");
  } finally {
    rmSync(m.dir, { recursive: true, force: true });
  }
});

test("an output clashing with another asset is refused, naming the asset it really clashes with (the owner's note (1))", () => {
  const m = makeFonts();
  const icons = join(m.dir, "icons");
  mkdirSync(icons);
  writeFileSync(join(icons, "LICENSE-lucide"), "ISC made\n");
  const committed = (path) => (path === join(icons, "LICENSE-lucide") ? gitBlob(Buffer.from("ISC made\n")) : m.committed(path));
  const stage = join(m.dir, "stage");
  const stageWith = (outputs) => stageAll({ fontsDir: m.fonts, iconsDir: icons, filesDir: m.files, outputs: new Map(outputs), stageDir: stage, committed });
  try {
    assert.throws(() => stageWith([["Made.wght.ttf", "x"]]), /^Error: Made\.wght\.ttf: an output with the release name of the font Made\[wght\]\.ttf$/);
    assert.throws(() => stageWith([["Asap-Regular.ttf", "x"]]), /^Error: Asap-Regular\.ttf: an output with the release name of the font Asap-Regular\.ttf$/);
    assert.throws(() => stageWith([["OFL-asap.txt", "x"]]), /^Error: OFL-asap\.txt: an output with the release name of the licence fonts\/OFL-asap\.txt$/);
    assert.throws(() => stageWith([["OFL-made-sans.txt", "x"]]), /^Error: OFL-made-sans\.txt: an output with the release name of the licence fonts\/scripts\/made\/OFL\.txt$/);
    assert.throws(() => stageWith([["LICENSE-lucide.txt", "x"]]), /^Error: LICENSE-lucide\.txt: an output with the release name of the licence icons\/LICENSE-lucide$/);
  } finally {
    rmSync(m.dir, { recursive: true, force: true });
  }
});

test("an icons folder without Lucide's licence is refused, naming the file; no icons folder means no icon licence", () => {
  const dir = mkdtempSync(join(tmpdir(), "release-files-icons-"));
  try {
    assert.throws(() => iconLicenceFiles(dir), new RegExp(`^Error: ${join(dir, "LICENSE-lucide").replace(/[\\.]/g, "\\$&")}: Lucide's licence is missing$`));
    assert.deepEqual(iconLicenceFiles(undefined), []);
    writeFileSync(join(dir, "LICENSE-lucide"), "ISC\n");
    assert.deepEqual(iconLicenceFiles(dir).map((l) => l.name), ["LICENSE-lucide.txt"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("outputs from different generators sharing a name are refused, naming both; a Map alone would keep the last silently (D-124)", () => {
  const svg = new Map([["corp-core-icon-date.svg", "<svg/>"]]);
  const zip = new Map([["corp-core-android.zip", Buffer.from([1, 2])]]);
  const merged = mergeOutputs([["the web tokens", new Map([["corp-core.css", "a"]])], ["the icon SVGs", svg], ["the Android zips", zip]]);
  assert.deepEqual([...merged.keys()], ["corp-core.css", "corp-core-icon-date.svg", "corp-core-android.zip"]);
  assert.throws(() => mergeOutputs([["the icon SVGs", svg], ["the Android zips", new Map([["corp-core-icon-date.svg", Buffer.from([0])]])]]), /^Error: corp-core-icon-date\.svg: an output of both the icon SVGs and the Android zips$/);
});

test("stageAll() stages LICENSE-lucide.txt as git stores it, checked against HEAD, and an output's bytes as they are (D-124)", () => {
  const m = makeFonts();
  const icons = join(m.dir, "icons");
  mkdirSync(icons);
  writeFileSync(join(icons, "LICENSE-lucide"), "ISC made\r\n");
  const stage = join(m.dir, "stage");
  const zipBytes = Buffer.from([0x50, 0x4b, 0x05, 0x06, 0xff, 0x00, 0x80]);
  try {
    const committed = (path) => (path === join(icons, "LICENSE-lucide") ? gitBlob(Buffer.from("ISC made\n")) : m.committed(path));
    const staged = stageAll({ fontsDir: m.fonts, iconsDir: icons, filesDir: m.files, outputs: new Map([["corp-core.css", "Größe\n"], ["corp-core-android.zip", zipBytes]]), stageDir: stage, committed });
    assert.ok(staged.some((s) => s.name === "LICENSE-lucide.txt"));
    assert.equal(readFileSync(join(stage, "LICENSE-lucide.txt"), "utf8"), "ISC made\n", "LF, as git stores it");
    assert.ok(readFileSync(join(stage, "corp-core-android.zip")).equals(zipBytes), "bytes staged as they are");
    assert.equal(readFileSync(join(stage, "corp-core.css"), "utf8"), "Größe\n", "text staged as UTF-8");
    const changed = (path) => (path === join(icons, "LICENSE-lucide") ? "0".repeat(40) : m.committed(path));
    assert.throws(() => stageAll({ fontsDir: m.fonts, iconsDir: icons, filesDir: m.files, outputs: new Map(), stageDir: stage, committed: changed }), /LICENSE-lucide\.txt: git blob [0-9a-f]{40}, committed 0{40}/);
  } finally {
    rmSync(m.dir, { recursive: true, force: true });
  }
});

test("a licence changed since its commit is refused, naming it, and nothing is uploaded (D-121)", async () => {
  const m = makeFonts();
  const stage = join(m.dir, "stage");
  let uploads = 0;
  try {
    writeFileSync(join(m.fonts, "scripts", "made", "OFL.txt"), "OFL made, edited by hand\n");
    await assert.rejects(
      () => stageThenUpload({ fontsDir: m.fonts, filesDir: m.files, outputs: new Map(), stageDir: stage, committed: m.committed }, async () => uploads++),
      /OFL-made-sans\.txt: git blob [0-9a-f]{40}, committed [0-9a-f]{40}/,
    );
    assert.equal(uploads, 0);
  } finally {
    rmSync(m.dir, { recursive: true, force: true });
  }
});

test("committedBlob(): the four real licences' committed blobs equal their files'; a file outside git is named", () => {
  for (const l of licenceFiles(fontsDir)) assert.equal(committedBlob(l.path), l.gitBlob, l.name);
  const dir = mkdtempSync(join(tmpdir(), "release-files-nogit-"));
  try {
    writeFileSync(join(dir, "OFL.txt"), "x\n");
    assert.throws(() => committedBlob(join(dir, "OFL.txt")), /OFL\.txt: not committed at HEAD/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
