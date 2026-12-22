// Tests of scripts/attach-release.mjs (plan/iterations/07-readme-and-script-fonts.md, the release fixes; iteration 11,
// step 6): the outputs built from the token files, retries, and the attach sequence through a stand-in for gh, so
// nothing is uploaded by the checks. Staging and its checks are scripts/release-files.mjs's (release-files.test.mjs).

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, copyFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { retry, attach, cleanUpRehearsal, outputsOf } from "./attach-release.mjs";
import { fontFiles } from "./release-files.mjs";

const root = join(import.meta.dirname, "..");
const staged = [
  { name: "Plain.ttf", path: "/staged/Plain.ttf" },
  { name: "T.w.h.ttf", path: "/staged/T.w.h.ttf" },
  { name: "corp-core.css", path: "/staged/corp-core.css" },
];

// A stand-in for gh holding one repository's releases (drafts, or published when named so); records every call.
function fakeGh({ existing = [], published = [], failUploads = 0, dropAsset = null } = {}) {
  const releases = new Map([...existing, ...published].map((t) => [t, []]));
  const calls = [];
  let fails = failUploads;
  const gh = (args) => {
    calls.push(args);
    const [, verb, tag] = args;
    if (verb === "view") {
      if (!releases.has(tag)) throw new Error("release not found");
      return JSON.stringify({ tagName: tag, isDraft: !published.includes(tag), assets: releases.get(tag).map((name) => ({ name })) });
    }
    if (verb === "create") return releases.set(tag, []), "https://example.org/draft";
    if (verb === "upload") {
      if (fails-- > 0) throw new Error("HTTP 502");
      const name = args[3].split(/[\\/]/).pop();
      if (name !== dropAsset && !releases.get(tag).includes(name)) releases.get(tag).push(name);
      return "";
    }
    if (verb === "delete") {
      if (!releases.has(tag)) throw new Error("release not found");
      return releases.delete(tag), "";
    }
    if (args[0] === "api" && args.includes("DELETE")) throw new Error("HTTP 422: Reference does not exist");
    throw new Error(`unexpected gh ${args.join(" ")}`);
  };
  return { gh, calls, releases };
}
const noWait = async () => {};

test("the outputs of the real token files and font lists: 18 token outputs (the finance pack's 4 core copies among them) and 12 font sheet files, none a font's name", () => {
  // The pull request checks never fetch: each script font is a copy of Asap's variable file under its list's name.
  const files = mkdtempSync(join(tmpdir(), "attach-release-files-"));
  try {
    for (const f of fontFiles(join(root, "fonts")).filter((f) => f.from === "fetched")) copyFileSync(join(root, "fonts", "Asap[wdth,wght].ttf"), join(files, f.file));
    const outputs = outputsOf({ root, filesDir: files });
    const web = [...outputs.keys()].filter((n) => /\.(css|json)$/.test(n));
    assert.equal(web.length, 30);
    assert.equal(web.filter((n) => n.startsWith("corp-core-fonts-")).length, 12);
    assert.deepEqual(web.filter((n) => n.startsWith("corp-core-finance")).sort(), ["corp-core-finance-base.json", "corp-core-finance-dark.json", "corp-core-finance-light.json", "corp-core-finance.css"], "the finance pack's core copies (D-138)");
    for (const name of web) assert.match(name, /^corp-[a-z0-9-]+\.(css|json)$/);
  } finally {
    rmSync(files, { recursive: true, force: true });
  }
});

test("the outputs also hold the icons' 21 SVGs and the three Android zips (the finance pack's core copy among them), 54 in all, each name once (D-124, D-138)", () => {
  const files = mkdtempSync(join(tmpdir(), "attach-release-files-"));
  try {
    for (const f of fontFiles(join(root, "fonts")).filter((f) => f.from === "fetched")) copyFileSync(join(root, "fonts", "Asap[wdth,wght].ttf"), join(files, f.file));
    const outputs = outputsOf({ root, filesDir: files });
    assert.equal(outputs.size, 54);
    const svgs = [...outputs.keys()].filter((n) => n.endsWith(".svg"));
    assert.equal(svgs.length, 21);
    for (const name of svgs) assert.match(name, /^corp-(core|finance)-icon-[a-z0-9-]+\.svg$/);
    assert.deepEqual([...outputs.keys()].filter((n) => n.endsWith(".zip")).sort(), ["corp-core-android.zip", "corp-core-finance-android.zip", "corp-finance-android.zip"]);
    assert.ok(Buffer.isBuffer(outputs.get("corp-core-android.zip")), "a zip is bytes");
    assert.equal(typeof outputs.get("corp-core-icon-date.svg"), "string");
  } finally {
    rmSync(files, { recursive: true, force: true });
  }
});

test("retry tries three times, then gives up with the last error", async () => {
  let n = 0;
  assert.equal(await retry(async () => (++n < 3 ? Promise.reject(new Error("x")) : "ok"), { wait: noWait }), "ok");
  n = 0;
  await assert.rejects(retry(async () => { n++; throw new Error(`fail ${n}`); }, { wait: noWait }), /fail 3/);
});

