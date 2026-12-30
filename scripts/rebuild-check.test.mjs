// Tests of scripts/rebuild-check.mjs (iteration 11, step 6; plan/iterations/11-generators.md section 4 (b) to (d);
// decisions.md D-97): versions by number, the predecessor, the release's level, the comparison of every file, the name
// guard, and reading a draft release, all with a stand-in for gh.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { parseVersion, compareVersions, predecessor, levelOf, compareDirs, nameGuard, carriesOutputs, downloadRelease, rebuildCheck } from "./rebuild-check.mjs";
import { writeZip } from "./zip.mjs";

const tmp = (name) => mkdtempSync(join(tmpdir(), `rebuild-check-${name}-`));
function folder(files) {
  const dir = tmp("dir");
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
}

test("versions compare by number: v1.10.0 is above v1.9.0", () => {
  assert.deepEqual(parseVersion("v1.10.0"), [1, 10, 0]);
  assert.ok(compareVersions("v1.10.0", "v1.9.0") > 0);
  assert.ok(compareVersions("v2.0.0", "v1.99.99") > 0);
  assert.equal(compareVersions("v1.4.0", "v1.4.0"), 0);
  assert.throws(() => parseVersion("v1.4"), /v1\.4: not a vMAJOR\.MINOR\.PATCH tag/);
});

const RELEASES = [
  { tagName: "v1.9.0", isDraft: false, isPrerelease: false, publishedAt: "2027-03-01T00:00:00Z" },
  { tagName: "v1.10.0", isDraft: false, isPrerelease: false, publishedAt: "2027-02-01T00:00:00Z" },
  { tagName: "v1.10.1", isDraft: false, isPrerelease: false, publishedAt: "2027-02-10T00:00:00Z" },
  { tagName: "v1.11.0", isDraft: true, isPrerelease: false, publishedAt: null },
  { tagName: "v1.12.0", isDraft: false, isPrerelease: true, publishedAt: "2027-04-01T00:00:00Z" },
];

test("the predecessor: the highest published release below the tag, by number, not date; drafts and prereleases left out", () => {
  // v1.9.0 was published last, after v1.10.x: the order by number still wins.
  assert.equal(predecessor("v1.10.2", RELEASES).tagName, "v1.10.1");
  assert.equal(predecessor("v1.11.0", RELEASES).tagName, "v1.10.1");
  assert.equal(predecessor("v1.13.0", RELEASES).tagName, "v1.10.1", "the draft and the prerelease are not predecessors");
  assert.equal(predecessor("v1.10.0", RELEASES).tagName, "v1.9.0");
  assert.equal(predecessor("v1.0.0", RELEASES), null);
});

test("the level: PATCH needs a published vX.Y.(lower), else the run fails; MINOR and MAJOR by the numbers", () => {
  assert.equal(levelOf("v1.10.2", { tagName: "v1.10.1" }), "PATCH");
  assert.equal(levelOf("v1.11.0", { tagName: "v1.10.1" }), "MINOR");
  assert.equal(levelOf("v2.0.0", { tagName: "v1.10.1" }), "MAJOR");
  assert.equal(levelOf("v1.4.0", null), "MINOR");
  assert.throws(() => levelOf("v1.11.1", { tagName: "v1.10.1" }), /v1\.11\.1 is a PATCH, but no published v1\.11\.x below it exists/);
  assert.throws(() => levelOf("v1.4.1", null), /v1\.4\.1 is a PATCH, but no published v1\.4\.x below it exists/);
});

test("compareDirs names each file missing, extra or different, and passes identical folders", () => {
  const a = folder({ "corp-core.css": "a\n", "x.ttf": "1" });
  const b = folder({ "corp-core.css": "b\n", "y.ttf": "1" });
  const c = folder({ "corp-core.css": "a\n", "x.ttf": "1" });
  try {
    assert.deepEqual(compareDirs(a, c), []);
    assert.deepEqual(compareDirs(a, b, { expected: "rebuilt", actual: "release" }), ["corp-core.css: the release's file differs from the rebuilt one", "x.ttf: in the rebuilt files, not on the release", "y.ttf: on the release, not in the rebuilt files"]);
  } finally {
    for (const d of [a, b, c]) rmSync(d, { recursive: true, force: true });
  }
});

