// The rebuild check (D-97; intent/intent-cr-06-generators.md outcome 6; plan/iterations/11-generators.md section 4
// (b) to (d)): on a fresh runner, from the tag's own checkout, the release files are built again and compared with
// the tag's release, byte for byte and with the exact set of names. Then, against the highest published release below
// the tag (by number, not date; drafts and prereleases left out):
// - the name guard, at every non-MAJOR tag: every release file name of the predecessor (outputs, fonts and licences
//   alike, D-97), and each key of each JSON file's tokens, each declared --corp- variable and each @font-face family
//   alias of its outputs, is still there, in the file of the same name (plan/open-items.md OI-22); and in each of its
//   Android zips (iteration 12, decision 2), each R name across the zip, each res/ folder and LICENSE-lucide.txt, read
//   as bytes. Its names come from its asset list, and only its corp-* files are downloaded;
// - at a PATCH tag, every file equal to the predecessor's; a PATCH with no published vX.Y.(lower) fails.
// A predecessor that carries no outputs (v1.3.0 and before) is not guarded; a MAJOR tag is not guarded.
// The release is read with `gh release download`; a draft that it cannot find by its tag is read through the
// releases list (gh api), each asset fetched as bytes. In a rehearsal (a tag that is no version), the predecessor is
// the highest published release, taken as a MINOR. Built-in modules only; gh is the runner's own.
//
// As a command: node scripts/rebuild-check.mjs --tag <tag> --files <script fonts folder> [--rehearsal] [--work <folder>]
//   prints each problem and exits 1 if there is any, else prints "rebuild-check: ok".

import { readdirSync, readFileSync, rmSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve as resolvePath } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { buildRelease } from "./attach-release.mjs";
import { readZip } from "./zip.mjs";
import { resourcesOf } from "./android-tokens.mjs";

export function parseVersion(tag) {
  const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(tag ?? "");
  if (!m) throw new Error(`${tag}: not a vMAJOR.MINOR.PATCH tag`);
  return m.slice(1).map(Number);
}

