// Tests of scripts/catalog-check.mjs (iteration 08, step 8; plan/iterations/08-core-pack-and-brand.md section 5, the
// owner's B): the real catalog passes, and each rule is shown failing on a made-up catalog.

import { test } from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { cssName, readLayers, tokenBlock, checkTokens, checkIcons, checkFonts, checkLayers, checkScripts, checkVars, checkOwnNames, readModeValues, checkModes, readCopyValues, checkCopies, checkAll } from "./catalog-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const catalog = join(root, "catalog", "component-catalog.html");

// A made-up catalog around real token and icon names, so only the broken part fails.
const page = ({ base = "--corp-space-gap: 8px;", light = "--corp-color-page: #F1F3F5;", dark = "--corp-color-page: #1A1B1B;", icons = '{"lucide/check": "<path d=\\"M20 6 9 17l-5-5\\" />"}', fonts = "", sections = '<section data-layer="core"></section><section data-layer="finance"></section>' } = {}) =>
  `<style>${fonts}</style><style id="catalog-tokens">:root { ${base} } .panel { ${light} } .panel.dark { ${dark} }</style>${sections}<script id="catalog-icons" type="application/json">${icons}</script>`;

test("the real catalog passes every rule (tokens, icons, fonts, layers, scripts, variables, own names)", () => {
  assert.deepEqual(checkAll(catalog, root), []);
});

test("a token's CSS name is --corp- and its dotted name with dots as hyphens (D-109)", () => {
  assert.equal(cssName("color.main-action"), "--corp-color-main-action");
  assert.equal(cssName("finance.color.gain"), "--corp-finance-color-gain");
});

test("the token block reads :root, light and dark", () => {
  const block = tokenBlock(page());
  assert.deepEqual(block, { base: new Map([["--corp-space-gap", "8px"]]), light: new Map([["--corp-color-page", "#F1F3F5"]]), dark: new Map([["--corp-color-page", "#1A1B1B"]]) });
  assert.deepEqual(tokenBlock("<style>.x{}</style>"), null);
});

test("a made-up catalog with right values passes", () => {
  assert.deepEqual(checkTokens(tokenBlock(page()), readLayers(root)), []);
});

test("a value that differs, a name that is no token, a deprecated name and a colour in base fail", () => {
  const block = tokenBlock(page({ base: "--corp-space-gap: 9px; --corp-space-huge: 99px;", light: "--corp-color-page: #F1F3F5; --corp-color-gold: #C9A227;", dark: "--corp-color-page: #1A1B1B; --corp-color-gold: #E0BC4A;" }));
  const problems = checkTokens(block, readLayers(root)).join("\n");
  assert.match(problems, /base --corp-space-gap is 9px, the token space\.gap is 8px/);
  assert.match(problems, /base --corp-space-huge is no token of the core or a pack/);
  assert.match(problems, /light --corp-color-gold is the deprecated color\.gold; the catalog draws the final names/);
});

