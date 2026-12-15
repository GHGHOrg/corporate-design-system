// The release's own files besides the generated outputs (iteration 11; spec.md section 6; decisions.md D-99, D-118,
// D-121): the fonts (Asap's eight from fonts/, the script fonts as fetched) and their four licences, each under its
// release name, and since iteration 12 Lucide's licence as LICENSE-lucide.txt (D-124); and stageAll(), which stages
// them with the outputs into one folder, checking every file first, so a failing case uploads nothing.
// - The release-name rule: a file's name with each [ and , turned into . and each ] dropped. A list's `asset` must
//   equal it. Two different files may never share a release name: not two fonts or licences (38 names today), not an
//   output and one of them (stageAll() names the asset it clashes with), and not two outputs (mergeOutputs() names both
//   generators; a Map alone would keep the last silently). 87 names today: 38 and 49 outputs (D-124).
// - The licences: merged by git blob like the fonts (Fira's for greek and cyrillic, Glow Sans's for japanese and
//   simplified-chinese), named OFL- plus the typeface in lower case with hyphens; the typeface is the words every
//   family of the lists sharing that licence starts with. Text is staged as git stores it (LF), so a staged licence
//   is the same bytes on every machine.
// Built-in modules only.

import { readFileSync, existsSync, readdirSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname, basename, relative, sep } from "node:path";
import { execFileSync } from "node:child_process";
import { gitBlob, toStored } from "./blob.mjs";