test("the name guard: each corp- file, JSON key, declared --corp- variable and @font-face alias of the predecessor stays", () => {
  const before = {
    "corp-core.css": ":root {\n  --corp-space-gap: 8px;\n  --corp-space-margin: 12px;\n}\n",
    "corp-core-base.json": JSON.stringify({ tokens: { "space.gap": { value: 8, unit: "px" }, "space.margin": { value: 12, unit: "px" } } }),
    "corp-core-fonts-asap-latin.css": '@font-face {\n  font-family: "Corp Asap";\n}\n:root {\n  --corp-font-text: "Corp Asap", sans-serif;\n}\n',
    "corp-core-type-tamil.json": "{}",
    "Asap.wdth.wght.ttf": "font",
  };
  const prev = folder(before);
  const same = folder(before);
  const dropped = folder({
    "corp-core.css": ":root {\n  --corp-space-gap: 8px;\n  --corp-space-margin-x: 12px;\n}\n",
    "corp-core-base.json": JSON.stringify({ tokens: { "space.gap": { value: 8, unit: "px" } } }),
    "corp-core-fonts-asap-latin.css": '@font-face {\n  font-family: "Corp Asap Sans";\n}\n:root {\n  --corp-font-text: "Corp Asap Sans", sans-serif;\n}\n',
  });
  try {
    assert.deepEqual(nameGuard(prev, same), []);
    const problems = nameGuard(prev, dropped).join("\n");
    assert.match(problems, /corp-core-type-tamil\.json: a released output file is gone/);
    assert.match(problems, /corp-core-base\.json: the released name space\.margin is gone/);
    assert.match(problems, /corp-core\.css: the released variable --corp-space-margin is gone/);
    assert.match(problems, /corp-core-fonts-asap-latin\.css: the released family alias "Corp Asap" is gone/);
    assert.match(problems, /Asap\.wdth\.wght\.ttf: a released file is gone/, "a font's or a licence's release name is frozen too (D-97)");
    assert.equal(carriesOutputs(readdirSync(prev)), true);
    assert.equal(carriesOutputs(["Asap.wdth.wght.ttf", "OFL-asap.txt"]), false);
  } finally {
    for (const d of [prev, same, dropped]) rmSync(d, { recursive: true, force: true });
  }
});

// Iteration 16, step 7 (D-200): a deprecation adds a mark to a released name; the guard still reads the name.
test("the name guard reads marked files as before: a name marked deprecated is kept, a marked name dropped is refused, in the CSS, the JSON and a zip", () => {
  const files = ({ css = "", entry = {}, comment = "", drop = false }) => ({
    "corp-core.css": `:root {\n  --corp-space-gap: 8px;\n${drop ? "" : `  --corp-band-side: 4px;${css}\n`}}\n`,
    "corp-core-base.json": JSON.stringify({ tokens: { "space.gap": { value: 8, unit: "px" }, ...(drop ? {} : { "band.side": { value: 4, unit: "px", ...entry } }) } }),
    "corp-core-android.zip": zipOf({ ...ZIP, "res/values/corp_core.xml": res(`    <dimen name="corp_space_gap">8dp</dimen>\n${comment}${drop ? "" : '    <dimen name="corp_band_side">4dp</dimen>'}`) }),
  });
  const mark = { css: " /* Deprecated. Use --corp-space-100. Removed in v2.0.0. */", entry: { deprecated: "Use {space.100}. Removed in v2.0.0." }, comment: "    <!-- Deprecated. Use corp_space_100. Removed in v2.0.0. -->\n" };
  const [plain, marked, dropped] = [folder(files({})), folder(files(mark)), folder(files({ ...mark, drop: true }))];
  try {
    assert.deepEqual(nameGuard(plain, marked), [], "the release that adds the mark");
    assert.deepEqual(nameGuard(marked, marked), [], "the release after it");
    for (const before of [plain, marked]) assert.deepEqual(nameGuard(before, dropped), [
      "corp-core-android.zip: the released R.dimen.corp_band_side is gone (MAJOR, or keep it: plan/open-items.md OI-22)",
      "corp-core-base.json: the released name band.side is gone (MAJOR, or keep it: plan/open-items.md OI-22)",
      "corp-core.css: the released variable --corp-band-side is gone (MAJOR, or keep it: plan/open-items.md OI-22)",
    ]);
  } finally {
    for (const d of [plain, marked, dropped]) rmSync(d, { recursive: true, force: true });
  }
});

