# plan/iterations/04-open-items.md

Stage: Plan. Status: Done: pull request #5 merged as 002a5c1 (2026-12-03); no tag. Agent: Claude Code (CLAUDE.md section 6).
Written after the fact, 2026-12-03, in iteration 05 (plan/iterations/05-spec-v2.md, step 1): iteration 04 ran without an iteration file, which CLAUDE.md section 6 expects. This record is taken from the session, the commit and pull request #5.
Source: intent/intent.md as accepted (79f49b2); spec/spec.md v1; CLAUDE.md as on main at 79f49b2; ATS's plan/open-items.md (layout only).

## 1. Outcome
plan/open-items.md: one list of what is still open, in ATS's layout, with the work the intent calls for in a logical order of nine steps, each with its release, whether it needs a new tag, and whether it is backward compatible with the previous tag.

## 2. Refs
- intent/intent.md: section 4 and open questions 1 to 6, where each piece of work is mentioned.
- spec.md section 9, points 1 to 7; spec.md's header (the catalog not read for v1).
- CLAUDE.md section 4 (versions); spec.md C7 (spec and README changes ride with the next tag).
- ATS (read only, with the owner's yes): plan/open-items.md (layout); app/build.gradle.kts lines 129 to 321 (the token generator); FontFilesTest.kt; IconFilesTest.kt; a search of TokenFilesTest.kt and of .github/scripts/design-pin-test.sh; one comment in Icons.kt.

## 3. Out of scope
- Any change to intent.md, spec.md, tokens, icons, fonts, scripts or workflows; no tag.

## 4. Decisions (2026-12-03)
1. The order: guards first, decisions before what builds on them, final names before generated output and Figma, related token changes in one release.
2. The owner asked for the file, in ATS's layout, with the columns Release, New tag? and Backward compatible?.
3. spec.md section 9's seven points and the unread catalog folded into steps 1, 3 and 4 (the owner's request), with no change to those columns.
4. Backward compatible means the first app still builds and its tests still pass after raising its pin; checked against ATS's code (the owner's B). Conditions found: step 4 keeps old names as literal values in their own files, base number and dimension tokens literal, icons.json's `drawable` and `drawingName`, `icon.stroke` 2; step 6 gives each new script its own font index, fonts.json keeps Asap's 8.

## 5. Files
- plan/open-items.md: new.

## 6. Order of work (as it ran)
1. plan/open-items.md written, corrected after the check against ATS; committed as 4ae0ba0.
2. Pull request #5.

## 7. Stubs
None.

## 8. Risks
1. The compatibility conditions rest on ATS as read on 2026-12-03; a later change in ATS's generator or tests changes them. Each step's change request checks them again.

## 9. Proof
- `node --test "scripts/*.test.mjs"`: 9 of 9.
- Each condition names the ATS line or test it rests on (plan/open-items.md).

## 10. Status and notes
- plan/open-items.md: 22 lines, SHA-256 EE59D34DC6929FD9E59F6627888AC4920EB8F3C5CE80C70A3871D24C413C4AB9.
- Commit 4ae0ba0, signed. Pushed and pull request #5 created by Claude Code with msfsgh as reviewer (a one-time exception, the owner's words "push once, create the PR, add reviewer"). Checks on #5: checks (11 s), CodeQL, Analyze (actions), Analyze (javascript-typescript) all pass.
- Merged by the owner as 002a5c1 (002a5c1a2ede32ddf3d48e31ac26fac650309413, 2026-12-03 05:54 UTC). On main: Checks (run 47046074650) and CodeQL (run 47046073457) green. Pull request #5's description rewritten to "Status: Done". Local main pulled (fast-forward, asked first); the local branch deleted with `git branch -d` (asked first); it was already deleted on origin.
- Found after the merge, in iteration 05: plan/open-items.md does not list nine spec updates the intent calls for (the spec's header, Summary, C6, longer text, right-to-left mirroring, Figma-ready naming, the brand layer, hover states, mirrored icons). Iteration 05 covers them in spec.md v2.
