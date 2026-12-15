// Tests of scripts/icon-outputs.mjs (iteration 12, step 5; spec.md 4.7, 5; decisions.md D-122, D-123, D-124, D-86): the
// icon outputs per layer, named by meaning, the leaving icons left out by their record, the SVGs byte for byte as git
// stores them, the drawables through the converter and its guard.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { generateIconOutputs, svgName, drawableName } from "./icon-outputs.mjs";
import { gitBlob } from "./blob.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const icons = join(here, "..", "icons");
const out = generateIconOutputs(icons);

test("names: the SVG corp-<layer>-icon-<meaning>.svg, hyphens kept; the drawable corp_ic_ or corp_<layer>_ic_, - as _ (D-122)", () => {
  assert.equal(svgName("core", "move-up"), "corp-core-icon-move-up.svg");
  assert.equal(svgName("finance", "allocation"), "corp-finance-icon-allocation.svg");
  assert.equal(drawableName("core", "move-up"), "corp_ic_move_up");
  assert.equal(drawableName("core", "in-progress"), "corp_ic_in_progress");
  assert.equal(drawableName("finance", "allocation"), "corp_finance_ic_allocation");
});

test("the core's 18 icons and the finance pack's 3; the six leaving are in no core output (D-123)", () => {
  assert.deepEqual([...out.keys()], ["core", "finance"]);
  const core = out.get("core");
  const finance = out.get("finance");
  assert.equal(core.svgs.size, 18);
  assert.equal(core.drawables.size, 18);
  assert.deepEqual([...finance.svgs.keys()].sort(), ["corp-finance-icon-allocation.svg", "corp-finance-icon-cash.svg", "corp-finance-icon-portfolio.svg"]);
  assert.deepEqual([...finance.drawables.keys()].sort(), ["drawable/corp_finance_ic_allocation.xml", "drawable/corp_finance_ic_cash.xml", "drawable/corp_finance_ic_portfolio.xml"]);
  for (const gone of ["allocation", "portfolio", "cash", "more", "add", "settings"]) {
    assert.ok(!core.svgs.has(svgName("core", gone)), `core SVG: ${gone} left out`);
    assert.ok(!core.drawables.has(`drawable/${drawableName("core", gone)}.xml`), `core drawable: ${gone} left out`);
  }
  assert.ok(core.svgs.has("corp-core-icon-date.svg"));
  assert.ok(core.drawables.has("drawable/corp_ic_move_up.xml"));
});

test("each SVG output is its source file byte for byte as git stores it, renamed only", () => {
  const records = (file) => JSON.parse(readFileSync(file, "utf8")).files;
  const blobs = new Map([...records(join(icons, "hashes.json")).map((r) => [`core/${r.file}`, r.gitBlob]), ...records(join(icons, "finance", "hashes.json")).map((r) => [`finance/${r.file}`, r.gitBlob])]);
  for (const [layer, { svgs, sources }] of out) {
    for (const [name, text] of svgs) {
      const source = sources.get(name);
      assert.ok(!text.includes("\r"), `${name}: LF, as git stores it`);
      assert.equal(gitBlob(Buffer.from(text, "utf8")), blobs.get(`${layer}/${source}`), `${name}: the blob of ${source}`);
    }
  }
});

test("autoMirrored on exactly the icons whose record mirrors: previous and next (D-86)", () => {
  const mirrored = [...out.values()].flatMap(({ drawables }) => [...drawables].filter(([, xml]) => xml.includes('android:autoMirrored="true"')).map(([name]) => name)).sort();
  assert.deepEqual(mirrored, ["drawable/corp_ic_next.xml", "drawable/corp_ic_previous.xml"]);
});

test("the real rects' path data, pinned (calendar, lock, the finance pack's briefcase): all have rx 2 within both half sides", () => {
  const has = (layer, res, data) => assert.ok(out.get(layer).drawables.get(res).includes(`android:pathData="${data}"`), `${res}: ${data}`);
  has("core", "drawable/corp_ic_date.xml", "M5 3 H19 A2 2 0 0 1 21 5 V19 A2 2 0 0 1 19 21 H5 A2 2 0 0 1 3 19 V5 A2 2 0 0 1 5 3 Z");
  has("core", "drawable/corp_ic_locked.xml", "M5 11 H19 A2 2 0 0 1 21 13 V20 A2 2 0 0 1 19 22 H5 A2 2 0 0 1 3 20 V13 A2 2 0 0 1 5 11 Z");
  has("finance", "drawable/corp_finance_ic_portfolio.xml", "M4 6 H20 A2 2 0 0 1 22 8 V18 A2 2 0 0 1 20 20 H4 A2 2 0 0 1 2 18 V8 A2 2 0 0 1 4 6 Z");
});

test("no two outputs of one name across every layer, SVGs and drawables alike", () => {
  const svgs = [...out.values()].flatMap(({ svgs }) => [...svgs.keys()]);
  const drawables = [...out.values()].flatMap(({ drawables }) => [...drawables.keys()]);
  assert.equal(new Set(svgs).size, svgs.length);
  assert.equal(new Set(drawables).size, drawables.length);
  assert.equal(svgs.length, 21);
});

test("two runs give the same bytes", () => {
  const again = generateIconOutputs(icons);
  for (const [layer, { svgs, drawables }] of out) {
    for (const [name, text] of svgs) assert.equal(again.get(layer).svgs.get(name), text, name);
    for (const [name, text] of drawables) assert.equal(again.get(layer).drawables.get(name), text, name);
  }
});

test("made-up records: an icon left out by its leaving field, not by a list; a missing source file refused", () => {
  const dir = mkdtempSync(join(tmpdir(), "icon-outputs-"));
  try {
    mkdirSync(join(dir, "lucide"));
    for (const f of ["check.svg", "x.svg"]) copyFileSync(join(icons, "lucide", f), join(dir, "lucide", f));
    const record = (file, meaning, extra = {}) => ({ file, meaning, use: "made-up", mirror: false, source: "lucide", release: "1.72.0", ...extra });
    writeFileSync(join(dir, "meanings.json"), JSON.stringify({ icons: [record("check", "checked"), record("x", "close", { leaving: { to: "app", by: "OI-9" } })] }));
    const made = generateIconOutputs(dir).get("core");
    assert.deepEqual([...made.svgs.keys()], ["corp-core-icon-checked.svg"]);
    assert.deepEqual([...made.drawables.keys()], ["drawable/corp_ic_checked.xml"]);
    writeFileSync(join(dir, "meanings.json"), JSON.stringify({ icons: [record("check", "checked"), record("gone", "missing")] }));
    assert.throws(() => generateIconOutputs(dir), /core: gone\.svg, the source of missing, is not in lucide\//);
    // An Android resource file name is lower-case letters, digits and _ only; a release name here, letters, digits and -.
    for (const meaning of ["Checked", "checked.mark", "checked_mark", "9checked", "check mark"]) {
      writeFileSync(join(dir, "meanings.json"), JSON.stringify({ icons: [record("check", meaning)] }));
      assert.throws(() => generateIconOutputs(dir), new RegExp(`^Error: core: the meaning "${meaning.replace(".", "\\.")}" gives no valid drawable or SVG name \\(a meaning is lower-case words joined by hyphens, D-122\\)$`), meaning);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
