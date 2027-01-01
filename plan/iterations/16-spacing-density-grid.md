# plan/iterations/16-spacing-density-grid.md

Stage: Deploy. Status: **Done** 2027-01-01: pull request #34 merged as bcb7130; released as v1.9.0 (tag 08db1e2a on bcb7130, published 2027-01-01 15:12:43 UTC, immutable, 92 files). Approved by the owner 2026-12-30 at SHA-256 627e6125349740009de807d69e8f4df43d67b11dc0d3217e3125924e7531c968 (CRLF working copy), after a staged check (CLAUDE.md section 1, rule 4); section 10's decisions 1 to 8 answered the same day. Agent: Claude Code.
Source: intent/intent-cr-11-spacing-density-grid.md and spec/spec.md, approved by the owner 2026-12-30 at the end of Design, after a staged check. SHA-256 (CRLF working copies), the approved version, then as committed in 66822f2: spec.md 10ae4353c24f72973e3c9bf6ba1f75058a146e5826f30cc919e8bd85a914c493, then the same; intent-cr-11 cba98bccd2040f021de127d00f47dc0a9270b993170a73c7491e0549191daba4, then the same. decisions.md D-162 to D-213, approved by the council 2026-12-28 (D-162) and 2026-12-30 (the rest); decisions.md D-01 to D-213; plan/open-items.md OI-14 and OI-22. Branch iter-16-spacing-density-grid from main at 2e11637.

## 1. Outcome
intent-cr-11's eight outcomes in one MINOR release, v1.9.0 (CLAUDE.md section 4: tokens added, values changed, nothing renamed or removed). The core gains the spacing scale, 16 steps from `space.0` to `space.2400`, and 30 of its spacing tokens refer to a step. It gains six more tokens for the grid, the tiles, the chips and the current row. Web and mobile can each hold a value of their own, and four density modes exist; each branded-house or endorsed pack names one in its `density.json`. Three tokens are deprecated, and the outputs mark them. The catalog draws the scale, the modes, the grid and the standard layouts.

**Released values that change.** Three, in the core's outputs and in the finance pack's core copy:

| Token | v1.8.0 | New | Step |
|---|---|---|---|
| `space.inset` | 10 | 12 | 4 |
| `layout.column-min-width` | 360 | 270 | 6 |
| `layout.column-max-width` | 516 | 528 | 6 |

**Names added.** 22: the 16 steps (0, 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96) at step 2; at step 5 `layout.gutter-medium` 16, `layout.gutter-expanded` 24, `layout.content-share` 0.9, `chip.row-gap` 16, `row.indicator-width` 3 and `tile.min-width` 138.

**Names marked deprecated**, their values unchanged (step 7): `band.side` 4, `layout.max-width` 1040, `layout.max-width-wide` 1600.

**In the finance pack's core copy only**, by the mode finance names (step 10). With Default, nothing beyond the above. Otherwise these differ from the core's:

| Token | v1.8.0 | Default | Compact | Comfortable | Sparse |
|---|---|---|---|---|---|
| `space.margin` | 12 | 12 | 12 | 16 | 24 |
| `space.gap` | 8 | 8 | 8 | 12 | 20 |
| `space.inset` | 10 | 12 | 8 | 16 | 20 |
| `layout.gutter-medium` | none | 16 | 8 | 24 | 32 |
| `layout.gutter-expanded` | none | 24 | 16 | 32 | 48 |

## 2. Refs
- intent-cr-11: section 2 (outcomes 1 to 8), section 5 (constraints, and its dated notes), section 6 (not in scope).
- spec.md: section 3 rule 7; 4.1 (Platform and density values, Deprecation); 4.3; 4.4; 4.7, 4.7.1 and 4.7.2; 7.1 to 7.8; 7.10; section 9 point 17.
- decisions.md: D-162 to D-213; D-54, D-97, D-109, D-115, D-125 and D-138, which this change builds on.
- plan/open-items.md: OI-8, OI-9, OI-14, OI-15, OI-16, OI-22, OI-28.
- plan/iterations/15-neutral-surfaces.md, this plan's form; plan/iterations/13-locks-and-endorsement.md step 7, the pattern for a pack's own file and its check.

## 3. Out of scope
- intent-cr-11 section 6: the shadow scale (OI-25), motion and charts (OI-7), iOS, a pack's narrowing of layouts (OI-15), a house-of-brands brand's own steps (OI-16), renames and removals (OI-9).
- Several density modes per pack (OI-28).
- ATS's own change request and the web app's.
- A value that differs between web and mobile, and a touch target under 48 on the web: none is set today (D-166, D-175).
- The merge record: OI-14 and OI-22 done in plan/open-items.md; the Status line of this file.

## 4. Design decisions
As spec.md states them at 66822f2 and decisions.md D-162 to D-213. Nothing is decided here that changes spec.md, except decision 3 of section 10, which Build must settle (D-202); any other finding that would change it is asked first.

**Tried on a throwaway copy, 2026-12-30** (66822f2, outside the repository; Build runs everything again). The token changes were made in the order of section 6, with today's scripts, and the 21 web and Android outputs were generated after each. The starting point equals v1.8.0's: nothing in tokens/, icons/, fonts/, scripts/ or .github/ has changed since that tag.

| After | Outputs changed | What differs in them |
|---|---|---|
| the 16 steps | 6 | 16 names added, no value changed |
| the 29 references | 0 | byte-identical |
| `space.inset` | 6 | one value, 10 to 12 |
| the six other tokens | 6 | six names added, no value changed |
| the column limits | 6 | two values, 360 to 270 and 516 to 528 |

The six are `corp-core.css`, `corp-core-base.json`, `corp-core-android.zip` and the same three of the finance copy. token-check and name-check pass after each change. Not in the trial: the deprecation marks, the platform and density files, the font sheets and the icons, where no change is expected.

**Found while preparing this plan:**
- With today's scripts the outputs would list the steps out of order: `100` to `2400`, then `margin`, `gap`, `inset`, `touch`, then `025` and `050` (D-163). `space.0` is written `0px` in the CSS.
- scripts/contrast-check.mjs measures a foreground on an opaque background only; it ignores a background's own alpha. The pale fill of the current row (D-202) is the translucent `press` layer over `card`, so the check needs a small addition (step 11).
- A press and a hover hardly show on the filled current row (decision 3). The press layer gives 1.02 to 1 in light and 1.06 in dark, where a normal row gives 1.22 and 1.37; the hover layer 1.01 and 1.04, where a normal row gives 1.10 and 1.20. The finance pack's core copy gives the same on the filled row.
- A selected filter chip has the same fill, so neither shows on it either; so has the picked day in the date picker (spec.md 4.2, 7.6). Not fixed in this iteration: a new item in plan/open-items.md (step 14).
- `focus` on `chip-on` is 1.20 to 1 in light and 1.00 in dark. The focus ring sits outside its control (spec.md 4.5), so on the filled row it must be drawn where it lies on the card or the next row, never on the fill; step 12 draws and measures it.

## 5. Files
New:
- This file.
- The platform and density files (step 8; decision 1): tokens/platforms/web.tokens.json and mobile.tokens.json, holding no value; tokens/density/compact.tokens.json, comfortable.tokens.json and sparse.tokens.json. Default needs none: base.tokens.json holds it.
- tokens/finance/density.json (step 10), once finance has answered.

