// Attaches a release's files to its draft release (decisions.md D-99, D-118, D-121; iteration 11, plan/iterations/
// 11-generators.md section 4; .github/workflows/release.yml). The same code runs at a v* tag and in the pull request's
// rehearsal, so a tag never runs an upload path untried.
// - Builds the outputs (scripts/web-tokens.mjs, scripts/web-fonts.mjs; since iteration 12 scripts/icon-outputs.mjs's
//   SVGs and scripts/android-outputs.mjs's zips) and stages them with the fonts and licences
//   (scripts/release-files.mjs's stageAll(), which checks every file first): nothing is uploaded unless all of it is
//   staged and checked. Every name is the release's own, so `--clobber` replaces it on a rerun, and gh's glob
//   reading of arguments meets no special character.
// - At a v* tag: makes a draft release if none exists, and refuses one already published: the release stays a draft
//   until the rebuild (scripts/rebuild-check.mjs) passes, and the owner publishes it. Uploads each file (up to 3
//   tries), lists the release's assets and fails naming any staged file it lacks.
// - With --rehearsal, works on a throwaway draft, never published (a published release would be locked with its
//   tag), and deletes it afterwards, passed or failed; with --keep as well, a draft that passed is left for the
//   rebuild, and --clean-up deletes it after (the workflow's last step, run whatever happened).
// Calls the gh command line (present on GitHub's runners). Built-in modules only.
//
// As a command: node scripts/attach-release.mjs --files <folder> --tag <tag> [--rehearsal [--keep]] [--stage <folder>]
//   --files holds the fetched script fonts; --stage defaults to <files>-staged. --stage-only stages, checks and prints
//   the names, nothing else (the fork's dry run). --clean-up --tag <rehearsal tag> deletes a kept rehearsal draft.

import { execFileSync } from "node:child_process";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { generateWebTokens } from "./web-tokens.mjs";
import { generateFontSheets } from "./web-fonts.mjs";
import { generateIconOutputs } from "./icon-outputs.mjs";
import { generateAndroidOutputs } from "./android-outputs.mjs";
import { stageAll, mergeOutputs } from "./release-files.mjs";

const repository = join(dirname(fileURLToPath(import.meta.url)), "..");

// Every generated output of the repository at root, from its token files, font lists, the fetched script fonts and
// its icons: the web's (iteration 11), the icons' SVGs and Android's zips (iteration 12, D-124). Text or bytes (the
// zips); a name two generators make is refused (mergeOutputs()).
export function outputsOf({ root = repository, filesDir }) {
  const tokensDir = join(root, "tokens");
  const iconsDir = join(root, "icons");
  const icons = generateIconOutputs(iconsDir);
  return mergeOutputs([
    ["the web tokens", generateWebTokens(tokensDir)],
    ["the font sheets", generateFontSheets({ fontsDir: join(root, "fonts"), tokensDir, filesDir })],
    ["the icon SVGs", new Map([...icons.values()].flatMap(({ svgs }) => [...svgs]))],
    ["the Android zips", generateAndroidOutputs({ tokensDir, iconsDir, icons })],
  ]);
}

// Builds the outputs and stages every release file into stageDir, each checked; [{ name, path }].
export function buildRelease({ root = repository, filesDir, stageDir, committed }) {
  return stageAll({ fontsDir: join(root, "fonts"), iconsDir: join(root, "icons"), filesDir, outputs: outputsOf({ root, filesDir }), stageDir, ...(committed ? { committed } : {}) });
}

// Runs fn up to `tries` times, waiting between tries; rethrows the last error.
export async function retry(fn, { tries = 3, wait = (n) => new Promise((r) => setTimeout(r, 5000 * n)), log = () => {}, what = "" } = {}) {
  for (let n = 1; ; n++) {
    try {
      return await fn();
    } catch (e) {
      if (n >= tries) throw e;
      log(`${what}: try ${n} failed (${String(e.message ?? e).split("\n")[0]}); trying again`);
      await wait(n);
    }
  }
}

// Each gh call may take at most 5 minutes (a 9 MB upload takes seconds), so a stalled call fails and is retried.
const realGh = (args) => execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 300_000 });

