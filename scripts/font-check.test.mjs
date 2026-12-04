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
import { checkAll, checkListed, checkUnlisted, checkLicence } from "./font-check.mjs";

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
