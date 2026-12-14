# plan/iterations/11-generators.md

Stage: Build. Status: approved by the owner 2026-12-14 (CLAUDE.md section 1, rule 4), after one gap and four fixes the same day (section 11); drafted 2026-12-14; section 10's decision 1 answered (A), 2 to 5 open. Agent: Claude Code (CLAUDE.md section 6).
Source: intent/intent-cr-06-generators.md (accepted 2026-12-13, c5d2f9f; amended in Design); spec.md 3 rule 3, 4.7, sections 2, 6 and 7 and decisions.md D-108 to D-121 as committed in Design (db25539, 33e0958); decisions.md D-01 to D-121; plan/open-items.md OI-5, OI-19 to OI-21. Branch iter-11-generators from 387c0b4.

## 1. Outcome
intent-cr-06's eight outcomes for the web, in one MINOR release, v1.4.0 (CLAUDE.md section 4: a new output format): generators in Node's built-in modules make, at each v* tag, the web outputs of spec.md 4.7 (each layer's CSS and JSON, the type outputs for Japanese, Simplified Chinese and Tamil) and the six font sheets of section 6 (aliases, combined stacks, `unicode-range` from each script font's cmap); release.yml, renamed "Release", attaches them to a draft release with the script fonts, Asap's eight files and the four licences, after checking all of it; a fresh job rebuilds the tag and compares every file before the owner publishes; immutable releases then lock it. The Component Catalog takes the `--corp-` names. No token, icon or font is added, renamed, removed or changes value: an app that raises its pin sees new release files only, and the first app's build and look are unchanged (fonts/fonts.json and icons/icons.json untouched).

## 2. Refs
- intent-cr-06: sections 2 (outcomes 1 to 8), 5 (constraints), 6 (not in scope), 7 (open questions; 6 answered here, section 4).
- spec.md: section 2 C11; section 3 rule 3; 4.1 (units, D-59); 4.7; section 6; section 7's opening sentence.
- decisions.md: D-51, D-54, D-59, D-96, D-97, D-99, D-100, D-108 to D-121.
- plan/open-items.md OI-5 (web part), OI-19, OI-20, OI-21.
- CLAUDE.md sections 3, 4, 5, 7 and 8.

## 3. Out of scope
- Android's token output and the icons' outputs: the later change request (intent-cr-06 section 6).
- The browser floor (OI-19), metric overrides (OI-20), condensed Tamil's width (OI-21): open items, unchanged here; condensed Tamil is named as a known gap in the release notes.
- A `ranges` field in the font sheets' JSON (D-119 (6)), a file-level `release` field (D-112): MINOR later, shaped by their first user.
- Outputs for v1.0.0 to v1.3.0: not added after the fact; those releases stay changeable (they predate the immutable setting) and carry no outputs.
- Any change in the first app.

