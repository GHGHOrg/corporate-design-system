# plan/iterations/13-locks-and-endorsement.md

Stage: Build. Status: **Approved 2026-12-24 by the owner** at SHA-256 e1dec869dc5b424dc10e144787f7a89a030ccf65fdddcc9ba88a6427223fd7aa (CRLF working copy; the staged blob fb4cd8fe), after the owner's staged check and four changes (steps 4, 5 and 7, risks 6 and 8, section 5's contrast pairs); section 10's decisions 1 to 9 not yet answered. Agent: Claude Code.
Source: intent/intent-cr-08-locks-and-endorsement.md (accepted 2026-12-16; amended 2026-12-22 and 2026-12-23, each accepted; corrected 2026-12-22 and 2026-12-24); spec.md and the intent as accepted by the owner at the end of Design, 2026-12-24, after a staged check of the files as committed at 4f59053, SHA-256 (CRLF working copies), accepted then as committed: spec.md d9365c51f4abc83f3a186db9478e8e651132200d90588f5e3c0e6c0894a2afc8, then d9365c51f4abc83f3a186db9478e8e651132200d90588f5e3c0e6c0894a2afc8 (unchanged); intent-cr-08 8b605c71f49dddc7a7396a57a88b216b5bce4f28b3fc4d40098e0c8e674dd894, then 697ce0c67d511d6f4a4d1d43b8220902d55d176de1f72e4129909353b2cc8f2e (committed b24ddd7); decisions.md D-144 to D-155 (D-16, D-35 and D-48 amended); decisions.md D-01 to D-155; plan/open-items.md OI-12, OI-13, OI-26. Branch iter-13-locks-and-endorsement, rebased onto main at 8e103fe.

