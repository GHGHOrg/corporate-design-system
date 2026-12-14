// Fetches the script fonts the release lists name (decisions.md D-99; spec.md section 6) into one flat folder, so the
// release workflow and a person get the same files. Each url is downloaded once (Node's built-in fetch); a file inside
// a zip is taken out with scripts/zip.mjs; nothing else is written, except each raw download when --save is given. The files are then checked by blob with
// `node scripts/font-check.mjs --files <folder>`. Never run by the pull request checks.
//
// As a command: node scripts/fetch-script-fonts.mjs --out <folder> [--cache <folder>]... [fonts folder]
// --cache: a folder (searched with its sub-folders) holding files already downloaded, found by the url's file name;
// a url found there is not downloaded. --save: a folder each download is also written to, raw, under its url's file
// name (a zip as the zip), so the release workflow's cache (actions/cache) holds what --cache reads next time; the
// files are checked by blob after, whether downloaded or taken from a cache.
// Or: node scripts/fetch-script-fonts.mjs --check-assets <file> [fonts folder]
// reads a release's asset names, one per line, and exits 1 naming each listed font the release lacks.

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { findLists, readList, isReleaseList } from "./font-check.mjs";
import { readZip } from "./zip.mjs";

// Every entry of every release list, each file once (Greek and Cyrillic share Fira's).
export function wanted(fontsDir) {
  const byFile = new Map();
  for (const folder of findLists(fontsDir)) {
    const list = readList(folder);
    if (!isReleaseList(list)) continue;
    for (const f of list.fonts) {
      const seen = byFile.get(f.file);
      if (seen && (seen.url !== f.url || seen.gitBlob !== f.gitBlob || seen.inZip !== f.inZip)) throw new Error(`${f.file} is listed twice with different sources`);
      byFile.set(f.file, f);
    }
  }
  return [...byFile.values()];
}

const fileNameOf = (url) => decodeURIComponent(new URL(url).pathname.split("/").pop());

function findInCache(caches, name) {
  for (const dir of caches) {
    const stack = [dir];
    while (stack.length) {
      const d = stack.pop();
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) stack.push(p);
        else if (n === name) return p;
      }
    }
  }
  return null;
}

export async function fetchAll(fontsDir, outDir, { caches = [], save, get = fetch, log = () => {}, tries = 3, wait = (n) => new Promise((r) => setTimeout(r, 5000 * n)) } = {}) {
  mkdirSync(outDir, { recursive: true });
  if (save) mkdirSync(save, { recursive: true });
  const entries = wanted(fontsDir);
  const byUrl = new Map();
  for (const e of entries) byUrl.set(e.url, [...(byUrl.get(e.url) ?? []), e]);
  for (const [url, group] of byUrl) {
    if (!url.startsWith("https://")) throw new Error(`${url}: only https is fetched`);
    const cached = findInCache(caches, fileNameOf(url));
    let bytes;
    if (cached) {
      bytes = readFileSync(cached);
      log(`cache ${fileNameOf(url)}`);
    } else {
      // Up to 3 tries per url, so one network hiccup does not fail a release.
      for (let n = 1; ; n++) {
        try {
          const res = await get(url, { redirect: "follow", signal: AbortSignal.timeout(180_000) });
          if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
          bytes = Buffer.from(await res.arrayBuffer());
          break;
        } catch (e) {
          if (n >= tries) throw e;
          log(`${url}: try ${n} failed (${e.message}); trying again`);
          await wait(n);
        }
      }
      log(`fetched ${url} (${bytes.length} bytes)`);
      if (save) writeFileSync(join(save, fileNameOf(url)), bytes);
    }
    const zip = group.some((e) => e.inZip) ? readZip(bytes) : null;
    for (const e of group) writeFileSync(join(outDir, e.file), e.inZip ? zip.data(e.inZip) : bytes);
  }
  return entries.map((e) => e.file);
}

// The listed fonts a release lacks, given its asset names (the release workflow's last step): each font under its
// asset name where it has one (GitHub's name for it on the release), else its file name.
export function missingAssets(fontsDir, assetNames) {
  const have = new Set(assetNames.map((n) => n.trim()).filter(Boolean));
  return wanted(fontsDir).map((f) => f.asset ?? f.file).filter((name) => !have.has(name));
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.indexOf("--check-assets");
  if (check >= 0) {
    const names = readFileSync(args[check + 1], "utf8").split(/\r?\n/);
    const rest = args.filter((_, i) => i !== check && i !== check + 1);
    const fontsDir = resolvePath(rest[0] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "fonts"));
    const missing = missingAssets(fontsDir, names);
    for (const file of missing) console.log(`fetch-script-fonts: the release lacks ${file}`);
    if (missing.length > 0) process.exit(1);
    console.log(`fetch-script-fonts: the release holds all ${wanted(fontsDir).length} listed fonts`);
    process.exit(0);
  }
  const take = (flag) => {
    const out = [];
    for (let i = args.indexOf(flag); i >= 0; i = args.indexOf(flag)) out.push(resolvePath(args.splice(i, 2)[1]));
    return out;
  };
  const [outDir] = take("--out");
  const caches = take("--cache");
  const [save] = take("--save");
  if (!outDir) {
    console.log("fetch-script-fonts: --out <folder> is required");
    process.exit(1);
  }
  const fontsDir = resolvePath(args[0] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "fonts"));
  const files = await fetchAll(fontsDir, outDir, { caches, save, log: (m) => console.log(`fetch-script-fonts: ${m}`) });
  console.log(`fetch-script-fonts: ${files.length} files in ${outDir}${existsSync(outDir) ? "" : " (missing)"}`);
}
