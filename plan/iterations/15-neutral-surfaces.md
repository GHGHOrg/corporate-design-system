# plan/iterations/15-neutral-surfaces.md

Stage: Build. Status: **Approved** by the owner 2026-12-26 at SHA-256 04c807aceabcd1d3983478ea5c599b08920b646460e8cd60ef4d02e842d30597 (CRLF working copy; the staged blob c33efc00), after a staged check (CLAUDE.md section 1, rule 4); section 10's decisions 1 to 5 answered the same day. Agent: Claude Code.
Source: intent/intent-cr-10-neutral-surfaces.md and spec.md as accepted by the owner at the end of Design, 2026-12-26, after a staged check, SHA-256 (CRLF working copies), accepted then as committed: spec.md 6e50e2bcceae119088e69942d4324c0fcb5ee28562aef8b664ef1c6925f60ea1 (committed 781e321), then the same (unchanged); intent-cr-10 707c374ad3a2e8915c9c8af870719fc4419d367f1d85a73167d240f40438c135 (committed 02cdaed), then b2df64c6021a7631ca42e8db4b021b3d5643750447225a50d342f53bc4a04305 (committed f6dc57e); decisions.md D-157 to D-160 (D-08, D-102, D-136, D-141, D-150 and D-151 amended); decisions.md D-01 to D-160; plan/open-items.md OI-24. Branch iter-15-neutral-surfaces from main at 51fc606.

## 1. Outcome
intent-cr-10's seven outcomes in one MINOR release, v1.8.0 (CLAUDE.md section 4: hues added, values changed; nothing renamed or removed). The core gains five ramps, `coolgrey`, `violetgrey`, `softgrey`, `garnet` and `cerulean`, 75 chosen colours (D-157). Its `neutral` family moves from `navy` to `softgrey`; `text-secondary` and dark `band` move from `primary` to `neutral` (D-158, D-159). So `page`, `card`, `float`, `divider`, `text-secondary` and `icon-chevron` turn grey in both themes, and `band` in dark. The finance pack points `neutral` back to `navy`, and `ALLOWED_REPOINTINGS` grows from 60 slots to 75 (D-160), so an app that reads the finance copy of the core sees no change.

