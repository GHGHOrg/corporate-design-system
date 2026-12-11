# plan/iterations/08-core-pack-and-brand.md

Stage: Build. Status: approved by the owner 2026-12-11; in progress, step 7. Agent: Claude Code (CLAUDE.md section 6).
Source: intent/intent-cr-03-core-pack-and-brand.md (accepted 2026-12-05, amended and accepted again 2026-12-11); plan/open-items.md OI-4 (and OI-9, OI-10 as amended); spec.md v2 as on this branch at 5a752f0; decisions.md D-01 to D-102; plan/iterations/06-checks-and-hashes.md section 12 (the nine catalog findings); plan/spikes/ten-year-picture.md section 8.1 (a8a3591, kept in view, not built). Branch iter-08-core-pack-and-brand from 3ad0a1f.

## 1. Outcome
intent-cr-03's nine outcomes in one MINOR release, v1.2.0 (CLAUDE.md section 4): the finance pack in tokens/finance/ (D-52, D-102); the role names `main-action`, `on-main-action`, `link`, `data-1` to `data-7` and `opacity.unavailable`, every old name kept with its own literal value and marked `$deprecated` (D-54, D-56 to D-58, D-76, D-102); the web and large-screen tokens (D-60 to D-63); the spec-only values as tokens (C4); app-neutral descriptions; checks that keep the promise; the Component Catalog redrawn as one file; spec.md and README.md brought level. No value changes: an app that raises its pin from v1.1.2 builds and looks the same.

## 2. Refs
- intent-cr-03: sections 2 (outcomes 1 to 9), 5 (constraints), 7 (open questions 4 and 6 answered).
- spec.md: C1, C2, C4, C5; section 3 rules 5, 6, 12 and the finance pack rule; 4.1 to 4.5; 7.2, 7.5, 7.7, 7.8; section 9 points 1 to 4, 7, 14 and 15.
- decisions.md: D-52 to D-58, D-60 to D-63, D-75, D-76, D-83, D-98, D-102.
- plan/open-items.md: OI-4's four compatibility conditions (a) to (d); OI-9's removal list.
- CLAUDE.md sections 4, 5, 7 and 8.

## 3. Out of scope
- Removing any deprecated name (OI-9); the brand palette (OI-10); outputs (OI-5); motion, charts' `chart.*` and highlights (OI-7); Figma (OI-8).
- What the spike leaves to later change requests (its section 8.3): pack models and their check, locks and the core minimum, the endorsement slot, a spacing scale and density modes, a pack's narrowing, house-of-brands styling, typeface sets. Kept in view only: the finance pack will need a model before its brand enters (S36, L52); status colours join a locked core minimum (spec.md section 9 point 15); packs may later narrow corners, motion, variants and layouts (S45, S50).
- The optional check that every `$deprecated` token is on OI-9's list (D-102 (6)): a later change request.