Changed:
- tokens/base.tokens.json: the 16 steps; 30 spacing tokens as references; `space.inset`; the six other tokens; the two column limits; the three deprecations; and the descriptions that stop being true: `breakpoint` ("the same on Android (dp) and the web"), `layout`, its two column limits, `type.big-figure-fallback` (D-208).
- scripts/token-check.mjs and its test: the scale and the spacing rule; `chip.height` with `chip.row-gap`; D-199's second form of `$deprecated`; the list of the 22 names; the closed lists, the platform and density files; density.json.
- scripts/name-check.mjs and its test: it reads any folder of token files as one collection whose files hold the same names, so it learns the platform and density files, which hold only what differs.
- scripts/token-layers.mjs and its test: the steps sorted by size; a layer read for one platform and one mode, in spec.md 4.1's order; the finance copy in its pack's mode.
- scripts/web-tokens.mjs, scripts/android-tokens.mjs, scripts/android-outputs.mjs and their tests: each reads its own platform; the deprecation marks; the 22 names left out by the list. Noted 2026-12-31: scripts/android-outputs.mjs and its test did not need to change, since scripts/android-tokens.mjs reads mobile's values.
- scripts/contrast-check.mjs, its test and scripts/contrast-pairs.json: a translucent layer over a surface as a background; D-193's and D-202's pairs.
- scripts/catalog-check.mjs and its test (decision 4); catalog/component-catalog.html.
- README.md, CLAUDE.md sections 3, 4 and 8, plan/open-items.md, spec/spec.md (each planned mark, section 6, and decision 3's rule in 7.4).
- decisions.md: D-214, the owner's answer to decision 3, recorded as awaiting the council (step 1), then its approval with the date (step 11); D-215, recorded with its approval (step 12a).
- Tests that pin today's values or counts, each changed only where a decision changes the value: every changed assertion is listed in its step's report with its old and new value. A test file that is changed loses its `new RegExp(…)`, if it has one (CLAUDE.md section 8): token-check.test.mjs, web-tokens.test.mjs and android-tokens.test.mjs do.

Unchanged: icons/, fonts/, the colour token files of the core and the finance pack, tokens/finance/base.tokens.json, palette.tokens.json, pack.json, locks.json and endorsement.json, tokens/scripts/, .github/, proof/web-outputs.html, and intent/intent.md, which is never edited.

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one signed commit per step with the owner's yes. Where a check or a value is new, its test comes first and is shown failing. All nine checks and the tests are green at every commit. **Against v1.8.0:** at steps 2 to 10 every web, Android and icon output is generated and compared with the one generated from the tag v1.8.0; the report lists each added name, changed value and mark, and nothing else may differ. **spec.md:** a step that builds a planned part removes its mark, and its "Until then" sentence, in the same commit; the wording is shown first and waits for the owner's yes.

1. **This file**, and decisions.md D-214: the owner's answer to decision 3, awaiting the council (D-161). The commit body records the approval of both documents, with both SHA-256s of each.
2. **The spacing scale** (D-162, D-163). Tests first: the CSS, the JSON and Android's files list the steps by size, before the purpose tokens; `space.0` is written `0px`, 0 with px, and `0dp`; each step's name is its value times 25. Then the sorting in token-layers.mjs and the 16 steps. *Adds 16 names; no value changes.*
3. **The references** (D-164). The 29 spacing tokens that sit on a step refer to it. Proof: every output byte-identical to step 2's. *No value changes.*
4. **`space.inset`, and the rule for spacing tokens** (D-164, D-167). `space.inset` refers to `space.300`; the catalog's value with it. The check: every spacing token of the core refers to a step, `bar.line-gap` the only exception, a deprecated token left out (decision 2). *Changes `space.inset`, 10 to 12.*
5. **The six other tokens** (D-177, D-182, D-197, D-202, D-206). `layout.gutter-medium`, `layout.gutter-expanded` and `chip.row-gap` refer to a step. The check: `chip.height` and `chip.row-gap` together are at least `space.touch`. The fallback figure's description (D-208). *Adds six names; no value changes.*
6. **The column limits** (D-180). *Changes `layout.column-min-width`, 360 to 270, and `layout.column-max-width`, 516 to 528;* the catalog's two values with them.
7. **The deprecations and their marks** (D-184, D-199, D-200; OI-22). token-check: the second form, "No equal value; see {name}. Removed in vX.Y.Z.", only for the two names on its short list, refused when the values are equal or the named token does not exist; the fixed list of 22 names, refused where a name on it is no deprecated token. The generators: a deprecated name not on that list stays, marked, a comment in the CSS and Android's files and a field in the JSON. The three tokens deprecated; the catalog stops using them (`--corp-band-side`, the two width lines), since its check refuses a deprecated token. OI-9 gains the three names. Tested: rebuild-check's name guard reads the marked files as before. *Marks three names; no value changes.*
8. **The platform and density files, and their checks** (D-168, D-169, D-174, D-182, D-210). The files of decision 1 and the two closed lists. The checks refuse: a name not on the file's list; a name the shared file lacks; another type; a step of the scale; a spacing value that is no reference to a step; a platform's value for one of the five density tokens that is not held for one mode; a gutter smaller than `space.gap`; a side margin under 12 (spec.md 7.5); `chip.height` and `chip.row-gap` under 48 on a platform or in a mode; an unknown file in these folders; a platforms or density folder, or such a file, in a pack's folder (decision 5). They report a token on both lists, where a platform's value wins in every mode (D-174 (2)); none is today. *No output changes.*
9. **The outputs per platform and mode** (D-169). The generators read web's or mobile's values in the order shared, mode, platform, the platform's value for that mode. Proof with made-up files: a web value changes the web outputs in that value only; a mobile value changes the Android zips in that value only, in `values/`, and no web file; a value on each of the four levels, the last one winning; a pack in each mode, its copy differing in exactly the table of section 1. *No output changes, since the real platform files hold no value.*
10. **The finance pack's density mode** (D-170 to D-172). **Needs finance's answer; no mode is written before it comes.** The check, as for locks.json: refused are a branded-house or endorsed pack without density.json, a house-of-brands pack with one, an unknown mode, a repeated key, any other key. The generators read the file. spec.md 4.1 says that a pack's own platform and density files come with the first pack that needs them (decision 5). Then density.json with the mode finance named, and in the same commit CLAUDE.md section 4's line, approved 2026-12-28 (D-170 (2)). *With Default no output changes; with another mode the finance copy changes as section 1's second table says.* If the answer is late, steps 11 to 14 go first; steps 15 to 17 wait for it.
11. **The contrast pairs** (D-193, D-202). contrast-check measures a pair on a translucent layer over a surface, with a made-up pair that fails. Pairs added: `bar-selected` on `bar` in light, at 3; for the current row, `button-text` on the pale fill at 3, `text`, `text-secondary` and `icon-chevron` on it, and `chip-on` on `card` at 3. **Waits for the council's yes to D-214**: the rule adds to the core after the round of 2026-12-30, so it goes into spec.md 7.4 only then. Measured with it, on the filled row, the press and the hover layer each: how far it changes the fill, and `on-chip-on` on it at 4.5. If the council is late, steps 13 and 14 go first; steps 12 and 15 to 17 wait. *No value changes.*
12. **The catalog's components.** Corrected: chips, text buttons, small buttons and tabs at least 48 wide, and chip lines 16 apart (D-177); the dense date picker's rows 48 apart; the icon-only bar's and rail's line in both themes, no pill (D-193); the title band's contents at the content's edges (D-184); the table's column heads in `type.column-head`, now drawn at 12 px and not 14. Added: the three ways to mark the current row, each with a press, a hover and keyboard focus (D-202, D-214); fields with large text and long values (D-212, D-213); the summary card's figure in its smaller sizes (D-208); the three forms of the comparison table (D-209). Before the commit the owner looks at it (decision 6).
12a. **Text on the pale current row** (D-215, which corrects D-202; added 2026-12-31). First, D-215 recorded with the council's approval, with this step and step 17's rule. Then, in the same commit: the sentences in spec.md 7.4 and 7.8, their wording shown first; the row drawn in the catalog, all its text in `text`, a gain and a loss too; contrast-check measures a pair on two layers, with a failing test first; and the pairs for this row's text, its chevron and its indicator under a hover and a press. *No value changes.*
13. **The catalog's scale, modes, grid and layouts.** Drawn: the 16 steps; the same screen in the four density modes; the tracks and gutters by window width; the content columns, wide and narrow; a list beside its details and an overview with tiles, each in portrait and landscape (intent-cr-11 outcome 3). Its text on `layout.max-width` goes. The owner looks before the commit.
14. **Documents**, each wording shown first. README.md: "The breakpoints are the same on Android and the web" becomes what D-166 says; the row on shape and spacing; the platform files and density.json among the files an app may read; the deprecation marks. CLAUDE.md: section 3 (the new files), section 8 (the checks, the generators, the contrast check), and section 4 read against step 10's line. plan/open-items.md: OI-8, OI-14, OI-15 (the layouts a pack may narrow now exist), OI-22, the rule of thumb, and a new item, OI-29: a press and a hover hardly show on a selected filter chip, nor on a date picker's picked day, whose fill is the filled current row's `chip-on`; to be settled by its own change request. Another new item, OI-30 (D-215): on an ordinary pressed row in light, the finance pack's gains and losses fall to 4.38 and 4.32 to 1, where text needs 4.5; to be settled by its own change request. A third, OI-31: in Compact and Default mode, in windows under 840 wide, the focus ring of the title band's outermost icons falls 4 outside the screen; new in this release, since D-184 moved these icons outwards; to be settled by its own change request. The release notes for the first app, drafted (below).
15. **The last search.** `iteration 16`, `planned`, `Until then` and `until then` in spec.md, README.md, the catalog and the token files; each hit removed or shown to be another item's. Section 2's row C8 and section 9's point 17 brought level. spec.md read whole against the built files; its older differences and a missing contrast pair become a new item, OI-32, to be settled by its own change request. Another new item, OI-33: in dark, the outline button's text on the summary card falls to 4.09 to 1 under a hover and 3.67 when pressed, where text needs 4.5; older than this iteration; to be settled by its own change request. The two tables below ticked off.
16. **Test.** The pull request opened as a draft, with the owner's yes, so the rehearsal builds the release files. They are compared with v1.8.0's published ones: the same names, six files different, and in those only section 1's names, values and marks. The name guard passes. The browser proof rerun; proof/release-files/ holds an earlier run's 92 files, so say so and ask before overwriting them. The Android proof by decision 7.
17. **Deploy.** Review against intent-cr-11, spec.md and this file, findings by severity in section 12; the pull request marked ready; the notes finished. **Nothing is merged or released before the council has approved D-214 and D-215 and finance has named its mode.** The owner merges, tags and publishes after `rebuild` passes; the immutable check run and recorded; then the merge record.

**Every "planned, iteration 16" mark** (28 in spec.md at 66822f2, with their lines there), the step that builds the part and the step that removes the mark:

| spec.md | Line | Built at | Mark removed at | Done, proven by |
|---|---|---|---|---|
| 4.1 Platform and density values | 130 | 8, 9, 10 | 10 | yes: built ab1e6ab, eef10df, 3567c33; mark removed 3567c33 |
| 4.1 Deprecation, no equal value | 134 | 7 | 7 | yes: built 2d475a6; mark removed 2d475a6 |
| 4.4 The spacing scale | 282 | 2 to 4 | 4 | yes: built edc36d2, 9f32de7, 7b0f887; mark removed 7b0f887 |
| 4.4 Spacing, roomier cards | 304 | 4 | 4 | yes: built 7b0f887; mark removed 7b0f887 |
| 4.4 Content width | 306 | 5, 7, 13 | 13 | yes: built 2a2b553, 2d475a6, 75d887e; mark removed 75d887e |
| 4.4 Content columns | 307 | 6, 13 | 13 | yes: built 4302895, 75d887e; mark removed 75d887e |
| 4.4 Single column | 308 | 5, 13 | 13 | yes: built 2a2b553, 75d887e; mark removed 75d887e |
| 4.4 Density modes and dense sizes | 310 | 8 to 10 | 10 | yes: built ab1e6ab, eef10df, 3567c33; mark removed 3567c33 |
| 4.4 Tracks | 320 | 5, 13 | 13 | yes: built 2a2b553, 75d887e; mark removed 75d887e |
| 4.4 Gutter | 321 | 5, 13 | 13 | yes: built 2a2b553, 75d887e; mark removed 75d887e |
| 4.4 A list beside its details | 322 | 13 | 13 | yes: built 75d887e; mark removed 75d887e |
| 4.4 An overview with tiles | 327 | 5, 13 | 13 | yes: built 2a2b553, 75d887e; mark removed 75d887e |
| 4.4 Component sizes, `tile.*` | 330 | 5 | 5 | yes: built 2a2b553; mark removed 2a2b553 |
| 4.4 Shared or per platform | 331 | 8, 9 | 9 | yes: built ab1e6ab, eef10df; mark removed eef10df |
| 4.7 Platform and density in the outputs | 381 | 9, 10 | 10 | yes: built eef10df, 3567c33; mark removed 3567c33 |
| 4.7 Deprecated tokens | 385 | 7 | 7 | yes: built 2d475a6; mark removed 2d475a6 |
| 4.7.1 Deprecated names in the CSS | 397 | 7 | 7 | yes: built 2d475a6; mark removed 2d475a6 |
| 4.7.1 The JSON's `deprecated` field | 403 | 7 | 7 | yes: built 2d475a6; mark removed 2d475a6 |
| 4.7.2 Deprecated names | 414 | 7 | 7 | yes: built 2d475a6; mark removed 2d475a6 |
| 7.2 Dense fields, `space.100` | 512 | 2 | 4 | yes: built edc36d2; mark removed 7b0f887 |
| 7.3 Filter chip | 529 | 5, 12 | 12 | yes: built 2a2b553, fb8dc96; mark removed fb8dc96 |
| 7.4 Dense row | 534 | 8 to 10 | 10 | yes: built ab1e6ab, eef10df, 3567c33; mark removed 3567c33 |
| 7.4 Current row | 536 | 5, 11, 12 | 12 | yes: built 2a2b553, be328f4, fb8dc96; mark removed fb8dc96 |
| 7.5 Title band, the placing | 547 | 7, 12 | 12 | yes: built 2d475a6, fb8dc96; mark removed fb8dc96 |
| 7.5 Summary card's figure | 549 | 5, 12 | 12 | yes: built 2a2b553, fb8dc96; mark removed fb8dc96 |
| 7.6 Dialog, 528 | 561 | 6 | 6 | yes: built 4302895; mark removed 4302895 |
| 7.8 Comparison table | 587 | 12 | 12 | yes: built fb8dc96; mark removed fb8dc96 |
| 7.10 Clear space, `space.200` | 618 | 2 | 4 | yes: built edc36d2; mark removed 7b0f887 |

If step 10 waits for finance, its marks wait with it.

**Every Build duty in D-162 to D-213:**

| Decision | Duty | Step | Done, proven by |
|---|---|---|---|
| D-162 | the 16 steps; the check on spacing tokens; 0 written correctly | 2, 4 | yes: edc36d2, 7b0f887; check 12 in scripts/token-check.mjs; the tests on 0 in web-tokens and android-tokens |
| D-163 | the steps by size in every output, with a test | 2 | yes: edc36d2; the test "the spacing scale: 16 steps by size" for the CSS, the JSON and Android |
| D-164 | the references; the check with its one exception; byte-identical outputs; how the check knows a spacing token (decision 2) | 3, 4 | yes: 9f32de7, no output changed against edc36d2 (compared again at step 15); 7b0f887, check 12 and its list `NOT_SPACING` |
| D-165 | the slot's floor on `space.200`: a rule with no token; not checked, since both measures start at 24 | 4 (the mark) | yes: 7b0f887; spec.md 7.10 |
| D-166 | platform values equal at the start; README.md's line | 8, 14 | yes: ab1e6ab, both platform files hold no value (check 15's test on the real files); README.md in 98dff33 |
| D-167 | `space.inset` 12; the notes | 4, 14 | yes: 7b0f887; the notes' first table, 98dff33 |
| D-168, D-179, D-182, D-183 | the four modes' values; the gutters; the notes on Default | 5, 8, 14 | yes: 2a2b553, ab1e6ab, tokens/density/; the notes, 98dff33 |
| D-169 | the files, the closed lists, the order, name-check, the made-up web and mobile values, OI-8, the notes | 8, 9, 14 | yes: ab1e6ab, eef10df, check 15, name-check, the made-up values' tests in scripts/token-layers.test.mjs; OI-8 and the notes, 98dff33 |
| D-170 | density.json, its check, CLAUDE.md section 4's line | 10 | yes: 3567c33; tokens/finance/density.json, check 16, CLAUDE.md section 4 |
| D-171 | one mode for both platforms: no key per platform | 10 | yes: 3567c33; check 16 refuses any other key |
| D-172 | no density.json in a house-of-brands pack | 10 | yes: 3567c33; check 16 refuses the file there |
| D-173 | none here; the files and the check come with OI-16 | none | yes: nothing to build; plan/open-items.md OI-16 |
| D-174 | the platform list's component sizes; the report where both lists hold a token | 8 | yes: ab1e6ab; `PLATFORM_TOKENS` in scripts/token-check.mjs, and the report where both lists hold a token |
| D-175, D-176 | none: no smaller size is defined; the notes | 14 | yes: no smaller size exists, spec.md section 3 rule 7; the notes, step 15 |
| D-177 | `chip.row-gap` and its check; the catalog; the notes | 5, 8, 12, 14 | yes: 2a2b553, ab1e6ab, fb8dc96, check 13; the notes, 98dff33 |
| D-178 | none: `chip.item-gap` stays 6 | 3 (its reference) | yes: 9f32de7; `chip.item-gap` refers to `space.150`, 6 |
| D-180 | the column limits; the catalog | 6, 13 | yes: 4302895, 75d887e |
| D-181 | the tracks drawn | 13 | yes: 75d887e, the catalog's Tracks |
| D-184 | `band.side` deprecated; the title band drawn; OI-9; the notes | 7, 12, 14 | yes: 2d475a6 with OI-9, fb8dc96; the notes, 98dff33 |
| D-185, D-189 | none: the window's width decides; the layouts drawn in landscape | 13 | yes: 75d887e, both layouts drawn in landscape, on a phone and a tablet |
| D-186 to D-188, D-190 to D-192, D-194 | rules for apps, already in spec.md; the dialog's 528; the notes | 6, 14 | yes: 4302895; the notes, 98dff33, those on D-191 and D-194 at step 15 |
| D-193 | the contrast pair in light; the catalog; the notes | 11, 12, 14 | yes: be328f4, fb8dc96; the notes, 98dff33 |
| D-195 to D-198 | `layout.content-share`; the columns drawn, wide and narrow | 5, 13 | yes: 2a2b553, 75d887e |
| D-199 | the second form and its short list; both names deprecated; OI-9; the catalog's lines | 7 | yes: 2d475a6; check 7 and `NO_EQUAL_NAMES`; plan/open-items.md OI-9 |
| D-200 | the marks; the list of 22; OI-22 | 7, 14 | yes: 2d475a6; check 14 and `LEFT_OUT`; OI-22, 98dff33 |
| D-201, D-203 to D-205 | the list beside its details drawn; D-205's look-up | 13, look-up 2 | yes: 75d887e; look-up 2, below |
| D-202 | `row.indicator-width`; the three ways; the pairs; the press on the filled row, and the hover with it (decision 3, D-214); the look-up; the text on the pale row (D-215) | 1, 5, 11, 12, 12a, look-up 1 | yes: 2a2b553, be328f4, fb8dc96, 01cfb5d; look-up 1, below, answered in part |
| D-206, D-207 | `tile.min-width`; the overview drawn | 5, 13 | yes: 2a2b553, 75d887e |
| D-208 | the fallback's description; the figure's smaller sizes drawn; the notes | 5, 12, 14 | yes: 2a2b553, fb8dc96; the notes, 98dff33 |
| D-209 | the three forms drawn; the notes | 12, 14 | yes: fb8dc96; the notes, 98dff33 |
| D-210 | the closed lists as written out; the chip check per platform | 8 | yes: ab1e6ab; `PLATFORM_TOKENS`, `DENSITY_TOKENS`, and check 15's rule on chip lines |
| D-211 | a mode never changes a dense size's own tokens: none of them on the modes' list | 8 | yes: ab1e6ab; `DENSITY_TOKENS` holds five shared spaces only |
| D-212, D-213 | the fields drawn; the notes, whose wording they give | 12, 14 | yes: fb8dc96; the notes, 98dff33 |