## 2. Refs
- intent-cr-10: section 2 (outcomes 1 to 7), section 5 (constraints), section 6 (not in scope).
- spec.md: 4.1 (Allowed re-pointings, The palette file's rules, Where today's colours go); 4.2 (Ramps, Placement, Provisional, Slot families, Which slot a role takes, the role table); 4.7 (Each pack's core copies); section 9 points 8 and 16.
- decisions.md: D-134 to D-139, D-141, D-148 to D-151, D-154, D-157 to D-160.
- plan/iterations/14-palette-and-cascade.md section 10 decision 2 (the splice) and plan/iterations/13-locks-and-endorsement.md section 10 decision 6 (the proof of what changed).
- plan/open-items.md OI-24.

## 3. Out of scope
- intent-cr-10 section 6: the rest of the navy; roles for the four unused ramps; hover and press; a brand layer; the shadow scale (OI-25) and the spacing scale (OI-14); renames and removals (OI-9).
- ATS's own change request (intent-cr-10 section 5): its generator handles or skips hues and slots, and it reads the finance copy, before it raises its pin.
- The merge record: OI-24 done in plan/open-items.md; the Status line of this file.

## 4. Design decisions
As spec.md states them at 781e321 and decisions.md D-157 to D-160. Nothing is decided here that changes spec.md; a Build finding that would is asked first.

**Tried on throwaway clones, 2026-12-26** (outside the repository; Build runs everything again). The change was applied in the order of section 6, and all 42 generated web, Android and icon outputs were hashed after each stage. The starting point equals v1.7.0's: nothing in tokens/, icons/, fonts/ or scripts/ has changed since that tag.

| After | Outputs changed from today's | Tests failing of 306 (cumulative, no test updated) |
|---|---|---|
| step 2, first the hue script alone | 0 | 2 |
| step 2, then the ramps in both theme files | 0 | 3 |
| step 3, the finance pack | 0 | 5 |
| step 4, the core's surfaces | 4: `corp-core.css`, `corp-core-light.json`, `corp-core-dark.json`, `corp-core-android.zip` | 20 |

The font sheets were not generated in the trial; no change to them is expected.

## 5. Files
New: this file.

Changed:
- scripts/hue-steps.mjs and its test: `PLACED.core` gains the five ramps, each with its 15 codes, after `azure` (step 2); `FAMILIES` core points `neutral` to `softgrey` (step 4). The printout is then the source of the lines in the theme files.
- tokens/color.light.tokens.json, tokens/color.dark.tokens.json: 75 hues each, none marked provisional (step 2); the 15 `neutral` slots to `softgrey`; `text-secondary` to `neutral-10` (light) and `neutral-5` (dark); dark `band` to `neutral-14` (step 4). `band`'s `$description` stays true.
- tokens/finance/palette.tokens.json: 15 re-pointings, `neutral-n` to `{color.hue.navy-n}`, 60 in all; its `$description` names `neutral` and D-160 (step 3).
- scripts/token-check.mjs and its test: `ALLOWED_REPOINTINGS` holds the four status families and `neutral`. The core minimum of the locks, `STATUS_FAMILIES`, stays the four (step 3).
- Tests that pin today's values or counts, each changed only where D-157 to D-160 change the value (decision 2): scripts/hue-steps.test.mjs, palette-check.test.mjs, token-check.test.mjs, contrast-check.test.mjs, distinct-check.test.mjs, token-layers.test.mjs, web-tokens.test.mjs, android-outputs.test.mjs, catalog-check.test.mjs.
- scripts/contrast-pairs.json: only `source` notes that quote a changed figure (light `status-info`, 3.02 in the core, 3.06 in the finance copy). No pair and no minimum changes.
- catalog/: thirteen values in the token block, six in light and seven in dark (step 4); one sentence in the finance part (decision 3, step 5).
- README.md: the Colors row; the finance pack's row on the core colours it changes; the JSON example, which shows today's `page`; the sentence saying the finance copy's values equal the core's; and "Approves for the council until it first meets", since the council has met. Each wording shown first (step 5).
- CLAUDE.md sections 3 and 8: the allowed list and the counts (75 slots, twelve close pairs); and the three proposed additions, each with a yes of its own (step 5): say before overwriting a folder; convert a CRLF file after a heredoc appends to it; never build a RegExp from a string in a test.
- spec.md and decisions.md: no change expected; anything found is asked first.

Unchanged: icons/, fonts/, tokens/base.tokens.json, tokens/finance/color.light.tokens.json, tokens/finance/color.dark.tokens.json, tokens/finance/base.tokens.json, tokens/finance/pack.json, locks.json and endorsement.json, tokens/scripts/, the generators' code, palette-check.mjs, contrast-check.mjs, distinct-check.mjs, .github/, proof/web-outputs.html.

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one signed commit per step with the owner's yes. In steps 2 to 4 the tests are changed first and shown failing. The checks are green at every commit. The finance pack comes before the core's surfaces, so finance's copy is never grey at any commit (decision 1). **Against v1.7.0**: at steps 2 to 4 every web, Android and icon output is generated and its SHA-256 compared with the one generated from the tag v1.7.0; step 6 compares all release files with v1.7.0's published ones.
1. This file.
2. **The five ramps.** Tests first: hue-steps' placement test gains the five ramps, each code on its own step, the distances spec.md 4.2's table gives, the largest `coolgrey-5`'s 3.1, the key list, and the placed core colours, 39 to 114; the printout's counts; palette-check's real-files test, 212 hues to 287, 171 provisional unchanged. Then `PLACED`, the codes read from the intent's table by script, not retyped. Then the 75 lines spliced from hue-steps' printout before `white` in both theme files, as iteration 14's decision 2 set out: one command, shown and asked first; the lines equal to the printout byte for byte. Proof: all 75 codes in each file equal the intent's table, and every output is byte-identical to v1.7.0's.
3. **The finance pack.** The two token-check tests first, shown failing: the allowed list's 75 slots, and the palette file's 60 re-pointings; a made-up pack that points `neutral` to a core ramp passes. The made-up failing test for `action` stays as it is. Then the list and the palette file. Proof: every output still byte-identical, since the core's `neutral` is still navy.
4. **The core's surfaces.** The pinned tests first (section 5, decision 2), the twelve close pairs among them. Then `FAMILIES`, the slots, `text-secondary` and dark `band`, and the catalog's thirteen values in the same step, so catalog-check stays green. Proof: only `corp-core.css`, `corp-core-light.json`, `corp-core-dark.json` and `corp-core-android.zip` change; a key-level diff of the two JSON files lists the changed keys with old and new values, exactly `page`, `card`, `float`, `divider`, `text-secondary` and `icon-chevron` in both themes and `band` in dark; the Android zip's changed entries are the same keys in `values` and `values-night`; the finance copy differs from the core in 18 values, nine in each theme. Before the commit, the owner looks at the catalog in both themes, on the PC and on a phone (decision 4); whether the single file shows its fonts on a phone is checked then.
5. **Documents.** The catalog's sentence, README.md, and CLAUDE.md sections 3 and 8, each wording shown first; the three CLAUDE.md additions asked one by one. spec.md read against the built files.
6. **Test.** The pull request opened as a draft, with the owner's yes, so the rehearsal builds the release files; they are compared with v1.7.0's, where exactly the four core outputs differ, and the name guard passes. The checks and section 9's proof with the real output. The browser proof rerun at this MINOR on the rehearsal's files: proof/release-files/ holds an earlier run's files, so say so and ask before overwriting them.
7. **Deploy.** Review against intent-cr-10, spec.md and this file, findings by severity in section 12; the pull request marked ready; v1.8.0's release notes drafted. They lead with the core colours that change, and tell ATS what to do before it raises its pin: fix its generator, so it handles or skips `color.hue` and `color.palette` (D-143), and read the finance copy of the core (`corp-core-finance*`, or the pack's palette.tokens.json if it generates from the token files), or its surfaces turn grey. The owner merges, tags and publishes after `rebuild` passes; the immutable check run and recorded; then the merge record.

