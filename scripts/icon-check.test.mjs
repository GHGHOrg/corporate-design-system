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
import {
  checkAll,
  checkHashes,
  checkRecordFields,
  checkRecordsInTier,
  checkCoreList,
  checkAcrossTiers,
  knownItems,
  findTiers,
  readTiers,
} from "./icon-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(here, "..", "icons");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

const svg = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}" /></svg>\n`;
const write = (path, text) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
};
const record = (file, meaning, extra = {}) => ({ file, meaning, use: "A use", mirror: false, source: "lucide", release: "1.72.0", ...extra });

// A made-up tier: its SVGs (by record), a licence for the core, its hashes.json and meanings.json.
function writeTier(folder, records, { licence = false } = {}) {
  const files = [];
  if (licence) {
    write(join(folder, "LICENSE-lucide"), "ISC\n");
    files.push({ file: "LICENSE-lucide", gitBlob: gitBlob(Buffer.from("ISC\n")) });
  }
  for (const r of records) {
    const text = svg(`M${r.file.length} 1`);
    const path = `${r.source === "lucide" ? "lucide" : r.source}/${r.file}.svg`;
    write(join(folder, path), text);
    files.push({ file: path, gitBlob: gitBlob(Buffer.from(text)) });
  }
  write(join(folder, "hashes.json"), JSON.stringify({ files }));
  write(join(folder, "meanings.json"), JSON.stringify({ icons: records }));
}
function makeIcons(coreRecords = [record("check", "checked")], packs = {}) {
  const dir = mkdtempSync(join(tmpdir(), "icon-check-"));
  const icons = join(dir, "icons");
  writeTier(icons, coreRecords, { licence: true });
  for (const [name, records] of Object.entries(packs)) writeTier(join(icons, name), records);
  return { dir, icons };
}
const inTemp = (setup, body) => {
  const made = setup();
  try {
    body(made);
  } finally {
    rmSync(made.dir, { recursive: true, force: true });
  }
};

test("the real icon files and records pass every check", () => {
  assert.deepEqual(checkAll(iconsDir), []);
});

test("the core's hashes.json lists every icon in icons.json and the licence", () => {
  const listed = new Set(readJson(join(iconsDir, "hashes.json")).files.map((entry) => entry.file));
  for (const icon of readJson(join(iconsDir, "icons.json")).icons) assert.ok(listed.has(`lucide/${icon.file}.svg`), `lucide/${icon.file}.svg not in hashes.json`);
  assert.ok(listed.has("LICENSE-lucide"));
});

test("the six first-app icons are reported as known, with where they go (D-98)", () => {
  const known = knownItems(readTiers(iconsDir));
  assert.equal(known.length, 6, known.join("\n"));
  // Copied to icons/finance/ in OI-4 (iteration 08, step 4); they leave the core list at OI-9 (the owner's A).
  assert.ok(known.includes("icons wallet (cash) leaves for the finance pack at OI-9"), known.join("\n"));
  assert.ok(known.includes("icons settings (settings) leaves for the app at OI-9"), known.join("\n"));
});

test("check 1 fails on a changed icon, a missing one and one left out", () =>
  inTemp(makeIcons, ({ icons }) => {
    const hashes = readJson(join(icons, "hashes.json"));
    write(join(icons, "lucide", "check.svg"), svg("M9 9"));
    write(join(icons, "lucide", "extra.svg"), svg("M1 1"));
    const withGone = { files: [...hashes.files, { file: "lucide/gone.svg", gitBlob: "0".repeat(40) }] };
    const problems = checkHashes(icons, withGone, "icons");
    assert.ok(problems.some((p) => /^icons\/lucide\/check\.svg: git blob [0-9a-f]{40}, hashes\.json says [0-9a-f]{40}$/.test(p)), problems.join("\n"));
    assert.ok(problems.includes("icons/lucide/gone.svg is listed but missing"), problems.join("\n"));
    assert.ok(problems.includes("icons/lucide/extra.svg is not in hashes.json"), problems.join("\n"));
  }));

test("an icon saved with CRLF line endings keeps its hash", () =>
  inTemp(makeIcons, ({ icons }) => {
    write(join(icons, "lucide", "check.svg"), svg("M5 1").replace(/\n/g, "\r\n"));
    assert.deepEqual(checkHashes(icons, readJson(join(icons, "hashes.json")), "icons"), []);
  }));

