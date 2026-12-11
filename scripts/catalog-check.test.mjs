// Tests of scripts/catalog-check.mjs (iteration 08, step 8; plan/iterations/08-core-pack-and-brand.md section 5, the
// owner's B): the real catalog passes, and each rule is shown failing on a made-up catalog.

import { test } from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { cssName, readLayers, tokenBlock, checkTokens, checkIcons, checkFonts, checkLayers, checkScripts, checkAll } from "./catalog-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const catalog = join(root, "catalog", "component-catalog.html");

// A made-up catalog around real token and icon names, so only the broken part fails.
const page = ({ base = "--space-gap: 8px;", light = "--color-page: #EBF0F8;", dark = "--color-page: #0A1A36;", icons = '{"lucide/check": "<path d=\\"M20 6 9 17l-5-5\\" />"}', fonts = "", sections = '<section data-layer="core"></section><section data-layer="finance"></section>' } = {}) =>
  `<style>${fonts}</style><style id="catalog-tokens">:root { ${base} } .panel { ${light} } .panel.dark { ${dark} }</style>${sections}<script id="catalog-icons" type="application/json">${icons}</script>`;

test("the real catalog passes every rule (tokens, icons, fonts, layers)", () => {
  assert.deepEqual(checkAll(catalog, root), []);
});

test("a token's CSS name is its dotted name with dots as hyphens", () => {
  assert.equal(cssName("color.main-action"), "--color-main-action");
  assert.equal(cssName("finance.color.gain"), "--finance-color-gain");
});

test("the token block reads :root, light and dark", () => {
  const block = tokenBlock(page());
  assert.deepEqual(block, { base: new Map([["--space-gap", "8px"]]), light: new Map([["--color-page", "#EBF0F8"]]), dark: new Map([["--color-page", "#0A1A36"]]) });
  assert.deepEqual(tokenBlock("<style>.x{}</style>"), null);
});

test("a made-up catalog with right values passes", () => {
  assert.deepEqual(checkTokens(tokenBlock(page()), readLayers(root)), []);
});

test("a value that differs, a name that is no token, a deprecated name and a colour in base fail", () => {
  const block = tokenBlock(page({ base: "--space-gap: 9px; --space-huge: 99px;", light: "--color-page: #EBF0F8; --color-gold: #C9A227;", dark: "--color-page: #0A1A36; --color-gold: #E0BC4A;" }));
  const problems = checkTokens(block, readLayers(root)).join("\n");
  assert.match(problems, /base --space-gap is 9px, the token space\.gap is 8px/);
  assert.match(problems, /base --space-huge is no token of the core or a pack/);
  assert.match(problems, /light --color-gold is the deprecated color\.gold; the catalog draws the final names/);
});

test("a finance pack colour is read from tokens/finance/ and compared in its theme", () => {
  const ok = tokenBlock(page({ light: "--finance-color-gain: #1B6B1F;", dark: "--finance-color-gain: #7FD47A;" }));
  assert.deepEqual(checkTokens(ok, readLayers(root)), []);
  const bad = tokenBlock(page({ light: "--finance-color-gain: #1B6B1F;", dark: "--finance-color-gain: #1B6B1F;" }));
  assert.match(checkTokens(bad, readLayers(root)).join("\n"), /dark --finance-color-gain is #1B6B1F, the token finance\.color\.gain is #7FD47A/);
});

test("an icon drawn from memory, or one with no file, fails; one equal to its file passes", () => {
  assert.deepEqual(checkIcons(page(), root), []);
  const memory = checkIcons(page({ icons: '{"lucide/circle-exclamation-point": "<circle cx=\\"12\\" cy=\\"12\\" r=\\"10\\"/><path d=\\"M12 8v4\\"/>"}' }), root).join("\n");
  assert.match(memory, /icon lucide\/circle-exclamation-point differs from icons\/lucide\/circle-exclamation-point\.svg/);
  assert.match(checkIcons(page({ icons: '{"lucide/pie-chart": "<path d=\\"M1 1\\"/>"}' }), root).join("\n"), /icon lucide\/pie-chart: no file icons\/lucide\/pie-chart\.svg/);
  assert.deepEqual(checkIcons(page({ icons: '{"finance/lucide/wallet": ' + JSON.stringify(svgInner("icons/finance/lucide/wallet.svg")) + "}" }), root), []);
});

test("Google Fonts, or a font file that is not in fonts/, fails (spec.md rule 3)", () => {
  assert.deepEqual(checkFonts(page({ fonts: "@font-face { font-family: Asap; src: url('../fonts/Asap%5Bwdth,wght%5D.ttf'); }" }), root), []);
  assert.match(checkFonts('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Asap">', root).join("\n"), /loads a font from Google; spec\.md rule 3/);
  assert.match(checkFonts(page({ fonts: "@font-face { font-family: X; src: url('../fonts/Nope.ttf'); }" }), root).join("\n"), /font \.\.\/fonts\/Nope\.ttf is not in fonts\//);
});

test("the catalog marks its core and finance sections (the finance section can be lifted out)", () => {
  assert.deepEqual(checkLayers(page()), []);
  assert.match(checkLayers(page({ sections: '<section data-layer="core"></section>' })).join("\n"), /no section marked data-layer="finance"/);
});

test("a script that parses a string as HTML fails (CodeQL js/xss-through-dom on pull request #17)", () => {
  assert.deepEqual(checkScripts('<script>el.append(document.createTextNode(x));</script>'), []);
  const bad = checkScripts('<script>el.innerHTML = a; el.insertAdjacentHTML("afterbegin", b); document.write(c);</script>').join("\n");
  assert.match(bad, /the catalog's script parses text as HTML \(innerHTML\)/);
  assert.match(bad, /\(insertAdjacentHTML\)/);
  assert.match(bad, /\(document\.write\)/);
  assert.deepEqual(checkScripts('<script id="catalog-icons" type="application/json">{"innerHTML": 1}</script>'), []);
  // CodeQL js/bad-tag-filter on pull request #17: tags in any case, and a closing tag with space before its ">".
  assert.match(checkScripts("<SCRIPT>el.innerHTML = a;</SCRIPT >").join("\n"), /\(innerHTML\)/);
  assert.match(checkScripts("<Script type=module>el.outerHTML = a;</script\n>").join("\n"), /\(outerHTML\)/);
  assert.deepEqual(checkScripts('<SCRIPT TYPE="application/json">{"innerHTML": 1}</SCRIPT>'), []);
});

test("the command exits 1 on a broken catalog, 0 on the real one", () => {
  const script = join(here, "catalog-check.mjs");
  const ok = spawnSync(process.execPath, [script], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /catalog-check: ok/);
  const dir = mkdtempSync(join(tmpdir(), "catalog-check-"));
  try {
    const file = join(dir, "c.html");
    writeFileSync(file, page({ base: "--space-gap: 9px;" }));
    const bad = spawnSync(process.execPath, [script, file, root], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /catalog-check: base --space-gap is 9px, the token space\.gap is 8px/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

import { readFileSync } from "node:fs";
function svgInner(rel) {
  const text = readFileSync(join(root, rel), "utf8");
  return text.slice(text.indexOf(">", text.indexOf("<svg")) + 1, text.lastIndexOf("</svg>")).trim();
}
