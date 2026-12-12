# plan/iterations/10-pack-models.md

Stage: Deploy. Status: Done 2026-12-13: pull request #22 merged as c013179 (approved by msfsgh); released as v1.3.0 (published 2026-12-12 17:23:23 UTC, 25 fonts attached). The plan was approved by the owner 2026-12-13 (CLAUDE.md section 1, rule 4), after two revisions the same day (section 11), and section 10's decisions 1 and 2 answered the same day (both A); drafted 2026-12-12. Agent: Claude Code (CLAUDE.md section 6).
Source: intent/intent-cr-05-pack-models.md (accepted 2026-12-12; 6ea2903); spec.md 4.1 and decisions.md D-106 and D-107 as committed in Design (c47cb12); decisions.md D-01 to D-107; plan/open-items.md OI-11; plan/spikes/ten-year-picture.md S36, S37, S46, S48, L52 (a8a3591, section 8.3; branch spike-ten-year-picture, kept, not merged). Branch iter-10-pack-models from dd202a7.

## 1. Outcome
intent-cr-05's six outcomes in one MINOR release, v1.3.0 (CLAUDE.md section 4; open question 3): the finance pack states its brand model, `endorsed`, in tokens/finance/pack.json (outcomes 1 and 3; D-106, D-107); the token check refuses a pack with no pack.json, another value or another key (outcome 2); decisions.md D-48 and CLAUDE.md section 4 say that an industry's change of model is always MAJOR (outcome 4; S46), and that a pack's pack.json added is MINOR; spec.md, README.md, CLAUDE.md sections 3 and 8 and intent.md's Versions line brought level (outcome 5). No token, icon or font is added, renamed, removed or changes value: an app that raises its pin sees no change in its build or its look.

## 2. Refs
- intent-cr-05: section 2 (outcomes 1 to 6), section 5 (constraints), section 7 (open questions 1 and 2 answered; 3 and 4 here, section 10).
- spec.md 4.1 (Industry packs; D-106, D-107) and its Source line.
- decisions.md: D-48, D-52, D-54, D-55, D-106, D-107.
- plan/open-items.md OI-11.
- CLAUDE.md sections 3, 4, 5, 6 and 8.
- intent.md section 2 (The brand models) and section 4 (Versions).

## 3. Out of scope
- What a brand may define under each model, and the brand layer (intent-cr-05 section 6).
- plan/open-items.md OI-5, OI-7 and OI-12 to OI-18. pack.json holds the model only.
- Keys other than `model` in pack.json, by D-106's own rule: a later item that needs one (OI-15 will give a pack its defaults and narrowed sets, likely in the same file) widens the check and spec.md 4.1 in its own change request and release, so no key enters unchecked. A chosen consequence, not a risk.
- The Component Catalog: it shows the finance pack's tokens and icons, not its model; catalog-check is unchanged.
- Any change in the first app. It is pinned at v1.0.0, takes the core only, and never reads pack.json (D-106).

