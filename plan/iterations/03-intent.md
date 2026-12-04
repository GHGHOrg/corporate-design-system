# plan/iterations/03-intent.md

Stage: Plan. Status: Done: pull request #4 merged as 79f49b2 (2026-12-03); no tag. Agent: Claude Code (CLAUDE.md section 6).
Written after the fact, 2026-12-03, in iteration 05 (plan/iterations/05-spec-v2.md, step 1): iteration 03 ran without an iteration file, which CLAUDE.md section 6 expects. This record is taken from the session, the commits and pull request #4.
Source: CLAUDE.md as on main at f92712d; spec/spec.md v1; README.md; decisions.md D-01 to D-48.

## 1. Outcome
The repository's first intent file, intent/intent.md, written after v1.0.0 and spec.md v1 as a one-time exception the owner chose, deepened by an interview and accepted by the owner. Two CLAUDE.md rules settled on the way: an intent file names its markets, and the co-author line ends commit messages only.

## 2. Refs
- CLAUDE.md section 1, rules 2 and 7; section 5 (the co-author line).
- decisions.md D-01, D-02, D-06, D-09, D-20, D-21, D-22, D-48.
- spec.md v1: C1 to C7, sections 8 and 9.

## 3. Out of scope
- Any change to spec.md, README.md, tokens, icons, fonts, scripts or workflows; no tag.

## 4. Decisions (2026-12-03, the owner's answers)
1. Figma: a goal for later (A); then, by the owner: the primary design tool, which may arrive at any time; groundwork in scope now.
2. Platforms: any platform, phones, tablets, desktop and the web (C).
3. Further apps: yes, soon, a web app (B, then B).
4. Who may ask for a change: an issue or a message to the owner; the owner alone decides (C).
5. Automatic checks for fonts and icons: an outcome (A).
6. Brands: one today, with room for more (C).
7. Industries: a shared core plus one pack per industry (A).
8. Languages: every official language of the markets at launch, six scripts (first C, then B once the markets were known).
9. Accessibility: the goal and the law in the intent; the standard named in spec.md (A); markets named in every intent.
10. Markets: the EU, North America, Singapore and Japan, all at the same time (C).
11. Delivery: spec, tokens and assets, plus ready-to-use tokens per layer and platform; no component libraries (B).
12. Contributors: central, for now (A).
13. Removals: deprecate before removing (A).
14. Reach: app screens only, and completely (A).
15. Working means: four signals reviewed at each release (A).
16. Problem and Outcome rewritten in business terms, with a Mermaid diagram of the structure.
17. The co-author line: commit messages only (A).

## 5. Files
- intent/intent.md: new.
- CLAUDE.md: section 1, rule 2 (markets); section 5 (the co-author line).

## 6. Order of work (as it ran)
1. intent/intent.md drafted, corrected and accepted; committed as 97918b8.
2. CLAUDE.md's two rules; committed as 1f733e8.
3. Pull request #4.

## 7. Stubs
None.

## 8. Risks
1. The intent was written after the spec: where they differ, the spec falls short until changed (recorded in the intent, and listed in plan/open-items.md).

## 9. Proof
- `node --test "scripts/*.test.mjs"`: 9 of 9 after each change.
- The fonts' scripts read from each file's character map (a read-only Node script in the scratchpad), recorded in intent.md section 4, Languages.
- Figma's own pages read (one-time permission, the owner's B): recorded in intent.md section 4, Design tool.

## 10. Status and notes
- intent/intent.md: 113 lines, SHA-256 8830B3AECF163B42A2B0EAB8BDF1B51C91D8DF549B274543DCC4A2C4847ABD6D.
- CLAUDE.md: 76 lines, SHA-256 A15DDBFACB81F7AA5BBFFF23FB196CB56ED446832C8D440D66F567392788AAE8.
- Commits 97918b8 and 1f733e8, both signed. Pushed and pull request #4 created by Claude Code with msfsgh as reviewer (a one-time exception, the owner's words "push once", "Create this PR once, add a reviewer"). Checks on #4: checks, CodeQL, Analyze (actions), Analyze (javascript-typescript) all pass.
- Merged by the owner as 79f49b2 (79f49b21a23bf7db671d6bf6b2371c753b715b9e, 2026-12-03 05:23 UTC). On main: Checks (run 47042225963) and CodeQL (run 47042225146) green. Pull request #4's description rewritten to "Status: Done". Local main pulled (fast-forward, asked first); the branch was already deleted.
- Not verified at merge: the Mermaid diagram's rendering (the owner checked it in a preview; not shown to Claude Code).
