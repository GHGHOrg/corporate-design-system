# CLAUDE.md

Rules for working in this repository. Read this first.
Project: the Corporate Design System, the shared look of the apps made here (decisions.md D-48). Its first app is ATS Asset System (GHGHOrg/ATSAssetSys).

## 1. Stage rules (the AI-Native SDLC playbook, as in ATS)
This repository follows the AI-Native SDLC playbook (https://claude.com/blog/the-ai-native-sdlc-playbook). No copy of the playbook is kept in the repository. Fetching it asks first (section 5).
Stage order: Plan -> Design -> Build -> Test -> Deploy -> Maintain.
Each stage ends with a file the next stage reads: intent/intent.md -> spec/spec.md -> plan/plan.md -> files and checks -> review findings -> a new intent file.
1. Never change a token, icon, font, script or workflow before an approved plan/plan.md exists. If asked to skip ahead, say which file is missing and offer to write it first.
2. Plan: turn the owner's description into an intent file (problem, outcome, users, markets, constraints, open questions). The owner corrects and accepts it.
3. Design: write or change spec/spec.md from it. Flag concerns and conflicts explicitly. The owner approves before Build.
4. Build: write plan/plan.md (files, order of work, risks, proof) and wait for approval. If the work departs from it, update it.
5. Test: run the checks (`node --test "scripts/*.test.mjs"`; Node takes a file pattern, not a folder) before saying anything is done, and show the real output. For a fix, write the failing check first. Never weaken or delete a check to make it pass.
6. Deploy: review the work against spec.md and plan.md, report findings by severity, then merge and tag. A tag is a release: apps pin it (ATS spec C30).
7. Maintain: every change request is a new intent file, intent/intent-cr-NN-short-name.md.
8. At the start of each answer, state the stage. If a request would skip a gate, stop and say so.
9. Be honest about anything not run or not verified.
Start: the setup to v1.0.0 (ATS iteration 47, steps 4 and 5) runs under ATS's CR9 and plan/iterations/47-design-system-repo.md, as approved there. intent/intent.md, spec/spec.md and plan/plan.md start with this repository's first change after v1.0.0.

## 2. Questions
- Every question is tagged with its stage, asked one at a time, with lettered options (A, B, C), what each means for the owner, and the leaning marked.
- Tag a question Design only when every option changes spec.md.
- For a Build choice between ways to do the work, show for each option: maintainability, the checks' run time, and what it costs each app that raises its pin (the change in its size and in its look). Say when an option makes no real difference on one, and give the measured or expected size of the difference.
- Before a web search or fetch, show the tool, the query or address and the reason, and wait.

## 3. What is here
- tokens/: the DTCG 2025.10 token files (color.light, color.dark, base), the source of truth (D-02, D-22). tokens/finance/: the finance pack, the same three files under the top group `finance.` (D-52, D-102), and pack.json, its brand model, `endorsed` (D-106, D-107). A renamed token keeps its old name, deprecated, until v2.0.0 (D-54; plan/open-items.md OI-9 lists them).
- icons/: the Lucide SVGs, unchanged from the pinned release (icons.json names it), with LICENSE-lucide. icons/finance/: the finance pack's icons, with its own hashes.json and meanings.json (D-85, D-98).
- fonts/: the Asap files, fonts.json (each file's git blob) and OFL-asap.txt. Each release also carries Asap's files and the four licences, under their release names (D-118, D-121).
- tokens/scripts/: one token file per script (D-101). fonts/scripts/: one folder per script with its list and licence; the files are attached to each release by .github/workflows/release.yml, never committed (D-99).
- catalog/: the Component Catalog, one file drawn from the token files and icons/, the core then a marked finance pack part; scripts/catalog-check.mjs keeps it level with them (iteration 08).
- proof/: the browser proof of the web outputs, web-outputs.html, reading a release's files from proof/release-files/ (ignored by git); scripts/serve-proof.mjs serves it on 127.0.0.1 (iteration 11; rerun at each MINOR, each run recorded in its iteration file).
- README.md: a readable view of the system. decisions.md: every decision, D-01 on; a new one takes the next number. An app's own choices are recorded in the app, not here.
- scripts/ and .github/: the checks (from ATS iteration 47, step 5), and since iteration 11 the generators of the web outputs and the Release workflow (spec.md 4.7).

## 4. Versions
Tags vMAJOR.MINOR.PATCH (D-48): MAJOR when a token, icon or font is removed or renamed, or the file format changes; MINOR when one is added or a value changes; PATCH for README, spec.md, decisions and catalog only. Also MAJOR when an industry's brand model changes, and MINOR when a pack's pack.json is added (D-48 as amended, which gives the rest). An app sees a change only when it raises its pinned tag.
Generated outputs (CSS, JSON, Android, icon drawables) share the tag (D-97): MAJOR when an existing output's names or structure change; MINOR for a new output format or field; PATCH for a generator fix that leaves every output byte-identical. CI rebuilds each tag's outputs and checks them against the release.

## 5. Working rules
- Only Claude Code works here until this repository has its own copy of these rules for Copilot (a later change request).
- Never push. The owner pushes, creates and merges pull requests, and makes tags. Draft the titles and descriptions.
- Ask first: commit, merge, every push, pull requests, creating a branch (git checkout -b), updating main from the remote (git pull), web search and fetch, deleting or moving files, git commands that discard edits or branches (git rm, clean, reset, checkout --, restore, branch -D, stash drop), reading outside this repository, every edit of intent/intent.md and spec/spec.md, any other shell command.
- No asking: deciding which files to create or edit, creating and editing them, staging, reading inside the repository, git status, diff and log, the checks.
- Never read: keystore.properties, signing.properties, *.jks, *.keystore, .env, .env.*.
- Never suggest or choose a button that saves a rule or grants the rest of a session ("for this project", "for this session", "Always allow"). The owner presses Yes or No.
- Work one numbered step of the plan's order of work at a time. Before each step run git status; if there are uncommitted changes you did not make, stop, list them and wait. After each step run the checks, show the real output and the report, and stop until the owner says go.
- Report after creating or editing files: each file, the real git diff --stat, and for documents the line count, byte count and SHA-256. Count the raw CR and LF bytes and run git diff --check; if a whole file shows as changed, stop.
- One commit per step, after the checks are green; the owner approves each. End each commit message with the working agent's own co-author line; chat replies do not carry it.
- Do not write security-relevant code from memory. Look up versions on the day. When a request conflicts with the intent or spec.md, stop and offer a choice.
- Start sub-agents only when asked. Auto memory is off: when corrected, propose the change as an edit of this file.
- This repository has no hooks or permission rules of its own: those guards hold only in an ATS session. The rules above are instructions.

## 6. Conventions
- One branch per iteration, iter-NN-name, and one pull request per iteration. A branch that is never merged is throw-away-NN-what; its pull request is a draft, closed unmerged.
- Commit messages name the iteration and the spec refs: "Iteration NN X: what".
- One agent per iteration: the iteration's plan names it (`Agent: Claude Code`), and each commit ends with that agent's co-author line.
- Refer to a record by its file and section ("decisions.md D-48", "plan/plan.md section 4"), never by a shorthand.
- When a document with a table of contents changes its headings, update the table and check each link against its heading's anchor.
- The merge record rewrites the status, not only appends to it: the iteration's status says "Done" and names the pull request and its merge commit.

## 7. Known pitfalls (from ATS, same PC)
- Files are stored LF (.gitattributes); a working copy may show CRLF. Keep line endings; do not retype files. Claude Code's Write tool makes LF files: convert a new text file to CRLF right after writing it, as the other files in this working copy are.
- .ttf files are binary: copy them byte for byte and check each against fonts.json's gitBlob (`git hash-object`).
- Commit messages go through a file: write it with `[IO.File]::WriteAllText(path, text, (New-Object Text.UTF8Encoding $false))` (Out-File and Set-Content add a BOM) and commit with `git commit -F <file>`; Windows PowerShell 5.1 splits arguments at embedded double quotes.
- GPG signing can time out when its pinentry window is not answered; it often opens behind VS Code. Nothing is committed then. Ask the owner to be ready, then retry. Never bypass signing.
- In PowerShell on this PC, `bash` is WSL's launcher, not Git Bash; run shell scripts from Claude Code's Bash tool (Git Bash).
- Workflows run only on a pull request or a push to main; a pushed branch with no pull request gets no runs. A manual run (workflow_dispatch) starts only once the workflow is on main.
- Pin the runner to ubuntu-26.04, as ATS does; never ubuntu-latest.
- A pull request's CodeQL run is not listed by `gh run list --branch`; read it with `gh pr checks <n>`.
- Release order (iteration 11): the owner turns on immutable releases once; pushes the signed tag; release.yml's `attach` uploads to a draft and `rebuild` compares it on a fresh runner; the owner publishes only after `rebuild` passes; then `gh api repos/{owner}/{repo}/releases/tags/<tag> --jq .immutable` prints `true`. A published release cannot change, nor its tag: a fault is fixed by the next PATCH.

## 8. The checks, in practice
- No package.json and no packages: Node's built-in modules and test runner only. CI (.github/workflows/check.yml) runs Node 26 on every pull request, push to main and v* tag. Dependabot updates only the workflow's actions.
- All checks: `node --test "scripts/*.test.mjs"`. One test by name: `node --test --test-name-pattern="check 2" scripts/token-check.test.mjs`. As a command: `node scripts/<check>.mjs [folder]` (token-check, font-check, icon-check, contrast-check, name-check, script-check; catalog-check takes `[catalog file] [repository folder]`) prints each problem and exits 1, else prints its known items and "<check>: ok".
- scripts/token-check.mjs: `collect()` flattens a DTCG file into a Map of dotted name -> {type, value}; a group's $type passes down, a token's own $type wins. A reference is a string "{a.b}", followed at most 4 steps. `readPacks()` reads every folder of tokens/ that holds the core's three files (tokens/scripts/ is not one), with its pack.json as text, or null. `checkAll(core, packs)` runs nine checks: light and dark hold the same tokens of the same types in the same order, in the core and each pack (D-04); every literal color is srgb, 3 components in 0..1, hex equal to the rounded components, alpha in 0..1; every reference in the core's three files resolves to a token of the same type; shadow.card has two layers in each theme (D-08); each pack is checked with the core, its tokens under its top group and its references resolving within it or into the core (D-52); the core never refers to a pack; every `$deprecated` reads "Use {name}. Removed in vX.Y.Z.", keeps a literal value, and its replacement exists with an equal value in each theme (a number against a color's alpha for opacity.pressed; D-54, D-58); each pack's pack.json is exactly `{"model": …}`, one of `branded-house`, `endorsed` or `house-of-brands`, `"model"` once and no other key (`checkPackModel()`; D-106); each pack's name is one word of lower-case letters and digits, starting with a letter, and none of `core`, `light`, `dark`, `base`, `type` or `fonts` (`checkPackName()`; D-113).
- The other checks (iteration 06, plan/open-items.md OI-1): scripts/font-check.mjs (each fonts.json and its blobs; script lists under fonts/scripts/); scripts/icon-check.mjs (icons/hashes.json and each pack's; icons/meanings.json and D-95's rules within and across tiers; an icon on its way out reported as known, D-98); scripts/contrast-check.mjs (the pairs in scripts/contrast-pairs.json, WCAG 2 ratio, opacity blended in sRGB; a pack's color named in full, `finance.color.gain`, on the core's surfaces; accepted exceptions and planned tokens reported as known); scripts/name-check.mjs (D-55 rules 1, 3 and 5; known breaks in scripts/name-check-known.json, a list that only shrinks). scripts/blob.mjs computes git's blob hash, text as LF. scripts/catalog-check.mjs (iteration 08): the catalog's `<style id="catalog-tokens">` holds only current tokens of the core and each pack, named `--corp-` and the token's name with dots as hyphens (D-109) and equal to the token files per theme; every `var(--…)` names a variable the catalog declares, and outside the token block its own variables are `--catalog-…`; each icon in its `<script id="catalog-icons">` equals its file in icons/; no Google Fonts and every @font-face file in fonts/; data-layer="core" and data-layer="finance" sections; no HTML-parsing call (innerHTML, outerHTML, insertAdjacentHTML, document.write) in its scripts. A change to a token or an icon the catalog draws means writing its new value into the catalog too.
- The script fonts (iteration 07, OI-6): scripts/script-check.mjs (latin equals base, one set of line heights per group, stacks start with Asap); scripts/fetch-script-fonts.mjs `--out <folder> [--cache <folder>]` downloads the listed fonts and takes them from zips (scripts/zip.mjs), and `node scripts/font-check.mjs --files <folder>` checks them by blob. The pull request checks never fetch; .github/workflows/release.yml, "Release", does: at a v* tag `attach` builds and stages every release file (scripts/attach-release.mjs) and uploads it to a draft, and `rebuild` compares it on a fresh runner; a pull request from this repository rehearses both on a throwaway draft, deleted after; a fork's pull request runs a read-only dry run. fetch-script-fonts takes `--save <folder>` for the cache.
- The web outputs (iteration 11, spec.md 4.7 and section 6): scripts/font-tables.mjs reads a font's cmap (formats 4, 12, 14) and fvar; scripts/web-tokens.mjs `--out <folder>` writes the token outputs; scripts/web-fonts.mjs `--out <folder> --files <folder>` writes the font sheets, `unicode-range` from each script font's cmap; scripts/release-files.mjs names, merges and stages the fonts and licences (`stageAll()` checks each font by its list's blob and each licence against HEAD); scripts/rebuild-check.mjs `--tag <tag> --files <folder>` rebuilds and compares a release and guards the names of the highest published release below it. No output carries the tag or a date, so two runs give the same bytes. scripts/proof-check.test.mjs keeps proof/web-outputs.html level with the outputs (only output files linked, only declared `--corp-` variables, no HTML-parsing call); scripts/serve-proof.mjs `[--port <port>]` serves proof/ on 127.0.0.1 only (Host 127.0.0.1 or localhost), GET and HEAD only, inside the folder only (security-relevant, each rule tested).
- A new check: export its function, add it to `checkAll()`, and add tests that the real files pass and that a made-up broken file fails with its message (the pattern in scripts/token-check.test.mjs).
- Not checked by CI: base.tokens.json's literal values (only its references), and whether the files match their source releases: hashes.json and fonts.json are written from the files when they are added, which are compared by hand with the pinned release then (section 7).
- Apps: ATS keeps its pinned copy at design/ (the README's `design/…` paths mean this repository's root), and its build generates its Kotlin theme from the token files. So a renamed or removed token breaks an app's build when it raises its pin, which is why that is MAJOR (section 4).
