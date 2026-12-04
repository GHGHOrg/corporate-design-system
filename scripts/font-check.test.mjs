// Tests of scripts/blob.mjs and scripts/font-check.mjs (intent-cr-01; plan/open-items.md OI-1): the real font files
// pass every check, and each check is shown failing on a made-up broken folder.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { gitBlob, isText } from "./blob.mjs";
import { checkAll, checkListed, checkUnlisted, checkLicence, checkReleaseList, isReleaseList, findLists, readList } from "./font-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const fontsDir = join(here, "..", "fonts");

// A made-up font folder: one "font" (bytes with a NUL, so binary), its list and its licence.
const fakeFont = Buffer.from([0, 1, 0, 0, 0x41, 0x42]);
function makeFolder(change = {}) {
  const dir = mkdtempSync(join(tmpdir(), "font-check-"));
  const fonts = join(dir, "fonts");
  mkdirSync(fonts);
  writeFileSync(join(fonts, "Fake-Regular.ttf"), fakeFont);
  writeFileSync(join(fonts, "OFL-fake.txt"), "licence\n");
  const list = { licence: "OFL-fake.txt, SIL OFL 1.1", fonts: [{ file: "Fake-Regular.ttf", gitBlob: gitBlob(fakeFont) }], ...change };
  writeFileSync(join(fonts, "fonts.json"), JSON.stringify(list));
  return { dir, fonts, list };
}

test("gitBlob equals git's own blob id, and hashes CRLF text as LF", () => {
  // `printf 'hello\n' | git hash-object --stdin` gives ce013625030ba8dba906f756967f9e9ca394464a.
  assert.equal(gitBlob(Buffer.from("hello\n")), "ce013625030ba8dba906f756967f9e9ca394464a");
  assert.equal(gitBlob(Buffer.from("hello\r\n")), "ce013625030ba8dba906f756967f9e9ca394464a");
  assert.equal(isText(fakeFont), false);
  assert.notEqual(gitBlob(Buffer.from([0, 13, 10])), gitBlob(Buffer.from([0, 10])), "binary keeps its CR");
});

test("the real font files pass every check", () => {
  assert.deepEqual(checkAll(fontsDir), []);
});

