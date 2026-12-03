# plan/iterations/05-spec-v2.md

Stage: Design. Status: In progress: step 1. Agent: Claude Code (CLAUDE.md section 6).
Source: intent/intent.md as accepted (79f49b2; SHA-256 8830B3AE…4847ABD6D); spec/spec.md v1; plan/open-items.md (002a5c1); decisions.md D-01 to D-48; CLAUDE.md as on main at 002a5c1. Branch iter-05-spec-v2 from 002a5c1.

## 1. Outcome
spec.md v2 aligned fully with intent/intent.md: every point of the intent has its place in the spec, and every design decision the intent leaves to the spec is made (the owner's A, 2026-12-03). Parts not yet built are marked "planned, plan/open-items.md step N", so the spec differs from the token files only where it says so. After this iteration, the steps of plan/open-items.md are Build iterations with no design left in them.

## 2. Refs
- intent/intent.md: sections 1 to 6.
- spec.md v1: every section; the gap list of 2026-12-03 (this session: the header, sections 1 to 9).
- plan/open-items.md: steps 1 to 9 and their compatibility conditions.
- decisions.md: D-01 to D-48; new decisions continue at D-49.

## 3. Out of scope
- Any change to tokens, icons, fonts, scripts or workflows (CLAUDE.md section 1, rule 1): those are the Build steps of plan/open-items.md.
- README.md: aligned in plan/open-items.md step 3.
- intent/intent.md: its two small inconsistencies (open question 5's "for example in icons.json"; Industries' "a MAJOR release") stay until the intent is next edited, with the owner's yes.
- No tag: spec and decisions only (spec.md C7).

## 4. Design decisions
Each answer is recorded here and in decisions.md as D-49 onward (stage Design), and written into spec.md.
(None yet.)

## 5. Files
- spec/spec.md: v2.
- decisions.md: D-49 onward.
- plan/iterations/01-claude-md-checks.md, 02-system-spec.md, 03-intent.md, 04-open-items.md: records of the four iterations that ran without a file.
- plan/open-items.md: at the end, each step restated as a Build iteration against spec v2; the nine spec updates it did not list are covered by spec v2.
- This file.

## 6. Order of work
Each step ends with the checks and the report (CLAUDE.md section 5), then a stop; one commit per step, with the owner's yes. Questions one at a time, tagged Design.
1. This file and the records for iterations 01 to 04.
2. Rules and markets: the accessibility standard; the language list per market; how rule 3 reads for the other scripts.
3. Structure: the pack file layout; the brand layer; how deprecation is marked; Figma-ready naming.
4. Names: new names for `gold` and `on-gold`; `accent`'s role; which pressed token stays.
5. Platforms: web units; breakpoints and wide-screen navigation; focus and hover; the date picker on wide screens; longer text; right-to-left.
6. Fonts: the five script fonts (web look-ups, each shown first); type settings per script.
7. Motion and charts: motion values; general chart rules.
8. Icons: stroke at smaller sizes; where the icon hashes live; how packs add icons; which icons mirror.
9. Outputs: the generated formats; the version rule for generated files.
10. The spec's frame: header, sections 1, 2, 8 and 9, the table of contents, "v2".
11. plan/open-items.md restated against spec v2.
12. The review against intent.md: every intent point mapped to a spec section, findings by severity; the pull request.

## 7. Stubs
None.

## 8. Risks
1. **A long branch over several sessions.** Mitigation: this file's section 4 and section 11 record every decision and step, so a later session resumes from them.
2. **Facts from memory.** Laws, standards, language lists and font facts are marked [UNVERIFIED] until looked up; each look-up is shown first and asked (CLAUDE.md section 2).
3. **The spec runs ahead of the token files.** Mitigation: every part not yet built is marked "planned, step N"; spec.md section 2 states it as a concern.
4. **A decision that breaks the first app.** Mitigation: each decision is checked against plan/open-items.md's compatibility conditions; a decision that cannot meet them is named MAJOR when it is made.
5. **A large rewrite.** Mitigation: one commit per step; the table of contents and each anchor checked at step 10 (CLAUDE.md section 6).

## 9. Proof
- A table in this file: each point of intent.md (sections 1 to 6) and the spec section that covers it; none left without one.
- spec.md's table of contents: each link checked against its heading's anchor.
- Every decision has its D-number in decisions.md and its place in spec.md.
- `node --test "scripts/*.test.mjs"` green; `git diff --check` clean; line endings kept.

## 10. Decisions needed from you
0. This file, and the records for iterations 01 to 04.
1. Then the questions of steps 2 to 9, one at a time.

## 11. Status and notes
- 2026-12-03: branch iter-05-spec-v2 created from 002a5c1 (the owner's A). Question 1 of step 2 (the accessibility standard) was asked, then paused when the owner noted that iterations 03, 04 and 05 had no iteration file; this file and the records were written first, in ATS's layout (plan/iterations/47-design-system-repo.md read, the owner's A). At the owner's question, iterations 01 and 02 got records too, from git, pull requests #2 and #3, spec.md's header and the hand-off (the earlier session's transcript not read).