// Iteration 14, step 5 (intent-cr-09 section 5): the catalog keeps comparing resolved values once a role refers
// through a slot to a hue.
test("a role that refers through a slot to a hue is compared at its resolved value, and a wrong value still fails", () => {
  const layers = readLayers(root);
  assert.equal(layers.light.get("color.page").value, "{color.palette.neutral-1}");
  assert.equal(layers.light.get("color.palette.neutral-1").value, "{color.hue.softgrey-1}");
  assert.equal(layers.dark.get("color.text").value, "{color.palette.primary-2}");
  assert.equal(layers.dark.get("color.palette.primary-2").value, "{color.hue.navy-2}");
  assert.deepEqual(checkTokens(tokenBlock(page({ light: "--corp-color-page: #F1F3F5;", dark: "--corp-color-text: #E6ECF5;" })), layers), []);
  const wrong = checkTokens(tokenBlock(page({ light: "--corp-color-page: #E6ECF5;", dark: "--corp-color-text: #EBF0F8;" })), layers).join("\n");
  assert.match(wrong, /light --corp-color-page is #E6ECF5, the token color\.page is #F1F3F5/);
  assert.match(wrong, /dark --corp-color-text is #EBF0F8, the token color\.text is #E6ECF5/);
});

test("a finance pack colour is read from tokens/finance/ and compared in its theme", () => {
  const ok = tokenBlock(page({ light: "--corp-finance-color-gain: #1B6B1F;", dark: "--corp-finance-color-gain: #7FD47A;" }));
  assert.deepEqual(checkTokens(ok, readLayers(root)), []);
  const bad = tokenBlock(page({ light: "--corp-finance-color-gain: #1B6B1F;", dark: "--corp-finance-color-gain: #1B6B1F;" }));
  assert.match(checkTokens(bad, readLayers(root)).join("\n"), /dark --corp-finance-color-gain is #1B6B1F, the token finance\.color\.gain is #7FD47A/);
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

test("every var(--…) names a variable the catalog defines, so a missed rename cannot pass silently (D-109)", () => {
  assert.deepEqual(checkVars(readFileSync(catalog, "utf8")), []);
  assert.deepEqual(checkVars('<style>:root { --a: 1px; } .x { margin: var(--a); }</style><p style="gap: var(--a)"></p>'), []);
  const bad = checkVars('<style>:root { --a: 1px; } .x { margin: var(--b); padding: var( --c , 2px); }</style><p style="gap:var(--d)"></p>').join("\n");
  assert.match(bad, /var\(--b\) names no variable the catalog defines/);
  assert.match(bad, /var\(--c\) names no variable the catalog defines/);
  assert.match(bad, /var\(--d\) names no variable the catalog defines/);
  assert.doesNotMatch(bad, /--a\b/);
});

test("outside the token block, the catalog's own variables are named --catalog-… (D-109)", () => {
  assert.deepEqual(checkOwnNames(page({ fonts: ":root { --catalog-page-bg: #fff; } body { background: var(--catalog-page-bg); }" })), []);
  const bad = checkOwnNames(page({ fonts: ":root { --page-bg: #fff; --corp-color-page: #000; }" }) + '<p style="--sans: x"></p>').join("\n");
  assert.match(bad, /--page-bg: the catalog's own variables are named --catalog-…/);
  assert.match(bad, /--corp-color-page: the catalog's own variables are named --catalog-…/);
  assert.match(bad, /--sans: the catalog's own variables are named --catalog-…/);
});

// Iteration 16, step 13 (plan/iterations/16-spacing-density-grid.md, decision 4; D-168, D-169; spec.md 4.4): one marked
// block per density mode, <style id="catalog-mode-compact"> and so on, each compared with the density files.
const MODE_VALUES = {
  compact: { "--corp-space-margin": "12px", "--corp-space-gap": "8px", "--corp-space-inset": "8px", "--corp-layout-gutter-medium": "8px", "--corp-layout-gutter-expanded": "16px" },
  default: { "--corp-space-margin": "12px", "--corp-space-gap": "8px", "--corp-space-inset": "12px", "--corp-layout-gutter-medium": "16px", "--corp-layout-gutter-expanded": "24px" },
  comfortable: { "--corp-space-margin": "16px", "--corp-space-gap": "12px", "--corp-space-inset": "16px", "--corp-layout-gutter-medium": "24px", "--corp-layout-gutter-expanded": "32px" },
  sparse: { "--corp-space-margin": "24px", "--corp-space-gap": "20px", "--corp-space-inset": "20px", "--corp-layout-gutter-medium": "32px", "--corp-layout-gutter-expanded": "48px" },
};
const modeBlock = (mode, values, selector = `[data-mode="${mode}"]`) => `<style id="catalog-mode-${mode}">/* ${mode} */ ${selector} { ${Object.entries(values).map(([k, v]) => `${k}: ${v};`).join(" ")} }</style>`;
const modes = (change = {}) => Object.entries({ ...MODE_VALUES, ...change }).filter(([, values]) => values).map(([mode, values]) => modeBlock(mode, values)).join("\n");
const without = (values, name) => Object.fromEntries(Object.entries(values).filter(([k]) => k !== name));

test("the density files give each mode its five values, Default's from base.tokens.json, as spec.md 4.4's table has them", () => {
  assert.deepEqual(Object.fromEntries(Object.entries(readModeValues(root)).map(([mode, values]) => [mode, Object.fromEntries(values)])), MODE_VALUES);
});

test("the real catalog holds one block per density mode, and right blocks pass", () => {
  assert.deepEqual(checkModes(readFileSync(catalog, "utf8"), readModeValues(root)), []);
  assert.deepEqual(checkModes(modes(), readModeValues(root)), []);
});

test("a missing mode block, a wrong value, a missing name and a name that does not belong there are each refused", () => {
  const values = readModeValues(root);
  assert.deepEqual(checkModes(modes({ sparse: null }), values), ['no <style id="catalog-mode-sparse"> block: the drawings take Sparse mode\'s values from it']);
  assert.deepEqual(checkModes(modes({ compact: { ...MODE_VALUES.compact, "--corp-space-inset": "12px" } }), values), ["compact mode block: --corp-space-inset is 12px, Compact mode's space.inset is 8px"]);
  assert.deepEqual(checkModes(modes({ default: { ...MODE_VALUES.default, "--corp-layout-gutter-expanded": "16px" } }), values), ["default mode block: --corp-layout-gutter-expanded is 16px, Default mode's layout.gutter-expanded is 24px"]);
  assert.deepEqual(checkModes(modes({ comfortable: without(MODE_VALUES.comfortable, "--corp-layout-gutter-medium") }), values), ["comfortable mode block: no --corp-layout-gutter-medium; it holds all five of a mode's values"]);
  assert.deepEqual(checkModes(modes({ sparse: { ...MODE_VALUES.sparse, "--corp-row-control-gap": "12px" } }), values), ["sparse mode block: --corp-row-control-gap does not belong there; a density mode sets only space.margin, space.gap, space.inset, layout.gutter-medium, layout.gutter-expanded"]);
  assert.deepEqual(checkModes(modes({ sparse: { ...MODE_VALUES.sparse, "--catalog-x": "1px" } }), values), ["sparse mode block: --catalog-x does not belong there; a density mode sets only space.margin, space.gap, space.inset, layout.gutter-medium, layout.gutter-expanded"]);
});

test("a mode block that is there twice, is no mode's, sets a name twice or holds another rule is refused", () => {
  const values = readModeValues(root);
  assert.deepEqual(checkModes(modes() + modeBlock("compact", MODE_VALUES.compact), values), ['2 <style id="catalog-mode-compact"> blocks; one per density mode']);
  assert.deepEqual(checkModes(modes() + modeBlock("dense", MODE_VALUES.compact), values), ['<style id="catalog-mode-dense">: dense is no density mode; they are compact, default, comfortable, sparse']);
  const twice = modes({ compact: null }) + '<style id="catalog-mode-compact">[data-mode="compact"] { --corp-space-margin: 12px; --corp-space-margin: 12px; --corp-space-gap: 8px; --corp-space-inset: 8px; --corp-layout-gutter-medium: 8px; --corp-layout-gutter-expanded: 16px; }</style>';
  assert.deepEqual(checkModes(twice, values), ["compact mode block: --corp-space-margin is set twice"]);
  const other = modes({ compact: null }) + modeBlock("compact", MODE_VALUES.compact, '[data-mode="sparse"]');
  assert.deepEqual(checkModes(other, values), ['compact mode block: it is one rule, [data-mode="compact"] { … }, and nothing else']);
  const more = modes({ compact: null }) + modeBlock("compact", MODE_VALUES.compact).replace("</style>", " .card { padding: 0; }</style>");
  assert.deepEqual(checkModes(more, values), ['compact mode block: it is one rule, [data-mode="compact"] { … }, and nothing else']);
});

test("a mode's block may hold --corp- names, as the token block does; another style block may not", () => {
  assert.deepEqual(checkOwnNames(page() + modes()), []);
  assert.deepEqual(checkOwnNames(page() + modeBlock("dense", { "--corp-space-gap": "8px" })), ["--corp-space-gap: the catalog's own variables are named --catalog-… (D-109)"]);
});

// Iteration 17, step 5 (plan/iterations/17-visible-faults.md, decision 3): one marked block per pack whose copy of the
// core differs, <style id="catalog-copy-finance">, each compared with the copy the outputs are made from.
const COPY_BLOCK = { light: new Map([["--corp-color-page", "#F1F3F5"], ["--corp-color-text", "#0A1A36"]]), dark: new Map([["--corp-color-page", "#1A1B1B"], ["--corp-color-text", "#E6ECF5"]]) };
const copyBlock = ({ light = "--corp-color-page: #EBF0F8;", dark = "--corp-color-page: #0A1A36;", id = "finance", more = "" } = {}) => `<style id="catalog-copy-${id}">/* x */ .panel:not(.dark)[data-copy="${id}"] { ${light} } .panel.dark[data-copy="${id}"] { ${dark} }${more}</style>`;

test("a pack's copy gives the colours the catalog draws that differ from the core's, per theme", () => {
  const values = readCopyValues(root, COPY_BLOCK);
  assert.deepEqual(Object.keys(values), ["finance"]);
  assert.deepEqual(values.finance, { light: new Map([["--corp-color-page", "#EBF0F8"]]), dark: new Map([["--corp-color-page", "#0A1A36"]]) });
});

test("the real catalog holds finance's copy, and a right block passes", () => {
  const html = readFileSync(catalog, "utf8");
  assert.deepEqual(checkCopies(html, readCopyValues(root, tokenBlock(html))), []);
  assert.deepEqual(checkCopies(copyBlock(), readCopyValues(root, COPY_BLOCK)), []);
});

test("a missing copy block, a wrong value, a missing name, one that is the core's own, one set twice and another rule are each refused", () => {
  const values = readCopyValues(root, COPY_BLOCK);
  assert.deepEqual(checkCopies("", values), ['no <style id="catalog-copy-finance"> block: the drawings take the finance pack\'s copy of the core from it']);
  assert.deepEqual(checkCopies(copyBlock() + copyBlock(), values), ['2 <style id="catalog-copy-finance"> blocks; one per pack']);
  assert.deepEqual(checkCopies(copyBlock({ light: "--corp-color-page: #F1F3F5;" }), values), ["finance copy block: light --corp-color-page is #F1F3F5, the copy has #EBF0F8"]);
  assert.deepEqual(checkCopies(copyBlock({ dark: "" }), values), ["finance copy block: no dark --corp-color-page; the copy has #0A1A36, not the core's"]);
  assert.deepEqual(checkCopies(copyBlock({ light: "--corp-color-page: #EBF0F8; --corp-color-text: #0A1A36;" }), values), ["finance copy block: light --corp-color-text does not belong there; it holds only the colours the catalog draws that differ from the core's"]);
  assert.deepEqual(checkCopies(copyBlock({ light: "--corp-color-page: #EBF0F8; --corp-color-page: #EBF0F8;" }), values), ["finance copy block: light --corp-color-page is set twice"]);
  assert.deepEqual(checkCopies(copyBlock({ more: " .card { padding: 0; }" }), values), ['finance copy block: it is two rules, .panel:not(.dark)[data-copy="finance"] { … } and .panel.dark[data-copy="finance"] { … }, and nothing else']);
  assert.deepEqual(checkCopies(copyBlock() + copyBlock({ id: "health" }), values), ['<style id="catalog-copy-health">: health is no pack whose copy of the core differs; they are finance']);
});

test("a pack's copy block may hold --corp- names; a block of no pack may not", () => {
  assert.deepEqual(checkOwnNames(page() + copyBlock(), ["finance"]), []);
  assert.deepEqual(checkOwnNames(page() + copyBlock({ id: "health" }), ["finance"]), ["--corp-color-page: the catalog's own variables are named --catalog-… (D-109)"]);
});

test("the command exits 1 on a broken catalog, 0 on the real one", () => {
  const script = join(here, "catalog-check.mjs");
  const ok = spawnSync(process.execPath, [script], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /catalog-check: ok/);
  const dir = mkdtempSync(join(tmpdir(), "catalog-check-"));
  try {
    const file = join(dir, "c.html");
    writeFileSync(file, page({ base: "--corp-space-gap: 9px;" }));
    const bad = spawnSync(process.execPath, [script, file, root], { encoding: "utf8" });
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /catalog-check: base --corp-space-gap is 9px, the token space\.gap is 8px/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

import { readFileSync } from "node:fs";
function svgInner(rel) {
  const text = readFileSync(join(root, rel), "utf8");
  return text.slice(text.indexOf(">", text.indexOf("<svg")) + 1, text.lastIndexOf("</svg>")).trim();
}

// Iteration 13, step 10 (plan section 5): the real catalog draws what spec.md 7.4, 7.5 and 7.10 now say. Its token
// block holds the three status roles in each theme (checked equal to the token files by the first test); the notice's
// info takes status-info, the warning line's triangle status-warning, the done heading's check status-success, their
// words in text (D-152); the progress row's check stays icon-action (D-153); the endorsement slot is a core section,
// drawn in text with a stand-in mark (D-155, the plan's decision 1).
test("the real catalog draws the status colours where spec.md 7.4 and 7.5 name them, and the endorsement slot (D-152, D-153, D-155)", () => {
  const text = readFileSync(catalog, "utf8");
  const { light, dark } = tokenBlock(text);
  for (const [theme, block] of [["light", light], ["dark", dark]]) {
    for (const role of ["status-warning", "status-success", "status-info"]) assert.ok(block.has(`--corp-color-${role}`), `${theme}: --corp-color-${role} declared`);
  }
  // A rule's body, found by plain string search: the line that starts with the selector and " {" (no RegExp is built
  // from a string, so nothing needs escaping; CodeQL js/incomplete-sanitization on pull request #30).
  const rule = (selector) => {
    const line = text.split(/\r?\n/).find((l) => l.startsWith(`${selector} {`)) ?? "";
    return line.slice(selector.length + 2, line.indexOf("}") === -1 ? line.length : line.indexOf("}"));
  };
  assert.match(rule(".notice svg"), /color: var\(--corp-color-status-info\)/, "the notice's info icon");
  assert.match(rule(".warn svg"), /color: var\(--corp-color-status-warning\)/, "the warning line's triangle");
  assert.match(text, / \.done svg \{ color: var\(--corp-color-status-success\); \}/, "the done heading's check");
  assert.match(rule(".spin"), /color: var\(--corp-color-icon-action\)/, "the progress row's check (D-153)");
  assert.match(text, /<div class="r"><span class="spin" data-icon="lucide\/check"><\/span>/, "the progress row draws its check with .spin");
  assert.match(text, /<section data-t="t-endorse" data-layer="core">/, "the endorsement slot is a core section");
  assert.match(rule(".endorse"), /color: var\(--corp-color-text\)/, "the slot is drawn in text (D-155)");
  assert.match(rule(".endorse svg"), /width: var\(--corp-icon-size\); height: var\(--corp-icon-size\)/, "the symbol at icon.size (D-147)");
  for (const form of ["words-with-symbol", "words-only", "symbol-only"]) assert.ok(text.includes(`data-form="${form}"`), `the form ${form} drawn`);
  assert.doesNotMatch(text, /data-form="full-logo"/, "full-logo waits for a one-colour version (D-155)");
});
