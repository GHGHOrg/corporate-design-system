# plan/iterations/07-readme-and-script-fonts.md

Stage: Build. Status: In progress: step 1 (approved by the owner 2026-12-05). Agent: Claude Code (CLAUDE.md section 6).
Source: intent/intent-cr-02-readme-and-script-fonts.md (accepted 2026-12-05); plan/open-items.md OI-3 and OI-6; spec.md v2 as on main at 1a300bf with this iteration's Design edits; decisions.md D-01 to D-101; CLAUDE.md as on main at 1a300bf. Branch iter-07-readme-and-script-fonts from 1a300bf.

## 1. Outcome
OI-3 and OI-6 done in one MINOR release (the owner's choice, 2026-12-05): README.md rewritten for v2 and every platform; the five scripts' fonts listed in fonts/scripts/ and attached to each release by CI (D-99); the six script token files in tokens/scripts/ (D-101) with their checks; spec.md's planned script parts built. The owner tags v1.1.0 after the merge, with release notes (intent section 2, outcome 5).

## 2. Refs
- intent/intent-cr-02-readme-and-script-fonts.md: sections 2, 5 and 7 (answers 1 to 6).
- spec.md: section 3 rules 3, 15 and 16; 4.1 (Scripts); 4.3; section 6; section 9 points 5, 9 and 10.
- decisions.md: D-50, D-51, D-55, D-59 to D-71, D-96, D-97, D-99, D-100, D-101.
- CLAUDE.md sections 4, 5, 7 and 8.

## 3. Out of scope
- OI-4's renames, packs and palette; outputs (OI-5); the Figma set (OI-8).
- Cutting fonts down for the web (each app; D-51, D-100).
- Any change to fonts/fonts.json, the Asap files or the three core token files.

## 4. Design decisions
- D-99 (2026-12-05, the owner's A and A): script fonts' lists committed, files on the release; one folder per script. spec.md section 6.
- D-100 (2026-12-05, the owner's A after two look-ups): a font with a Reserved Font Name (Fira) is served whole. spec.md section 3 rule 3, section 6.
- D-101 (2026-12-05, the owner's A; amends D-68): one token file per script. spec.md 4.1, 4.3.
- Recorded without a decision: spec.md 4.3 and section 9 point 10 (three look-ups on `palt`, Figma and Android line breaking).

## 5. Files
- fonts/scripts/greek/, cyrillic/, japanese/, simplified-chinese/, tamil/: each a fonts.json (file, gitBlob, source: the pinned URL, and for a file inside a zip the path in it) and the font's licence text.
- scripts/font-check.mjs and its tests: a script list's files are not committed, so the check reads the list's form (every entry with file, gitBlob and source; the licence present), and, given a folder of downloaded files (`--files <folder>`), checks every blob as it does for Asap. Asap's check is unchanged.
- scripts/fetch-script-fonts.mjs and its tests: downloads each list's sources (Node's built-in fetch), unzips what is zipped (a minimal reader for stored and deflated entries with zlib), keeps only the listed files, so CI and a person get the same files.
- .github/workflows/release.yml: on a `v*` tag, the fetch, the font check with `--files`, and `gh release upload` of the files; on a pull request that changes it, a dry run without the upload. Its permissions are `contents: write` for that job only; actions pinned as check.yml's are, versions looked up on the day.
- tokens/scripts/latin, greek, cyrillic, japanese, simplified-chinese and tamil `.tokens.json` (D-101).
- scripts/script-check.mjs and its tests: latin equals base.tokens.json's `type` tokens; scripts of one group share every line height; every family stack starts with Asap (or Asap Condensed); the name check's rule 5 over the folder (scripts/name-check.mjs already reads it).
- README.md: rewritten (intent answer 5).
- spec.md: the planned script parts made built; plan/open-items.md: OI-6 moved to step 4 (after OI-3), the later steps one down, OI-6's row to D-99 and D-101, OI-3 and OI-6 set done.
- CLAUDE.md section 8: the new checks and the release workflow (the owner's yes at that step).
- This file; the release notes for v1.1.0 drafted in section 12.

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one commit per step with the owner's yes.
1. The intent, D-99 to D-101, spec.md's Design edits, plan/open-items.md's Step column and OI-6 row, and this file.
2. The sources, looked at before anything is written: each download shown and approved, into the session's scratchpad, scanned; the licences read (Glow Sans's inside its zips); each file's coverage read from its character map (Greek and Cyrillic in Fira; Tamil; kana and Han in Glow Sans) and Noto Sans Tamil's width range; the blobs computed. Findings in section 12; a source that fails stops the step for the owner.
3. fonts/scripts/: the five lists and licences; the font check's list form and `--files`.
4. The fetch script and its tests (with a made-up zip and a local file server in the tests, nothing fetched by the checks).
5. The release workflow, proven by its dry run on the pull request.
6. tokens/scripts/ and the script check.
7. README.md.
8. spec.md built, plan/open-items.md, CLAUDE.md section 8, the release notes draft.
9. Review against the intent and spec.md; findings by severity; the pull request drafted.
After the merge (Deploy): the owner tags v1.1.0; the release workflow attaches the fonts; the release's files are checked against the lists.

## 7. Stubs
None.

## 8. Risks
1. **The upstream disappears.** Glow Sans's repository is archived (2023). Mitigation: the lists hold each file's hash, so a changed or missing file fails the release; if a source vanishes, the files of the last release are the copy, and a new source is a change request.
2. **Large downloads in CI**: about 236 MB of Glow Sans zips per tag. Mitigation: only at tags and in the workflow's own dry run; the pull request checks fetch nothing.
3. **A licence inside the files differs from the repository's** (Glow Sans: MIT in the repository). Mitigation: step 2 reads the licence in the zips before any list is written.
4. **The release workflow can write to the repository's releases.** Mitigation: `contents: write` for that one job, on tags only; the dry run has read-only permissions; actions pinned.
5. **A zip reader written by hand.** Mitigation: it handles only stored and deflated entries, refuses anything else, and its output is checked by hash.
6. **README.md promises more than is built.** Mitigation: it marks every planned part as planned and points to spec.md.

## 9. Proof
- `node --test "scripts/*.test.mjs"` green, each new check with a test that the real files pass and a made-up broken file fails.
- Every listed blob equal to the downloaded file's `git hash-object` (step 2).
- The release workflow's dry run green on the pull request; after the tag, the release holds every listed file and the check passes on them.
- `git diff --check` clean; line endings kept.

## 10. Decisions needed from you
0. This file.
1. At step 2: each download (URL and reason shown first).
2. At step 5: the release workflow's write permission.
3. At step 7: README.md's text, read as a whole.
4. At step 8: the CLAUDE.md section 8 edit.

## 11. Status and notes
- 2026-12-05: branch iter-07-readme-and-script-fonts created from 1a300bf (the owner's yes). Intent accepted after questions 1 to 5; question 6 and D-101 settled in Design; D-99, D-100 and D-101 and spec.md's Design edits written (the owner's yes). Look-ups (the owner's yes each time): three searches on the fonts' files, two pages on the OFL FAQ and Glow Sans's licence, three searches on Figma's OpenType features and Android's text settings.
- 2026-12-05: this plan approved and spec.md's header set to D-01 to D-101 (the owner's "yes to all"). Step 1: plan/open-items.md's Step column puts OI-6 at step 4, after OI-3, and OI-4 and OI-5 one down; OI-6's row follows D-99 and D-101. A slip, repaired before any commit: my first command for the Step values ran in PowerShell with a `$1` inside double quotes, which PowerShell expanded to nothing, so rows OI-4 to OI-6 lost their first three columns; they were restored from the committed copy by a script file and put back in ID order, and the diff against HEAD then showed only the three Step values and line 9's note.

## 12. Findings
(Filled from step 2.)