export function compareVersions(a, b) {
  const [x, y] = [parseVersion(a), parseVersion(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

const isVersion = (tag) => /^v\d+\.\d+\.\d+$/.test(tag);

// The highest published release below tag (or the highest of all, with any), or null.
export function predecessor(tag, releases, { any = false } = {}) {
  const published = releases.filter((r) => !r.isDraft && !r.isPrerelease && isVersion(r.tagName) && (any || compareVersions(r.tagName, tag) < 0));
  published.sort((a, b) => compareVersions(b.tagName, a.tagName));
  return published[0] ?? null;
}

// The tag's level against its predecessor; a PATCH without a published vX.Y.(lower) throws.
export function levelOf(tag, pred) {
  const [major, minor, patch] = parseVersion(tag);
  if (patch > 0) {
    const [pm, pn] = pred ? parseVersion(pred.tagName) : [];
    if (pm !== major || pn !== minor) throw new Error(`${tag} is a PATCH, but no published v${major}.${minor}.x below it exists`);
    return "PATCH";
  }
  if (!pred) return minor === 0 ? "MAJOR" : "MINOR";
  return major > parseVersion(pred.tagName)[0] ? "MAJOR" : "MINOR";
}

const files = (dir) => (existsSync(dir) ? readdirSync(dir).sort() : []);

// Each file missing, extra or different between two folders, named.
export function compareDirs(expectedDir, actualDir, { expected = "rebuilt", actual = "release", say } = {}) {
  const words = say ?? {
    differs: (n) => `${n}: the ${actual}'s file differs from the ${expected} one`,
    missing: (n) => `${n}: in the ${expected} files, not on the ${actual}`,
    extra: (n) => `${n}: on the ${actual}, not in the ${expected} files`,
  };
  const [a, b] = [new Set(files(expectedDir)), new Set(files(actualDir))];
  const problems = [];
  for (const name of [...new Set([...a, ...b])].sort()) {
    if (!b.has(name)) problems.push(words.missing(name));
    else if (!a.has(name)) problems.push(words.extra(name));
    else if (!readFileSync(join(expectedDir, name)).equals(readFileSync(join(actualDir, name)))) problems.push(words.differs(name));
  }
  return problems;
}

export const carriesOutputs = (names) => names.some((n) => n.startsWith("corp-"));

const GUARD = " (MAJOR, or keep it: plan/open-items.md OI-22)";

// What an app sees in an Android zip (iteration 12, decision 2): its R names across the whole zip (the names in
// res/values*/ files, and R.drawable.<file> for res/drawable/), its res/ folders, and LICENSE-lucide.txt at its root.
// Not which file of a folder holds a name, so regrouping resources between files is never refused.
function zipNames(bytes) {
  const zip = readZip(bytes);
  const names = new Set();
  const folders = new Set();
  for (const entry of zip.names) {
    const m = /^res\/([^/]+)\/([^/]+)\.xml$/.exec(entry);
    if (!m) continue;
    folders.add(`res/${m[1]}/`);
    if (m[1] === "drawable") names.add(`R.drawable.${m[2]}`);
    else if (m[1].startsWith("values")) for (const r of resourcesOf(zip.data(entry).toString("utf8"))) names.add(r);
  }
  return { names, folders, licence: zip.names.includes("LICENSE-lucide.txt") };
}

function zipGuard(name, before, after) {
  const [was, now] = [zipNames(before), zipNames(after)];
  const problems = [];
  for (const r of [...was.names].sort()) if (!now.names.has(r)) problems.push(`${name}: the released ${r} is gone${GUARD}`);
  for (const f of [...was.folders].sort()) if (!now.folders.has(f)) problems.push(`${name}: the released folder ${f} is gone${GUARD}`);
  if (was.licence && !now.licence) problems.push(`${name}: the released LICENSE-lucide.txt is gone${GUARD}`);
  return problems;
}
const jsonKeys = (text) => Object.keys(JSON.parse(text).tokens ?? {});
const cssVariables = (text) => [...text.matchAll(/^\s*(--corp-[A-Za-z0-9_-]+)\s*:/gm)].map((m) => m[1]);
const cssAliases = (text) => [...text.matchAll(/@font-face\s*\{[^}]*?font-family:\s*"([^"]+)"/g)].map((m) => m[1]);

// The names a predecessor's release carries that the new release files lost: every release file name (fonts and
// licences too, D-97), and inside each output, its JSON keys, --corp- variables and @font-face aliases. previousNames
// is the predecessor's full asset list; previousDir need hold only its corp-* files.
export function nameGuard(previousDir, newDir, previousNames = files(previousDir)) {
  const problems = [];
  for (const name of [...previousNames].sort()) {
    const newPath = join(newDir, name);
    if (!existsSync(newPath)) {
      problems.push(`${name}: a released ${name.startsWith("corp-") ? "output " : ""}file is gone${GUARD}`);
      continue;
    }
    if (!name.startsWith("corp-") || !existsSync(join(previousDir, name))) continue;
    if (name.endsWith(".zip")) {
      problems.push(...zipGuard(name, readFileSync(join(previousDir, name)), readFileSync(newPath)));
      continue;
    }
    const [before, after] = [readFileSync(join(previousDir, name), "utf8"), readFileSync(newPath, "utf8")];
    if (name.endsWith(".json")) {
      const kept = new Set(jsonKeys(after));
      for (const key of jsonKeys(before)) if (!kept.has(key)) problems.push(`${name}: the released name ${key} is gone${GUARD}`);
    } else if (name.endsWith(".css")) {
      const vars = new Set(cssVariables(after));
      for (const v of cssVariables(before)) if (!vars.has(v)) problems.push(`${name}: the released variable ${v} is gone${GUARD}`);
      const aliases = new Set(cssAliases(after));
      for (const a of new Set(cssAliases(before))) if (!aliases.has(a)) problems.push(`${name}: the released family alias "${a}" is gone${GUARD}`);
    }
  }
  return problems;
}

// Each gh call may take at most 5 minutes; a font asset is up to about 9 MB, so the byte reader allows 64 MB.
const realGh = (args) => execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 300_000, maxBuffer: 64 * 1024 * 1024 });
const realGhBytes = (args) => execFileSync("gh", args, { stdio: ["ignore", "pipe", "pipe"], timeout: 300_000, maxBuffer: 64 * 1024 * 1024 });

// Downloads a release's files into a fresh dir (only those matching pattern, a name with at most one trailing *,
// when given); returns which path read it.
export async function downloadRelease({ tag, dir, gh = realGh, ghBytes = realGhBytes, pattern }) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const wanted = (name) => !pattern || (pattern.endsWith("*") ? name.startsWith(pattern.slice(0, -1)) : name === pattern);
  try {
    gh(["release", "download", tag, "--dir", dir, ...(pattern ? ["--pattern", pattern] : [])]);
    return "gh release download";
  } catch {
    // GitHub documents "Get a release by tag name" as returning a published release; the list holds drafts too, for a
    // token with push access. The newest 100 releases are enough to find the tag's own draft.
    const list = JSON.parse(gh(["api", "repos/{owner}/{repo}/releases", "-X", "GET", "-f", "per_page=100"]));
    const release = list.find((r) => r.tag_name === tag);
    if (!release) throw new Error(`${tag}: no release found, by its tag or in the releases list`);
    for (const asset of release.assets.filter((a) => wanted(a.name))) writeFileSync(join(dir, asset.name), ghBytes(["api", asset.url, "-H", "Accept: application/octet-stream"]));
    return "the releases list (gh api)";
  }
}