## 4. Design decisions and open question 6
- Design (db25539, 33e0958): D-108 to D-121, as spec.md 4.7 and section 6 now state them.
- **Open question 6, answered 2026-12-14 (Build):**
  - (a) One workflow, release.yml, renamed "Release" (the owner's A). At a tag everything is generated and checked before any upload, so a release never holds fonts without outputs. The job names `rehearsal`, `dry-run` and `attach` stay (a renamed required check would block pull requests); if a job is ever renamed, the repository's required checks are read first with `gh api`, with the owner's yes. The leaning is to cache the fonts with `actions/cache`, keyed on the lists' blobs, and pass them to `--cache`, every file checked by blob after it is taken; decided at step 6 once the run times are measured (section 10, decision 3).
  - (b) A new job, `rebuild`, after `attach`, on a fresh runner (the owner's A): a fresh checkout of the tag, the fonts fetched or taken from the cache and checked by blob, the generators run again, every release file downloaded and compared byte for byte, with the exact set of names. The generators run from the tag's checkout only; both jobs use the same pinned Node 26. The release stays a draft until `rebuild` passes; the owner publishes it. At a v* tag, `attach` refuses a release that exists and is not a draft, and stops before uploading.
  - (c) The release is read with `gh release download <tag>`. Fallback for a draft, written now: GitHub's REST reference describes "Get a release by tag name" as returning "a published release", and "List releases" lists drafts for a token with push access; so, if `gh release download` does not find the draft, `rebuild` lists the releases with `gh api repos/{owner}/{repo}/releases`, takes the one whose `tag_name` matches, and downloads each asset with `gh api` on its URL and `Accept: application/octet-stream`. The rehearsal shows which path works; section 11 records it.
  - (d) At a PATCH tag, the previous release is the highest *published* release below the tag by numeric version (`gh release list`; drafts and prereleases left out). If none exists with the same MAJOR and MINOR, the run fails with a message; it skips only when that predecessor carries no outputs. Every file must then equal the predecessor's file of the same name, with the same set of names. Ordering is by number, not date: the tests include v1.10.0 against v1.9.0 and a release published out of date order. No output carries the tag, a date or a build time, the CSS header comments included; a test proves two runs at different tags give identical bytes (revisit if D-112's `release` field is ever added).
  - (e) Immutable releases (the owner's D), plus the rebuild by hand for one tag (`workflow_dispatch` with a tag input; it starts only once the workflow is on main, CLAUDE.md section 7). Looked up 2026-12-14 (the owner's yes; one search, one page): generally available since 2025-10-28; once published, a release's assets and tag cannot change, the tag cannot be deleted or moved, only its title and notes stay editable; drafts stay editable, and GitHub advises draft, attach, then publish; the setting applies to new releases only; the REST release object carries `immutable` (boolean, no description on the page); `gh release verify` and `gh release verify-asset` check a release's attestation (GitHub's documentation pages; the REST reference for releases).

**The release order, at every v* tag:**
1. The owner turns on immutable releases in the repository's settings, once, before the first release that carries outputs.
2. The owner pushes the signed tag.
3. `attach` generates and checks everything, then uploads to a draft release (made if none exists; a published one is refused).
4. `rebuild` passes on a fresh runner.
5. The owner publishes the draft with its notes.
6. The immutable check: `gh api repos/{owner}/{repo}/releases/tags/<tag> --jq .immutable` prints `true`, and `gh release verify <tag>` passes. The gh versions on the runner and on the owner's machine are recorded in section 11; where `gh release verify` is missing, the `immutable` field is checked alone.

**Recovery:**
- `rebuild` fails: the release stays a draft and unpublished; nothing is automatic. The owner decides about the tag: a new PATCH tag, or deleting the unpublished tag (still unprotected, since only a published immutable release protects its tag).
- A published release with a fault stays as it is (it cannot be changed) and is replaced by the next PATCH release, whose notes explain the fault. A published tag name is final.
- The rehearsal's draft is never published: a published release would be locked with its tag. It is deleted at the end of its run, passed or failed, as today.

## 5. Files
New:
- scripts/font-tables.mjs: reads a TTF or OTF file's table directory, its `cmap` (formats 4 and 12 for the characters, format 14 for the variation selectors; other formats reported, not guessed) and `fvar` (each axis's tag, minimum and maximum); returns the code points, the selectors format 14 lists, and the axes. A variation selector counts as held if format 14 lists it, since formats 4 and 12 need not; without this, a Japanese name with a variation selector could split between fonts. Built-in modules only.
- scripts/web-tokens.mjs: the layer generator (`corp-<layer>.css`, `corp-<layer>-light.json`, `-dark.json`, `-base.json`) and the type generator (`corp-core-type-<script>.css` and `.json`), from `collect()` and `readPacks()` in scripts/token-check.mjs; references resolved; rgba colors; px and rem by role; `shadow.card` as layers; deprecated tokens and family tokens left out. Its platform-neutral parts (reading a layer, resolving references) are exported under neutral names; the Android change request moves them to a shared module if it reuses them (section 10, decision 1).
- scripts/web-fonts.mjs: the font sheet generator (`corp-core-fonts-asap-<script>.css` and `.json`): aliases, the combined stacks and the Chinese-first copy of all 16 family variables, faces from the lists with `fvar` ranges, `unicode-range` from cmap ∩ spec.md section 6's block table plus the joining characters, the opening comment, the licence field; the block table held in one exported constant.
- scripts/release-files.mjs: the release-name rule (`[` and `,` to `.`, `]` dropped), the licence names (`OFL-` plus the typeface), the merge by blob, the uniqueness check over fonts and licences (37 names today), and `stageAll()`, which stages fonts, Asap, licences and outputs into one folder and checks every file before anything is uploaded; on a bad file it throws, and the upload is never called.
- scripts/rebuild-check.mjs: downloads a release (with section 4 (c)'s fallback), rebuilds from the checkout, compares every file and the set of names, finds the PATCH predecessor (section 4 (d)), and prints each file that differs.
- Tests, one file each: scripts/font-tables.test.mjs, web-tokens.test.mjs, web-fonts.test.mjs, release-files.test.mjs, rebuild-check.test.mjs. The pull request checks never fetch: Asap's files in fonts/ and made-up inputs only; the script fonts' real ranges are made in the release workflow.
- The browser proof page (where it lives, section 10, decision 2).

Changed:
- scripts/attach-release.mjs: stages through `stageAll()`; at a v* tag refuses a release that exists and is not a draft; its asset listing covers every staged file.
- scripts/attach-release.test.mjs, scripts/fetch-script-fonts.test.mjs: the new cases (a published release refused, the full staged list).
- .github/workflows/release.yml: name "Release"; trigger paths gain the generators, their scripts, tokens/ and fonts/; the cache; `attach` stages and checks all, then uploads; the new `rebuild` job (needs `attach`) and its `workflow_dispatch` input; the rehearsal runs the rebuild against its throwaway draft before deleting it, and keeps the staged files as a workflow artifact (`actions/upload-artifact`) for the browser proof; the fork's `dry-run` stages all without uploading.
- catalog/component-catalog.html: every token variable renamed to `--corp-…`, its six own variables to `--catalog-…` (D-109); values unchanged.
- scripts/catalog-check.mjs and its test: token variables named `--corp-…`; the new rule that every `var(--…)` names a variable the catalog defines (D-109), test first.
- README.md: where a web app finds the outputs and how to take them (link the latin sheet always, the others for its scripts; the release's file list; licences); the line-heights-by-tag rule; the release order and the immutable check; the known gaps (C11).
- CLAUDE.md: section 3 (the generators and the release's files), section 7 (the release order, immutable releases), section 8 (the new scripts and tests); each wording shown first.
- spec.md 4.7: "Planned" removed for the web outputs once they exist (asked first).
- decisions.md: none expected; a Build choice that turns out to be a decision takes D-122.
- This file.
- After the merge, in the merge record: plan/open-items.md OI-5's web part done (the item stays open for Android and the icons); this file's status.

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one signed commit per step with the owner's yes. Every new check is written test first (CLAUDE.md section 1, rule 5), its failing run shown.
1. This file.
2. scripts/font-tables.mjs and its tests, on Asap's two variable files and one static file: the cmap's code points (formats 4 and 12 checked against each other where a file has both), `fvar`'s `wght` and `wdth` ranges; a made-up format 14 table, whose listed selectors count as held; a made-up broken file fails with its message.
3. scripts/web-tokens.mjs and its tests: the real files generate; made-up inputs show a reference, an alpha, a rem size (rem × 16 equals px exactly, no trailing zeros), `shadow.card`'s layers, a deprecated token left out, a family token left out; the selectors of spec.md 4.7; theme-independent values only in the plain `:root` block; two runs at different tags give identical bytes.
4. scripts/web-fonts.mjs and scripts/release-files.mjs with their tests: the alias rule; the stacks against the script files; the Chinese sheet's 16 variables; every alias with a face; every `src` a release file and `url()` only; the JSON's real names; ranges as cmap ∩ the table on Asap and on made-up cmaps; the release-name rule on every listed file; the 37 unique names; the licences merged by blob; a failing case uploads nothing (`stageAll()` throws on a bad file, and a stand-in upload is never called).
5. The catalog's rename and catalog-check's `var()` rule, test first: the rule written, run against today's catalog (it passes: every name is defined), then a made-up miss fails; the rename done; catalog-check green.
6. The release path: scripts/rebuild-check.mjs and its tests (the comparison, the PATCH predecessor with v1.10.0 against v1.9.0 and an out-of-order date, a missing predecessor failing, one without outputs skipped); attach-release's staging and refusal; release.yml. The rehearsal runs only on a pull request (CLAUDE.md section 7): it runs when the owner pushes the branch and opens the pull request, as a draft, at this step. That draft pull request is the iteration's own, marked ready for review at step 9. Its run, the path (c) used, the run time with and without the cache, the range sizes, how many variation selectors Glow Sans's format 14 lists, and the release's added size are recorded in section 11.
7. Documents: README.md, CLAUDE.md sections 3, 7 and 8, spec.md 4.7's "Planned"; each edit of spec.md shown and asked first.
8. Test: the checks and the proof of section 9, with the real output; the browser proof page opened by the owner in Chrome, Firefox and Safari against the rehearsal's files, the network panel's result recorded. The rehearsal's draft is deleted at the end of its run, so the owner takes the files from its workflow artifact (`gh run download <run id>`, or the run's page), into a folder beside the proof page.
9. Deploy: review against intent-cr-06, spec.md and this file, findings by severity; the pull request and v1.4.0's release notes drafted (the outputs, the release order, condensed Tamil and C11's limits). The owner turns on immutable releases, merges, tags; `attach` and `rebuild` run; the owner publishes; the immutable check is run and recorded. After the merge: the merge record in a second small pull request.

## 7. Stubs
None.

## 8. Risks
1. **The CJK fonts' cmap.** Glow Sans's files are OTF with CFF outlines and large cmaps; they are read only in the release workflow, never in the pull request checks. Mitigation: the reader is tested on Asap and made-up tables for formats 4, 12 and 14; the rehearsal reads all 25 script fonts before any tag and records how many variation selectors Glow Sans's format 14 lists.
2. **Browsers and `unicode-range`.** The standard is lazy per character; old reports show eager downloads (D-119). Mitigation: the browser proof page (a Japanese span in English text, a stressed Cyrillic word, a Japanese name with a variation selector, a ZWJ emoji sequence and ❤️), recorded as proof; D-119's fallback if a joining character pulls in a script font.
3. **A draft not found by its tag.** Mitigation: section 4 (c)'s fallback, written now and shown in the rehearsal.
4. **Output that differs between runs** (key order, a platform line end, a locale-dependent number format). Mitigation: the rebuild job on a fresh runner; the test of two runs at different tags; numbers written by one function, keys in token-file order.
5. **The cache.** A cached file could be stale or replaced. Mitigation: every file is checked by git blob after it is taken from the cache, as after a download.
6. **The immutable setting forgotten.** Then the first release with outputs stays changeable. Mitigation: it is step 9's first owner step and the release order's step 1; the immutable check after publishing shows `false` if it was missed, and the next release is the remedy (section 4, recovery).
7. **A missed rename in the catalog.** Mitigation: catalog-check's `var()` rule (D-109).
8. **The first app.** It compares fonts/fonts.json and icons/icons.json exactly; neither changes. Release files are added only.

## 9. Proof
- `node --test "scripts/*.test.mjs"` green after every step (99 tests today; each new test listed at its step); each new check's failing run shown first.
- Each command prints its "ok"; catalog-check's `var()` rule fails on a made-up miss.
- A failing case uploads nothing: the unit test of step 4 (`stageAll()` throws on a bad file; a stand-in upload is never called).
- The rehearsal's run (section 11): every file staged and checked before the upload; `rebuild` passes against the throwaway draft; the draft deleted; the staged files kept as a workflow artifact.
- The browser proof page's result in three browsers (section 11).
- `git diff 387c0b4 --stat -- tokens/ icons/ fonts/` shows nothing: no token, icon or font file changed.
- Every link and anchor in changed documents resolves; tables of contents unaffected or updated.
- `git diff --check` clean; CR and LF counts equal in every changed file; no whole-file change except the new ones.
- After the release: the immutable check's output and the gh versions (section 11).

## 10. Decisions needed from you
0. This file.
1. **The generators' layout** (Build): one file per output kind as section 5 lists (web-tokens, web-fonts, release-files, rebuild-check), or one web generator file. Answered 2026-12-14 (the owner's A): one file per kind of output, as section 5 lists. web-tokens.mjs exports its platform-neutral parts (reading a layer, resolving references) under neutral names; the Android change request moves them to a shared module if it reuses them.
2. **Where the browser proof page lives** (Build): committed in the repository (for example a proof/ folder, checked by no test) or kept outside it with its result recorded here. Asked after approval.
3. **The cache** (Build): with `actions/cache` keyed on the lists' blobs (leaning), or a download each run; decided when the times are measured at step 6.
4. **The release**: v1.4.0, MINOR (a new output format; no source file changes). Confirmed at step 9.
5. At step 7: the wording of README.md, CLAUDE.md sections 3, 7 and 8, and spec.md 4.7, each shown before it is written.

## 11. Status and notes
- 2026-12-14: Design committed (db25539, 33e0958); open question 6 answered (section 4). This file drafted.
- 2026-12-14: after the owner's read, one gap and four fixes: cmap format 14 read for the variation selectors (section 5, step 2, step 6, risk 1); "a failing case uploads nothing" proved in step 4's unit test, not the rehearsal (section 5, step 4, section 9); step 8 says the owner takes the rehearsal's files from its workflow artifact; section 4 (a)'s cache a leaning decided at step 6; step 6 names the draft pull request as the iteration's own, ready at step 9.
- 2026-12-14: approved; step 1 committed (c9f171e, the owner's yes). Decision 1 answered (A, with the neutral exports in web-tokens.mjs). Step 2, test first: scripts/font-tables.test.mjs written (seven tests); run before the module existed: 100 tests, 99 pass, 1 fail (ERR_MODULE_NOT_FOUND for scripts/font-tables.mjs). scripts/font-tables.mjs written (the table directory; cmap formats 4, 12 and 14; fvar; a command): 106 of 106 pass. On Asap's files: every one holds cmap format 4 only (no format 12 or 14), 650 characters in the two variable files and 651 in each Asap Condensed file; U+202F not held; the variable files' axes wdth 75..125 and wght 100..900; the static files none. So format 12, format 14 and the agreement of 4 with 12 are shown on the made-up font only; the real CJK files meet them first in the rehearsal (step 6). Not cross-checked against a second font tool.
- 2026-12-14: step 2 committed (ba7e1f0, the owner's yes; the owner's own run 106 of 106, and Asap's format 4 found to use the glyph-array path in 39 of 101 segments). Step 2 follow-up, the owner's optional tests in a commit of their own: format 4's glyph-array path on a made-up segment (a glyph-0 entry left out, delta added to non-zero entries only); a truncated format 12 and format 14 table; a format 12 group past U+10FFFF. All passed at once (108 of 108): no fault found, section 12 unchanged. Shown failing on a scratchpad copy of the reader with delta added to glyph 0 as well: the new test failed, the other eight passed, so Asap's real files alone do not catch that fault.
- 2026-12-14: step 2 follow-up committed (7b3f4dd, the owner's yes). Step 3, test first: scripts/web-tokens.test.mjs written (twelve tests); run before the module existed: the file failed with ERR_MODULE_NOT_FOUND for scripts/web-tokens.mjs. scripts/web-tokens.mjs written: 120 of 120 pass. Outputs from the real files: 14 files, 37,871 bytes in all (corp-core.css 11,842; corp-finance.css 1,429; the three type CSS files 809 to 911). `bar.line-height` (the dark bar's line, 3 px) stays px, since the rule is by role (type.*). Five faults put into a scratchpad copy of the generator, one at a time, each failed at least one test: deprecated tokens kept (2 tests), family tokens kept and rem for every dimension (both make the generator throw, failing the file), an alpha with a trailing zero (3 tests), the system's dark block on plain `:root` (1 test). Not built yet: keeping a name that has appeared in a released output once it is deprecated, marked (D-115); no name has been released in an output, so every deprecated token is left out today; the first deprecation of a released name needs the list of released names and the form of the mark (section 12, finding 1).

## 12. Findings
1. Low (step 3). D-115 keeps a released name, marked deprecated, until the MAJOR release that removes it; the generator cannot do that yet: it has no list of the names released in outputs, and spec.md 4.7 does not say how a CSS variable or a JSON entry is marked deprecated. Harmless until a name that has appeared in a released output is deprecated (none has: v1.4.0 is the first release with outputs). For the owner: settle it now (a released-names list and the mark's form, a Design point) or record it as an open item for the first such deprecation.
