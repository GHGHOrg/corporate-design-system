// Tests of scripts/attach-release.mjs (plan/iterations/07-readme-and-script-fonts.md, the release fixes): staging by
// release name, retries, and the attach sequence through a stand-in for gh, so nothing is uploaded by the checks.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { gitBlob } from "./blob.mjs";
import { stage, retry, attach, releaseName, cleanUpRehearsal } from "./attach-release.mjs";
import { wanted } from "./fetch-script-fonts.mjs";

const font = (n) => Buffer.from([0, 1, 0, 0, n, n]);

// A made-up fonts folder: one release list with a plain name and a name GitHub would change (with its asset name).
function makeFolder() {
  const dir = mkdtempSync(join(tmpdir(), "attach-release-"));
  const fonts = join(dir, "fonts");
  const script = join(fonts, "scripts", "tamil");
  mkdirSync(script, { recursive: true });
  writeFileSync(join(fonts, "A.ttf"), font(1));
  writeFileSync(join(fonts, "OFL.txt"), "l\n");
  writeFileSync(join(fonts, "fonts.json"), JSON.stringify({ licence: "OFL.txt", fonts: [{ file: "A.ttf", gitBlob: gitBlob(font(1)) }] }));
  writeFileSync(join(script, "OFL.txt"), "l\n");
  writeFileSync(join(script, "fonts.json"), JSON.stringify({ licence: "OFL.txt", fonts: [
    { file: "Plain.ttf", gitBlob: gitBlob(font(2)), url: "https://example.org/Plain.ttf" },
    { file: "T[w,h].ttf", asset: "T.w.h.ttf", gitBlob: gitBlob(font(3)), url: "https://example.org/T.ttf" },
  ] }));
  const files = join(dir, "files");
  mkdirSync(files);
  writeFileSync(join(files, "Plain.ttf"), font(2));
  writeFileSync(join(files, "T[w,h].ttf"), font(3));
  return { dir, fonts, files, stageDir: join(dir, "staged") };
}

// A stand-in for gh holding one repository's releases; records every call.
function fakeGh({ existing = [], failUploads = 0, dropAsset = null } = {}) {
  const releases = new Map(existing.map((t) => [t, []]));
  const calls = [];
  let fails = failUploads;
  const gh = (args) => {
    calls.push(args);
    const [, verb, tag] = args;
    if (verb === "view") {
      if (!releases.has(tag)) throw new Error("release not found");
      return JSON.stringify({ tagName: tag, assets: releases.get(tag).map((name) => ({ name })) });
    }
    if (verb === "create") return releases.set(tag, []), "https://example.org/draft";
    if (verb === "upload") {
      if (fails-- > 0) throw new Error("HTTP 502");
      const name = args[3].split(/[\\/]/).pop();
      if (name !== dropAsset && !releases.get(tag).includes(name)) releases.get(tag).push(name);
      return "";
    }
    if (verb === "delete") return releases.delete(tag), "";
    if (args[0] === "api" && args.includes("DELETE")) throw new Error("HTTP 422: Reference does not exist");
    throw new Error(`unexpected gh ${args.join(" ")}`);
  };
  return { gh, calls, releases };
}
const noWait = async () => {};

test("the real lists stage under safe release names, the Tamil font under GitHub's name", () => {
  const names = wanted(join(import.meta.dirname, "..", "fonts")).map(releaseName);
  assert.equal(names.length, 25);
  assert.ok(names.includes("NotoSansTamil.wdth.wght.ttf"));
  for (const n of names) assert.match(n, /^[A-Za-z0-9._-]+$/);
});

