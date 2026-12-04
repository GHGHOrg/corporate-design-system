# plan/iterations/06-checks-and-hashes.md

Stage: Build. Status: Done 2026-12-04: pull request #9 merged into main as 4dc4fcc (merge commit 4dc4fcc4e44de366a3b99dfc9d3570bf433b6aea), approved by msfsgh. No release (intent-cr-01 section 2). Agent: Claude Code (CLAUDE.md section 6).
Source: intent/intent-cr-01-checks-and-hashes.md (accepted 2026-12-04); plan/open-items.md OI-1; spec.md v2 as on main at a32a642, with D-98's two lines; decisions.md D-01 to D-98; CLAUDE.md as on main at a32a642. Branch iter-06-checks-and-hashes from a32a642.

## 1. Outcome
OI-1 done: CI checks the fonts, the icons, contrast and token names, each with tests that the real files pass and a made-up broken file fails with its message; `icons/hashes.json` and the core's meanings file exist; two findings recorded for OI-4 and D-83. No token, icon or font file changes; no release (intent section 2).

## 2. Refs
- intent/intent-cr-01-checks-and-hashes.md: sections 2, 5 and 7 (answers 1 to 5).
- spec.md: section 3 rule 6; 4.1 (ready for Figma, points 1, 3, 5); 5 (hashes); 5.1 (records, checks); 6; section 9 points 6 and 8.
- decisions.md: D-55, D-57, D-63, D-80, D-82, D-83, D-84, D-85, D-89, D-90, D-95, D-98; the contrast check for D-07 and D-08.
- CLAUDE.md sections 5, 7 and 8 (the checks' pattern; blobs; line endings).

## 3. Out of scope
- Any change to a token, icon or font file, to icons.json or fonts.json (intent section 6).
- Fixing what the checks or findings find: that goes to OI-4, on the known lists.
- The icons' system names and the core list's new fields in icons.json (OI-9); the outputs (OI-5).

## 4. Design decisions
- D-98 (2026-12-04, the owner's A and A): the `leaving` status for the six first-app icons; the contrast pairs in scripts/contrast-pairs.json. spec.md section 3 rule 6 and 5.1, Records.
- Answers recorded in the intent, not design decisions: one iteration (question 1); the Android look done once in ATS (question 4); the name check's known list (question 5).

## 5. Files
- scripts/blob.mjs: `gitBlob(bytes)`, git's blob hash in Node (SHA-1 of `blob <size>\0` + content); text files hashed with CRLF turned to LF, as git stores them (.gitattributes: `* text=auto`, `*.ttf binary`).
- scripts/font-check.mjs and font-check.test.mjs: every file fonts.json lists exists and matches its `gitBlob`; no .ttf in fonts/ is unlisted; OFL-asap.txt is present.
- icons/hashes.json (D-84): every file under icons/ (24 SVGs, LICENSE-lucide) with its git blob.
- icons/meanings.json (D-90, D-95, D-98): one entry per icon in icons.json: `file`, `meaning`, `use` (system wording, no app's), `mirror`, `source` and `release`, and `leaving` for the six.
- scripts/icon-check.mjs and icon-check.test.mjs: the hashes; the meanings file against icons.json (the same icons); D-95's rules over the core and every `icons/<pack>/` (none today; shown with made-up packs in the tests).
- scripts/contrast-pairs.json and scripts/contrast-check.mjs, contrast-check.test.mjs: WCAG 2 relative luminance; a pair's foreground composited at its opacity over its background; colours read from the token files by name.
- scripts/name-check.mjs, name-check.test.mjs and its known list (in the check's data file): D-55 rules 1, 3 and 5.
- .github/workflows/check.yml: the step "Token checks" renamed "Checks"; it already runs every `scripts/*.test.mjs`.
- CLAUDE.md section 8: the new checks listed, as section 8 describes token-check today (the owner's yes asked at that step).
- This file (findings in section 12).

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one commit per step with the owner's yes.
1. The intent, D-98, spec.md's two lines and this file.
2. scripts/blob.mjs and the font check.
3. `icons/hashes.json` and the hash part of the icon check.
4. `icons/meanings.json` and D-95's rules in the icon check (questions 1 and 2 of section 10 asked here).
5. The contrast check and scripts/contrast-pairs.json: decisions.md's 54 pairs by token name, `link` on `page`, `card` and `float`, both focus rings (planned tokens: their pairs listed, skipped until OI-4 adds the tokens, and reported as skipped), the chart message at 0.89 and the chart context at 0.75 for `data-1` to `data-7` (`slice-*` today).
6. The name check and its known list.
7. The workflow step's name and CLAUDE.md section 8.
8. Finding: the Component Catalog read against spec.md v2; the differences listed in section 12, as input to OI-4.
9. Finding: the Android look in ATS (the owner's yes before reading or working outside this repository); the result in section 12.
10. Review against the intent and spec.md; findings by severity; the pull request drafted.

## 7. Stubs
None. Pairs for tokens that do not exist yet (`focus-inverse`) are listed and reported as skipped, not stubbed.

## 8. Risks
1. **Line endings change a text file's hash.** The working copy is CRLF, git stores LF. Mitigation: hash text as LF, as `git hash-object` does here; each hash in hashes.json compared once with `git hash-object` at step 3.
2. **Figma's name normalisation is not documented** (D-55, rule 3). Mitigation: the check normalises by lowercasing and treating `.`, `/`, `-`, `_` and spaces as one separator; stricter than Figma, if anything.
3. **Contrast with alpha.** `press`, `scrim` and the chart opacities blend over a surface. Mitigation: alpha compositing in sRGB before luminance, as browsers draw; the 0.89 and 0.75 values recomputed and compared with D-80 and D-82.
4. **decisions.md's table names hex values, not tokens.** Mitigation: each pair mapped to its tokens by value at step 5, and any pair that maps to no token listed in the report.
5. **The checks slow down.** Mitigation: Node only, no network; the run time shown at each step (today about 0.2 s).

## 9. Proof
- `node --test "scripts/*.test.mjs"` green, with a test per check that the real files pass and a made-up broken file fails with its message.
- Each blob in hashes.json and fonts.json equal to `git hash-object` of its file.
- 0.89 and 0.75 reproduced by the contrast check.
- CI green on the pull request; `git diff --check` clean; line endings kept.

## 10. Decisions needed from you
0. This file.
1. At step 4: which D-95 fields the 24 core icons must have now (all, or `file`, `meaning`, `use`, `mirror`, `source`, `release` now and the rest at OI-9). Answered 2026-12-04 (the owner's A): those six now, with `leaving` for the six first-app icons; the fallback reason only for a non-Lucide icon, the deprecation only when deprecated; system name, market review date, approver and the release that added it become required at OI-9.
2. At step 4: the market review (D-92) of the 24 core icons, never run: run it now, or record it as not yet run for each and report it as known. Answered 2026-12-04 (the owner's A): run now in step 4, the result shown to the owner as a table and approved; a concern goes to OI-4 as a finding, no icon is removed here.

## 11. Status and notes
- 2026-12-04: branch iter-06-checks-and-hashes created from a32a642 (the owner's yes). Intent accepted after questions 1 to 5; D-98 and spec.md's two lines written (the owner's yes); spec.md's header names D-01 to D-98 (the owner's yes). This plan approved (the owner's "yes to all").
- Step 1 committed 2026-12-04, signed, the owner's "commit step 1": ca15d6c; checks 9 of 9.
- The owner asked (2026-12-04) to go on through the steps until a commit is needed, with separate commit details for each step: each green step is held as a tree (`git write-tree`) with its message in the scratchpad, and committed in order, one signed commit per step, with the owner's yes.
- Step 2 complete: scripts/blob.mjs (git's blob hash, CRLF text hashed as LF), scripts/font-check.mjs (listed files and their blobs, unlisted font files, the licence; script lists under fonts/scripts/ too) and its tests. Checks 16 of 16; `font-check: ok`.
- Step 3 complete: `icons/hashes.json` (LICENSE-lucide and the 24 SVGs; each blob equal to `git hash-object`, 25 of 25), scripts/icon-check.mjs (listed files and their blobs, files left out; each pack folder with its own hashes.json checked apart) and its tests. Checks 22 of 22; `icon-check: ok`.
- Step 4 complete: the market review (D-92) of the 24 core icons, run 2026-12-04 and approved by the owner after two web searches (the owner's "look up": Japan's maru and batsu; the check mark as "wrong" in Sweden and Finland, anecdotal) and a render (Core Icon Meanings, claude.ai artifact, private, not in the repository): all pass, x and check with notes. Finding for OI-4: a finished step always shows its text, since a check alone can read as wrong in Japan, Sweden and Finland. `icons/meanings.json`: the 24 records (meaning, use, mirror, source, release, market review; `leaving` for the six, D-98). scripts/icon-check.mjs gains D-95's rules: required fields, the fallback reason, deprecation, leaving; one meaning and one icon per tier; the core's records against icons.json; across tiers a pack icon the core holds (unless leaving for that pack), meaning and icon clashes, a missing replacement; the six reported as known on every run. Checks 29 of 29; `icon-check: ok` with 6 known items.
- Step 5 complete: scripts/contrast-pairs.json (29 entries, 118 measured pairs: decisions.md's table by token name; `link` measured as `accent` until OI-4; both focus rings, `focus-inverse` skipped until OI-4; the chart message at 0.89 and the context at 0.75; added: `error`, `field-line`, chips, checkboxes and slice labels) and scripts/contrast-check.mjs (WCAG 2 ratio, alpha blended in sRGB) with its tests. All 118 pass; known: the light pill (D-10, 1.96:1) and six skipped `focus-inverse` pairs. The values match decisions.md, D-57, D-80 and D-82, and 0.89 and 0.75 are confirmed as the lowest opacities that pass; decisions.md's record differs by rounding in two places (dark `text` on `page` 14.5647, recorded 14.57; dark `bar-selected` on `bar` 10.6053, recorded 10.60), a note for the record, not a failure. A test expectation I first wrote as 14.57 was corrected to the exact value. Checks 39 of 39.
- Step 6 complete: scripts/name-check.mjs (D-55 rules 1, 3 and 5, per collection as Figma will hold them: the core's colours and base, each pack, each folder of modes such as tokens/motion/) with its tests, and scripts/name-check-known.json, empty: today's 180 names break none of the rules. Note for the record: D-55 says 228 names were checked on 2026-12-03; the files hold 180 distinct names (48 light, 48 dark, 132 base), so the earlier count was made another way. Checks 47 of 47; `name-check: ok`.
- Step 7 complete: .github/workflows/check.yml's step named "Checks" and its header naming the five checks; CLAUDE.md section 8 describes the new checks, the command form and what CI still does not check (the owner's yes). Checks 47 of 47.
- Step 8 complete: catalog/component-catalog.html read against spec.md v2 and the token files; findings in section 12 (no file changed but this one). Checks 47 of 47.
- Steps 2 to 8 committed 2026-12-04 from their held trees, in order, signed, the owner's "commit": 73e6b2a, e34b6d2, 7b2a1b8, 6b53fa8, 7bd0068, d2d03e8, 965cfc2; checks 47 of 47. Not pushed by Claude Code.
- Step 9 complete: the Android look (the owner's B, then A: no change in ATS; a screenshot of ATS Dev, measured). The stroke scales: 4.24 px at 20 dp against 4.25 expected, 5.01 px at 24 dp against 5.10. Section 12. Checks 47 of 47.
- Step 10 complete: the review in section 12, four findings (none High). Finding 1 fixed with the owner's yes: spec.md section 3 rule 6, 4.1, 5, 5.1, C5, C10 and section 9 points 6, 7 and 8 name the built checks and the Android result. plan/open-items.md OI-1 set done (the owner's yes), true on main once the pull request merges. Checks 47 of 47.
- Steps 9 and 10 committed 2026-12-04 from their held trees, signed, the owner's "commit": c435f49, 903f2fc.
- 2026-12-04: branch pushed once by Claude Code at the owner's "push once"; pull request #9 created by Claude Code with msfsgh as reviewer. CI on #9: checks (47 of 47 on ubuntu-26.04, Node 26.13.1, so the LF blob hashes hold on Linux), Analyze (actions), Analyze (javascript-typescript) and CodeQL all pass. Approved by msfsgh; merged by the owner at 15:07 UTC as 4dc4fcc. OI-1 done on main.

## 12. Findings
**The Component Catalog against spec.md v2** (step 8, 2026-12-04; input to OI-4, which redraws the catalog). The sizes the catalog draws match the base tokens (buttons, fields, chips' height, checkbox, radio, rows, card, band height, bar, dialog, menu, both date pickers; disabled 0.38, pressed 0.1), and its colours match the theme files. Where it differs:
1. Medium. **The icons are drawn from memory**, not from icons/lucide/ (the catalog's own note says so): old names (`pie-chart`, `more-horizontal`, `circle-alert`) and an older settings drawing than Lucide 1.72.0's. Redraw from the release files and the core's meanings.
2. Medium. **The first app's wording and one platform's terms**: the lot picker, the Cash list, ticker, portfolio, "ATS", the New York note, Sunday first "as in the US" (spec.md 7.6: the week's first day is the app's or locale's choice), "TalkBack" (spec.md: assistive technology). spec.md rule 13 and C1.
3. Medium. **Old token names**: `--gold`, `--accent`, "Gold fills only the one main action"; becomes `main-action`, `link`, `data-*` (D-56, D-57, D-76).
4. Medium. **Not drawn**: the rail (7.7), the focus ring and hover (4.5), links (D-57), notice banner, warning line, done heading, progress row, settings row, nothing to enter, report list, combined review, wizard step (7.4, 7.5), the choice layer and the date picker beside its field on wide screens (7.6), the donut, price state, comparison table and unavailable item (7.8, 4.5), derived and original values (7.2), the summary card's outline button (7.1), and every chart (7.9).
5. Low. **The title band's icon slot is 40** (`.band .ico`); spec.md 7.5 makes band icons icon buttons, `space.touch` (48) square.
6. Low. **`chip.gap` means two things**: the catalog uses 6 between a chip's check and its label and 8 between chips; spec.md 7.3 says `chip.gap` (6) is between chips.
7. Low. **The checkbox's check mark is drawn at stroke 3** in its 14 box (1.75 as drawn), not `icon.stroke` scaled (2 × 14 / 24 = 1.17, D-83). Either the mark is not an icon and gets its own token, or it follows D-83.
8. Low. **Sizes with no token**: the dense checkbox's label gap (8; `row.control-gap` is 12), its mark (12), the in-screen tab line's width (56).
**The stroke on Android** (step 9, 2026-12-04, the owner's B then A; D-83). Read in ATS (E:\GHRepo\ATSAssetSys at e00d07b, read only, nothing changed there): every icon is drawn by `AtsIcon` (ui/theme/Icons.kt) through `painterResource` with only a size, and each drawable is a 24 × 24 viewport at `strokeWidth="2"`. Seen on the owner's phone in the development app ATS Dev (density 408, 2.55 px per dp), one screenshot by `adb shell screencap` and `adb pull` (each command with the owner's yes; the first try came out black, the second held the screen; the copy on the phone removed; the file kept in the session's scratchpad only, SHA-256 4BCFBC44…04BA668, since it shows test data). Measured with a Node script (zlib, no packages), the ink coverage across rows through a 45° arm:

| Icon | Size | Measured stroke | If it scales | If it did not |
|---|---|---|---|---|
| chevron-left in the band (`icon-band` on `band`) | 24 dp | 5.01 px | 5.10 px (2 dp) | 5.10 px |
| chevron-right in a row (`icon-chevron` on `card`) | 20 dp | 4.24 px | 4.25 px (1.67 dp) | 5.10 px |

The ratio is 0.846 (0.833 if it scales, 1.000 if not); the glyphs measure 35 and 29 px tall against 35.7 and 29.8 expected. **D-83 holds on Android**: the stroke scales with the icon. 16 dp was not measured (no 16 dp icon on that screen); it follows from the same code path. The lasting guard is OI-5's text check of each generated drawable.

9. Low, in spec.md itself. **C5 and section 9 point 7 are out of date**: they say the catalog draws icons at stroke 1.75, but it draws them at 2 in a 24 view box, so the stroke already scales with the icon (D-83); only the checkbox mark differs (finding 7). Correct when spec.md is next edited (the owner's yes), or at OI-4.

**Review against the intent and spec.md** (step 10, 2026-12-04). intent-cr-01 section 2:
- Outcome 1, met: CI fails when a font file differs from fonts.json, an icon or licence file from `icons/hashes.json`, a contrast pair drops below its minimum, or a token name breaks D-55; each check's tests show the real files passing and a made-up broken file failing with its message (47 tests).
- Outcome 2, met: `icons/hashes.json` and `icons/meanings.json` exist; D-95's rules run, the pack rules proven on made-up packs.
- Outcome 3, met: the catalog findings (nine) and the Android look (24 and 20 dp measured; 16 dp follows from the same code path, not measured).
- Outcome 4, met: no token, icon or font file and neither list changed (`git diff a32a642` on tokens/, fonts/, icons/icons.json, icons/lucide/ and the licence is empty); no release.
- Constraints: Node's built-in modules only; nothing fetched by a check; blobs computed in Node; the checks take 0.39 s (0.2 s before).

Findings, by severity (none High):
1. Medium, fixed in step 10 (the owner's yes). **spec.md still called the built parts planned**: section 3 rule 6, 4.1 (the Figma name rules' check), 5 (hashes), 5.1's opening line and section 9 point 8 say "planned, OI-1"; C10 and section 9 point 6 still name Android's stroke scaling as unverified; C5 and section 9 point 7 (catalog finding 9). An edit of spec.md, with the owner's yes.
2. Low. **CI runs the tests, not the commands**, so the known items (the six icons on their way out, the light pill, the skipped `focus-inverse` pairs) appear in CI's log only as passing tests, not as lines. The tests assert each of them; a step that prints them is optional.
3. Low. **Two notes for decisions.md's records**: the contrast table's rounding (14.57 and 10.60 against 14.5647 and 10.6053) and D-55's "228 names" against 180. Left as written; this file holds the correction.
4. Low, handled in step 10 (the owner's yes). **plan/open-items.md OI-1** is set done in this branch, so it is true on main when the pull request merges; the pull request and its merge commit are named in this file's merge record.
