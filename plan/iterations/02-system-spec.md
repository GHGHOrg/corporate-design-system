# plan/iterations/02-system-spec.md

Stage: Design. Status: Done: pull request #3 merged as f92712d (2026-12-02), approved by msfsgh; no tag. Agent: Claude Code (CLAUDE.md section 6).
Written after the fact, 2026-12-03, in iteration 05 (plan/iterations/05-spec-v2.md, step 1): iteration 02 ran without an iteration file, which CLAUDE.md section 6 expects. This record is taken from git, pull request #3, spec.md's own header and the hand-off of 2026-12-03; the earlier session's transcript was not read.
Source: v1.0.0: README.md, decisions.md (D-01 to D-48), tokens/, icons/icons.json, fonts/fonts.json; CLAUDE.md as on main at 593ae92.

## 1. Outcome
The system's first spec, spec/spec.md v1, and README.md rewritten as a short overview for the people who apply the system to an app. Written without an intent file, as a one-time exception the owner chose.

## 2. Refs
- decisions.md D-01 to D-48; the token files; icons.json; fonts.json.
- CLAUDE.md section 1 (the stages), section 4 (versions).

## 3. Out of scope
- Any change to tokens, icons, fonts, scripts or workflows.
- An app's own choices (design answer 2).
- The Component Catalog: not read for v1 (spec.md, [UNVERIFIED] note).

## 4. Decisions (2026-12-02, the owner's answers, as spec.md's header records them)
1. The spec names tokens and their rules; the values stay in the token files.
2. Only the system's rules, no app's own choices.
3. README.md becomes a short overview that points to the spec.
4. The spec is neutral to any app: no app is named in it (hand-off).
5. README.md is written for non-technical people who apply the system; no app named, no hex values (hand-off).
6. Concerns C1 to C7 approved; C7: no tag, since no token, icon or font changed; the spec and README reach a tag with the next release.

## 5. Files
- spec/spec.md: new (v1, final).
- README.md: rewritten.

## 6. Order of work (as it ran)
1. spec.md v1 and README.md; committed as a9b50c2.
2. C7 corrected to "no tag"; committed as 62386b1.
3. Pull request #3.

## 7. Stubs
None.

## 8. Risks
1. Written without an intent file: the spec could not be checked against one. Settled by iteration 03 (intent/intent.md) and iteration 05 (spec v2).

## 9. Proof
- `node --test "scripts/*.test.mjs"`: 9 pass, 0 fail.
- `git diff --check` clean; both files CRLF in the working copy, stored LF.
- Every link from README.md into the spec, and within each file, matches its heading.
- Not verified: the Component Catalog drawing (spec.md, [UNVERIFIED] note).

## 10. Status and notes
- Commits a9b50c2 (a9b50c278e6186290370de0f3721b37f69533f2b) and 62386b1 (62386b11c319be362101d1d06b75ca762a064c6b), 2026-12-03 +08:00, both signed. a9b50c2's message says "Released as v1.0.1"; no tag was made, and 62386b1 corrects C7, which is the record.
- Checks passed on #3.
- Approved by msfsgh; merged by the owner as f92712d (f92712da799a1b044e25f4a6dcc2b7f6de0c8e28, 2026-12-02 18:16 UTC). On main: Checks green (run 46938073437). Pull request #3's description records "Status: Done".
- Approved by the owner 2026-12-03 (spec.md's header).