// The zips: what an app sees is guarded, the set of R.<class>.<name> across the zip, its res/ folders and
// LICENSE-lucide.txt; not which file of a folder holds a name (decision 2, section 4).
const res = (inner) => `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${inner}\n</resources>\n`;
const ZIP = {
  "LICENSE-lucide.txt": "ISC\n",
  "res/values/corp_core.xml": res('    <color name="corp_color_link">#FF0000FF</color>\n    <dimen name="corp_space_gap">8dp</dimen>\n    <dimen name="corp_type_body_line_height">24sp</dimen>\n    <item name="corp_opacity_disabled" type="dimen" format="float">0.38</item>\n    <integer name="corp_type_body_weight">400</integer>'),
  "res/values-night/corp_core.xml": res('    <color name="corp_color_link">#FF8888FF</color>'),
  "res/values-ja/corp_core.xml": res('    <dimen name="corp_type_body_line_height">28sp</dimen>'),
  "res/drawable/corp_ic_date.xml": "<vector/>\n",
};
const zipOf = (entries) => writeZip(Object.entries(entries).map(([name, data]) => ({ name, data })));
const without = (name, change = {}) => Object.fromEntries(Object.entries({ ...ZIP, ...change }).filter(([n]) => n !== name));

test("the name guard into a zip: each R name, each res/ folder and LICENSE-lucide.txt stays; regrouping passes", () => {
  const prev = folder({ "corp-core-android.zip": zipOf(ZIP) });
  const cases = {
    same: zipOf(ZIP),
    regrouped: zipOf({ ...without("res/values/corp_core.xml"), "res/values/corp_core_colors.xml": res('    <color name="corp_color_link">#FF0000FF</color>'), "res/values/corp_core_sizes.xml": res('    <dimen name="corp_space_gap">8dp</dimen>\n    <dimen name="corp_type_body_line_height">24sp</dimen>\n    <item name="corp_opacity_disabled" type="dimen" format="float">0.38</item>\n    <integer name="corp_type_body_weight">400</integer>') }),
    droppedName: zipOf({ ...ZIP, "res/values/corp_core.xml": res('    <color name="corp_color_link">#FF0000FF</color>\n    <dimen name="corp_type_body_line_height">24sp</dimen>\n    <item name="corp_opacity_disabled" type="dimen" format="float">0.38</item>\n    <integer name="corp_type_body_weight">400</integer>') }),
    droppedDrawable: zipOf(without("res/drawable/corp_ic_date.xml")),
    droppedFolder: zipOf(without("res/values-ja/corp_core.xml")),
    droppedLicence: zipOf(without("LICENSE-lucide.txt")),
  };
  const dirs = Object.fromEntries(Object.entries(cases).map(([k, zip]) => [k, folder({ "corp-core-android.zip": zip })]));
  try {
    assert.deepEqual(nameGuard(prev, dirs.same), []);
    assert.deepEqual(nameGuard(prev, dirs.regrouped), [], "regrouping resources between values/ files is not refused");
    assert.deepEqual(nameGuard(prev, dirs.droppedName), ["corp-core-android.zip: the released R.dimen.corp_space_gap is gone (MAJOR, or keep it: plan/open-items.md OI-22)"]);
    assert.deepEqual(nameGuard(prev, dirs.droppedDrawable), [
      "corp-core-android.zip: the released R.drawable.corp_ic_date is gone (MAJOR, or keep it: plan/open-items.md OI-22)",
      "corp-core-android.zip: the released folder res/drawable/ is gone (MAJOR, or keep it: plan/open-items.md OI-22)",
    ]);
    assert.deepEqual(nameGuard(prev, dirs.droppedFolder), ["corp-core-android.zip: the released folder res/values-ja/ is gone (MAJOR, or keep it: plan/open-items.md OI-22)"], "its name stays in values/, but the folder is gone");
    assert.deepEqual(nameGuard(prev, dirs.droppedLicence), ["corp-core-android.zip: the released LICENSE-lucide.txt is gone (MAJOR, or keep it: plan/open-items.md OI-22)"]);
  } finally {
    for (const d of [prev, ...Object.values(dirs)]) rmSync(d, { recursive: true, force: true });
  }
});