// Attaches the staged files to `tag`'s draft release; returns the staged names the release lacks afterwards.
export async function attach({ tag, staged, rehearsal = false, keep = false, gh = realGh, log = () => {}, wait }) {
  if (keep && !rehearsal) throw new Error("keep is for a rehearsal only: a tag's release is never deleted");
  let created = false;
  let passed = false;
  try {
    let release = null;
    try {
      release = JSON.parse(gh(["release", "view", tag, "--json", "tagName,isDraft"]));
    } catch {
      release = null;
    }
    if (release && rehearsal) throw new Error(`${tag} already has a release; a rehearsal needs a fresh name`);
    if (release && release.isDraft === false) {
      throw new Error(`${tag}'s release is already published; the outputs go onto a draft, published after the rebuild passes (plan/iterations/11-generators.md section 4)`);
    }
    if (!release) {
      const notes = rehearsal ? "Rehearsal of the Release upload; never published, deleted at the end of its run." : "Draft made by the Release workflow; published by the owner once the rebuild passes, with the notes.";
      gh(["release", "create", tag, "--draft", "--title", tag, "--notes", notes, ...(rehearsal ? [] : ["--verify-tag"])]);
      created = true;
      log(`made a draft release for ${tag}`);
    }
    for (const { name, path } of staged) {
      await retry(() => gh(["release", "upload", tag, path, "--clobber"]), { log, what: `upload ${name}`, ...(wait ? { wait } : {}) });
      log(`uploaded ${name}`);
    }
    const names = new Set(JSON.parse(gh(["release", "view", tag, "--json", "assets"])).assets.map((a) => a.name));
    log(`the release holds ${names.size} assets`);
    passed = true;
    return staged.map((s) => s.name).filter((name) => !names.has(name));
  } finally {
    if (rehearsal && created && (!keep || !passed)) cleanUpRehearsal({ tag, gh, log });
  }
}

// Deletes a rehearsal's draft release, then its tag if GitHub made one (a draft usually has none). Touches only a
// name that starts with "rehearsal-"; a draft or a tag already gone is not an error.
export function cleanUpRehearsal({ tag, gh, log = () => {} }) {
  if (!tag.startsWith("rehearsal-")) throw new Error(`${tag} is not a rehearsal name; nothing deleted`);
  try {
    gh(["release", "delete", tag, "--yes"]);
    log(`deleted the rehearsal draft ${tag}`);
  } catch {
    log(`no rehearsal draft ${tag} to delete`);
  }
  try {
    gh(["api", "--method", "DELETE", `repos/{owner}/{repo}/git/refs/tags/${tag}`]);
    log(`deleted the tag ${tag}`);
  } catch {
    log(`no tag ${tag} to delete`);
  }
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const take = (flag) => {
    const i = args.indexOf(flag);
    return i < 0 ? undefined : args.splice(i, 2)[1];
  };
  const flag = (f) => {
    const i = args.indexOf(f);
    if (i >= 0) args.splice(i, 1);
    return i >= 0;
  };
  const log = (m) => console.log(`attach-release: ${m}`);
  const tag = take("--tag");
  if (flag("--clean-up")) {
    if (!tag) {
      log("--clean-up needs --tag <rehearsal tag>");
      process.exit(1);
    }
    cleanUpRehearsal({ tag, gh: realGh, log });
    process.exit(0);
  }
  const filesDir = take("--files");
  const stageDir = take("--stage") ?? (filesDir ? `${filesDir}-staged` : undefined);
  const rehearsal = flag("--rehearsal");
  const keep = flag("--keep");
  const stageOnly = flag("--stage-only");
  if (!filesDir || (!tag && !stageOnly)) {
    log("--files <folder> and --tag <tag> are required (or --stage-only)");
    process.exit(1);
  }
  const staged = buildRelease({ filesDir: resolvePath(filesDir), stageDir: resolvePath(stageDir) });
  for (const { name } of staged) log(`staged ${name}`);
  log(`${staged.length} files staged and checked`);
  if (stageOnly) process.exit(0);
  const missing = await attach({ tag, staged, rehearsal, keep, log });
  for (const name of missing) log(`the release lacks ${name}`);
  if (missing.length > 0) process.exit(1);
  log(`${rehearsal ? "rehearsal" : tag}: the release holds all ${staged.length} staged files`);
}