## 7. Stubs
None.

## 8. Risks
1. **A finance app turns grey.** Mitigation: the finance pack goes first (step 3), and every finance output is compared byte for byte after each step and against v1.7.0's.
2. **An app that reads the core's own files turns grey without expecting it**, ATS among them (intent-cr-10 section 5). It is intended for apps outside finance. Mitigation: nothing changes until an app raises its pin; the release notes and README.md say it first.
3. **A copy error in 150 hue lines.** Mitigation: they come from the script's printout, never typed, and are compared with the intent's table.
4. **A code refused by a check.** The work stops and the owner decides; no code is adjusted and no check loosened (intent-cr-10 section 5). In the trial none was refused.
5. **Almost no margin in light:** `text-secondary` at 0.89 on `card` is 4.51:1 (minimum 4.5), `status-info` 3.02:1 (3), `link` 4.56:1 (4.5). Mitigation: contrast-check measures them at every run.
6. **A test loosened while its pinned value changes.** Mitigation: decision 2; each changed assertion listed in the step's report with its old and new value.
7. **The look on a real phone is unseen** (D-159). Mitigation: decision 4.

## 9. Proof
- `node --test "scripts/*.test.mjs"` green after every step (306 tests today), and each check's command printing "ok".
- Steps 2 to 4: the web, Android and icon outputs' SHA-256 against v1.7.0's, the changed ones named; step 4's key-level diff.
- The 75 codes in both theme files equal to the intent's table.
- distinct-check: twelve pairs under 11, seven in the core and five in the finance copy, no exception; contrast-check: 150 pairs, and 150 again on the finance copy.
- The rehearsal's `rebuild` and name guard against v1.7.0; the browser proof rerun.
- `git diff 51fc606 --stat -- icons/ fonts/ tokens/base.tokens.json tokens/finance/base.tokens.json tokens/finance/color.light.tokens.json tokens/finance/color.dark.tokens.json tokens/scripts/` shows nothing.
- Every link and anchor in changed documents resolves; `git diff --check` clean; CR and LF counts equal in every changed file; no whole-file change but this one.
- After the release: the immutable check's output.