**The release notes for the first app** say:
- `space.inset` is 12: 2 more padding on each side of cards and rows; tests that expect 10 change; a long text may wrap a line earlier (D-167).
- In Default the gutters and side margins grow in wider windows, content takes 90% of the space, and two columns start earlier (D-180, D-182, D-183, D-198).
- The title moves to the content's edge: 16 to 12 on a phone, beside an arrow 52 to 48 (D-184).
- Three names are deprecated, with their marks and what replaces them (D-199, D-200).
- The finance pack's density mode, and what it changes in the finance copy (section 1; D-170).
- Read the mobile file, the density-mode files and the pack's density.json, in the change request that raises the pin. Until then the app shows Default, whatever mode finance chose (D-169, D-170).
- Narrow controls are at least 48 wide, chip lines 16 apart, medium buttons keep a 48 touch area, the dense date picker's rows are 48 apart, and its marked day grows with the text (D-177).
- An icon-only bar in light has a line and no pill (D-193). Keep tab names short (D-192).
- An app that fills its current row draws the press and the hover there in `on-chip-on`, each at its own alpha; no token says so (D-214).
- An app that marks its current row with the pale fill draws all text on that row in `text`, gains and losses too; no token says so (D-215).
- Fields grow with the reader's text (D-212 and D-213, in their words).
- The summary card's figure takes a smaller size where it does not fit on one line, and is never cut (D-208).
- A comparison table that does not fit changes form as a whole; its amounts are never cut or broken (D-209).
- In a window under 480 tall, or with the keyboard open, the buttons of a dialog and of the screen foot can always be reached, and never cover the field being typed in or its message; a dialog is at most 528 wide (D-188).
- Where the side rail's tabs do not all fit, the app picks one way for all its screens: closer and scrolling, scrolling, or icons only; every tab can be reached and keeps its 48 (D-190).
- For the web: how a list moved through with arrow keys is marked, and `aria-current` for the current row (look-up 2). For Android: one row selected in a selectable group, to be tried with TalkBack (look-up 1).
- Try on a phone: the date picker in landscape and with large text (D-186), the title band with TalkBack, and a form with the keyboard open (D-187).

