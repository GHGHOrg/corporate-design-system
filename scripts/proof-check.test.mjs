// Tests of the browser proof page, proof/web-outputs.html (iteration 11, step 8; plan/iterations/11-generators.md
// section 10, decision 2): it links only generated outputs, uses only --corp- variables the outputs declare, and its
// scripts never parse text as HTML. The page itself is opened by the owner in each browser; these tests keep it level
// with the outputs between those runs.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { generateWebTokens } from "./web-tokens.mjs";
import { SHEETS } from "./web-fonts.mjs";
import { collect } from "./token-check.mjs";
import { checkScripts } from "./catalog-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const pagePath = join(root, "proof", "web-outputs.html");
const page = () => readFileSync(pagePath, "utf8");

// The outputs' names, and the --corp- variables they declare: the token CSS's, and the font sheets' 16 family
// variables (the script files' family tokens, as web-fonts.mjs writes them).
const tokens = generateWebTokens(join(root, "tokens"));
const OUTPUTS = new Set([...tokens.keys(), ...SHEETS.flatMap((s) => [`corp-core-fonts-asap-${s}.css`, `corp-core-fonts-asap-${s}.json`])]);
const latin = collect(JSON.parse(readFileSync(join(root, "tokens", "scripts", "latin.tokens.json"), "utf8")));
const DECLARED = new Set([
  ...[...tokens.entries()].filter(([n]) => n.endsWith(".css")).flatMap(([, css]) => [...css.matchAll(/^\s*(--corp-[a-z0-9-]+):/gm)].map((m) => m[1])),
  ...[...latin].filter(([, t]) => t.type === "fontFamily").map(([name]) => `--corp-${name.replaceAll(".", "-")}`),
]);

test("the proof page exists, and proof/release-files/ is ignored by git", () => {
  assert.ok(existsSync(pagePath), "proof/web-outputs.html");
  const ignore = readFileSync(join(root, ".gitignore"), "utf8").split(/\r?\n/);
  assert.ok(ignore.includes("proof/release-files/"), ".gitignore holds proof/release-files/");
});

test("every file the page links is a generated output's name, under release-files/", () => {
  const links = [...page().matchAll(/\b(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.length > 0);
  for (const link of links) {
    const m = /^release-files\/([A-Za-z0-9._-]+)$/.exec(link);
    assert.ok(m, `${link}: a file in release-files/`);
    assert.ok(OUTPUTS.has(m[1]), `${m[1]}: a generated output`);
  }
  for (const sheet of SHEETS) assert.ok(links.includes(`release-files/corp-core-fonts-asap-${sheet}.css`), `the ${sheet} sheet is linked`);
  for (const name of ["corp-core.css", "corp-core-type-japanese.css", "corp-core-type-simplified-chinese.css", "corp-core-type-tamil.css"]) assert.ok(links.includes(`release-files/${name}`), name);
});

test("every var(--corp-…) the page uses is declared by the outputs", () => {
  const used = new Set([...page().matchAll(/var\(\s*(--corp-[a-z0-9-]+)/g)].map((m) => m[1]));
  assert.ok(used.size > 0);
  for (const name of used) assert.ok(DECLARED.has(name), `${name} is declared by an output`);
  assert.equal(DECLARED.has("--corp-font-text"), true);
  assert.equal(DECLARED.has("--corp-color-gold"), false, "a name on the list LEFT_OUT is in no output");
  assert.equal(DECLARED.has("--corp-band-side"), true, "a name deprecated later stays, its mark read past (D-200)");
});

test("the page's scripts never parse text as HTML", () => {
  assert.deepEqual(checkScripts(page()), []);
});