## 1. Outcome
intent-cr-08's outcomes 1 to 8 in one MINOR release, v1.7.0 (CLAUDE.md section 4: tokens added and a value changed; no name dropped). The core gains four status ramps (`crimson`, `amber`, `emerald`, `azure`; D-150), three slot families (`warning`, `success`, `info`) and three roles (`status-warning`, `status-success`, `status-info`; D-145); its `error` family moves from `bronze` to `crimson`, and dark `error` from step 5 to step 6, so a non-finance app's errors turn red when it raises its pin. `bronze` is re-placed (#B7A182 at 6, #7F5714 at 10; D-151). The finance pack gains the ramps `iris` and `steelblue`, its first palette.tokens.json (re-pointing `error` to bronze, `success` to iris and `info` to steelblue; D-151), a locks.json locking the four status families (D-148) and an endorsement.json (D-146). New checks: the allowed list of four families and the palette file's rules (D-151 as amended, D-154), the lock check (D-144, D-148), the endorsement file's check (D-146), and the colour-blindness check (D-149, D-150). The notice banner, the warning line and the done heading take the status colours (D-152); the endorsement slot is drawn in the catalog with a stand-in mark (outcome 4; D-155). README.md explains the layers (outcome 6). The finance pack's core copy zip is built in an Android app (OI-26).

## 2. Refs
- intent-cr-08: section 2 (outcomes 1 to 8, as amended and corrected), section 5 (constraints), section 6 (not in scope), open questions 6 and 9 (Build).
- spec.md: section 3 rule 5; 4.1 (Locks per industry, Allowed re-pointings, The palette file's rules, Extensions); 4.2 (the ramps and words, the placement table, the slot families, which slot a role takes, the role table, Telling colours apart); 7.4 (progress row); 7.5 (notice banner, warning line, done heading); 7.10 (endorsement slot); section 9 point 15.
- decisions.md: D-16, D-35 and D-48 as amended; D-102; D-134 to D-143; D-144 to D-155.
- plan/iterations/14-palette-and-cascade.md: the tiers, hue-steps' printout and splice, the outputs proof, the copy zip (decision 4, risk 9).
- plan/open-items.md OI-12, OI-13, OI-26.

## 3. Out of scope
- intent-cr-08 section 6, and what Design left to later change requests: a pack's locked extras; brands and their files (OI-10); `paper` or `ink` on the allowed list (D-154 (1)); a wider allowed list (D-151 as amended); the data colours' own simulation (OI-7, D-149).
- ATS's own change request (intent-cr-08 section 5): its generator reading the finance pack's core copy, before it pins v1.7.0.
- The renames to family names: v2.0.0 (D-142).
- The merge record's items (section 11): OI-12, OI-13 and OI-26 done in plan/open-items.md; the Status line of this file.

## 4. Design decisions
As spec.md states them at 4f59053 and decisions.md D-144 to D-155. Nothing is decided here that changes spec.md; a Build finding that would is asked first.

## 5. Files
New:
- tokens/finance/palette.tokens.json: 45 re-pointings, `color.palette.error-1` to `-15` to `{color.hue.bronze-n}`, `success-n` to `{finance.color.hue.iris-n}`, `info-n` to `{finance.color.hue.steelblue-n}` (D-151).
- tokens/finance/locks.json: exactly `{"locked": ["error", "warning", "success", "info"]}` (D-148).
- tokens/finance/endorsement.json: exactly `{"places": {"about": [<forms>]}}`, the forms as decision 5 settles (D-146, D-155 (1)).
- The colour-blindness check and its test (decision 3): D-149's pipeline (Viénot 1999 protan and deutan, Brettel 1997 tritan, libDaltonLens's matrices; clip; XYZ IEC 61966-2-1 D65; CIELAB D65; CIEDE2000 kL = kC = kH = 1); the pairs of spec.md 4.2 (Telling colours apart) in each theme, for the core and each pack's core copy against its own roles; the floor 10, with no exceptions for status against status and against the keep-apart list; data and pack pairs as seen normally, an exception only by the owner's record (none today), simulated values reported.
- The pack files' checks and their tests (decision 4): locks.json (D-148: read with pack.json's model; the core minimum from one constant; the repeat, unknown key or name, house-of-brands and missing-file cases; the lock check taking a lock list and a lower layer's re-pointings as arguments, with a made-up pack-locked family failing); endorsement.json (D-146: the closed place list, `about` today; the four forms; each refusal D-146 lists; no generator reads it).
- This file.

Changed:
- scripts/hue-steps.mjs and its test: `PLACED` gains `crimson`, `amber`, `emerald`, `azure` (core) and `iris`, `steelblue` (finance), and `bronze` becomes `["#B7A182", "#7F5714"]`; `FAMILIES` core gains `warning`, `success`, `info` and points `error` to `crimson`. The placement test as decision 9 settles.
- tokens/color.light.tokens.json, tokens/color.dark.tokens.json: the four new ramps' 60 hues (8 placed, 52 provisional) and bronze's new values from hue-steps' printout; the three new families' 45 slots and the `error` family's 15 re-pointed to crimson; the roles `status-warning`, `status-success`, `status-info` (D-145) with their `$description` uses, light and dark at the steps D-150 gives; dark `error` to `error-6`.
- tokens/finance/color.light.tokens.json, color.dark.tokens.json: `iris` and `steelblue`, 30 hues (4 placed, 26 provisional).
- scripts/token-check.mjs and its test: `ALLOWED_REPOINTINGS` holds the four status families' 60 slots; D-154's rules, each with a made-up failing test (a token of another `$type`; slot n to step m; two ramps; a family with slots missing; a single slot to a slot, a role or a literal); a made-up pack re-pointing `warning` passes and one re-pointing `action` fails (D-151 as amended). The two existing palette tests (the empty list) are rewritten to the four families, not deleted: each still fails a re-pointing the list does not hold.
- scripts/palette-check.mjs and its test: `CORP_KEYS` gains `locked` (D-144), with a made-up failing test for each of D-144's five conditions; the slot and hue counts (152 to 212 core hues, 167 to 212 slots; 30 to 60 finance hues).
- scripts/contrast-check.mjs's pairs, scripts/contrast-pairs.json and its test: each status icon colour at 3:1 on `card`, `page` and `float` in both themes (D-150, D-152), `status-info`'s 3.01 noted; the endorsement slot's `text` pairs (D-155), sourced to D-155 or, where a `text` pair exists already, the source added to it; each pack's core copy measured, its `error` at 4.5:1 on its new values: dark #B7A182 is 4.57:1 on dark `float` (5.80 on `card`, 6.95 on `page`), light #7F5714 5.16 on `card` and `float` and 5.60 on `page`, so a change to dark `float` is checked against it, as with `status-info`'s 3.01.
- scripts/token-layers.mjs, the generators and the release path: no change expected; the new roles reach every output and each pack's core copy (D-138), the copy now differing from the core in the re-pointed roles' values. rebuild-check's name guard passes (no name dropped).
- catalog/: the token block (three new roles; `error`'s new value; the finance copy's values where the catalog draws them), the notice banner, the warning line, the done heading and the progress row as spec.md 7.4 and 7.5 now draw them, and the endorsement slot with a stand-in mark (outcome 4, decision 1); catalog-check run.
- README.md: the status colours and where they are used; the section "Layers: core, packs and brands" rewritten as outcome 6 and decision 2 say; each wording shown first.
- CLAUDE.md sections 3 and 8 (the finance pack's three new files, the new checks and the count, `ALLOWED_REPOINTINGS`), each wording shown first.
- proof/web-outputs.html: only if the new roles need showing (spec.md 4.7.1); rerun at this MINOR.
Unchanged: icons/, fonts/, tokens/base.tokens.json, tokens/finance/base.tokens.json, tokens/scripts/, the generators' code (unless a test shows otherwise, asked first), spec.md and decisions.md (unless a finding is asked first), plan/open-items.md (the merge record).

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one signed commit per step with the owner's yes. Every new check is written test first (CLAUDE.md section 1, rule 5), its failing run shown.
1. This file.
2. hue-steps: `PLACED` and `FAMILIES` (section 5), test first as decision 9 settles; its printout (`node scripts/hue-steps.mjs core|finance`) saved to the scratchpad, and each new placed colour's step checked equal to D-150's and D-151's (none moved).
3. token-check: the allowed list of four families and D-154's rules, test first on made-up packs, each failing with its message; the real files pass (no palette file yet).
4. The pack files' checks (decision 4): locks.json and the lock check (D-148), endorsement.json's check (D-146), and palette-check's `locked` mark (D-144), each test first on made-up files, the "missing file" refusals (an endorsed or branded-house pack without locks.json or endorsement.json) included, each shown failing a made-up pack. The two pack-file checks are exported but not yet connected to `checkAll()`: the finance pack, an endorsed pack, has neither file until step 7, and its locks.json names the families `warning`, `success` and `info`, which exist only after step 6, so the files cannot come earlier. The real files pass.
5. The colour-blindness check (decision 3), test first: the 34 Sharma pairs within 0.0001; the made-up 9.9 pair failing, naming the pair, the theme, the way of seeing and the value. Before the matrices are written: libDaltonLens.c is fetched again (a web fetch, asked first with the tool, the address `raw.githubusercontent.com/DaltonLens/libDaltonLens/master/libDaltonLens.c` and the reason), into the scratchpad, its SHA-256 compared with D-149's (6503e903…), and each matrix value copied from it and checked against the re-derivation within 0.000005; the Sharma pairs taken from ciede2000testdata.txt the same way (asked first, its SHA-256 compared with D-149's 44aebb39…). If a fetched file's SHA-256 differs from D-149's, stop and report; nothing is copied from it. Not run on the real files until step 8.
6. The core's two theme files: palette-check's real-files test updated first and shown failing (the new counts); the hue lines spliced from the saved printout as iteration 14's decision 2 (changed 2026-12-22) set out (one command shown and asked first, .NET reads and writes, the inserted lines equal to the printout byte for byte, CR = LF, `git diff --check`); the slots, roles and `error`'s re-pointing by Edit. Proof of what changed (decision 6): every output's name and SHA-256 before and after; the changed outputs exactly those that hold `error` or a new role.
7. The finance pack: its two theme files (iris and steelblue from the printout, the same way), palette.tokens.json, locks.json and endorsement.json; then the two pack-file checks connected to `checkAll()`, and their real-files tests written and passing. The same before-and-after proof: only the finance copy's outputs and the finance layer's change.
8. The pairs: contrast-pairs.json (section 5); the colour-blindness check on the real files, core and finance copy, with D-150's real pair (core light `status-warning` vs `status-success`, 10.0, protan) as a test that must pass, and D-150's seven pairs under 11 printed as known items.
9. The release path: the owner opens the iteration's pull request as a draft so the rehearsal runs (CLAUDE.md section 7); v1.6.0's outputs compared with the rehearsal's (every changed output named and explained, every unchanged one equal byte for byte); the name guard against v1.6.0; the Android build of `corp-core-finance-android.zip` in a throwaway app (OI-26, decision 8).
10. The catalog (section 5), catalog-check green.
11. Documents: README.md (decision 2) and CLAUDE.md sections 3 and 8, each wording shown first; spec.md read against the built files, any change asked first.
12. Test: the checks and the proof of section 9 with the real output; the browser proof rerun at this MINOR against the rehearsal's artifact (CLAUDE.md section 3).
13. Deploy: review against intent-cr-08, spec.md and this file, findings by severity in section 12; the pull request marked ready; v1.7.0's release notes drafted (the core's errors turn red; the finance copy's `error` moves, light ΔE00 2.7, dark 10.2 from step 5 to 6; ATS reads the finance copy before it pins, intent-cr-08 section 5; D-143's warning). The owner merges, tags and publishes after `rebuild` passes; the immutable check run and recorded. After the merge: the merge record (section 3).