**Look-ups** (spec.md section 9 point 17). Each query is shown to the owner first; the results are written here before this file is approved.
1. Android: the state that tells assistive technology which row is current (D-202). **Looked up 2026-12-30, answered in part.** One web search and two pages. The first, https://developer.android.com/develop/ui/compose/accessibility/semantics, names no property for a selected or current row, and no list beside its details. It offers `stateDescription`, which "the Android framework uses to read out the state that the composable is in", in the app's own words, shown on a switch-like row; and `collectionItemInfo`, which gives a row's place in the list, not whether it is current. The second, https://developer.android.com/reference/kotlin/androidx/compose/foundation/selection/package-summary, describes `Modifier.selectable` as "usually as a part of a mutually exclusive group, where only one item can be selected at any point in time", which fits one current row, and `Modifier.selectableGroup` as grouping such items "for accessibility purpose". Neither page says what TalkBack speaks: **[UNVERIFIED]**, so the notes ask the first app to try it with TalkBack.
2. The web: how a screen reader announces a list moved through with arrow keys (D-205). **Looked up 2026-12-30, settled as far as sources go.** One web search and three pages: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/, https://www.w3.org/TR/wai-aria-1.2/#aria-current and https://github.com/nvaccess/nvda/issues/13221.
   - A list marked as a `listbox`: a screen reader "may render the name, state, and position of each option", the whole name "as a single unit of speech", without its headings or other structure. The focused row and the selected one are separate, so moving need not choose, as spec.md 4.4 asks. Links, buttons and checkboxes inside a row are not supported; the page sends such lists to the grid pattern.
   - `aria-current="true"`, which the drawings of D-202 use, "Represents the current item within a set", on one element of the set only. It is no substitute for `aria-selected` where that has the same meaning, as in a `listbox`.
   - The screen reader NVDA passes the arrow keys to the page in a plain list only where the row has the focus and the list itself can take it (decided 2022-02-15, in NVDA 2022.1); a maintainer there asks why a `listbox` with options is not used instead. For rows that are links or buttons it does not, "expected behaviour". So a web app that moves by arrow keys uses a `listbox`, tried with a screen reader, or a list that can take the focus; one whose rows are links or buttons moves by Tab and gives the details within one press another way (D-205). Other screen readers were not looked up, and none was tried.
   - No change to spec.md follows: the app chooses how the keyboard moves, and records it.