// The blob git committed for a file (`git rev-parse HEAD:./<file>`, run in its folder), or an error naming it. The
// one git call of these scripts (blob.mjs computes blobs without git): a licence has no blob in any list, and
// fonts/fonts.json cannot gain one without breaking the first app's exact comparison of it.
export function committedBlob(path) {
  try {
    return execFileSync("git", ["rev-parse", `HEAD:./${basename(path)}`], { cwd: dirname(path), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch {
    throw new Error(`${path}: not committed at HEAD (git rev-parse found no blob)`);
  }
}

export const releaseNameOf = (file) => file.replace(/\]/g, "").replace(/[[,]/g, ".");
const SAFE = /^[A-Za-z0-9._-]+$/;

// The words every family starts with: "Glow Sans" for Glow Sans J Normal, …, Glow Sans SC Condensed.
export function typefaceOf(families) {
  const words = families.map((f) => f.split(" "));
  const common = [];
  for (let i = 0; i < words[0].length; i++) {
    if (words.some((w) => w[i] !== words[0][i])) break;
    common.push(words[0][i]);
  }
  if (common.length === 0) throw new Error(`no typeface name common to ${families.join(", ")}`);
  return common.join(" ");
}

// The lists: fonts/fonts.json (latin, the files in the repository), then each folder of fonts/scripts/.
function readLists(fontsDir) {
  const read = (path) => JSON.parse(readFileSync(path, "utf8"));
  const lists = [{ script: "latin", dir: fontsDir, list: read(join(fontsDir, "fonts.json")), from: "repository" }];
  const scriptsDir = join(fontsDir, "scripts");
  if (existsSync(scriptsDir)) {
    for (const script of readdirSync(scriptsDir).sort()) {
      const path = join(scriptsDir, script, "fonts.json");
      if (existsSync(path)) lists.push({ script, dir: join(scriptsDir, script), list: read(path), from: "fetched" });
    }
  }
  return lists;
}

// Each font once (a file listed by two scripts, as Fira is, must have the same source): [{ name, file, family,
// style, gitBlob, from, path, scripts }]; path is the file in the repository, or null for a fetched one.
export function fontFiles(fontsDir) {
  const byFile = new Map();
  for (const { script, dir, list, from } of readLists(fontsDir)) {
    for (const font of list.fonts) {
      const seen = byFile.get(font.file);
      if (seen) {
        if (seen.gitBlob !== font.gitBlob || seen.from !== from) throw new Error(`${font.file} is listed twice with different sources`);
        seen.scripts = [...seen.scripts, script].sort();
        continue;
      }
      const name = releaseNameOf(font.file);
      if (font.asset !== undefined && font.asset !== name) throw new Error(`${font.file}: its asset ${font.asset} is not the rule's ${name}`);
      byFile.set(font.file, { name, file: font.file, family: font.family, style: font.style, gitBlob: font.gitBlob, from, path: from === "repository" ? join(dir, font.file) : null, scripts: [script] });
    }
  }
  return [...byFile.values()];
}

// The licences, merged by blob: [{ name, path, gitBlob, scripts }], sorted by name.
export function licenceFiles(fontsDir) {
  const byBlob = new Map();
  for (const { script, dir, list } of readLists(fontsDir)) {
    const path = join(dir, String(list.licence).split(",")[0].trim());
    if (!existsSync(path)) throw new Error(`${script}: its licence file ${path} is missing`);
    const blob = gitBlob(readFileSync(path));
    const group = byBlob.get(blob) ?? { path, gitBlob: blob, scripts: [], families: [] };
    group.scripts.push(script);
    group.families.push(...list.fonts.map((f) => f.family));
    byBlob.set(blob, group);
  }
  return [...byBlob.values()]
    .map((g) => ({ name: `OFL-${typefaceOf(g.families).toLowerCase().replace(/ /g, "-")}.txt`, path: g.path, gitBlob: g.gitBlob, scripts: g.scripts.sort() }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}

// Lucide's licence, LICENSE-lucide.txt on the release (D-124): [{ name, path, gitBlob }], or none without an icons
// folder (the made-up font folders of the tests).
export function iconLicenceFiles(iconsDir) {
  if (iconsDir === undefined) return [];
  const path = join(iconsDir, "LICENSE-lucide");
  if (!existsSync(path)) throw new Error(`${path}: Lucide's licence is missing`);
  return [{ name: "LICENSE-lucide.txt", path, gitBlob: gitBlob(readFileSync(path)) }];
}

// Every font and licence with its release name, checked: names safe and unique.
export function releaseFiles(fontsDir, iconsDir) {
  const licences = [...licenceFiles(fontsDir), ...iconLicenceFiles(iconsDir)];
  const files = [...fontFiles(fontsDir).map((f) => ({ kind: "font", ...f })), ...licences.map((l) => ({ kind: "licence", ...l, file: l.path }))];
  const owner = new Map();
  for (const f of files) {
    if (!SAFE.test(f.name)) throw new Error(`${f.name}: not a safe release name`);
    const other = owner.get(f.name);
    if (other !== undefined) throw new Error(`${f.name}: the release name of both ${other} and ${f.file}`);
    owner.set(f.name, f.file);
  }
  return files;
}

// Stages every font, licence and output into stageDir under its release name, checking each first: a font's git
// blob against its list, a licence's blob against the one committed at HEAD, an output's name against the others'.
// Throws on the first problem, before anything could be uploaded. Returns [{ name, path }] sorted by name.
// `committed` stands in for committedBlob() in tests. An output is text (staged as UTF-8) or bytes (staged as they are).
export function stageAll({ fontsDir, iconsDir, filesDir, outputs, stageDir, committed = committedBlob }) {
  const files = releaseFiles(fontsDir, iconsDir);
  // What holds each name, for a clash message that names it: a font by its file, a licence by its path from the
  // repository's root (fonts/OFL-asap.txt, icons/LICENSE-lucide).
  const root = dirname(fontsDir);
  const taken = new Map(files.map((f) => [f.name, f.kind === "font" ? `the font ${f.file}` : `the licence ${relative(root, f.path).split(sep).join("/")}`]));
  const staged = [];
  const contents = [];
  for (const f of files) {
    if (f.kind === "licence") {
      const expected = committed(f.path);
      if (f.gitBlob !== expected) throw new Error(`${f.name}: git blob ${f.gitBlob}, committed ${expected} (${f.path})`);
      contents.push([f.name, toStored(readFileSync(f.path))]);
      continue;
    }
    const path = f.path ?? join(filesDir, f.file);
    if (!existsSync(path)) throw new Error(`${f.file}: missing from ${f.from === "repository" ? "fonts/" : "the files folder"}`);
    const bytes = readFileSync(path);
    const blob = gitBlob(bytes);
    if (blob !== f.gitBlob) throw new Error(`${f.file}: git blob ${blob}, the list says ${f.gitBlob}`);
    contents.push([f.name, bytes]);
  }
  for (const [name, data] of outputs) {
    if (taken.has(name)) throw new Error(`${name}: an output with the release name of ${taken.get(name)}`);
    if (!SAFE.test(name)) throw new Error(`${name}: not a safe release name`);
    taken.set(name, "an output");
    contents.push([name, Buffer.isBuffer(data) ? data : Buffer.from(data, "utf8")]);
  }
  rmSync(stageDir, { recursive: true, force: true });
  mkdirSync(stageDir, { recursive: true });
  for (const [name, bytes] of contents) {
    writeFileSync(join(stageDir, name), bytes);
    staged.push({ name, path: join(stageDir, name) });
  }
  return staged.sort((a, b) => (a.name < b.name ? -1 : 1));
}

// The outputs of several generators in one Map, refusing a name two of them make, naming both: [[label, Map], …].
export function mergeOutputs(sources) {
  const merged = new Map();
  const from = new Map();
  for (const [label, outputs] of sources) {
    for (const [name, data] of outputs) {
      if (merged.has(name)) throw new Error(`${name}: an output of both ${from.get(name)} and ${label}`);
      merged.set(name, data);
      from.set(name, label);
    }
  }
  return merged;
}

// Stages and checks everything, then hands the staged files to upload; a failure in staging means no upload.
export async function stageThenUpload(args, upload) {
  const staged = stageAll(args);
  return upload(staged);
}
