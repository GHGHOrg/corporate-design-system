// Attaches the fetched script fonts to a release (decisions.md D-99; .github/workflows/release.yml). The same code
// runs at a v* tag and in the pull request's rehearsal, so a tag never runs an upload path untried.
// - Stages each font under its release name (its `asset` name where GitHub would change its own, else its file name;
//   the font check keeps every release name to letters, digits, . - and _), so the uploaded name is the release's
//   name: `--clobber` then replaces it on a rerun, and gh's glob reading of arguments meets no special character.
// - Makes a draft release if none exists, uploads each file (up to 3 tries), lists the release's assets and fails
//   naming any listed font it lacks.
// - With --rehearsal, works on a throwaway draft and deletes it afterwards, passed or failed.
// Calls the gh command line (present on GitHub's runners). Built-in modules only.
//
// As a command: node scripts/attach-release.mjs --tag <tag> --files <folder> [--rehearsal] [--stage <folder>] [fonts folder]
//   --stage defaults to <files>-staged. With --stage-only, it stages and prints the names, nothing else.

import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { wanted, missingAssets } from "./fetch-script-fonts.mjs";

export const releaseName = (font) => font.asset ?? font.file;

// Copies each listed font from filesDir into stageDir under its release name; returns [{ name, path }].
export function stage(fontsDir, filesDir, stageDir) {
  rmSync(stageDir, { recursive: true, force: true });
  mkdirSync(stageDir, { recursive: true });
  return wanted(fontsDir).map((font) => {
    const name = releaseName(font);
    if (!/^[A-Za-z0-9._-]+$/.test(name)) throw new Error(`${name}: not a safe release name (the font check should have refused it)`);
    const path = join(stageDir, name);
    copyFileSync(join(filesDir, font.file), path);
    return { name, path };
  });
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

// Attaches the staged files to `tag`'s release; returns the listed fonts the release lacks afterwards.
export async function attach({ tag, fontsDir, staged, rehearsal = false, gh = realGh, log = () => {}, wait }) {
  let created = false;
  try {
    let exists = true;
    try {
      gh(["release", "view", tag, "--json", "tagName"]);
    } catch {
      exists = false;
    }
    if (exists && rehearsal) throw new Error(`${tag} already has a release; a rehearsal needs a fresh name`);
    if (!exists) {
      const notes = rehearsal ? "Rehearsal of the Release fonts upload; deleted at the end of its run." : "Draft made by the Release fonts workflow; the owner writes the notes and publishes it.";
      gh(["release", "create", tag, "--draft", "--title", tag, "--notes", notes, ...(rehearsal ? [] : ["--verify-tag"])]);
      created = true;
      log(`made a draft release for ${tag}`);
    }
    for (const { name, path } of staged) {
      await retry(() => gh(["release", "upload", tag, path, "--clobber"]), { log, what: `upload ${name}`, ...(wait ? { wait } : {}) });
      log(`uploaded ${name}`);
    }
    const names = JSON.parse(gh(["release", "view", tag, "--json", "assets"])).assets.map((a) => a.name);
    log(`the release holds ${names.length} assets`);
    return missingAssets(fontsDir, names);
  } finally {
    if (rehearsal && created) cleanUpRehearsal({ tag, gh, log });
  }
}

// Deletes a rehearsal's draft release, then its tag if GitHub made one (a draft usually has none). Touches only a
// name that starts with "rehearsal-"; a tag that does not exist is not an error.
export function cleanUpRehearsal({ tag, gh, log = () => {} }) {
  if (!tag.startsWith("rehearsal-")) throw new Error(`${tag} is not a rehearsal name; nothing deleted`);
  gh(["release", "delete", tag, "--yes"]);
  log(`deleted the rehearsal draft ${tag}`);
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
  const tag = take("--tag");
  const filesDir = take("--files");
  const stageDir = take("--stage") ?? (filesDir ? `${filesDir}-staged` : undefined);
  const rehearsal = flag("--rehearsal");
  const stageOnly = flag("--stage-only");
  const log = (m) => console.log(`attach-release: ${m}`);
  if (!filesDir || (!tag && !stageOnly)) {
    log("--files <folder> and --tag <tag> are required (or --stage-only)");
    process.exit(1);
  }
  const fontsDir = resolvePath(args[0] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "fonts"));
  const staged = stage(fontsDir, resolvePath(filesDir), resolvePath(stageDir));
  for (const { name } of staged) log(`staged ${name}`);
  if (stageOnly) process.exit(0);
  const missing = await attach({ tag, fontsDir, staged, rehearsal, log });
  for (const name of missing) log(`the release lacks ${name}`);
  if (missing.length > 0) process.exit(1);
  log(`${rehearsal ? "rehearsal" : tag}: the release held all ${staged.length} listed fonts`);
}