// Iteration 14, step 7 (D-138): a pack's core copy zip is guarded as the core's is, from the release after the first
// that carries it, since the guard reads every corp-*.zip by its name.
test("the name guard reads a pack's core copy zip as it reads the core's", () => {
  const prev = folder({ "corp-core-finance-android.zip": zipOf(ZIP) });
  const same = folder({ "corp-core-finance-android.zip": zipOf(ZIP) });
  const dropped = folder({ "corp-core-finance-android.zip": zipOf(without("res/values-ja/corp_core.xml")) });
  const gone = folder({});
  try {
    assert.deepEqual(nameGuard(prev, same), []);
    assert.deepEqual(nameGuard(prev, dropped), ["corp-core-finance-android.zip: the released folder res/values-ja/ is gone (MAJOR, or keep it: plan/open-items.md OI-22)"]);
    assert.deepEqual(nameGuard(prev, gone), ["corp-core-finance-android.zip: a released output file is gone (MAJOR, or keep it: plan/open-items.md OI-22)"]);
  } finally {
    for (const d of [prev, same, dropped, gone]) rmSync(d, { recursive: true, force: true });
  }
});

// A stand-in for gh: releases by tag, each { isDraft, files }; `release download` finds published ones only when
// draftByTag is false, as GitHub's "Get a release by tag name" is documented to do.
function fakeGh(releases, { draftByTag = true } = {}) {
  const calls = [];
  const gh = (args) => {
    calls.push(args.join(" "));
    if (args[0] === "release" && args[1] === "list") return JSON.stringify(Object.entries(releases).map(([tagName, r]) => ({ tagName, isDraft: r.isDraft, isPrerelease: false, publishedAt: r.isDraft ? null : "2027-01-01T00:00:00Z" })));
    if (args[0] === "release" && args[1] === "download") {
      const r = releases[args[2]];
      if (!r || (r.isDraft && !draftByTag)) throw new Error("release not found");
      const dir = args[args.indexOf("--dir") + 1];
      const pattern = args.includes("--pattern") ? args[args.indexOf("--pattern") + 1] : null;
      mkdirSync(dir, { recursive: true });
      for (const [name, text] of Object.entries(r.files)) if (pattern === null || (pattern === "corp-*" && name.startsWith("corp-"))) writeFileSync(join(dir, name), text);
      return "";
    }
    if (args[0] === "release" && args[1] === "view" && args.includes("assets")) {
      const r = releases[args[2]];
      if (!r || (r.isDraft && !draftByTag)) throw new Error("release not found");
      return JSON.stringify({ assets: Object.keys(r.files).map((name) => ({ name })) });
    }
    if (args[0] === "api" && args[1] === "repos/{owner}/{repo}/releases") {
      return JSON.stringify(Object.entries(releases).map(([tag, r]) => ({ tag_name: tag, draft: r.isDraft, assets: Object.keys(r.files).map((name) => ({ name, url: `https://api.test/${tag}/${name}` })) })));
    }
    throw new Error(`unexpected gh ${args.join(" ")}`);
  };
  const ghBytes = (args) => {
    calls.push(args.join(" "));
    const m = /^https:\/\/api\.test\/([^/]+)\/(.+)$/.exec(args[1]);
    return Buffer.from(releases[m[1]].files[m[2]]);
  };
  return { gh, ghBytes, calls };
}

