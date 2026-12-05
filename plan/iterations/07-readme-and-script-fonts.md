# plan/iterations/07-readme-and-script-fonts.md

Stage: Build. Status: Done 2026-12-05: pull request #12 merged as 267872c, with the release fixes #13 (8a87c2e) and #14 (66f6973); released as v1.1.2 (published 2026-12-04 19:22:39 UTC, 25 fonts attached). No intent file for #13 and #14 (the owner's waiver). Agent: Claude Code (CLAUDE.md section 6).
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
- 2026-12-05: this plan approved and spec.md's header set to D-01 to D-101 (the owner's "yes to all"). Step 1 committed later the same day (9a65798). Step 1: plan/open-items.md's Step column puts OI-6 at step 4, after OI-3, and OI-4 and OI-5 one down; OI-6's row follows D-99 and D-101. A slip, repaired before any commit: my first command for the Step values ran in PowerShell with a `$1` inside double quotes, which PowerShell expanded to nothing, so rows OI-4 to OI-6 lost their first three columns; they were restored from the committed copy by a script file and put back in ID order, and the diff against HEAD then showed only the three Step values and line 9's note.
- Step 2 complete: four read-only listings and 21 downloads (the owner's yes each time), inspected in the scratchpad; findings in section 12. Two answers (the owner's A and A): D-100 corrected, since the pinned Fira reserves no name (decisions.md D-100's note; spec.md rule 3, section 6, C9 and section 9 point 9, the owner's yes); Glow Sans's licence file is the OFL 1.1 text under the fonts' own copyright line. Checks 47 of 47.
- The owner asked (2026-12-05) to go on through the steps until a commit is needed: each green step is held as a tree with its message in the scratchpad, committed in order with the owner's yes. Steps 5, 7 and 8 still stop for the owner's yes (section 10).
- Step 3 complete: fonts/scripts/greek, cyrillic (12 Fira files each), japanese, simplified-chinese (6 Glow Sans files each, from the zips) and tamil (1 Noto file), each fonts.json written by a scratchpad script from the downloaded files, so every blob is the file's own; each OFL.txt: Fira's and Noto's byte for byte (git blobs a2c1ae2 and 677d559, as upstream), Glow Sans's assembled (15bfb85). scripts/font-check.mjs: a list whose entries name a url is a release list (D-99): its form is checked, a committed font beside it fails, and `--files <folder>` checks downloaded files by blob; Asap's list is checked as before. Checks 50 of 50; `font-check: ok`. `git diff --check` flags trailing whitespace on line 21 of tamil/, japanese/ and simplified-chinese/OFL.txt: it is in Noto's upstream OFL.txt, kept byte for byte.
- Step 4 complete: scripts/zip.mjs (stored and deflated entries only; no ZIP64, no encryption; sizes checked) and scripts/fetch-script-fonts.mjs (each url once, https only, the listed files taken from zips, a `--cache` folder for files already downloaded) with tests through a stand-in for fetch (nothing downloaded by the checks). Proof on the real lists: fetched from the step 2 downloads as cache, 25 files, 109.9 MB, and `node scripts/font-check.mjs --files` ok on all of them. Checks 55 of 55.
- Step 5 complete: .github/workflows/release.yml (the owner's A, 2026-12-05): read-only by default; the `dry-run` job on pull requests that touch the workflow, its scripts or the lists (fetch, check by blob, list; no upload); the `attach` job on `v*` tags only, the one job with `contents: write` (fetch, check, a draft release if none exists, `gh release upload --clobber`, list the assets). Same actions as check.yml (checkout@v7, setup-node@v7, Node 26, ubuntu-26.04). Its proof is the dry run on the pull request; the asset name of `NotoSansTamil[wdth,wght].ttf` is read from the first tag's release (**[UNVERIFIED]** whether GitHub keeps the brackets). Checks 55 of 55.
- Step 6 complete: tokens/scripts/latin, greek, cyrillic, japanese, simplified-chinese and tamil `.tokens.json`, written by a scratchpad script from base.tokens.json: each holds `font.text` and `font.condensed` (Asap first, then the script's font under its own family name read from the files: Fira Sans and Fira Sans Condensed, Glow Sans J or SC Normal and Condensed, Noto Sans Tamil, drawn at width 75 in the condensed stack, CSS's `condensed`) and all 14 `type` tokens with base's sizes and weights and the group's line heights (D-69). scripts/script-check.mjs and its tests: the six files present; latin equals base once references are followed; sizes and weights unchanged; one set of line heights per group; every stack starts with Asap; references resolve. The name check reads the folder as Figma's Script collection with six modes (its test of the real collections names the new one). Checks 63 of 63; token-check, script-check and name-check ok.
- Step 7 complete: README.md rewritten for v2 (intent answer 5), approved by the owner as a whole: platforms, layers, languages and their fonts, rules (12), what each app decides, applying it, the checks each app runs, where things are, versions, licences (the script fonts' too), asking for a change (an issue or a message to the owner). 149 lines; 56 links, each path and spec anchor checked by a script. Checks 63 of 63.
- Step 8 complete: spec.md's script parts no longer say planned (rule 3, 4.1, 4.3's three headings, section 6, C8) and CLAUDE.md sections 3 and 8 name the script files, checks and release workflow (the owner's yes); plan/open-items.md OI-3 and OI-6 set done, true on main once the pull request merges; the v1.1.0 release notes drafted in section 12. Checks 63 of 63.
- Steps 2 to 8 committed 2026-12-05 from their held trees, in order, signed, the owner's "commit": 6e11ab2, 9b18cd4, 2cdfd09, 06b5629, 7a12876, 79a1a51, 182eaf9; checks 63 of 63. Not pushed by Claude Code.
- Step 9: the review in section 12, four findings (none High); the pull request drafted. Checks 63 of 63.
- 2026-12-05, Deploy: pull request #12 merged as 267872c (approved by msfsgh; CI green, the Release fonts dry run fetching and checking all 25 files on the runner); main's Checks and CodeQL green on 267872c. The owner tagged v1.1.0 on 267872c. Its Release fonts run (47399293342) fetched and checked all 25 files and made a draft release, then failed at the upload: `gh release upload` reads each argument as a glob, and `NotoSansTamil[wdth,wght].ttf` matched nothing ("no matches found"), so no file was attached (finding 1's bracket risk, met in gh). The owner chose B: delete the v1.1.0 draft (the tag stays, unmoved), fix the workflow, and release as v1.1.1; and B again: the fix is a defect fix on branch fix-release-upload with no intent file, the owner waiving CLAUDE.md section 1 rule 1 for this fix only. The fix: the upload escapes `[ ] * ? \` per file name (tested from a script file in Git Bash; gh's escaping on Linux **[UNVERIFIED]** until the v1.1.1 run); the dry run prints each escaped name; a last step, `fetch-script-fonts.mjs --check-assets`, fails if the release lacks any listed font by exact name. Checks 64 of 64.
- 2026-12-05: the fix merged as pull request #13 (8a87c2e); the v1.1.0 draft deleted by the owner, the tag kept. The owner tagged v1.1.1 on 8a87c2e. Its run (47402444472) uploaded all 25 files (the escape works in gh on Linux) to a draft release, and its last step failed as designed: GitHub stored `NotoSansTamil[wdth,wght].ttf` as `NotoSansTamil.wdth.wght.ttf` (it turns `[ , ]` into dots; finding 1's risk, now seen). The owner chose B: delete the v1.1.1 draft (the tag kept), record GitHub's name, release as v1.1.2; the same waiver for this second defect fix (branch fix-release-asset-name). The fix: the Tamil entry names its `asset`; `--check-assets` looks for each font under its asset name where it has one; the font check requires an asset name for any file whose name holds characters other than letters, digits, `.`, `-` and `_`, and only those in the asset name; README.md names the Tamil file's release name.
- 2026-12-05, the owner asked for whatever makes the release run green for certain, and a thorough look for other errors. Found and fixed on the same branch: (1) a rerun would fail on the Tamil file, since `--clobber` matches by name and the local name differed from GitHub's: each font is now staged and uploaded under its release name (scripts/attach-release.mjs), so no name changes and no glob escaping is needed; (2) one network hiccup failed a release: each download and each upload now has up to 3 tries, and each request a time limit (3 minutes for a download, 5 for a gh call), each job 30 minutes; (3) the upload path had never run before a tag: a `rehearsal` job on same-repository pull requests runs the same attach code against a throwaway draft release (`rehearsal-pr<n>-run<id>-<attempt>`) and deletes it, and any tag made for it, at the end, passed or failed; a fork's pull request runs the read-only dry run instead. The attach logic moved from the workflow's shell into the tested Node script, so the rehearsal and the tag run the same code. The owner approved `contents: write` for the rehearsal on same-repository pull requests, and CLAUDE.md section 8's sentence on the workflow. Checks 73 of 73.
- 2026-12-05, Deploy: the fix merged as pull request #14 (66f6973, 19:10:45 UTC, approved by msfsgh). Its rehearsal run (47405117527) uploaded all 25 fonts to the throwaway draft `rehearsal-pr14-run47405117527-1` and deleted it, leaving no tag. main's Checks (47405559838) and CodeQL (47405559383) green on 66f6973. The owner deleted the v1.1.1 draft (the tag kept) and tagged v1.1.2 on 66f6973 (tag object 8fcd475). Its Release fonts run (47406555189) green: the attach step took 49 s and reported "the release held all 25 listed fonts", Tamil as `NotoSansTamil.wdth.wght.ttf`. At the owner's request Claude Code set the draft's title and notes once; the owner published it at 19:22:39 UTC and retitled it "v1.1.2: add language, fonts, and support of website in addition to Android devices". Finding 1 in section 12 closed. Checks 73 of 73.

## 12. Findings

**Release notes for v1.1.0** (draft, step 8; the owner edits them in the GitHub release the workflow attaches the fonts to):

> **v1.1.0: every language's fonts, and the system beyond phones**
>
> **What's new**
> - **Fonts for every script we sell in.** Greek and Cyrillic (Fira Sans), Japanese and Simplified Chinese (Glow Sans J and SC), Tamil (Noto Sans Tamil), each with a condensed width. The files are attached to this release; fonts/scripts/ lists each one with its source and hash, and its licence.
> - **Text settings per script** in tokens/scripts/: font stacks (Asap first) and line heights for Latin, Greek, Cyrillic, Japanese, Simplified Chinese and Tamil.
> - **README.md rewritten** for phones, tablets, desktop and the web: platforms, languages and their fonts, the checks each app runs, and how to ask for a change.
> - **spec.md v2**: WCAG 2.2 AA as the accessibility standard, the markets and their 28 languages, layouts beyond phones (window widths, the side rail, focus and hover), the icon framework, chart rules and more (decisions.md D-49 to D-101). Most of it is described ahead of its tokens; each such part says "planned".
> - **More automatic checks**: the fonts, the icons (icons/hashes.json, icons/meanings.json), contrast, token names and the script files.
>
> **What an app must do**
> - Nothing, to keep building: no token, icon or font was renamed or removed, and fonts/fonts.json, icons/icons.json and the three core token files are unchanged.
> - To ship a language with a script other than Latin: take that script's file in tokens/scripts/, download its fonts from this release, and ship its OFL.txt with the app.
>
> **Coming**
> - Six of the first app's icons are on their way out of the core (wallet, briefcase and chart-pie to the finance pack; settings, ellipsis and plus to the app), at a later MINOR and MAJOR release (decisions.md D-98).

The draft above is kept as written at step 8. The release went out as v1.1.2, titled by the owner "v1.1.2: add language, fonts, and support of website in addition to Android devices", with notes Claude Code adapted from this draft at the owner's request (they open by saying v1.1.0 and v1.1.1 were tagged without fonts and that v1.1.2 is the release to pin, and name the Tamil file's release name). The published text is in the GitHub release v1.1.2.

**Findings**
**The sources** (step 2, 2026-12-05; listings by `gh`, 21 files downloaded into the session's scratchpad with the owner's yes, read by Node scripts there; nothing written to the repository but this file):
- **Pinned places.** google/fonts at 5026800 (Asap's commit) holds ofl/firasans, ofl/firasanscondensed (18 files each, Thin to Black with italics) and ofl/notosanstamil; Glow Sans v0.93 (published 2021-09-10) holds 15 zips (J, SC, TC in five widths) and md5-v0.93.txt. Every downloaded file's size equals the listing; every Fira and Noto file's git blob equals the blob GitHub lists; each Glow Sans zip's MD5 is in md5-v0.93.txt.
- **Fira Sans and Fira Sans Condensed** 4.203: Regular, Medium, Bold and their italics at OS/2 weights 400, 500, 700; all 69 modern Greek letters (with tonos and dialytika) and all 64 Cyrillic А to я. Copyright "2012-2016, The Mozilla Foundation and Telefonica S.A."; OFL 1.1. **Its OFL.txt at this commit declares no Reserved Font Name**: its copyright line reads "Copyright (c) 2012-2015, The Mozilla Foundation and Telefonica S.A." with no "with Reserved Font Name" clause, unlike the copy Font Squirrel shows (which D-100 relied on).
- **Noto Sans Tamil** 2.004: one variable file, `wght` 100 to 900, `wdth` 62.5 to 100 (so a condensed width exists); all 72 assigned Tamil characters. Copyright 2022 The Noto Project Authors; OFL 1.1, no Reserved Font Name.
- **Glow Sans J and SC** 0.93: each zip holds nine `.otf` files only (Thin to Heavy; deflated; nothing else, no licence file). Regular 400, Book 500, Medium 600, Bold 700 by OS/2, as D-67 read. Each file about 9 MB: the twelve listed files (2 scripts × 2 widths × Regular, Book, Bold) about 109 MB on the release. 189 of 192 kana, 20,976 of 20,992 unified ideographs. The fonts' own name table: "Glow Sans (c) 2021 Project Welai", "licensed under the SIL Open Font License, Version 1.1" (not the repository's MIT), no Reserved Font Name.
- **U+202F** (narrow no-break space): in none of them, as in Asap; rule 3's exception stands.
- **Review against the intent and spec.md** (step 9, 2026-12-05). intent-cr-02 section 2:
  - Outcome 1, met: README.md rewritten for every platform (step 7), approved by the owner.
  - Outcome 2, met as D-99 settled it: the five scripts' fonts listed in fonts/scripts/ with licences; the files attached to each release by the workflow; the font check reads the lists, and with `--files` the files (proved on all 25, step 4).
  - Outcome 3, met as D-101 settled it: six script files with their checks; the name check reads them as one collection.
  - Outcome 4, met: spec.md's script parts built; the open points left to apps and to Figma's arrival recorded in section 9 point 10.
  - Outcome 5, to do after the merge: the owner tags v1.1.0; the notes above.
  - Constraints: the three core token files, fonts/fonts.json, Asap's files and licence, icons.json and the SVGs are unchanged since the branch began (`git diff 1a300bf` on them is empty), so the first app sees nothing; Node's built-in modules only; every look-up and download asked first; the checks take 0.43 s (0.4 s before).

  Findings, by severity (none High):
  1. Medium. **The release workflow is proved only in part.** Its scripts are tested and ran on the real files, but the workflow itself first runs as the dry run on this pull request, and its upload first runs at the v1.1.0 tag. Whether GitHub keeps the name `NotoSansTamil[wdth,wght].ttf` for the asset is **[UNVERIFIED]** until then. To read at Deploy: the dry run's log, then the release's asset list. **Closed 2026-12-05** by v1.1.2's Release fonts run (47406555189): all 25 fonts attached and checked by name; GitHub does not keep the brackets, so the Tamil file is attached as `NotoSansTamil.wdth.wght.ttf` (section 11, the #13 and #14 entries).
  2. Medium. **Glow Sans's upstream is archived** (2023) and could disappear. Each file's hash is listed, so a changed file fails the release; if the source vanishes, v1.1.0's attached files are the copy, and a new source is a change request.
  3. Low. **Trailing whitespace** in three OFL.txt files (line 21), from Noto's upstream text, kept byte for byte; `git diff --check` reports it.
  4. Low. **A dry run downloads about 268 MB** and runs only when a pull request touches the workflow, its scripts or the lists; ordinary pull requests are unaffected.
- **Two points for the owner** before the lists are written: (1) D-100 says "today that is Fira", but the pinned Fira declares no reserved name; (2) Glow Sans ships no licence file, only the OFL notice in its fonts' name table. Answered 2026-12-05: (1) the owner's A, D-100 corrected (today none of the system's sources reserves a name; the rule stands for any that does); (2) the owner's A, Build: japanese/ and simplified-chinese/ hold the standard SIL OFL 1.1 text (taken from Noto Sans Tamil's OFL.txt below its first paragraph) headed with the fonts' own line "Glow Sans (c) 2021 Project Welai", no Reserved Font Name, and each list's `licence` field says it comes from the fonts' name table.
