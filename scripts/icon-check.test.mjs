// Tests of scripts/icon-check.mjs (intent-cr-01; plan/open-items.md OI-1): the real icon files pass every check,
// and each check is shown failing on a made-up broken folder.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { gitBlob } from "./blob.mjs";
import { checkAll, checkHashes, findTiers } from "./icon-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(here, "..", "icons");

const svg = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}" /></svg>\n`;
const write = (path, text) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
};

// A made-up icons folder: a core with one icon and a licence, and optionally a pack with its own hashes.json.
function makeIcons({ pack = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "icon-check-"));
  const icons = join(dir, "icons");
  write(join(icons, "lucide", "check.svg"), svg("M20 6 9 17l-5-5"));
  write(join(icons, "LICENSE-lucide"), "ISC\n");
  const hashes = {
    files: [
      { file: "LICENSE-lucide", gitBlob: gitBlob(Buffer.from("ISC\n")) },
      { file: "lucide/check.svg", gitBlob: gitBlob(Buffer.from(svg("M20 6 9 17l-5-5"))) },
    ],
  };
  write(join(icons, "hashes.json"), JSON.stringify(hashes));
  if (pack) {
    write(join(icons, "finance", "lucide", "wallet.svg"), svg("M19 7V4"));
    write(join(icons, "finance", "hashes.json"), JSON.stringify({ files: [{ file: "lucide/wallet.svg", gitBlob: gitBlob(Buffer.from(svg("M19 7V4"))) }] }));
  }
  return { dir, icons, hashes };
}

test("the real icon files pass every check", () => {
  assert.deepEqual(checkAll(iconsDir), []);
});

test("the core's hashes.json lists every icon in icons.json and the licence", () => {
  const hashes = JSON.parse(readFileSync(join(iconsDir, "hashes.json"), "utf8"));
  const icons = JSON.parse(readFileSync(join(iconsDir, "icons.json"), "utf8"));
  const listed = new Set(hashes.files.map((entry) => entry.file));
  for (const icon of icons.icons) assert.ok(listed.has(`lucide/${icon.file}.svg`), `lucide/${icon.file}.svg not in hashes.json`);
  assert.ok(listed.has("LICENSE-lucide"));
});

test("check 1 fails on a changed icon, a missing one and one left out", () => {
  const { dir, icons, hashes } = makeIcons();
  try {
    write(join(icons, "lucide", "check.svg"), svg("M20 6 9 17l-5-6"));
    write(join(icons, "lucide", "extra.svg"), svg("M1 1"));
    const withGone = { files: [...hashes.files, { file: "lucide/gone.svg", gitBlob: "0".repeat(40) }] };
    const problems = checkHashes(icons, withGone, "icons");
    assert.ok(problems.some((p) => /^icons\/lucide\/check\.svg: git blob [0-9a-f]{40}, hashes\.json says [0-9a-f]{40}$/.test(p)), problems.join("\n"));
    assert.ok(problems.includes("icons/lucide/gone.svg is listed but missing"), problems.join("\n"));
    assert.ok(problems.includes("icons/lucide/extra.svg is not in hashes.json"), problems.join("\n"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("an icon saved with CRLF line endings keeps its hash", () => {
  const { dir, icons, hashes } = makeIcons();
  try {
    write(join(icons, "lucide", "check.svg"), svg("M20 6 9 17l-5-5").replace(/\n/g, "\r\n"));
    assert.deepEqual(checkHashes(icons, hashes, "icons"), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a pack keeps its own hashes.json, checked apart from the core's", () => {
  const { dir, icons } = makeIcons({ pack: true });
  try {
    assert.deepEqual(findTiers(icons).packs.map((pack) => pack.name), ["finance"]);
    assert.deepEqual(checkAll(icons), []);
    write(join(icons, "finance", "lucide", "wallet.svg"), svg("M19 7V5"));
    const problems = checkAll(icons);
    assert.equal(problems.length, 1, problems.join("\n"));
    assert.match(problems[0], /^icons\/finance\/lucide\/wallet\.svg: git blob/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the command exits 1 and names the problem on a broken folder, 0 on the real one", () => {
  const script = join(here, "icon-check.mjs");
  const ok = spawnSync(process.execPath, [script, iconsDir], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /icon-check: ok/);

  const { dir, icons } = makeIcons();
  try {
    write(join(icons, "lucide", "extra.svg"), svg("M1 1"));
    const bad = spawnSync(process.execPath, [script, icons], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /icon-check: icons\/lucide\/extra\.svg is not in hashes\.json/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