test("a draft that `gh release download` cannot find by its tag is read through the releases list (section 4 (c))", async () => {
  const dir = tmp("dl");
  try {
    const { gh, ghBytes, calls } = fakeGh({ "v1.4.0": { isDraft: true, files: { "corp-core.css": "x\n", "a.ttf": "\0f" } } }, { draftByTag: false });
    const how = await downloadRelease({ tag: "v1.4.0", dir, gh, ghBytes });
    assert.equal(how, "the releases list (gh api)");
    assert.deepEqual(readdirSync(dir).sort(), ["a.ttf", "corp-core.css"]);
    assert.equal(readFileSync(join(dir, "a.ttf"), "latin1"), "\0f");
    assert.ok(calls.some((c) => c.includes("-H Accept: application/octet-stream")));
    const direct = fakeGh({ "v1.4.0": { isDraft: true, files: { "corp-core.css": "x\n" } } });
    assert.equal(await downloadRelease({ tag: "v1.4.0", dir: join(dir, "direct"), gh: direct.gh, ghBytes: direct.ghBytes }), "gh release download");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// rebuildCheck with a stand-in build (writes the given files) and a stand-in gh.
async function run(tag, releases, built, extra = {}) {
  const work = tmp("work");
  const log = [];
  try {
    const { gh, ghBytes, calls } = fakeGh(releases);
    const build = (dir) => {
      mkdirSync(dir, { recursive: true });
      for (const [name, text] of Object.entries(built)) writeFileSync(join(dir, name), text);
    };
    const problems = await rebuildCheck({ tag, build, gh, ghBytes, workDir: work, log: (m) => log.push(m), ...extra });
    return { problems, log: log.join("\n"), calls };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
const FILES = { "corp-core.css": ":root {\n  --corp-space-gap: 8px;\n}\n", "corp-core-base.json": JSON.stringify({ tokens: { "space.gap": {} } }), "a.ttf": "\0f" };

test("rebuildCheck: the tag's release equals the rebuild; the first release with outputs skips the guard", async () => {
  const r = await run("v1.4.0", { "v1.3.0": { isDraft: false, files: { "a.ttf": "\0f" } }, "v1.4.0": { isDraft: true, files: FILES } }, FILES);
  assert.deepEqual(r.problems, []);
  assert.match(r.log, /v1\.4\.0: MINOR after v1\.3\.0/);
  assert.match(r.log, /v1\.3\.0 carries no outputs: the name guard is skipped/);
  const changed = await run("v1.4.0", { "v1.4.0": { isDraft: true, files: { ...FILES, "corp-core.css": "edited by hand\n" } } }, FILES);
  assert.deepEqual(changed.problems, ["corp-core.css: the release's file differs from the rebuilt one"]);
});

test("rebuildCheck: a MINOR tag dropping a released name fails naming it; a MAJOR tag skips the guard", async () => {
  const fewer = { ...FILES, "corp-core.css": ":root {\n}\n" };
  const minor = await run("v1.5.0", { "v1.4.0": { isDraft: false, files: FILES }, "v1.5.0": { isDraft: true, files: fewer } }, fewer);
  assert.deepEqual(minor.problems, ["corp-core.css: the released variable --corp-space-gap is gone (MAJOR, or keep it: plan/open-items.md OI-22)"]);
  const major = await run("v2.0.0", { "v1.4.0": { isDraft: false, files: FILES }, "v2.0.0": { isDraft: true, files: fewer } }, fewer);
  assert.deepEqual(major.problems, []);
  assert.match(major.log, /v2\.0\.0: MAJOR after v1\.4\.0: the name guard is skipped/);
});

test("rebuildCheck: a PATCH tag must equal its predecessor byte for byte, and needs one", async () => {
  const same = await run("v1.4.1", { "v1.4.0": { isDraft: false, files: FILES }, "v1.4.1": { isDraft: true, files: FILES } }, FILES);
  assert.deepEqual(same.problems, []);
  const fixed = { ...FILES, "corp-core.css": ":root {\n  --corp-space-gap: 8px;\n  --corp-space-new: 1px;\n}\n" };
  const differs = await run("v1.4.1", { "v1.4.0": { isDraft: false, files: FILES }, "v1.4.1": { isDraft: true, files: fixed } }, fixed);
  assert.deepEqual(differs.problems, ["corp-core.css: a PATCH changes no output, but it differs from v1.4.0's"]);
  await assert.rejects(run("v1.5.1", { "v1.4.0": { isDraft: false, files: FILES }, "v1.5.1": { isDraft: true, files: FILES } }, FILES), /v1\.5\.1 is a PATCH, but no published v1\.5\.x below it exists/);
});

test("rebuildCheck in a rehearsal: compared with the highest published release, as a MINOR", async () => {
  const r = await run("rehearsal-pr24-run1-1", { "v1.4.0": { isDraft: false, files: FILES }, "rehearsal-pr24-run1-1": { isDraft: true, files: FILES } }, FILES, { rehearsal: true });
  assert.deepEqual(r.problems, []);
  assert.match(r.log, /rehearsal: MINOR after v1\.4\.0/);
});

test("rebuildCheck: a MINOR tag dropping a released font file fails naming it (D-97 freezes every release name)", async () => {
  const noFont = { "corp-core.css": FILES["corp-core.css"], "corp-core-base.json": FILES["corp-core-base.json"] };
  const r = await run("v1.5.0", { "v1.4.0": { isDraft: false, files: FILES }, "v1.5.0": { isDraft: true, files: noFont } }, noFont);
  assert.deepEqual(r.problems, ["a.ttf: a released file is gone (MAJOR, or keep it: plan/open-items.md OI-22)"]);
});

test("rebuildCheck outside a PATCH reads the predecessor's names from its asset list and downloads only its corp-* files", async () => {
  const minor = await run("v1.5.0", { "v1.4.0": { isDraft: false, files: FILES }, "v1.5.0": { isDraft: true, files: FILES } }, FILES);
  assert.deepEqual(minor.problems, []);
  assert.ok(minor.calls.includes("release view v1.4.0 --json assets"));
  assert.ok(minor.calls.some((c) => c.startsWith("release download v1.4.0 ") && c.endsWith("--pattern corp-*")));
  const patch = await run("v1.4.1", { "v1.4.0": { isDraft: false, files: FILES }, "v1.4.1": { isDraft: true, files: FILES } }, FILES);
  assert.ok(patch.calls.some((c) => c.startsWith("release download v1.4.0 ") && !c.includes("--pattern")), "a PATCH compares every file, so it downloads them all");
});

test("the work folders are fresh: nothing of an earlier run is compared", async () => {
  const work = tmp("fresh");
  try {
    mkdirSync(join(work, "release"), { recursive: true });
    writeFileSync(join(work, "release", "stale.txt"), "old");
    const { gh, ghBytes } = fakeGh({ "v1.4.0": { isDraft: true, files: FILES } });
    const build = (dir) => {
      mkdirSync(dir, { recursive: true });
      for (const [name, text] of Object.entries(FILES)) writeFileSync(join(dir, name), text);
    };
    assert.deepEqual(await rebuildCheck({ tag: "v1.4.0", build, gh, ghBytes, workDir: work, log: () => {} }), []);
    assert.equal(existsSync(join(work, "release", "stale.txt")), false);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