// The whole check; returns the problems (a PATCH without its predecessor throws).
export async function rebuildCheck({ tag, rehearsal = false, build, gh = realGh, ghBytes = realGhBytes, workDir, log = () => {} }) {
  const [rebuilt, release, previous] = ["rebuilt", "release", "previous"].map((d) => join(workDir, d));
  for (const dir of [rebuilt, release, previous]) rmSync(dir, { recursive: true, force: true });
  build(rebuilt);
  log(`${tag}: ${files(rebuilt).length} files rebuilt`);
  log(`${tag}: the release read by ${await downloadRelease({ tag, dir: release, gh, ghBytes })}`);
  const problems = compareDirs(rebuilt, release);
  const releases = JSON.parse(gh(["release", "list", "--json", "tagName,isDraft,isPrerelease,publishedAt", "--limit", "1000"]));
  const pred = rehearsal ? predecessor(null, releases, { any: true }) : predecessor(tag, releases);
  const label = rehearsal ? "rehearsal" : tag;
  const level = rehearsal ? "MINOR" : levelOf(tag, pred);
  if (!pred) {
    log(`${label}: ${level}, no published release below it: nothing to guard`);
    return problems;
  }
  if (level === "MAJOR") {
    log(`${label}: MAJOR after ${pred.tagName}: the name guard is skipped`);
    return problems;
  }
  log(`${label}: ${level} after ${pred.tagName}`);
  // The predecessor's names from its asset list; only a PATCH, which compares every file, downloads them all. The
  // rest need only its corp-* outputs (about 108 MB of fonts not downloaded).
  const names = JSON.parse(gh(["release", "view", pred.tagName, "--json", "assets"])).assets.map((a) => a.name);
  if (!carriesOutputs(names)) {
    log(`${pred.tagName} carries no outputs: the name guard is skipped`);
    return problems;
  }
  await downloadRelease({ tag: pred.tagName, dir: previous, gh, ghBytes, ...(level === "PATCH" ? {} : { pattern: "corp-*" }) });
  problems.push(...nameGuard(previous, rebuilt, names));
  if (level === "PATCH") {
    problems.push(...compareDirs(previous, rebuilt, {
      say: {
        differs: (n) => `${n}: a PATCH changes no output, but it differs from ${pred.tagName}'s`,
        missing: (n) => `${n}: in ${pred.tagName}, not in the rebuilt files (a PATCH changes no output)`,
        extra: (n) => `${n}: in the rebuilt files, not in ${pred.tagName} (a PATCH changes no output)`,
      },
    }));
  }
  return problems;
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const value = (flag) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const tag = value("--tag");
  const filesDir = value("--files");
  if (!tag || !filesDir) {
    console.log("rebuild-check: --tag <tag> and --files <script fonts folder> are required");
    process.exit(1);
  }
  const workDir = resolvePath(value("--work") ?? "rebuild-work");
  const log = (m) => console.log(`rebuild-check: ${m}`);
  try {
    const problems = await rebuildCheck({
      tag,
      rehearsal: args.includes("--rehearsal"),
      build: (dir) => buildRelease({ filesDir: resolvePath(filesDir), stageDir: dir }),
      workDir,
      log,
    });
    for (const p of problems) log(p);
    if (problems.length > 0) process.exit(1);
    log("ok");
  } catch (e) {
    log(e.message);
    process.exit(1);
  }
}