## 7. Stubs
None.

## 8. Risks
1. **A resolved value drifts where none should** (a slot or role pointed wrongly). Mitigation: steps 6 and 7 hash every output before and after, and name each changed output; the rehearsal compares v1.6.0's outputs.
2. **A non-finance app's errors turn red, and ATS's too if it reads the core.** This is intended (intent-cr-08 outcome 8); ATS reads the finance copy first (section 5). Mitigation: the release notes and README.md.
3. **A status pair at the floor falls under 10** when a ramp is re-placed later. Mitigation: the check fails at 9.9; D-150 lists the seven pairs under 11.
4. **The placement test's "none 3 L* off"**: five new placed colours are 3.2 or 3.7 off (spec.md 4.2's table). Mitigation: decision 9; no assertion is loosened without the owner.
5. **A copy error in 90 new hues** (78 computed). Mitigation: hue-steps prints them, the splice is compared byte for byte, palette-check recomputes every provisional step.
6. **The finance pack refused between steps 4 and 7** (an endorsed pack with no locks.json or endorsement.json, which cannot come before step 6's families). Mitigation: the two pack-file checks join `checkAll()` only at step 7, with the files; their made-up failing tests, the "missing file" refusals included, are shown at step 4; each step's commit keeps the checks green.
7. **The copy zip's new values never built.** Mitigation: OI-26's Android build at step 9.
8. **The colour-blindness matrices typed wrong.** Mitigation: the Sharma test, and the matrices copied from libDaltonLens.c, fetched again at step 5 (asked first) and matched to the SHA-256 D-149 records, each value checked against the re-derivation within 0.000005.

## 9. Proof
- `node --test "scripts/*.test.mjs"` green after every step (271 tests today; each new test listed at its step); each new check's failing run shown first.
- Each command prints its "ok" (the new checks included).
- Steps 6 and 7: the sorted name-and-SHA-256 printouts of every generated output before and after, the changed outputs named; the spliced lines equal to hue-steps' saved printout.
- The colour-blindness check's report: every pair's lowest value, D-150's seven pairs under 11 as known items, no exception.
- Step 9: the rehearsal's `rebuild` passing; the name guard against v1.6.0; the Android build's result.
- The browser proof rerun (step 12).
- `git diff 8e103fe --stat -- icons/ fonts/ tokens/base.tokens.json tokens/finance/base.tokens.json tokens/scripts/` shows nothing.
- Every link and anchor in changed documents resolves.
- `git diff --check` clean; CR and LF counts equal in every changed file; no whole-file change but the new ones.
- After the release: the immutable check's output.

## 10. Decisions needed from you
0. This file.
1. **The About-screen part of the core minimum** (intent-cr-08 open question 6, Build): (A) a rule in spec.md (7.10, as written) and in README.md's list of checks each app runs, the catalog drawing the slot alone as outcome 4 asks; (B) the same, and the catalog draws an About screen with the slot. Maintainability: A adds one README line; B a catalog section to keep level. The checks' run time: no real difference (catalog-check's run grows by one section). Cost to an app raising its pin: none either way (the catalog is not an output). Leaning A.
2. **The form of the layers section** (intent-cr-08 open question 9, Build): (A) words and tables only; (B) the same plus a Mermaid diagram of the three layers; (C) the same plus an image file. Maintainability: B is text, checked by eye in the pull request; C is a binary to redraw on every change. The checks' run time: none. Cost to an app: none (README.md is not an output). Leaning B, as the intent leans.
3. **Where the colour-blindness check lives, and Sharma's 34 pairs** (Build): a new scripts/distinct-check.mjs with its own `checkAll()` and command, the 34 pairs written into its test with their source (leaning), or inside contrast-check.mjs. Maintainability: contrast-check measures WCAG ratios; the simulation is about 150 lines of different maths, kept apart as palette-check was (iteration 14, decision 1). The checks' run time: under a second either way (a few hundred pairs). Cost to an app: none.
4. **Where the pack files' checks live** (Build): token-check.mjs checks 10 and 11, beside check 8's pack.json (leaning: one reader, `readPacks()`, already loads each pack's folder), or a new scripts/pack-check.mjs. Maintainability: token-check is 309 lines; two small checks of about 40 lines each keep the pack files together. The checks' run time: no real difference. Cost to an app: none.
5. **The finance pack's endorsement forms** (Build; the owner's for the council, S48, intent-cr-08 outcome 5): `about` with `words-with-symbol`, `words-only` and `symbol-only` (leaning; `full-logo` waits for a one-colour version, D-155 (1)), or fewer. Recorded in decisions.md as taken for the council. Maintainability: none. Run time: none. Cost to an app: an endorsed finance app shows the mark on its About screen in one of the listed forms.
6. **How step 6 proves what changed** (Build): iteration 14's one-off `node -e` printing every output's name and SHA-256, before and after, asked first (leaning), with the changed names listed and explained.
7. **The release**: v1.7.0, MINOR (intent-cr-08 outcome 8: a value changes, tokens added, no name dropped). The tag is the owner's.
8. **The Android proof of the copy zip** (OI-26, Test): the owner builds `corp-core-finance-android.zip` in the throwaway project (leaning, as OI-26 requires), the core's zip beside it for comparison.
9. **The placement test** (Build): hue-steps.test.mjs asserts today's 37 placed colours, the largest distance 2.74 and "none 3 L* off" (lines 72 to 109). With the new ones, the largest is 3.7 (#5185C7) and bronze's entries change. (A) keep the test for the colours placed before this iteration, bronze moved to its new values, and add a second test pinning each new colour's step and distance as spec.md 4.2's table gives them, the largest 3.7 named (leaning: nothing loosened; D-150 records that the distances bind nothing); (B) one test over all, its limit raised to 4. B loosens an assertion, which CLAUDE.md section 1 rule 5 forbids without the owner.

## 11. Status and notes
- 2026-12-24: drafted after Design ended (b24ddd7).

## 12. Findings
None yet.