## 4. Design decisions
- Design stage (c47cb12): spec.md 4.1 says where and how a pack states its model; decisions.md D-106 (pack.json: its name, its exact shape `{"model": "<value>"}`, the values `branded-house`, `endorsed` and `house-of-brands`, any other key refused; the first app's generator checked read-only) and D-107 (the finance pack is endorsed, taken by the owner for the council, S48).
- intent-cr-05 open question 1 answered in Plan (the owner's A: endorsed); open question 2 in Design (the owner's A: pack.json).

## 5. Files
- tokens/finance/pack.json: new; exactly `{"model": "endorsed"}` and a final line end, CRLF in this working copy as the other files.
- scripts/token-check.mjs: `readPacks()` also reads each pack's pack.json, keeping a missing file or a parse error as such; a new check 8, `checkPackModel()`, refuses a pack whose pack.json is missing, not valid JSON, not an object, holds a key other than `model`, or a `model` other than the three values; it is added to `checkAll()`. Folders that are not packs (tokens/scripts/, and tokens/motion/ when OI-7 adds it) stay as they are, since a pack is still a folder holding the core's three files. scripts/catalog-check.mjs and scripts/contrast-check.mjs also call `readPacks()`; they read only each pack's `light`, `dark` and `base`, so the pack.json it now reads leaves them unaffected.
- scripts/token-check.test.mjs: tests that the real files pass, and that made-up packs fail with their message: no pack.json; not valid JSON; an array; an unknown value (`endorse`); a second key; `"model"` twice (section 8); and one passing case for each of the three values.
- decisions.md: D-48 gains the full rule (MAJOR for a change of model, MINOR for a pack's pack.json added), by open question 4's answer (section 10, decision 2).
- CLAUDE.md: section 3, tokens/finance/'s line names pack.json and the model (D-106); section 4, short and citing D-48 for the rest: MAJOR also when an industry's brand model changes, MINOR also when a pack's pack.json is added; section 8, token-check runs eight checks, the eighth named.
- spec.md: 4.1 loses "planned, plan/open-items.md OI-11" once the file and the check exist (asked first, CLAUDE.md section 5).
- README.md: the finance pack's line (line 24) names its model, endorsed, in plain words; the file table (line 113) names pack.json.
- intent/intent.md: section 4, Versions: its first clause, the intent's own statement of the rule (S46), stays; its second clause says D-48 holds the rule, no longer that D-48 and CLAUDE.md section 4 will gain it (asked first; the old and new sentence shown).
- This file.
- After the merge, in the merge record: plan/open-items.md marks OI-11 done; this file's status.

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one signed commit per step with the owner's yes.
1. This file.
2. The check and its tests, test first (CLAUDE.md section 1, rule 5), in this order: the tests written; check 8 written; the checks run before pack.json exists, so the real-files test fails with "finance: no pack.json" (the output shown); tokens/finance/pack.json written; the checks run green. The step commits only once green (outcomes 1 to 3).
3. decisions.md D-48 (the full rule: MAJOR for a change of model, MINOR for a pack's pack.json added) and CLAUDE.md sections 3, 4 and 8 (outcome 4, and outcome 5's CLAUDE.md part).
4. spec.md 4.1's "planned" removed, README.md's two lines, intent.md's Versions line (outcome 5); each edit of spec.md and intent.md shown and asked first.
5. Test: the checks and the proof of section 9, with the real output.
6. Deploy: review against intent-cr-05, spec.md and this file, findings by severity; the pull request and the release notes for v1.3.0 drafted. The owner opens and merges the pull request and makes the tag; release.yml attaches the fonts. After the merge: the merge record in a second small pull request, as #20 was for iteration 09.

## 7. Stubs
None.

## 8. Risks
One risk remains, outside this repository's reach:
1. **The first app changes before it raises its pin.** D-106's check read its generator as it is today. This repository cannot check the first app's later code. Mitigation: OI-9 already says its generator must read tokens/finance/ before it raises its pin to v2.0.0; a reader that lists every file in a pack's folder would meet pack.json then. The release notes say pack.json is not a token file; the first app's own build and checks catch the rest.

Closed by this plan:
2. **Duplicate keys.** `JSON.parse` keeps the last of two equal keys, so `{"model": "endorsed", "model": "x"}` would read as one key. Closed: check 8 counts `"model"` in the raw text and refuses more than one; a test proves it.
3. **A byte-order mark in pack.json.** Windows tools can add one, which `JSON.parse` refuses. Closed: such a file fails check 8, so it can never pass; the file is written without one (the Write tool) and converted to CRLF as the other files.
4. **Version wording drifts.** Closed by stating the rule once: D-48 holds the full sentence; CLAUDE.md section 4 says it short and cites D-48; intent.md's Versions sentence is the intent's own (S46) and points to D-48. A drift would need an edit of D-48 itself.
5. **The release is MINOR, but adds no token.** Closed: step 3 writes into D-48 and CLAUDE.md section 4 that a pack's pack.json added is MINOR, so v1.3.0 follows the written rule, not an exception.

## 9. Proof
- `node --test "scripts/*.test.mjs"` green after every step (95 tests today; each new test listed at step 2). At step 2, the real-files test shown failing before pack.json exists, with its message.
- `node scripts/token-check.mjs` prints "token-check: ok"; on a scratchpad copy of tokens/ without tokens/finance/pack.json it prints the finance problem and exits 1 (both outputs shown).
- tokens/finance/pack.json is 1 line plus its line end, parses, and holds exactly one key.
- `git diff dd202a7 --stat -- tokens/ icons/ fonts/` shows only tokens/finance/pack.json added: no token, icon or font file changed.
- D-48 holds the full rule (MAJOR for a change of model, announced with a deprecation period, dated by the council; MINOR for a pack's pack.json added); CLAUDE.md section 4 states both short and cites D-48; intent.md's Versions sentence agrees with D-48 and points to it.
- Every link and anchor in changed documents resolves; CLAUDE.md's table of contents is not affected (no heading changes).
- `git diff --check` clean; CR and LF counts equal in every changed file; no whole-file change except the new ones.

## 10. Decisions needed from you
0. This file.
1. **Where check 8 lives** (Build). A: in scripts/token-check.mjs, as `checkAll()`'s eighth check, beside the pack checks it builds on (one place reads the packs; CLAUDE.md section 8 says "eight checks"). B: a new scripts/pack-check.mjs (one more file and test file, its own command, readPacks() imported). For each: maintainability, A one place to change when OI-15 adds keys, B one more file; the checks' run time, no measurable difference (under a millisecond for one small file); the cost to an app that raises its pin, none either way (scripts/ is not read by apps; the release's size grows by pack.json's 22 bytes (stored LF) in both). Leaning A. Answered 2026-12-13 (the owner's A): in scripts/token-check.mjs.
2. **How D-48 gains the rule** (intent-cr-05 open question 4; Build). A: D-48's row gains one dated sentence: "Amended <the day step 3 is done> (iteration 10): an industry's change of brand model is always a MAJOR release, announced first with a deprecation period (D-54), the council setting the date by which its apps raise their pin (plan/spikes/ten-year-picture.md S46); a pack's pack.json (D-106) added is MINOR (plan/iterations/10-pack-models.md, the owner's A, 2026-12-13)." B: a new decision, D-108, holding that sentence and "amends D-48", as D-103 amends D-63, with D-48 unchanged. Leaning A: OI-11 and intent.md section 4 both say D-48 gains it, and a reader of D-48 then finds it without a second row. Measures: maintainability, A one row to read for the version rule, B two rows that a reader joins; the checks' run time and the cost to an app that raises its pin, none either way (decisions.md is neither checked nor read by apps). Answered 2026-12-13 (the owner's A, on condition that the dated sentence names the source of each half: S46 for the MAJOR rule, this plan with the owner's A for the MINOR rule; the sentence above does).
3. **The release** (intent-cr-05 open question 3; Build): v1.3.0, MINOR, as outcome 6 and OI-11 expect, and as D-48 and CLAUDE.md section 4 say after step 3. Confirm, at step 6.
4. At step 4: the wording of spec.md 4.1, README.md's two lines and intent.md's Versions line, each shown before it is written.

## 11. Status and notes
- 2026-12-12: intent-cr-05 accepted and committed (6ea2903); Design committed (c47cb12). This file drafted.
- 2026-12-13: three fixes after the owner's read: the duplicate-key test added to section 5 (risk 3); D-48's amendment dated the day step 3 is done (decision 2); step 6's "#20" said to be iteration 09's merge record.
- 2026-12-13: risks revised after the owner's question whether they can be eliminated: the key rule moved to section 3 as a chosen consequence; duplicate keys, a byte-order mark, wording drift and MINOR-without-a-token closed (the rule stated once, in D-48, with MINOR for a pack's pack.json added); the first app's later code the one risk left. Two sentences made consistent with it (section 3's OI line, section 5's D-48 line).
- 2026-12-13: approved by the owner, on condition that section 10's decisions are answered; decision 1 answered (A). Two fixes from the owner: the Status names the decisions; step 2's order is tests, check 8, the failing run shown, pack.json, green. Decision 2 gains its three measures; section 5 notes that catalog-check and contrast-check also call `readPacks()` and are unaffected. Decision 2 answered (A, D-48's sentence naming S46 for the MAJOR half and this plan for the MINOR half).
- 2026-12-13, step 1 committed (7bd9a83, the owner's yes). Step 2, in the planned order: four tests added to scripts/token-check.test.mjs (check 8 passes each of the three models; readPacks() carries pack.json as text, or null; check 8 fails with its message on no pack.json, text that is not JSON, a byte-order mark, an array, no model, an unknown value, a second key and "model" twice; the command exits 1 on a pack without pack.json and 0 once it has one); check 8, `checkPackModel()`, written with `MODELS` and `PACK_FILE` in scripts/token-check.mjs and added to `checkAll()`. Run before pack.json existed: 99 tests, 96 pass, 3 fail, each with "finance pack: no pack.json; a pack states its brand model there (spec.md 4.1, D-106)" (the real files, the real-files command, and readPacks() on the real finance pack). The message reads "finance pack: …", as check 5's do, not the plan's shorter "finance: …". tokens/finance/pack.json then written, `{"model": "endorsed"}` and CRLF, 23 bytes: 99 of 99 pass; `node scripts/token-check.mjs` prints "token-check: ok"; on a scratchpad copy of tokens/ without pack.json it prints the finance problem and exits 1. `git diff dd202a7 --stat -- tokens/ icons/ fonts/` shows only tokens/finance/pack.json.
- 2026-12-13, step 2 committed (ad39d41, the owner's yes). Step 3: decisions.md D-48's row gains the dated sentence of decision 2, "Amended 2026-12-13 (iteration 10): …", naming S46 for the MAJOR half and this plan for the MINOR half; its own date (2026-12-02) kept. CLAUDE.md: section 3's tokens/finance/ line names pack.json and `endorsed` (D-106, D-107); section 4 adds "Also MAJOR when an industry's brand model changes, and MINOR when a pack's pack.json is added (D-48 as amended, which gives the rest)"; section 8 says `readPacks()` carries pack.json and `checkAll()` runs eight checks, the eighth described. No other file says "seven checks" outside plan/.
- 2026-12-13, step 3 committed (88e5ce7, the owner's yes). The owner noted a finding for the review at step 6: D-48's PATCH list lacks spec.md, which CLAUDE.md section 4 has (it was so before this iteration). Step 4, after the three edits were shown and the owner's A: spec.md 4.1 reads "D-106; since iteration 10" instead of "planned, plan/open-items.md OI-11"; intent.md section 4, Versions, keeps its first clause word for word and its second reads "D-48 holds this rule, and CLAUDE.md section 4 states it short", with a dated note naming intent-cr-05 and quoting the old words (the clause's own pointer to intent-cr-05 dropped, the owner's A, as the note names it); README.md line 24 names the finance pack's model, endorsed, in plain words with a link to tokens/finance/pack.json, and line 113's table row names pack.json.
- 2026-12-13, step 4 committed (8c1d591, the owner's yes). Step 5 (Test), run at 8c1d591: `node --test "scripts/*.test.mjs"` 99 tests, 99 pass, 0 fail; each command exits 0 and prints its "ok" (token-check, font-check, icon-check, contrast-check with 124 pairs measured, name-check, script-check, catalog-check). On a scratchpad copy of tokens/ without tokens/finance/pack.json, token-check prints "token-check: finance pack: no pack.json; a pack states its brand model there (spec.md 4.1, D-106)" and exits 1. tokens/finance/pack.json is `{"model": "endorsed"}` and CRLF, one line, one key. `git diff dd202a7 --stat -- tokens/ icons/ fonts/` shows only tokens/finance/pack.json (1 line added). The version rule: D-48 holds it in full (S46 for the MAJOR half, this plan for the MINOR half); CLAUDE.md section 4 states both short and cites D-48; intent.md's Versions sentence agrees and points to D-48. Links: 89 relative links and anchors in README.md, spec.md, CLAUDE.md, decisions.md, intent.md, intent-cr-05 and this file, none broken (a scratchpad script). Since dd202a7: 10 files, 245 insertions, 11 deletions; `git diff --check dd202a7` clean; CR equals LF in every changed file; no whole-file change except the three new files (intent-cr-05, this file, tokens/finance/pack.json).
- 2026-12-13, step 5 committed (71c431e, the owner's yes). Step 6 (Deploy): the review in section 12, two Low findings fixed with the owner's A after the wording was shown (L1: D-48's amendment adds spec.md to its PATCH list; L2: README.md's Versions table names a change of brand model and a new pack's model), three Info recorded; the pull request and v1.3.0's release notes drafted there.
- 2026-12-13, Deploy: step 6 committed (8caa699, the owner's yes); the branch pushed once and pull request #22 opened with msfsgh as reviewer (the owner's one-off permission); its checks green on 8caa699: checks, both CodeQL analyses (actions, javascript-typescript) and CodeQL's results. Pull request #22 merged as c013179 at 17:05:25 UTC on 2026-12-12 (2026-12-13 locally), approved by msfsgh; main's Checks and CodeQL green on c013179; local main fast-forwarded and the checks 99 of 99 on it. This merge record (the Status above, this note, plan/open-items.md OI-11 marked done) on branch docs-iter-10-merge-record.
- 2026-12-13, release: the owner tagged v1.3.0, signed, on c013179 and published the release with the notes of section 12 (`tokens/<pack>/pack.json` put in backticks so GitHub shows it); published 2026-12-12 17:23:23 UTC (2026-12-13 locally), not a draft; release.yml's run on the tag (49002664597) green; 25 fonts attached, as on v1.2.0.

## 12. Findings
Review at step 6 (Deploy), 2026-12-13, at 71c431e, against intent-cr-05, spec.md and this file: outcomes 1 to 4 met (ad39d41, 88e5ce7); outcome 5 met in spec.md, README.md, CLAUDE.md and intent.md (88e5ce7, 8c1d591), its last part, OI-11 marked done, in the merge record; outcome 6, the tag, the owner's after the merge. No High or Medium finding.
- **L1 (Low, pre-existing; the owner's).** decisions.md D-48's PATCH list read "README, decisions and catalog only"; CLAUDE.md section 4 reads "README, spec.md, decisions and catalog only". Fixed in this step (the owner's A, then the owner's wording): D-48's PATCH wording kept as written, and a dated amendment says the PATCH list also names spec.md.
- **L2 (Low).** README.md's Versions table did not say that a change of an industry's brand model is a first-number release, or that a new pack's brand model is a middle-number one; intent-cr-05 did not ask for it, but README.md is where people who apply the system read what a number means. Fixed in this step (the owner's A): both rows name it in plain words.
- **I1 (Info).** Check 8's messages read "finance pack: …", as check 5's do, not this plan's "finance: …" (recorded at step 2).
- **I2 (Info).** The duplicate-key count matches `"model"` as written; a key spelled with an escape (`"mod\u0065l"`) is not counted. The value `JSON.parse` keeps is still checked against the three models, so no invalid model can pass.
- **I3 (Info).** Risk 1 stays: the first app's generator was read as it is at its v1.0.0 pin; its later code is outside this repository.
- **Carried, untouched:** iteration 09's L1, L3 and L4, and its L2 for spec.md's Source line only (step 4 resolved it for intent.md, whose Versions line now points to D-48); iteration 08's I3.

**Pull request** (draft; the owner opens it): title "Iteration 10: each pack's brand model and its check (intent-cr-05, OI-11)". Description:

> intent/intent-cr-05-pack-models.md, built as plan/iterations/10-pack-models.md.
>
> - **pack.json**: each pack states its brand model in tokens/&lt;pack&gt;/pack.json, exactly `{"model": "<value>"}`, one of `branded-house`, `endorsed` or `house-of-brands` (spec.md 4.1; D-106). The finance pack's is `endorsed`, approved by the owner for the council (D-107).
> - **Check 8** in scripts/token-check.mjs refuses a pack with no pack.json, text that is not JSON, a non-object, no model, another value, another key, or `"model"` twice. Four tests, written first.
> - **Versions**: D-48 and CLAUDE.md section 4: an industry's change of brand model is always MAJOR (S46); a pack's pack.json added is MINOR. D-48's PATCH list names spec.md (review L1). README.md's Versions table says both in plain words (L2).
> - spec.md 4.1, README.md, CLAUDE.md sections 3 and 8 and intent.md's Versions line brought level.
>
> No token, icon or font added, renamed, removed or changed: `git diff dd202a7 --stat -- tokens/ icons/ fonts/` shows only tokens/finance/pack.json. The first app, pinned at v1.0.0, never reads pack.json (D-106). Checks: 99 of 99 locally. After the merge: tag v1.3.0 (MINOR) and the merge record.
>
> 🤖 Generated with [Claude Code](https://claude.com/claude-code)

**Release notes for v1.3.0** (draft; the owner edits them in the GitHub release):

> **v1.3.0: each pack's brand model**
>
> **What's new**
> - **A pack names its brand model** in a file of its own, tokens/&lt;pack&gt;/pack.json: `{"model": "branded-house"}`, `"endorsed"` or `"house-of-brands"` (spec.md 4.1). The token check refuses a pack without one.
> - **The finance pack is endorsed** (tokens/finance/pack.json): its brands form a visible family and show that they belong to the group. Approved by the owner for the council, which confirms or reopens it at its first meeting (D-107).
> - **Versions**: an industry's change of brand model is always a MAJOR release, announced first with a deprecation period, its date set by the council; a pack's pack.json added is MINOR, as here (D-48).
>
> **What an app must do**: nothing. No token, icon or font changed. pack.json is not a token file: a build that reads token files by name, as the first app's does, never opens it; a build that reads every file in a pack's folder should skip it.
>
> **Still deprecated, removed in v2.0.0**: unchanged from v1.2.0 (plan/open-items.md OI-9).