test("stage copies each font under its release name", () => {
  const { dir, fonts, files, stageDir } = makeFolder();
  try {
    const staged = stage(fonts, files, stageDir);
    assert.deepEqual(staged.map((s) => s.name), ["Plain.ttf", "T.w.h.ttf"]);
    assert.deepEqual(readdirSync(stageDir).sort(), ["Plain.ttf", "T.w.h.ttf"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("retry tries three times, then gives up with the last error", async () => {
  let n = 0;
  assert.equal(await retry(async () => (++n < 3 ? Promise.reject(new Error("x")) : "ok"), { wait: noWait }), "ok");
  n = 0;
  await assert.rejects(retry(async () => { n++; throw new Error(`fail ${n}`); }, { wait: noWait }), /fail 3/);
});

test("attach at a tag makes a verified draft if none exists, uploads each file under its release name, and finds none missing", async () => {
  const { dir, fonts, files, stageDir } = makeFolder();
  try {
    const { gh, calls, releases } = fakeGh();
    const missing = await attach({ tag: "v9.9.9", fontsDir: fonts, staged: stage(fonts, files, stageDir), gh, wait: noWait });
    assert.deepEqual(missing, []);
    const create = calls.find((c) => c[1] === "create");
    assert.ok(create.includes("--draft") && create.includes("--verify-tag"), create.join(" "));
    assert.deepEqual(releases.get("v9.9.9"), ["Plain.ttf", "T.w.h.ttf"]);
    assert.ok(calls.filter((c) => c[1] === "upload").every((c) => c.includes("--clobber")));
    assert.ok(!calls.some((c) => c[1] === "delete"), "a tag's release is never deleted");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("attach reuses an existing release, retries a failed upload, and a rerun replaces rather than duplicates", async () => {
  const { dir, fonts, files, stageDir } = makeFolder();
  try {
    const { gh, calls, releases } = fakeGh({ existing: ["v9.9.9"], failUploads: 2 });
    const staged = stage(fonts, files, stageDir);
    assert.deepEqual(await attach({ tag: "v9.9.9", fontsDir: fonts, staged, gh, wait: noWait }), []);
    assert.ok(!calls.some((c) => c[1] === "create"));
    assert.deepEqual(await attach({ tag: "v9.9.9", fontsDir: fonts, staged, gh, wait: noWait }), []);
    assert.deepEqual(releases.get("v9.9.9"), ["Plain.ttf", "T.w.h.ttf"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("attach names a font the release lacks", async () => {
  const { dir, fonts, files, stageDir } = makeFolder();
  try {
    const { gh } = fakeGh({ dropAsset: "T.w.h.ttf" });
    assert.deepEqual(await attach({ tag: "v9.9.9", fontsDir: fonts, staged: stage(fonts, files, stageDir), gh, wait: noWait }), ["T.w.h.ttf"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a rehearsal makes an unverified draft and deletes it with its tag, also when an upload fails for good", async () => {
  const { dir, fonts, files, stageDir } = makeFolder();
  try {
    const ok = fakeGh();
    assert.deepEqual(await attach({ tag: "rehearsal-1", fontsDir: fonts, staged: stage(fonts, files, stageDir), rehearsal: true, gh: ok.gh, wait: noWait }), []);
    assert.ok(!ok.calls.find((c) => c[1] === "create").includes("--verify-tag"));
    assert.ok(ok.calls.some((c) => c.join(" ") === "release delete rehearsal-1 --yes"));
    assert.deepEqual(ok.calls.at(-1), ["api", "--method", "DELETE", "repos/{owner}/{repo}/git/refs/tags/rehearsal-1"]);
    assert.equal(ok.releases.size, 0, "the draft is deleted, and a missing tag is not an error");

    const bad = fakeGh({ failUploads: 99 });
    await assert.rejects(attach({ tag: "rehearsal-2", fontsDir: fonts, staged: stage(fonts, files, stageDir), rehearsal: true, gh: bad.gh, wait: noWait }), /HTTP 502/);
    assert.equal(bad.releases.size, 0, "the draft is deleted even after a failure");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the clean-up touches only rehearsal names", () => {
  const calls = [];
  assert.throws(() => cleanUpRehearsal({ tag: "v1.1.2", gh: (a) => calls.push(a) }), /not a rehearsal name; nothing deleted/);
  assert.deepEqual(calls, []);
});

test("a rehearsal refuses a name that already has a release, and deletes nothing", async () => {
  const { dir, fonts, files, stageDir } = makeFolder();
  try {
    const { gh, releases } = fakeGh({ existing: ["rehearsal-3"] });
    await assert.rejects(attach({ tag: "rehearsal-3", fontsDir: fonts, staged: stage(fonts, files, stageDir), rehearsal: true, gh, wait: noWait }), /already has a release/);
    assert.ok(releases.has("rehearsal-3"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