test("check 2 fails on missing fields, a non-Lucide icon without its reason, a bad deprecation and a bad leaving", () => {
  const problems = checkRecordFields(
    [
      { file: "a", meaning: "alpha", source: "lucide", release: "1.72.0" },
      record("b", "beta", { source: "fluent", release: "1.1.347" }),
      record("c", "gamma", { source: "noun-project" }),
      record("d", "delta", { deprecated: { removedIn: "v3.0.0" } }),
      record("e", "epsilon", { leaving: { to: "finance", by: "step 4" } }),
      record("f", "phi", { source: "material-symbols", release: "4.0", fallbackReason: "Lucide has no such icon" }),
    ],
    "icons",
  ).join("\n");
  assert.match(problems, /icons a: no use/);
  assert.match(problems, /icons a: no mirror \(true or false\)/);
  assert.match(problems, /icons b: a fluent icon without its fallback reason \(D-88\)/);
  assert.match(problems, /icons c: source noun-project is not one of lucide, material-symbols, fluent \(D-88\)/);
  assert.match(problems, /icons d: deprecated without a replacement \(D-94\)/);
  assert.match(problems, /icons e: leaving needs "to"/);
  assert.doesNotMatch(problems, /icons f:/);
});

test("check 3 fails on a missing drawing and on two records with one meaning or one icon", () =>
  inTemp(makeIcons, ({ icons }) => {
    const problems = checkRecordsInTier(icons, [record("check", "checked"), record("check", "ticked"), record("tick", "checked")], "icons").join("\n");
    assert.match(problems, /icons tick: icons\/lucide\/tick\.svg does not exist/);
    assert.match(problems, /icons: meaning checked is held by check and tick/);
    assert.match(problems, /icons: lucide\/check has two records/);
  }));

test("check 4 fails when the core's records and icons.json differ", () => {
  const problems = checkCoreList({ icons: [{ file: "check" }, { file: "x" }] }, [record("check", "checked"), record("lock", "locked")]);
  assert.deepEqual(problems, ["icons.json lists x, meanings.json has no record of it", "meanings.json records lock, icons.json does not list it"]);
});

test("check 5 fails on a pack icon the core holds, unless the core's record sends it there", () => {
  const tiers = (leaving) => [
    { name: "core", label: "icons", records: [record("wallet", "cash", leaving ? { leaving: { to: "finance", by: "OI-4" } } : {})] },
    { name: "finance", label: "icons/finance", records: [record("wallet", "cash")] },
  ];
  assert.deepEqual(checkAcrossTiers(tiers(false)), ["icons/finance wallet: the core already holds lucide/wallet (D-89)"]);
  assert.deepEqual(checkAcrossTiers(tiers(true)), []);
});

test("check 5 fails when a meaning has two icons or an icon two meanings across tiers; packs may share one", () => {
  const problems = checkAcrossTiers([
    { name: "core", label: "icons", records: [record("check", "checked")] },
    { name: "finance", label: "icons/finance", records: [record("square-check", "checked"), record("coins", "cash")] },
    { name: "retail", label: "icons/retail", records: [record("coins", "money"), record("tag", "price")] },
    { name: "travel", label: "icons/travel", records: [record("tag", "price")] },
  ]);
  assert.deepEqual(problems, [
    "meaning checked: icons uses lucide/check, icons/finance uses lucide/square-check (D-90)",
    "lucide/coins: icons/finance means cash, icons/retail means money (D-90)",
  ]);
});

test("check 5 fails when a deprecated icon's replacement does not exist", () => {
  const problems = checkAcrossTiers([
    { name: "core", label: "icons", records: [record("check", "checked")] },
    { name: "finance", label: "icons/finance", records: [record("coins", "cash", { deprecated: { replacement: "banknote" } }), record("old", "old", { deprecated: { replacement: "check" } })] },
  ]);
  assert.deepEqual(problems, ["icons/finance coins: deprecated for banknote, which does not exist (D-94)"]);
});

test("a pack keeps its own hashes.json and meanings.json, checked apart from the core's", () =>
  inTemp(
    () => makeIcons([record("check", "checked")], { finance: [record("wallet", "cash")] }),
    ({ icons }) => {
      assert.deepEqual(findTiers(icons).packs.map((pack) => pack.name), ["finance"]);
      assert.deepEqual(checkAll(icons), []);
      write(join(icons, "finance", "lucide", "wallet.svg"), svg("M19 7V5"));
      rmSync(join(icons, "finance", "meanings.json"));
      const problems = checkAll(icons);
      assert.ok(problems.some((p) => /^icons\/finance\/lucide\/wallet\.svg: git blob/.test(p)), problems.join("\n"));
      assert.ok(problems.includes("icons/finance has no meanings.json"), problems.join("\n"));
    },
  ));

test("the command exits 1 and names the problem on a broken folder, 0 on the real one with the known items", () => {
  const script = join(here, "icon-check.mjs");
  const ok = spawnSync(process.execPath, [script, iconsDir], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /icon-check: known: icons chart-pie \(allocation\) leaves for the finance pack at OI-9/);
  assert.match(ok.stdout, /icon-check: ok/);

  inTemp(makeIcons, ({ icons }) => {
    write(join(icons, "lucide", "extra.svg"), svg("M1 1"));
    const bad = spawnSync(process.execPath, [script, icons], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /icon-check: icons\/lucide\/extra\.svg is not in hashes\.json/);
  });
});