## 10. Decisions needed from you
1. **The order** (Build). (A) The ramps, then the finance pack, then the core's surfaces (leaning): finance's copy is right at every commit, and steps 2 and 3 are proven to change nothing. (B) The core's surfaces before the finance pack: the finance copy is grey for one commit. Maintainability, the checks' run time and what an app gets: no difference, since a release holds all of it. Answered 2026-12-26 (the owner's A, in the order the owner gave: section 6).
2. **The tests that pin today's navy figures** (Build). (A) Keep every old figure, now asserted on the finance copy, which still holds it, and add the core's new figures beside it (leaning): nothing is lost, and the test also proves that finance keeps today's look. About 15 more assertions, with no measurable run time. (B) Replace the old figures by the new: shorter, but no test then holds finance's figures. No difference for an app. Answered 2026-12-26 (the owner's A).
3. **The finance part of the catalog** (Build). It is drawn on the core's surfaces, so it turns grey, while a finance app stays navy. (A) One sentence there says that finance apps keep navy surfaces through the finance copy (leaning): no check changes. (B) Draw that part in the finance copy's navy: truer, but catalog-check holds every `--corp-` variable to the core's value, so the check needs a new rule, more to maintain. No difference for an app. Answered 2026-12-26 (the owner's A): the sentence says that finance apps keep navy surfaces; its wording is shown first, at step 5.
4. **A look on a real phone** (Build, step 4). (A) The owner opens the changed catalog in both themes on the PC and on a phone before step 4's commit (leaning): it closes the gap D-159 records. (B) On the PC only; the first app that takes the grey checks its phone. No difference in maintainability, run time or an app's size. Answered 2026-12-26 (the owner's A): on the PC and on a phone.
5. **The release** (Deploy): v1.8.0, MINOR (leaning), as intent-cr-10 outcome 7 says. The tag is the owner's. Answered 2026-12-26 (the owner's A): v1.8.0, MINOR.

## 11. Status and notes
- 2026-12-26: drafted after Design ended (f6dc57e), from the trials of section 4; the order set by the owner the same day (section 6), and section 10's decisions 1 to 5 answered.
- 2026-12-26, step 5, spec.md amended in Build (the accepted spec.md of 781e321 changed after Design ended, the wording approved by the owner): 4.2's `status-info` row gives the finance copy's light ratio on `card` and `float` as 3.06:1, not 3.01:1, and names both colours. 3.01 was the core's #317FFF on the navy surfaces; the finance copy's `status-info` is steelblue, #5185C7 (D-151). Found by Claude Code at step 4, whose contrast test holds 3.06. Section 5 corrected with it. No token, pair or minimum changes.
- 2026-12-26, step 5, an older fault fixed in the catalog, with the owner's yes: the refused field's caption said "Refused: bronze, never red", wrong since v1.7.0, which made the core's `error` red (D-150) and left the caption as it was. It now says "Refused: the error red; bronze in the finance pack". Found by Claude Code at step 4; not part of intent-cr-10. No token or drawing changes.
- 2026-12-26, step 5, an older fault fixed in README.md, with the owner's yes: "Using it on the web" said that the finance copy's values are the same as the core's, wrong since v1.7.0, when the pack re-pointed its status colours (D-151). It now says what differs. Named in intent-cr-10 outcome 6.
- 2026-12-26, step 5, the owner's B: CLAUDE.md gets no hue count, so section 5 no longer names 287 hues for it. palette-check prints the count at every run; a number in CLAUDE.md would need an edit by hand at every new ramp.
- 2026-12-26, before step 6, a commit of its own, not part of intent-cr-10: D-161 records that the council confirmed the owner's earlier approvals for it (S48) at its first meeting, 2026-12-25. spec.md's Source line now reads D-01 to D-161, with the owner's yes. No token, script or output changes.
- 2026-12-26, step 6, Test. The branch pushed once at 45acf7d and draft pull request #32 opened, both on the owner's word. Its checks all passed: CI 309 of 309, CodeQL with no open alert, the rehearsal (Release run 51896768311) and its rebuild on a fresh runner, "92 files rebuilt", "MINOR after v1.7.0", "ok"; the rehearsal's draft deleted. The rehearsal's 92 files against v1.7.0's 92 published ones: the same names, 88 identical, four different, as planned: `corp-core.css`, `corp-core-light.json`, `corp-core-dark.json` and `corp-core-android.zip`, with six values changed in light and seven in dark, the same in all four. Those four copied over v1.7.0's in proof/release-files/ with the owner's yes, asked first; all 92 there then equal to the rehearsal's. **The browser proof**, by the owner on Windows, in Chrome 159.0.8154.113 and Firefox 162.0.2 (64-bit), each in light and dark: every case passes. Safari not run, as before. README.md's Safari sentence now names v1.8.0's proof (the owner's yes).

## 12. Findings
The review at step 7 (Deploy), 2026-12-26, against intent-cr-10's outcomes 1 to 7, spec.md (as amended at step 5 and by D-161's commit) and this file, on 0fbf167, the whole branch from 51fc606 (12 commits, each signed). Outcomes 1 to 5 are built and checked; outcome 6's documents are level but for findings 2 and 3, since fixed, OI-24's "done" left for the merge record (section 3); outcome 7's release is the owner's. The files section 5 lists as unchanged are unchanged. No High finding; one Medium, since settled, which the advisor added at the staged check and Claude Code had missed.
1. **Medium:** D-159, the dark title band following the page, changes the core, and every core change is the council's (intent.md section 3). It has only the owner's approval, dated 2026-12-26, after the council's first meeting of 2026-12-25, from which on the owner no longer approves for the council (D-161). The owner asked the council, which approved it 2026-12-26. **Settled in Deploy** (2026-12-26): D-159 and spec.md 4.1 amended with its approval and date. The merge no longer waits for it.
2. **Low:** README.md, Versions, ends "An app that takes the ready-made files sees no change". It speaks of added tokens, but can be read as saying that v1.8.0 changes nothing for such an app, whose surfaces turn grey if it takes the core's own files. The sentence before it names ATS's generator and v1.6.0 only, not the finance copy, which ATS must also read before v1.8.0. **Fixed in Deploy** (2026-12-26, the owner's A): the wording shown first; it also tells a finance app that generates its code from the token files to apply tokens/finance/palette.tokens.json.
3. **Low:** spec.md 4.7 dates `neutral`'s re-pointing "from intent-cr-10's release", where `error`, `success` and `info` have "from v1.7.0"; the release is v1.8.0 (section 10, decision 5). **Fixed in Deploy** (2026-12-26, the owner's A): "from v1.8.0", the Source line recording it.
4. **Low:** section 5 does not list scripts/catalog-check.test.mjs, which step 4 changed (its made-up page and one expected message hold `page`'s value). **Fixed in Deploy** (2026-12-26, the owner's A): the file added to the list.
5. **Info:** contrast-check has no pair for `icon-chevron` or `divider`, before this change or after it. `icon-chevron` equals `text-secondary`, whose pairs are measured (the lowest here 5.73:1, on light `card`); `divider` on `card` is 1.42:1 in light, as before, and 1.63:1 in dark (1.64 before), a line that carries no meaning alone. No action.
6. **Info:** cards sit closer to the page than on navy: CIEDE2000 2.5 in light (3.5 before) and 4.7 in dark (6.8), as D-158 records. The owner saw it in the catalog, on the PC and on a phone, and approved it (step 4); the release notes say it. No action.
7. **Info:** proof/web-outputs.html draws `page`, `card` and `text-secondary`, not `float`, `divider`, `band` or a pack's core copy, so the browser proof covers only the first three of the changed colours; the catalog draws them all. No action.
8. **Info:** the rehearsal compared with v1.7.0 ran on 45acf7d. The commits after it change documents only, which are in no release file; the push after this record runs it again. No action.
9. **Info, process:** the accepted spec.md held a wrong figure, 3.01:1 for the finance copy's light `status-info`; step 4's test found it, and step 5 corrected it with the owner's yes (section 11).