test("check 1 fails on a changed font and on a listed font that is missing", () => {
  const { dir, fonts, list } = makeFolder();
  try {
    writeFileSync(join(fonts, "Fake-Regular.ttf"), Buffer.from([0, 1, 0, 0, 0x41, 0x43]));
    const changed = checkListed(fonts, list, "fonts");
    assert.equal(changed.length, 1, changed.join("\n"));
    assert.match(changed[0], /fonts\/Fake-Regular\.ttf: git blob [0-9a-f]{40}, fonts\.json says [0-9a-f]{40}/);
    const missing = checkListed(fonts, { ...list, fonts: [...list.fonts, { file: "Gone.ttf", gitBlob: "0".repeat(40) }] }, "fonts");
    assert.ok(missing.includes("fonts/Gone.ttf is listed but missing"), missing.join("\n"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("check 2 fails on a font file the list leaves out", () => {
  const { dir, fonts, list } = makeFolder();
  try {
    writeFileSync(join(fonts, "Extra-Bold.ttf"), fakeFont);
    assert.deepEqual(checkUnlisted(fonts, list, "fonts"), ["fonts/Extra-Bold.ttf is not in fonts.json"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("check 3 fails when the licence the list names is missing", () => {
  const { dir, fonts, list } = makeFolder({ licence: "OFL-other.txt, SIL OFL 1.1" });
  try {
    assert.deepEqual(checkLicence(fonts, list, "fonts"), ["fonts/OFL-other.txt, the licence fonts.json names, is missing"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a script's own list under fonts/scripts/ is checked too", () => {
  const { dir, fonts } = makeFolder();
  try {
    const tamil = join(fonts, "scripts", "tamil");
    mkdirSync(tamil, { recursive: true });
    writeFileSync(join(tamil, "fonts.json"), JSON.stringify({ licence: "OFL.txt", fonts: [{ file: "Tamil.ttf", gitBlob: "0".repeat(40) }] }));
    const problems = checkAll(fonts);
    assert.ok(problems.includes("fonts/scripts/tamil/Tamil.ttf is listed but missing"), problems.join("\n"));
    assert.ok(problems.includes("fonts/scripts/tamil/OFL.txt, the licence fonts.json names, is missing"), problems.join("\n"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the real script lists are release lists for the five scripts, each with a licence and no committed font", () => {
  const scripts = findLists(fontsDir).filter((f) => f !== fontsDir).map((f) => f.split(/[\\/]/).pop()).sort();
  assert.deepEqual(scripts, ["cyrillic", "greek", "japanese", "simplified-chinese", "tamil"]);
  for (const name of scripts) {
    const folder = join(fontsDir, "scripts", name);
    const list = readList(folder);
    assert.ok(isReleaseList(list), `${name} is not a release list`);
    assert.deepEqual(checkReleaseList(folder, list, `fonts/scripts/${name}`), []);
  }
  assert.ok(!isReleaseList(readList(fontsDir)), "Asap's list must stay a committed list");
});

// A made-up release list (D-99): the fonts are not committed; a folder of downloaded files is checked by blob.
function makeReleaseFolder() {
  const dir = mkdtempSync(join(tmpdir(), "font-check-release-"));
  const fonts = join(dir, "fonts");
  const script = join(fonts, "scripts", "tamil");
  mkdirSync(script, { recursive: true });
  writeFileSync(join(fonts, "Fake-Regular.ttf"), fakeFont);
  writeFileSync(join(fonts, "OFL-fake.txt"), "licence\n");
  writeFileSync(join(fonts, "fonts.json"), JSON.stringify({ licence: "OFL-fake.txt", fonts: [{ file: "Fake-Regular.ttf", gitBlob: gitBlob(fakeFont) }] }));
  writeFileSync(join(script, "OFL.txt"), "licence\n");
  const list = { licence: "OFL.txt, SIL OFL 1.1", fonts: [{ file: "Tamil.ttf", gitBlob: gitBlob(fakeFont), url: "https://example.org/Tamil.ttf" }] };
  writeFileSync(join(script, "fonts.json"), JSON.stringify(list));
  const files = join(dir, "downloaded");
  mkdirSync(files);
  return { dir, fonts, script, list, files };
}

test("check 1b: a release list passes without its files, and fails on a committed font or a bad entry", () => {
  const { dir, fonts, script, list } = makeReleaseFolder();
  try {
    assert.deepEqual(checkAll(fonts), []);
    writeFileSync(join(script, "Tamil.ttf"), fakeFont);
    assert.deepEqual(checkReleaseList(script, list, "fonts/scripts/tamil"), ["fonts/scripts/tamil/Tamil.ttf is committed; script fonts live on the release (D-99)"]);
    const bad = { fonts: [{ file: "A.ttf", gitBlob: "abc", url: "https://x/A.ttf" }, { file: "B.ttf", gitBlob: "0".repeat(40), url: "http://x/B.ttf" }, { file: "C.otf", gitBlob: "0".repeat(40), url: "https://x/C.otf", inZip: "C.otf" }] };
    const problems = checkReleaseList(join(dir, "downloaded"), bad, "x").join("\n");
    assert.match(problems, /x A\.ttf: needs a file and a 40-digit gitBlob/);
    assert.match(problems, /x B\.ttf: its url is not https/);
    assert.match(problems, /x C\.otf: inZip needs a \.zip url/);
    const names = checkReleaseList(join(dir, "downloaded"), { fonts: [
      { file: "T[a,b].ttf", gitBlob: "0".repeat(40), url: "https://x/T.ttf" },
      { file: "U[a].ttf", asset: "U[a].ttf", gitBlob: "0".repeat(40), url: "https://x/U.ttf" },
      { file: "V[a].ttf", asset: "V.a.ttf", gitBlob: "0".repeat(40), url: "https://x/V.ttf" },
    ] }, "y").join("\n");
    assert.match(names, /y T\[a,b\]\.ttf: GitHub renames this file on a release; give it an asset name/);
    assert.match(names, /y U\[a\]\.ttf: its asset name holds characters GitHub changes/);
    assert.doesNotMatch(names, /y V\[a\]\.ttf/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("check 1b with --files: each downloaded file must match its blob", () => {
  const { dir, fonts, files } = makeReleaseFolder();
  try {
    assert.deepEqual(checkAll(fonts, files), ["fonts/scripts/tamil Tamil.ttf: not among the downloaded files"]);
    writeFileSync(join(files, "Tamil.ttf"), fakeFont);
    assert.deepEqual(checkAll(fonts, files), []);
    writeFileSync(join(files, "Tamil.ttf"), Buffer.from([0, 9, 9]));
    assert.match(checkAll(fonts, files).join("\n"), /Tamil\.ttf: downloaded file's git blob [0-9a-f]{40}, fonts\.json says [0-9a-f]{40}/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the command exits 1 and names the problem on a broken folder, 0 on the real one", () => {
  const script = join(here, "font-check.mjs");
  const ok = spawnSync(process.execPath, [script, fontsDir], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /font-check: ok/);

  const { dir, fonts } = makeFolder();
  try {
    writeFileSync(join(fonts, "Extra-Bold.ttf"), fakeFont);
    const bad = spawnSync(process.execPath, [script, fonts], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /font-check: fonts\/Extra-Bold\.ttf is not in fonts\.json/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