## 4. Design decisions
- D-102 (2026-12-11): what moves to the finance pack, the summary card, the donut split, `opacity.unavailable`, rule 5 split, the brand tiers. spec.md edits with the owner's yes (5a752f0).
- Open question 6 (Build, 2026-12-11, the owner's A): the catalog stays one file, redrawn in place, the finance pack's parts in their own marked section so it can be lifted out when packs and models arrive (spike 8.3); Asap loaded from this repository's fonts/, never from Google (rule 3); neutral sample text only (rule 13, intent outcome 5).

## 5. Files
- scripts/token-check.mjs and its tests: the checks run on every pack with the core (light and dark hold the same tokens; references resolve, a pack's into the core); the core never refers to a pack; a new check of D-54: each `$deprecated` text reads "Use {name}. Removed in v2.0.0.", its replacement exists with the same type and an equal value (`opacity.pressed` against `press`'s alpha, D-58).
- scripts/contrast-pairs.json: pairs under the new names (`data-*`, `link`, `focus-inverse`, the finance pack's gain and loss); the "planned" entries become measured.
- tokens/finance/color.light.tokens.json, color.dark.tokens.json, base.tokens.json: `finance.color.gain`, `loss`, `gain-on-summary`, `loss-on-summary`, `cash` (a reference to `{color.data-7}`); `finance.field.ratio-width`; `finance.donut.size`, `ring`, `swatch`, `gap-degrees`; `finance.donut.label-threshold` (0.05).
- tokens/color.light.tokens.json, color.dark.tokens.json, base.tokens.json: the new names, the deprecations, the web and large-screen tokens, the spec-only values, neutral `$description`s.
- icons/finance/: wallet, briefcase and chart-pie copied byte for byte from icons/lucide/, with the pack's records (hashes, meanings; D-85, D-95, D-98); the core's records keep `leaving` until OI-9.
- icons/icons.json: neutral "use" texts; `file`, `drawable` and `drawingName` unchanged (condition (c)).
- catalog/component-catalog.html: redrawn.
- spec.md (the built parts lose "planned"; C1, C4, C5; section 9 points 1 to 4 and 7), README.md, plan/open-items.md (OI-4 done), CLAUDE.md sections 3 and 8 (the owner's yes at that step); the v1.2.0 release notes drafted in section 12; this file.

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one signed commit per step with the owner's yes. A fix writes its failing check first (CLAUDE.md section 1, rule 5).
1. This file.
2. The checks first: the pack and deprecation checks with tests that a made-up broken file fails with its message; on the real files they pass (no pack, no deprecation yet).
3. The core's renames: `main-action`, `on-main-action`, `link`, `data-1` to `data-7`, `opacity.unavailable`; `gold`, `on-gold`, `accent`, `slice-1` to `slice-6`, `opacity.pressed`, `opacity.unavailable-lot` deprecated; contrast pairs under the new names.
4. The finance pack: tokens/finance/ and the core's finance names deprecated (`slice-cash` here, its replacement being `finance.color.cash`); icons/finance/; the contrast check reading packs, and pairs for the pack's colours.
(Steps 3 and 4 swapped 2026-12-11, during the work: `finance.color.cash` refers to `color.data-7`, which the renames add, so the pack comes second.)
5. Check 1 extended first (D-04: same tokens, same types, same order, over every theme pair, the core's and each pack's; test first). Then the web and large-screen tokens: `breakpoint.medium` 600, `expanded` 840, `large` 1200, `extra-large` 1600; `layout.max-width` 1040, `max-width-wide` 1600, and the column's 360 and 516; `rail.width` 96, `rail.item-gap` 4; `focus.ring-width` 2, `focus.ring-offset` 2; `color.focus-inverse` (light white, dark the gold of `focus`); `color.hover` (about ink at 0.05 in light, white at 0.06 in dark, D-63: its values set here with a render and the owner's yes). The same render shows `focus-inverse` beside hover, since a dark-theme gold for it adds to the one-gold problem one of the reviews found (the owner, 2026-12-11). Names not yet in spec.md (the column's two) approved at this step, after the name check.
6. The spec-only values: the text-only and icon-only bar heights (56), the small button's free space (8), the in-screen tab line (3 tall, 56 wide), the dense checkbox's label gap (8) and mark (12) (iteration 06 finding 8). Names proposed and checked against D-55, approved at this step.
7. App-neutral files: every `$description` in the three core files without the first app's names, screens or spec references; icons.json's "use" texts neutral; `icon.stroke`'s description "2 at `icon.size`; scales with the icon" (D-83).
8. The catalog redrawn (open question 6): from the token files and icons/lucide/ with the final names; Asap from ../fonts/ by `@font-face`; neutral sample text; the core first, then a marked "Finance pack" section; iteration 06's findings 1 to 9 settled (finding 6, `chip.gap`, and finding 7, the checkbox mark, each asked when met); the finished step always shows its text (iteration 06 step 4); light and dark. Seen in a browser before the commit.
9. spec.md, README.md, plan/open-items.md (OI-4 done once merged), CLAUDE.md sections 3 and 8 (the owner's yes); the v1.2.0 release notes drafted, listing every deprecated name with its replacement, with one line saying the finance pack's brand model comes in a later change request (spike S36; the owner, 2026-12-11), and one saying that an app whose token generator reads only the core's files (the first app's does) must read tokens/finance/ before raising its pin to v2.0.0, when the core's deprecated gain and loss copies go (the owner, 2026-12-11).
10. Review against the intent and spec.md; findings by severity; the pull request drafted.
After the merge (Deploy): the owner tags v1.2.0; the merge record in a second small pull request (as #7, #10, #15).

## 7. Stubs
None.

## 8. Risks
1. **A new core token breaks the first app's build.** Its generator reads base.tokens.json's number and dimension tokens outside `type.*` and every colour in the theme files; new tokens become new Kotlin names. A name that clashes once turned into Kotlin, or a type it does not read, would break it. Read 2026-12-11 with the owner's yes (A, read only: ATS's app/build.gradle.kts, TokenFilesTest, IconFilesTest and FontFilesTest, nothing else): colours become camel-cased properties and dark must list them in light's order (`require(darkColors == colors)`); sizes become keys of one `mapOf`, where a repeated key would silently overwrite; `$` keys and every other file (tokens/finance/ included) are skipped. A model of that naming (a scratchpad script, not a Gradle run) on this branch and steps 5 and 6's planned names: 57 colours in the same order, 94 sizes, no repeated or clashing name; the tests pin values the deprecated copies keep. No doubt left that needs a build (the owner: a build would be a separate question for an ATS session). Not read: ThemeTokensTest and the theme code. Mitigation kept: check 1 now also requires the same order (step 5), and D-55 rules 1 and 3 already rule out a repeated size key.
2. **An old name drifts from its new one.** Mitigation: the deprecation check compares values on every run (step 2), so an edit of one without the other fails.
3. **`opacity.pressed` against `press`**: a number against a colour's alpha. Mitigation: the check compares the number with the alpha in each theme, and fails if they differ.
4. **A reference across files.** The first app resolves references only within one file (condition (a)). Mitigation: the core never refers to a pack (checked); `finance.color.cash`'s reference into the core is read only by apps that take the pack.
5. **The catalog's fonts from a local file.** Some browsers refuse `@font-face` from `file://` pages (Firefox's strict origin policy). **[UNVERIFIED]**; tried in two browsers at step 8, and the catalog says how to open it if one refuses.
6. **Hover's values** are approximate in D-63. Mitigation: set at step 5 with a render, measured against `press` so hover stays lighter.
7. **A large branch.** One pull request for nine outcomes (open question 1). Mitigation: one commit per step, each reviewable alone, and the review at step 10.

## 9. Proof
- `node --test "scripts/*.test.mjs"` green after every step; each new check with a test that the real files pass and a made-up broken file fails with its message.
- Every deprecated token equals its replacement (the check, step 2 on).
- `git diff 3ad0a1f` shows no changed value in the three core files, only added tokens, added `$deprecated` and changed `$description`s (a script reads it at step 10).
- fonts/fonts.json and the core's icons.json `file`, `drawable` and `drawingName` unchanged; the core list gains no icon.
- The name check's known list stays empty.
- The catalog seen in light and dark in a browser.
- `git diff --check` clean; line endings kept.

## 10. Decisions needed from you
0. This file.
1. Before step 5: reading ATS's generator and tests (outside this repository), and whether to build ATS against this branch.
2. At step 5: hover's values and `focus-inverse` in one render, and the column tokens' names.
3. At step 6: the new tokens' names.
4. At step 8: `chip.gap` (finding 6) and the checkbox mark (finding 7) when met.
5. At step 9: the CLAUDE.md edit.

## 11. Status and notes
- 2026-12-11: Plan amended after the ten-year spike and committed (27addb3); Design's D-102 and spec.md edits committed (5a752f0), each with the owner's yes. Open question 6 answered (the owner's A). This file written and approved by the owner the same day, with two notes: `focus-inverse` in step 5's render beside hover, and a line on the finance pack's brand model in the release notes. Checks 73 of 73. Step 1 committed (d9348cb) and pushed once with the owner's yes.
- The owner asked (2026-12-11) to go on through the steps until a commit is a must, each step held as a tree with its own message in the scratchpad, committed in order with the owner's yes.
- Step 2 complete: scripts/token-check.mjs reads every pack (a folder of tokens/ holding the core's three files; tokens/scripts/ is not one) and checks it with the core (check 5: its themes hold the same tokens, its colors are sound, every token under its top group, its references resolve within the pack or into the core); check 6, the core never refers to a pack; check 7, D-54's deprecations (the text "Use {name}. Removed in vX.Y.Z.", a literal value, the replacement existing in the core or a pack with an equal value in each theme, a number against a color's alpha for `opacity.pressed`, D-58). Eight new tests, each new check failing on a made-up broken file with its message; the real files pass (no pack or deprecation yet). Checks 81 of 81.
- Steps 3 and 4 swapped in section 6 (see there). Step 3 complete: in both theme files `link`, `main-action`, `on-main-action` and `data-1` to `data-7` added, each value copied as text from its old token by a scratchpad script (data-7 from `slice-cash`); `accent`, `gold`, `on-gold` and `slice-1` to `slice-6` marked `$deprecated` ("Use {…}. Removed in v2.0.0."); in base, `opacity.unavailable` added (0.55) and `opacity.pressed` (to `color.press`) and `opacity.unavailable-lot` deprecated. The deprecation check saw 20 deprecated tokens (11 names) and passed, `opacity.pressed` against `press`'s alpha 0.1 in both themes. scripts/contrast-pairs.json measures the main action, slices and link under their new names (`link` no longer planned); scripts/contrast-check.test.mjs looks those pairs up by their new names with the same expected values. token-check, name-check and contrast-check ok (118 pairs). Checks 81 of 81.
- Step 4 complete: tokens/finance/color.light, color.dark and base written by a scratchpad script from the core's own lines (values copied as text): `finance.color.gain`, `loss`, `gain-on-summary`, `loss-on-summary`, `cash` (a reference to `{color.data-7}`); `finance.field.ratio-width`; `finance.donut.size`, `ring`, `swatch`, `gap-degrees`. The core's copies of all ten marked `$deprecated` (`slice-cash` to `finance.color.cash`). The deprecation check now covers 21 names, exactly plan/open-items.md OI-9's list. icons/finance/: chart-pie, briefcase and wallet copied byte for byte (each blob equal to the core's), with the pack's hashes.json and meanings.json (the core's records without `leaving`; Lucide's licence stays in icons/, which every app ships). scripts/contrast-check.mjs: a pack's colour named in full (`finance.color.gain`) and measured on the core's surfaces, test first (both new tests failed before the change; the expected 6.63:1 worked out separately from WCAG 2's formula); the gain and loss pairs moved to the pack's names. scripts/name-check.test.mjs: the real collections now include the finance pack's two. token-check, name-check, icon-check and contrast-check ok (118 pairs). Checks 83 of 83. Open for the owner: the core's records of the three icons still say they leave "at OI-4" (D-98); after this step they leave the core at OI-9.
- Steps 2 to 4 committed 2026-12-11 from their held trees, in order, signed, the owner's yes: 79a9cbc, f33f9e5, 77728ec. Not pushed.
- Before step 5: ATS read (risk 1, with its findings). Step 5 begun: check 1 extended (D-04: same tokens, same types, same order) over every theme pair, the core's and each pack's, test first (the new test failed before the change); the real files pass. plan/open-items.md OI-9 notes that the first app's generator must read tokens/finance/ before it raises its pin to v2.0.0. Checks 84 of 84.
- Step 5 complete: base.tokens.json gains `breakpoint.medium` 600, `expanded` 840, `large` 1200, `extra-large` 1600; `layout.max-width` 1040, `max-width-wide` 1600, `column-min-width` 360, `column-max-width` 516 (names the owner's A); `rail.width` 96, `rail.item-gap` 4; `focus.ring-width` 2, `ring-offset` 2 (D-60 to D-63). One render of hover and `focus-inverse` (the Hover and Focus Ring page, a claude.ai artifact, private): the owner chose hover A (`press`'s colour at 0.05 in light, 0.06 in dark) and `focus-inverse` C, `on-band` in each theme, recorded as decisions.md D-103 (amends D-63); both theme files gain `hover` after `press` and `focus-inverse` after `focus`, so the order matches. plan/open-items.md OI-10: `focus-inverse` will point to `on-band`'s palette colour. The contrast check now measures `focus-inverse` (124 pairs). The ATS naming model: 59 colours in the same order, 87 size keys, none repeated. Checks 84 of 84.
- Step 6 complete: base.tokens.json gains `bar.text-only-height` 56, `bar.icon-only-height` 56, `button.small-free-space` 8, `tab.indicator-height` 3, `tab.indicator-width` 56 (the owner's B: "indicator", as Android's TabLayout, Compose and MUI say; "line-height" means a text's line height, D-101), `checkbox.dense-label-gap` 8, `checkbox.dense-mark-size` 12, and `chart.donut-label-threshold` 0.05 (the owner's A: a core rule of the donut kind; named in spec.md 7.9's `chart.*` pattern after OI-7, D-75 and spec.md 7.8 were checked, so OI-7 need not rename it; its description says it stays when the deprecated `donut.*` sizes go). Names checked against D-55 first on a copy; the ATS naming model gives 95 size keys, none repeated. plan/open-items.md OI-7 notes the first `chart.*` token; intent-cr-03's open question 4 records that the threshold stays core. Checks 84 of 84.

## 12. Findings
None yet.