## 7. Stubs
The web and mobile files hold no value (D-169 (3)): they exist so that an app can support them now. Nothing else.

## 8. Risks
1. **An app's look changes when it raises its pin:** cards, rows, columns. It is meant to (D-167, D-180). Mitigation: only the three values of section 1 change, each at a step of its own, and the notes lead with them.
2. **An app reads the token files itself and misses its mode or a platform value**, without an error. Mitigation: no platform value exists today, and the notes ask for it first (D-169 (3)).
3. **The council's answer to D-214 is late, or no.** Mitigation: only steps 11 and 12 and the release need it, and it is asked as soon as the owner has answered decision 3. With a no, the owner decides again; nothing built before step 11 changes.
4. **Finance's answer is late.** Mitigation: step 10 can move behind step 14. No release without it, since the check refuses the pack.
5. **A platform's or a mode's value is silently not used**, by a wrong name, folder or order. Mitigation: closed lists, unknown files refused, and a made-up value on every level that must show in the outputs.
6. **The marks break a reader of the outputs:** the name guard, the browser proof's check or an app. Mitigation: a comment changes no value, and the JSON gains a field, as spec.md 4.7.1 allows; both readers are tested on marked files.
7. **A check is loosened while it is widened**, D-199's second form above all. Mitigation: its short list, and a made-up broken file for each refusal, today's among them.
8. **The catalog drifts from the modes' values.** Mitigation: decision 4.
9. **The catalog grows** by about a third, drawn by hand. Mitigation: two steps, 12 and 13, each looked at before its commit.
10. **Not seen on a phone or with a screen reader** (section 9 point 17). Mitigation: decisions 6 and 7; the notes say what an app must try.

## 9. Proof
- `node --test "scripts/*.test.mjs"` green after every step (309 tests today), and each of the nine checks printing "ok".
- For each new check, a made-up broken file that fails with its message, one for every refusal named in steps 4, 5, 7, 8, 10 and 11.
- Steps 2 to 10: every web, Android and icon output against v1.8.0's. Only section 1's added names, changed values and marks differ; steps 3, 8 and 9 change no output.
- A made-up web value, and a made-up mobile value in the Android zips, each changing that value only (D-169).
- The rehearsal's `rebuild` and name guard against v1.8.0; its files against v1.8.0's published ones; the browser proof rerun.
- `git diff 2e11637 --stat -- icons/ fonts/ tokens/scripts/ tokens/finance/color.light.tokens.json tokens/finance/color.dark.tokens.json tokens/finance/base.tokens.json tokens/finance/palette.tokens.json tokens/color.light.tokens.json tokens/color.dark.tokens.json .github/` shows nothing.
- Step 15's search, with its real output.
- Every link and anchor in changed documents resolves; `git diff --check` clean; CR and LF counts equal in every changed file.
- After the release: the immutable check's output.