test("attach at a tag makes a verified draft if none exists, uploads each staged file, and finds none missing", async () => {
  const { gh, calls, releases } = fakeGh();
  const missing = await attach({ tag: "v9.9.9", staged, gh, wait: noWait });
  assert.deepEqual(missing, []);
  const create = calls.find((c) => c[1] === "create");
  assert.ok(create.includes("--draft") && create.includes("--verify-tag"), create.join(" "));
  assert.deepEqual(releases.get("v9.9.9"), ["Plain.ttf", "T.w.h.ttf", "corp-core.css"]);
  assert.ok(calls.filter((c) => c[1] === "upload").every((c) => c.includes("--clobber")));
  assert.ok(!calls.some((c) => c[1] === "delete"), "a tag's release is never deleted");
});

test("attach reuses an existing draft, retries a failed upload, and a rerun replaces rather than duplicates", async () => {
  const { gh, calls, releases } = fakeGh({ existing: ["v9.9.9"], failUploads: 2 });
  assert.deepEqual(await attach({ tag: "v9.9.9", staged, gh, wait: noWait }), []);
  assert.ok(!calls.some((c) => c[1] === "create"));
  assert.deepEqual(await attach({ tag: "v9.9.9", staged, gh, wait: noWait }), []);
  assert.deepEqual(releases.get("v9.9.9"), ["Plain.ttf", "T.w.h.ttf", "corp-core.css"]);
});

test("attach refuses a tag whose release is already published, and uploads nothing (the release stays a draft until the rebuild passes)", async () => {
  const { gh, calls, releases } = fakeGh({ published: ["v9.9.9"] });
  await assert.rejects(attach({ tag: "v9.9.9", staged, gh, wait: noWait }), /v9\.9\.9's release is already published; the outputs go onto a draft, published after the rebuild passes/);
  assert.ok(!calls.some((c) => c[1] === "upload"));
  assert.deepEqual(releases.get("v9.9.9"), []);
});

test("attach names a staged file the release lacks", async () => {
  const { gh } = fakeGh({ dropAsset: "corp-core.css" });
  assert.deepEqual(await attach({ tag: "v9.9.9", staged, gh, wait: noWait }), ["corp-core.css"]);
});

test("a rehearsal makes an unverified draft and deletes it with its tag, also when an upload fails for good", async () => {
  const ok = fakeGh();
  assert.deepEqual(await attach({ tag: "rehearsal-1", staged, rehearsal: true, gh: ok.gh, wait: noWait }), []);
  assert.ok(!ok.calls.find((c) => c[1] === "create").includes("--verify-tag"));
  assert.ok(ok.calls.some((c) => c.join(" ") === "release delete rehearsal-1 --yes"));
  assert.deepEqual(ok.calls.at(-1), ["api", "--method", "DELETE", "repos/{owner}/{repo}/git/refs/tags/rehearsal-1"]);
  assert.equal(ok.releases.size, 0, "the draft is deleted, and a missing tag is not an error");

  const bad = fakeGh({ failUploads: 99 });
  await assert.rejects(attach({ tag: "rehearsal-2", staged, rehearsal: true, gh: bad.gh, wait: noWait }), /HTTP 502/);
  assert.equal(bad.releases.size, 0, "the draft is deleted even after a failure");
});

test("a rehearsal with keep leaves its draft for the rebuild when it succeeds, and still deletes it when it fails", async () => {
  const ok = fakeGh();
  assert.deepEqual(await attach({ tag: "rehearsal-4", staged, rehearsal: true, keep: true, gh: ok.gh, wait: noWait }), []);
  assert.ok(ok.releases.has("rehearsal-4"), "kept for the rebuild; the workflow's clean-up step deletes it");
  const bad = fakeGh({ failUploads: 99 });
  await assert.rejects(attach({ tag: "rehearsal-5", staged, rehearsal: true, keep: true, gh: bad.gh, wait: noWait }), /HTTP 502/);
  assert.equal(bad.releases.size, 0);
  await assert.rejects(attach({ tag: "v9.9.9", staged, keep: true, gh: ok.gh }), /keep is for a rehearsal only/);
});

test("the clean-up touches only rehearsal names, and a draft already gone is not an error", () => {
  const calls = [];
  assert.throws(() => cleanUpRehearsal({ tag: "v1.1.2", gh: (a) => calls.push(a) }), /not a rehearsal name; nothing deleted/);
  assert.deepEqual(calls, []);
  const { gh } = fakeGh();
  const log = [];
  cleanUpRehearsal({ tag: "rehearsal-6", gh, log: (m) => log.push(m) });
  assert.match(log.join("\n"), /no rehearsal draft rehearsal-6 to delete/);
});

test("a rehearsal refuses a name that already has a release, and deletes nothing", async () => {
  const { gh, releases } = fakeGh({ existing: ["rehearsal-3"] });
  await assert.rejects(attach({ tag: "rehearsal-3", staged, rehearsal: true, gh, wait: noWait }), /already has a release/);
  assert.ok(releases.has("rehearsal-3"));
});
