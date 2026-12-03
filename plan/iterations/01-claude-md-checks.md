# plan/iterations/01-claude-md-checks.md

Stage: Maintain (a change to the working rules only; no intent file then). Status: Done: pull request #2 merged as 593ae92 (2026-12-02), approved by msfsgh; no tag. Agent: Claude Code (CLAUDE.md section 6).
Written after the fact, 2026-12-03, in iteration 05 (plan/iterations/05-spec-v2.md, step 1): iteration 01 ran without an iteration file, which CLAUDE.md section 6 expects. This record is taken from git, pull request #2 and the hand-off of 2026-12-03; the earlier session's transcript was not read, so the questions asked during the iteration are not recorded here.
Source: CLAUDE.md as on main at v1.0.0 (131634f); scripts/token-check.mjs and its tests; .github/workflows/check.yml.

## 1. Outcome
CLAUDE.md gains section 8, "The checks, in practice": what a session needs to work with the checks.

## 2. Refs
- CLAUDE.md sections 1 to 7 (unchanged, keep their numbers); section 4 (versions).
- scripts/token-check.mjs, scripts/token-check.test.mjs, .github/workflows/check.yml.

## 3. Out of scope
- Any change to tokens, icons, fonts, scripts or workflows; no tag (CLAUDE.md is not part of what apps pin).

## 4. Decisions
Not recorded at the time. Pull request #2 records the content:
1. The commands: all checks, one test by name, and token-check as a command.
2. How scripts/token-check.mjs reads DTCG files, and what its four checks cover.
3. How to add a check.
4. What CI does not check: base.tokens.json's literal values, the icons, the fonts.
5. Why a renamed or removed token is MAJOR for the apps.

## 5. Files
- CLAUDE.md: section 8, new.

## 6. Order of work (as it ran)
1. CLAUDE.md section 8; committed as fdbfa8d.
2. Pull request #2.

## 7. Stubs
None.

## 8. Risks
None recorded.

## 9. Proof
- `node --test "scripts/*.test.mjs"`: 9 pass, 0 fail (pull request #2).

## 10. Status and notes
- Commit fdbfa8d (fdbfa8d82d96edc35ada001daa106c09551ef996, 2026-12-02, signed).
- Checks on #2: checks, Analyze (javascript-typescript) and CodeQL passed.
- Approved by msfsgh; merged by the owner as 593ae92 (593ae92066f2170c81306808d06716b674bcb73c, 2026-12-02 08:01 UTC). Pull request #2's description records "Status: Done".