## 10. Decisions needed from you
Asked one at a time, and all answered 2026-12-30. Decision 3 also needs the council (D-214).
1. **Where the platform and density files live** (Build).
   - (A) Two folders beside tokens/scripts/ (leaning): `tokens/platforms/web.tokens.json` and `mobile.tokens.json`; `tokens/density/compact.tokens.json`, `comfortable.tokens.json` and `sparse.tokens.json`; and, only when one is needed, a platform's value for one mode in `tokens/density/<mode>.<platform>.tokens.json`. Each file's name says what it holds.
   - (B) All in tokens/ beside base.tokens.json, `base.web.tokens.json` and so on: no new folder, but up to 13 files next to the core's three.
   - Maintainability: A is clearer. Run time and what an app gets: no difference. Answered 2026-12-30 (the owner's A): tokens/platforms/ and tokens/density/.
2. **How the check knows a spacing token** (Build; D-164).
   - (A) A closed list of the sizes that are not spacing, 52 names; every other core dimension outside `type.*` must refer to a step (leaning). A new token nobody has thought about fails until it is a step or is put on the list.
   - (B) A closed list of the spacing tokens, 33 names: shorter, but a new spacing token left off the list passes unseen.
   - (C) By words in the name, such as gap and padding: no list, but `picker.top` and `layer.dialog-side` need exceptions, and a name can mislead.
   - No measurable run time; no difference for an app. Answered 2026-12-30 (the owner's A): the list of sizes.
3. **A press and a hover on the filled current row** (Design: every option adds a sentence to spec.md 7.4; D-202). The answer is recorded as D-214 and needs the council's approval (D-161); step 11 waits for it, and nothing is released before it.
   - (A) There both layers take `on-chip-on`, each at its own alpha: press 0.1, hover 0.05 in light and 0.06 in dark (leaning). The press then shows at 1.35 to 1 in light and 1.21 in dark, the hover at 1.15 and 1.12; a normal row gives 1.22 and 1.37, and 1.10 and 1.20. The text on it keeps at least 7.83. No new token.
   - (B) The same colour at twice the alpha or so, press 0.2 and hover 0.1: 1.88 and 1.47, and 1.35 and 1.21; the text keeps at least 6.41. Stronger than on any other row, and two more numbers to keep.
   - (C) The row takes the pale fill while pressed or hovered: a clear change, but it looks unselected for that moment, and under a pointer for as long as it rests there.
   - Maintainability: A and C need no number. An app that chose the filled row draws two layers differently. Run time: no difference. Answered 2026-12-30 (the owner's A), seen on renderings in light and dark, in a browser on a PC; awaiting the council.
4. **How the catalog holds the modes' values** (Build).
   - (A) One marked block per mode, checked against the density files as the token block is (leaning): about 25 lines more in catalog-check, and the drawings cannot drift.
   - (B) Values written by hand as the catalog's own variables: no check changes, but a changed mode leaves the drawing wrong unseen.
   - No difference for an app. Answered 2026-12-30 (the owner's A): one marked block per mode, checked against the density files.
5. **A pack's own sizes per platform or mode** (Build; spec.md 4.1). The finance pack has none today.
   - (A) Refuse such files in a pack's folder until a pack needs one, with a message that says so (leaning): nothing is ignored in silence, and no unused code.
   - (B) Build the reading and a closed list for packs now: ready, but untested by any real value, and a list with no names on it.
   - No difference for an app. Answered 2026-12-30 (the owner's A): refused until a pack needs one. spec.md 4.1 then says that such files come with the first pack that needs them (step 10, its wording shown first).
6. **A look on a real phone** (Build, steps 12 and 13).
   - (A) The owner opens the catalog in both themes, on the PC and on a phone, before each of the two commits (leaning).
   - (B) On the PC only.
   - No difference in maintainability, run time or an app's size. Answered 2026-12-30 (the owner's A): both themes, on the PC and on a phone, before each of the two commits.
7. **The Android proof** (Test, step 16).
   - (A) By tests on the zip's bytes, the made-up mobile value included, and the owner builds the rehearsal's core zip once in a throwaway Android app (leaning): the new forms, a comment before a resource and `0dp`, are then seen to build.
   - (B) By tests only: less work for the owner; the forms are ordinary XML, but not proven in a build.
   - No difference in run time or for an app. Answered 2026-12-30 (the owner's A): tests, and one build of the core zip by the owner in a throwaway Android app. Claude Code prepares the steps and names the values to read back. If finance names a mode other than Default, building its copy's zip in the same app is proposed then.
8. **The release** (Deploy): v1.9.0, MINOR (leaning), as intent-cr-11 outcome 8 says. The tag is the owner's. Answered 2026-12-30 (the owner's A): v1.9.0, MINOR.

## 11. Status and notes
- 2026-12-30: approved by the owner, who also asked for one more point in the release notes, on D-214; added to section 6 after the approval, with the Status line.
- 2026-12-30: decision 3 answered (the owner's A) and written into decisions.md as D-214, awaiting the council; the wording for spec.md 7.4, approved by the owner, goes in only after the council's yes (step 11): "On it the press and hover layers take `on-chip-on` too, each at its own alpha (D-214)."
- 2026-12-30: both look-ups run, five pages in all, each with the owner's yes; the results are in section 6.
- 2026-12-30: drafted after Design ended (66822f2), from section 4's trial; section 10's eight decisions asked one at a time and answered. The same day, after the advisor's reading of the draft (e1803bbe…868b): hover joins the press in decision 3, which now goes to the council as D-214; four more points in the release notes; OI-29 added to step 14. The owner is asking finance's council member for the pack's density mode.
- 2026-12-31: steps 2 to 9 are done, one commit each: step 2 edc36d2, step 3 9f32de7, step 4 7b0f887, step 5 2a2b553, step 6 4302895, step 7 2d475a6, step 8 ab1e6ab, step 9 eef10df. The owner approved their wording of spec.md and the commits the same day.
- 2026-12-31: the council approved D-214 as written, passed on by the owner the same day. Step 11 records it, and the approved sentence goes into spec.md 7.4.
- 2026-12-31: step 10 is done, 3567c33.
- 2026-12-31: step 11 is done, be328f4.
- 2026-12-31: step 12 is done, fb8dc96. The advisor's check of it found that text on the pale current row falls below 4.5 to 1 (D-202). The owner's answer is recorded as D-215, and step 12a is added. The council approved D-215 as written, passed on by the owner the same day.
- 2026-12-31: step 12a is done, 01cfb5d.
- 2026-12-31: step 13 is done, 75d887e. The owner looked at the catalog on the PC and on a phone before the commit (decision 6).
- 2026-12-31: OI-31 added to step 14, the owner's choice: the focus ring of the title band's outermost icons is settled by its own change request. spec.md and D-184 stay as they are.
- 2026-12-31: step 14 is done, 98dff33.
- 2026-12-31: step 15's search, in upper and lower case, over spec.md, README.md, the catalog and every token file. `iteration 16`: spec.md 35, 635 and 649, and the catalog's 13, 487 and 1037, each a record of when a part was made. `planned`: spec.md 133, 353 and 590 (OI-7), 58 (brands, motion and charts), 37 and 57 (the rule, and v2's record); README.md 5 (the rule), 32 (OI-7), 47 and 58 (brands). `until then`: spec.md 63 and 193 (v2.0.0, with OI-9), 130 (the first pack with sizes of its own), 640 (OI-7) and 646 (section 9 point 14); README.md 119 (OI-9). The token files: none. No hit is left of this iteration's planned parts.
- 2026-12-31: step 15 read spec.md whole against the built files. This iteration's three differences are fixed in the same commit (the Source line, 4.2's role table, 4.5); row C12 is closed; the older ones are OI-32 and OI-33, the owner's choice.
- 2026-12-31: finance's council member named Default, passed on by the owner the same day. Step 10 builds with it, so the finance pack's core copy gets nothing beyond the core's own changes (section 1).
- 2026-12-31: step 15 is done, 357a3de.
- 2026-12-31, step 16, Test, on 357a3de: 356 of 356 tests pass and all nine checks print "ok". The branch pushed and draft pull request #34 opened, on the owner's word. Its checks passed, the rehearsal and its rebuild included (Release run 52981015646), but for CodeQL: alert 6, `js/xss-through-dom`, high, in the catalog's script. A false alarm: every call of `make()` gives a fixed element name, and the value was only added as plain text.
- 2027-01-01: the catalog's line rewritten so the value no longer passes through `make()`'s arguments (b3d85ab, the owner's choice). The page's structure is identical before and after in Chrome at 360, 800 and 1400 px (Claude Code, headless); 356 of 356 tests pass and all nine checks print "ok". Pushed on the owner's word. #34's checks on b3d85ab all pass; CodeQL has no open alert, and alert 6 is marked fixed. The rehearsal (Release run 53007582410): "92 files rebuilt", "MINOR after v1.8.0", "ok". Both runs' throwaway drafts are deleted.
- 2027-01-01: the rehearsal's 92 files against v1.8.0's published ones: the same names, 86 identical by SHA-256, six different, as planned. Those six hold only the 22 added names, the 3 changed values and the 3 marks; in each Android zip only `res/values/corp_core.xml` differs. The six copied over v1.8.0's in proof/release-files/ with the owner's yes, asked first; all 92 there then equal the rehearsal's.
- 2027-01-01, **the browser proof**, by the owner on Windows, in Chrome 159.0.8154.113 and Firefox 162.0.2, each in light and dark: cases 1 to 11 pass, the card's padding is 12px on all four sides, and exactly six fonts load, all with status 200. The console: no errors in Chrome; in Firefox one error, the `favicon.ico` 404 (proof/ has none). With the sheets in reverse order, in dark, case 11 stays light at 26px (Chrome only). Safari not run.
- 2027-01-01, **the Android proof** (decision 7), by the owner: the rehearsal's core zip in a throwaway app, all 23 resource files equal, BUILD SUCCESSFUL. Read on the screen (a screenshot): `corp_space_0` 0 dp, `corp_layout_content_share` 0.9 as a float, the 16 steps, the other five added sizes, the three changed values and the three deprecated sizes, each as in the file. The comment above `corp_band_side` seen in the project's file. Android Gradle Plugin 9.4.1, compileSdk 37; the device an emulator, Pixel 9 Pro XL, Android 17.0, x86_64. Neither finance zip built: finance names Default (decision 7). Step 16 is done.
- 2027-01-01: step 16's record is committed, 56e11d0, and pushed on the owner's word. #34's checks on it all pass, with no open CodeQL alert. The rehearsal (Release run 53025823596): "92 files rebuilt", "MINOR after v1.8.0", "ok"; its throwaway draft is deleted. Its files were not downloaded: since b3d85ab only this file and README.md have changed, which are in no release file. #34's text was brought level the same day, with the owner's yes.
- 2027-01-01, step 17, Deploy: the review, section 12. The owner's A: findings 1, 2 and 6 fixed in the same commit, findings 3 and 4 recorded as OI-34, finding 5 the owner's confirmation before publishing.
- 2027-01-01, step 17, the merge and the release. The review's commit, 0575ece, pushed on the owner's word; #34's checks on it all passed: Checks (run 53079864025), CodeQL with no open alert (run 53079857891), and the rehearsal with its rebuild, "92 files rebuilt", "MINOR after v1.8.0", "ok" (Release run 53079864051). Finding 5: on the owner's word, Claude Code compared ATS's main on GitHub with 4d81745, read only: "identical", 0 commits. The owner confirmed on 2027-01-01 that ATS is unchanged. #34 was marked ready on the owner's word; no Copilot review came before the merge. msfsgh approved it at 03:57:51 UTC, with no comments, and the owner merged it at 04:03:21 UTC as bcb7130, whose tree equals 0575ece's (ede45021). Local main fast-forwarded (`git pull --ff-only`, the owner's yes): 356 of 356 tests pass there and all nine checks print "ok"; Checks (run 53085899770) and CodeQL (run 53085897831) on main passed, no open alert. The owner made and pushed the signed tag v1.9.0 (tag object 08db1e2a, on bcb713030182e83a5d1b1669d7f8cf5d7f59c0e7; GitHub verifies its signature). On the tag, Checks passed (run 53155679177), and in Release run 53155679132 `attach` and `rebuild` passed: "92 files rebuilt", "MINOR after v1.8.0", "rebuild-check: ok". The draft's 92 files equal by SHA-256 those of the rehearsal on b3d85ab, which both proofs used. Claude Code set the title and the checked notes (SHA-256 01bde5730faa36eb3ad5e3bedda79a33dfa0cf02ced582a101e686b097fff2dc, an LF file) on the draft with the owner's yes, and read them back equal. The owner published it at 15:12:43 UTC; `gh api repos/GHGHOrg/corporate-design-system/releases/tags/v1.9.0 --jq .immutable` printed `true`; `gh release verify v1.9.0`: "Release v1.9.0 verified!"; it is the latest release, with 92 files. Not done, as the notes say: Safari, a screen reader, and a build of the finance pack's two Android zips. The merge record: this Status, this entry, the notes' heading, finding 5, and plan/open-items.md's OI-14 and OI-22 done, on the branch docs-iter-16-merge-record.

**Release notes for v1.9.0**, as published 2027-01-01 15:12:43 UTC (the first line is the release's title):

> **v1.9.0: the spacing scale, density modes and the grid**
>
> **What changes on screen**
>
> Three sizes change. An app sees them once it raises its pin.
>
> | Size | Before | Now | What you see |
> | --- | --- | --- | --- |
> | `space.inset` | 10 | 12 | Cards and rows have 2 more padding on each side. A long text may wrap a line earlier. |
> | `layout.column-min-width` | 360 | 270 | Two content columns fit in narrower windows, from about 676 wide at normal text size. |
> | `layout.column-max-width` | 516 | 528 | A dialog may be a little wider. Content columns can be much wider: this size now limits them only in the reader's narrow setting (below). |
>
> **ATS Asset System: in the change request that raises its pin**
>
> 1. **Change the tests that expect `space.inset` to be 10.** It is 12.
> 2. **Read three more kinds of file:** `tokens/platforms/mobile.tokens.json`, the finance pack's `density.json`, and the file of the mode it names in `tokens/density/`. The order is: the shared file, the density mode, the platform, the platform's value for that mode; the last one that holds a value wins. Until ATS reads them it shows Default and the shared sizes, whatever these files say, and nothing warns it. Today that makes no difference: finance's mode is Default, and the mobile file holds no value.
> 3. **Move the title band's contents to the content's edge.** On a phone the title starts at 12, not 16; beside a back arrow at 48, not 52. `band.side` is no longer used for this.
> 4. **Check its screens on a phone**, in both themes and at the largest text size. The list under "Try on a phone" says where to look first.
>
> **What every app must do**
>
> These rules are in the spec, and no size in the files does them for you.
>
> - **Wider windows:** from 840 wide, content takes 90% of the space beside the rail (`layout.content-share`); from 600 wide, a single column does so too. The space between columns is 16 from 600 wide and 24 from 840, and from 840 the side margin is at least 24 (`layout.gutter-medium`, `layout.gutter-expanded`).
> - **A narrow setting:** let the reader switch wide content to narrow, where each column is at most 528 wide at normal text size (`layout.column-max-width`). Remember the choice, and show the setting only where it clearly changes the width.
> - **Narrow controls:** filter chips, text buttons, small buttons and tabs inside a screen are at least 48 wide. Lines of chips are 16 apart (`chip.row-gap`). Medium buttons have a touch area of 48. The dense date picker's rows are 48 apart, and the box that marks a day grows with the text.
> - **Touch areas stay 48:** every control has a touch area of at least 48 each way, on the web and with a mouse too. Exceptions: a link inside running text, and the days of the date picker in a window under 336 wide, which are narrower but still 48 tall.
> - **Icon-only bar or rail, in light:** the selected tab has a line under its icon and no pill.
> - **Tab names:** keep them short from the start. A name is never cut and never runs into the next tab. In light, where a tab is narrower than 84, its pill is as wide as the tab.
> - **Side rail:** where the tabs do not all fit, pick one way for all screens: closer together and then scrolling, scrolling, or icons only. Every tab can be reached and stays at least 48. A name of several words wraps to two lines first; where a name is still wider than the rail, the rail grows.
> - **Low windows:** in a window under 480 tall, or with the keyboard open, the buttons of a dialog and at the foot of a screen can always be reached, and never cover the field being typed in or its message. A dialog is at most 528 wide at normal text size. In a window under 480 tall the title band scrolls away with the content and comes back as soon as the reader scrolls back.
> - **Dense fields:** Dense fields now grow with the reader's text size. At 150% and 200% they are wider, at 200% also taller, and may move under their label. At normal text size, a long refused value makes its field wider, and a long choice in a pick field wraps and may move under its label. Check your dense forms on a phone at the largest text size.
> - **Standard fields:** Standard fields now grow with the reader's text size, so the label no longer covers the value; at normal text size they stay 56 tall. A label too long for the outline stands above its field. Where a number, an amount or a date is wider than its field, show the whole value directly under it, and show in the field that part is out of view; screen readers are told the value once. Free text now wraps, and its field grows, at normal text size too. Check your forms on a phone at the largest text size.
> - **Summary card:** a figure that does not fit on one line takes a smaller size. It is never cut.
> - **Comparison table:** where it does not fit, the whole table changes form, never single rows. An amount is never cut or broken.
>
> **A list beside its details: the current row**
>
> The row whose details are shown is marked in one of three ways, and the app picks one. Two of them follow a color rule that no token carries:
>
> - **Filled row:** draw the press and the hover in `on-chip-on`, each at its own strength: the press at 0.1, the hover at 0.05 in light and 0.06 in dark. The usual layers hardly show there (D-214).
> - **Pale fill and indicator:** draw all text on that row in `text`, gains and losses too. Their own colors are too faint there; the sign tells them apart (D-215).
>
> Tell assistive technology which row is current:
>
> - **On the web**, `aria-current="true"` on that row; in a `listbox`, `aria-selected="true"` on the option whose details are shown, instead. A list moved through with arrow keys is a `listbox`, or a list that can take the focus itself; one whose rows are links or buttons is moved through with Tab.
> - **On Android**, one selected row in a selectable group. What TalkBack says there is not known yet, so try it.
>
> **The finance pack's density mode is Default**
>
> Each branded-house or endorsed pack now names one of four density modes for all its apps: Compact, Default, Comfortable or Sparse. Finance chose Default, so its copy of the core, `corp-core-finance*`, changes only as the core does.
>
> **What's new in the files**
>
> - **22 new names:** the spacing scale's 16 steps, `space.0` to `space.2400`, each named by its size times 25 (`space.300` is 12); `layout.gutter-medium` (16), `layout.gutter-expanded` (24), `layout.content-share` (0.9), `chip.row-gap` (16), `row.indicator-width` (3) and `tile.min-width` (138).
> - **On Android, `layout.content-share` is a float:** read it with `ResourcesCompat.getFloat()`.
> - **3 names on their way out**, with their old values until v2.0.0:
>
>   | Name | Value | Instead |
>   | --- | --- | --- |
>   | `band.side` | 4 | `space.100`, an equal value; the title band's contents now follow the content's edge |
>   | `layout.max-width` | 1040 | No equal value: see `layout.content-share` |
>   | `layout.max-width-wide` | 1600 | No equal value: see `layout.content-share` |
>
>   The ready-made files mark them at the name: a comment in the CSS and in Android's files, a `deprecated` field in the JSON.
> - **Token files for each platform and density mode:** `tokens/platforms/` and `tokens/density/`. The web and mobile hold no size of their own yet. A later release that adds one says so in its notes.
> - **The component catalog** draws the scale, the four modes, the grid and the standard layouts.
>
> **Try on a phone**
>
> - the date picker in landscape, and with large text
> - the title band with TalkBack
> - a form with the keyboard open
> - long texts in cards and rows, which have a little less room
>
> **Nothing removed or renamed**: this is a middle-number release.
>
> **Known gaps**: the new layouts and rules were seen in a browser, not in an app, and not with a screen reader. On an ordinary pressed row in light, the finance pack's gains and losses are a little under the contrast text needs (4.38 and 4.32 to 1, where 4.5 is asked); a later change settles it. In dark, the text of the outline button on the summary card is under it too, at 4.09 to 1 under a pointer and 3.67 when pressed (4.81 at rest); this is older than this release and by calculation, and a later change settles it. New in this release: in Compact and Default mode, in windows under 840 wide, the focus ring of the title band's outermost icons falls 4 outside the screen on one side, so a keyboard user sees it on three sides only. In v1.8.0 it just fitted. This is by calculation, not seen on a device; a later change settles it. The web outputs were tested in Chrome 159 and Firefox 162, in light and dark; Safari has not been tested. `corp-core-android.zip` was built once in a small test app, where the new, changed and deprecated sizes read as expected; neither of the finance pack's two Android zips (`corp-finance-android.zip` and `corp-core-finance-android.zip`) was built in an app.
>
> **Release files**: none added or removed; 6 changed: `corp-core.css`, `corp-core-base.json`, `corp-core-android.zip`, `corp-core-finance.css`, `corp-core-finance-base.json` and `corp-core-finance-android.zip`. 92 files, 117,145,006 bytes, 7,710 more than v1.8.0.
>
> See decisions.md D-162 to D-215, and spec.md 4.1, 4.4, 4.7 and 7.

## 12. Findings
The review at step 17 (Deploy), 2027-01-01, by Claude Code, which built the change, against intent-cr-11's eight outcomes, spec.md and this file, on 56e11d0, the whole branch from 2e11637 (31 commits, each signed). Outcomes 1 to 7 are built and checked; outcome 8, the release, is the owner's. The release condition is met: the council approved D-214 and D-215 on 2026-12-31, and finance named Default the same day. The files section 5 lists as unchanged are unchanged. 356 of 356 tests pass and all nine checks print "ok". Read in full: the changes to the scripts and to spec.md. Only skimmed: most of the new tests and the longer decision texts. The catalog's drawings were not looked at again. No High finding; one Medium, since fixed.
1. **Medium:** the draft release notes left out the reader's narrow setting (D-195, D-197; spec.md 4.4), which every app must offer, and said a column "may be a little wider", though `layout.column-max-width` now limits columns only in that setting: two columns in a window 1599 wide are 664 each by default, where 516 was the limit before (D-198). **Fixed in Deploy** (2027-01-01, the owner's A and wording): the table's line, and a new point after "Wider windows".
2. **Low:** for the current row on the web, the notes asked for `aria-current="true"` and then named a `listbox`, where it does not take the place of `aria-selected` (section 6, look-up 2). **Fixed in Deploy** (2027-01-01, the owner's A and wording).
3. **Low:** token-check's check 15 accepts four kinds of wrong value in a platform's file, tried with made-up files: a dense field taller than the standard one (against D-211), breakpoints out of order, a smallest column wider than the widest, and a negative size. No platform file holds a value today, so no released value is affected. **Recorded as OI-34.**
4. **Info:** `space.margin`'s description in base.tokens.json, "Screen side margin.", leaves out that from expanded up the side margin is `layout.gutter-expanded` (D-183). No output carries descriptions. **Recorded as OI-34.**
5. **Info:** the notes' points for ATS rest on the advisor's reading of 2026-12-27 (main 4d81745), and ATS's build has not been tried with the new names, such as `space.025`. The owner confirms before publishing that its generator has not changed since. **Confirmed** by the owner 2027-01-01: ATS's main is still at 4d81745. Its build with the new names stays untried until it raises its pin.
6. **Info:** section 11 lacked the last run on 56e11d0 and the Android versions. **Added in Deploy** (2027-01-01).
