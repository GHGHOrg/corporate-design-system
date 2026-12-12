# plan/iterations/09-ten-year-intent.md

Stage: Deploy. Status: Done 2026-12-12: pull request #19 merged as a1b4922 (approved by msfsgh); documents only, no release. The plan was approved by the owner 2026-12-12, with two additions to the proof (section 9) and decision 1 answered (section 10) (CLAUDE.md section 1, rule 4). Agent: Claude Code (CLAUDE.md section 6).
Source: intent/intent-cr-04-ten-year-picture.md (accepted 2026-12-12, amended four times, three during Design and one in Build, and accepted again each time; 82e520d); intent/intent.md as rewritten in Design (9792b53); spec.md as at 9792b53; decisions.md D-01 to D-105; plan/spikes/ten-year-picture.md at a8a3591 (branch spike-ten-year-picture, kept, not merged). Branch iter-09-ten-year-intent from 9daa1ac.

## 1. Outcome
The rest of intent-cr-04's outcomes, after the Design stage rewrote intent.md (outcomes 1 to 13 and 18 to 19) and cited the change request in spec.md 4.1 and its Source line (outcome 14): the original intent.md kept as a file (outcome 20); the cleaned comparison of the two reviews (outcome 15); plan/open-items.md with OI-10's trigger restated and one row for each later change request (outcomes 9, 14 and 16); README.md's lines 3 and 150 brought level (outcome 21). Documents only: no token, icon, font, script, workflow or check changes, and no tag (outcome 17).

## 2. Refs
- intent-cr-04: section 1 (problems 1 to 16 and their "Replaces" quotes), section 2 (outcomes 9, 14 to 17 and 20), section 5 (constraints), section 7 (open questions 1 and 2 answered).
- spike at a8a3591: section 8.3 (the later change requests), S36 to S55, L51 to L53.
- spec.md: 4.1 (Brands), section 9 point 15 (status colours and the locks change request).
- decisions.md: D-48, D-53, D-74, D-102.
- plan/open-items.md: its layout, OI-9 and OI-10.
- CLAUDE.md sections 4, 5, 6 and 7.

## 3. Out of scope
- The later change requests themselves (spike section 8.3): this iteration only lists them in plan/open-items.md.
- decisions.md D-48 and CLAUDE.md section 4's MAJOR trigger for a change of model: the pack-models change request (intent-cr-04 open question 4).
- Review A's design defects and the points of Review B the owner did not adopt.
- Any change in the first app.

## 4. Design decisions
- Design stage (9792b53): intent.md rewritten whole from intent-cr-04, one revision note, every replaced line quoted in intent-cr-04 section 1, kept lines word for word (intent-cr-04 open question 3, the owner's B); spec.md 4.1 and its Source line cite intent-cr-04; no new decision in decisions.md (every change cites one already made).
- intent-cr-04 open questions answered in Plan: the comparison at plan/reviews/brand-reviews-compared.md (1, A); Review B as a summary in the comparison's own words (2, A); the MAJOR trigger recorded in D-48 and CLAUDE.md by the pack-models change request (4, A).

## 5. Files
- intent/archive/intent-2026-12-03.md: new; intent.md as at release v1.2.0 and 9daa1ac, byte for byte, below a header of a few lines saying it no longer governs and naming intent/intent.md and intent-cr-04 (outcome 20).
- plan/reviews/brand-reviews-compared.md: new; the comparison of the two reviews, cleaned from its source outside the repository (E:\GHRepo\cds-research\reports\Brand reviews compared.md, read with the owner's yes at step 3): no local path, no research note; its record of the owner's decisions written as decisions, not a dated history; Review A as written, Review B as a summary only, never its text (outcome 15).
- plan/open-items.md: OI-10's trigger restated for the pack models (a brand enters only after its pack's model is approved, S36) and its source citing intent-cr-04 beside the spike, with a dated note of what it read; one new row for each later change request of spike section 8.3, OI-11 on (outcome 16): pack models and their check (S36, S37, L52; its work includes the update of decisions.md D-48 and CLAUDE.md section 4 with the MAJOR trigger for a change of model, S46); locks, the core minimum and the lock check (S38, S53, L51; spec.md section 9 point 15); the endorsement slot and its checks (S42, S54, L53); a spacing scale in the core, then density modes (S49); a pack's narrowing of corners, motion, variants and layout patterns (S45, S50); a house-of-brands brand's icon stroke and chart styling (S51, S52); spec.md rule 3 as a set of typefaces, with D-53 and D-74 widened (S24, S25, L26). The first two noted as gating brands entering. Their order in the Step column is set with the owner after this iteration (spike section 8.3), so each row's Step reads "after iteration 09".
- README.md: line 3 ("so every app looks and behaves like part of the same company") and line 150 ("The owner decides either way.") brought level with the rewritten intent, as intent-cr-04's README.md outcome says (section 10, decision 1); the rest of README.md unchanged.
- This file.

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one signed commit per step with the owner's yes.
1. This file.
2. The archive copy (outcome 20; the owner's order, 2026-12-12: first, since intent.md's revision note already names it). Written from `git show v1.2.0:intent/intent.md` with its header; CRLF in this working copy.
3. The cleaned comparison (outcome 15; the old step C3). Read the source with the owner's yes; show the outline of what is kept, summarised and removed before writing; the owner confirms the Review B summary.
4. plan/open-items.md: OI-10 restated, OI-11 on added (outcomes 9, 14 and 16). Rows shown before they are written.
5. README.md's lines 3 and 150 (decision 1); the new wording shown before it is written.
6. Test: the checks and the proof of section 9, with the real output.
7. Deploy: review against intent-cr-04, spec.md and this file, findings by severity; the pull request drafted (the owner opens and merges it); no tag. After the merge: the merge record in a second small pull request, as #18.

## 7. Stubs
None.

## 8. Risks
1. **README.md contradicts the rewritten intent.** Its line 3 says every app "looks and behaves like part of the same company" and line 150 "The owner decides either way", which intent-cr-04 problems 1 and 6 correct in intent.md. Mitigation: decision 1 (A): intent-cr-04 amended, both lines brought level at step 5.
2. **A local path or a research note leaks into the public repository** with the comparison. Mitigation: the proof searches the new file for drive letters, user folders, "cds-research" and "research_notes" (section 9).
3. **Review B's text is published.** It was written by another reviewer and pasted by the owner. Mitigation: a summary in the comparison's own words; the proof searches for runs of eight or more words shared with Review B's text in the source; the owner reads the summary before it is written.
4. **The archive copy is mistaken for the intent.** Mitigation: its header says it no longer governs, in its first line, and names intent/intent.md.
5. **New open-items rows pre-empt their change requests.** Mitigation: each row names the spike's statements and what is decided there only; the Step column says "after iteration 09"; nothing in a row is decided that the spike or intent-cr-04 does not already state.
6. **spec.md's Source line points to rows that do not exist yet** ("plan/open-items.md"). Mitigation: step 4 adds them on this branch as OI-11 on, the rows the pointer means; the review at step 7 checks the pointer.

## 9. Proof
- `node --test "scripts/*.test.mjs"` green after every step; no check changes in this iteration.
- intent.md against intent-cr-04 (the owner's addition, 2026-12-12): every quoted "Replaces" line of intent-cr-04 section 1 is checked against the new intent.md: each quoted line is gone, or kept word for word with text added where an outcome says so (today two: Versions' first sentence and Industries' "Each pack holds…" sentence, outcomes 5 and 10); every line of intent.md at 9daa1ac that changed is covered by a quote or by the quoted diagram; every line kept keeps its attribution word for word (the owner's answers and their dates). The command, run from the repository's root in Git Bash, compares intent.md at 9daa1ac with the working copy; at Design (9792b53) it printed "old lines changed: 36 not covered: 0 | kept word for word: 63":
  ~~~
  node -e '
  const fs=require("fs"); const {execSync}=require("child_process");
  const nw=fs.readFileSync("intent/intent.md","utf8").replace(/\r/g,"");
  const old=execSync("git show 9daa1ac:intent/intent.md").toString().replace(/\r/g,"");
  const cr=fs.readFileSync("intent/intent-cr-04-ten-year-picture.md","utf8").replace(/\r/g,"");
  const sec=cr.split("## 2. Outcome")[0]; const quotes=[];
  for (const line of sec.split("\n")) { if (!/^\s+- |Replaces:/.test(line)) continue;
    const part=line.includes("Replaces") ? line.slice(line.indexOf("Replaces")) : line;
    for (const m of part.matchAll(/"([^"]{20,})"/g)) quotes.push(m[1]); }
  const diagram=old.match(/```mermaid\n([\s\S]*?)```/)[1].split("\n");
  const changed=old.split("\n").filter(l=>l.trim() && !nw.includes(l));
  const unq=changed.filter(l=>!quotes.some(q=>l.includes(q)) && !diagram.includes(l));
  console.log("old lines changed:",changed.length,"not covered:",unq.length,"| kept word for word:",old.split("\n").filter(l=>l.trim()&&nw.includes(l)).length);
  console.log("quoted sentences still present:",quotes.filter(q=>nw.includes(q)).length,"of",quotes.length);'
  ~~~
  Once intent-cr-04 also quotes README.md's lines (decision 1), only its quotes of intent.md count here; README.md's two quotes are checked against README.md at step 5.
- The archive copy below its header equals `git show v1.2.0:intent/intent.md` byte for byte once line endings are normalised; v1.2.0 and 9daa1ac hold the same intent.md (checked at Design). The header is lines 1 to 4; `tail -n +5` of the copy is what is compared. At step 2: equal, 117 lines (4 + 113).
- The comparison: no match for a drive path (`[A-Z]:\\`), "Users\\", "cds-research", "research_notes", the renders folder ("renders") or an .html file outside this repository (at step 3, "render" as a plain word was found twice, in "rendered screens" and "D-103's render is private", and .html once, the repository's own catalog/component-catalog.html: none a path); no email address (anything of the form `name@domain`); no personal folder or account name (the Windows user folder's name, the git user name, the GitHub account and organisation names, searched case-insensitively); no run of eight or more words shared with Review B's text in the source (found at step 3: the source holds no text of Review B's beyond two short quotes, "GitHub +1" and the phrase it proposes as the system's new name, so no other text of Review B's can be copied, and the proof checks that those two are absent; the source's summary of Review B is the comparison's own wording, kept); if it has a table of contents, each link checked against its heading's anchor (CLAUDE.md section 6).
- plan/open-items.md: every row has the table's eight cells; IDs unique and none reused; every S, L and D number cited exists (in the spike at a8a3591 or in decisions.md).
- `git diff --check` clean; CR and LF counts equal in every changed file; no whole-file change except the new files.

## 10. Decisions needed from you
0. This file.
1. Before step 5: README.md's two lines. Answered 2026-12-12 (the owner's A): intent-cr-04 amended with a problem and an outcome for README.md's lines 3 and 150, accepted again, and step 5 brings both lines level.
2. At step 3: reading the comparison's source outside the repository; then the outline and the Review B summary.
3. At step 4: the new rows' wording.

## 11. Status and notes
- 2026-12-12: Design committed (9792b53); this file written and approved; intent-cr-04 amended a fourth time for README.md (decision 1).
- 2026-12-12: steps 1 to 5 committed: 565b814 (this file), 82e520d (intent-cr-04's fourth amendment), 9510caa (the archive copy), 7d4a299 (the comparison), 0ddfd28 (open items), 939050d (README.md).
- 2026-12-12, step 6 (Test), run at 939050d: `node --test "scripts/*.test.mjs"` 95 tests, 95 pass, 0 fail. The intent.md proof command of section 9 printed "old lines changed: 36 not covered: 0 | kept word for word: 63" and "quoted sentences still present: 2 of 32" (the two intended; 32 counts README.md's two quotes). Of intent.md's 16 lines at 9daa1ac that carry an attribution, 8 are kept word for word and 8 changed; each changed one is quoted in intent-cr-04, and 7 keep their attribution in the new text; the eighth, section 4's Brands line ("the owner's C, 2026-12-03"), was replaced whole, as problem 9 quotes it. Archive copy: `tail -n +5` equals v1.2.0's intent.md; v1.2.0 and 9daa1ac hold the same intent.md; 117 lines. Comparison: no hit for a drive path, "Users\", "cds-research", "research_notes", "renders", an email address, the user folder, git user, account or organisation names, "GitHub +1" or the proposed name; its one .html is catalog/component-catalog.html; its spike and D references all exist (41 and 7). No run of eight or more words shared with Review B's pasted text: checked 2026-12-12 by Claude Code in the advisor session, at the owner's request, against Review B's sections 3 to 7 as pasted (2,745 words; its sections 1 and 2 were never pasted). Review B's text is not in this repository or its source comparison. Open items: 17 rows of 8 cells, IDs unique; OI-10 to OI-17's references exist (31 spike, 12 D). intent-cr-04's references exist except D-106, named only as the next free number. README.md: both quotes of problem 17 were in the old file and are gone; 2 lines changed. Links in the archive copy (2) and README.md (58) resolve. Since 9daa1ac: 8 files, 593 insertions, 43 deletions; `git diff --check 9daa1ac` clean; CR equals LF in every file; no file under tokens/, icons/, fonts/, scripts/, .github/ or catalog/ changed.
- 2026-12-12, Deploy: the branch pushed once at f5859bf (the owner's one-off permission) and pull request #19 opened with msfsgh as reviewer; its checks green on f5859bf: Checks, both CodeQL analyses (actions, javascript-typescript) and CodeQL's results. Pull request #19 merged as a1b4922 at 08:16:17 UTC, approved by msfsgh; main's Checks (48951333037) and CodeQL (48951332569) green on a1b4922; local main fast-forwarded and the checks 95 of 95 on it.

## 12. Findings
Review at step 7 (Deploy), 2026-12-12, at b674ced, against intent-cr-04, spec.md and this file: all 21 outcomes met (1 to 13, 18 and 19 in intent.md, 9792b53; 14 in spec.md 4.1 and its Source line, and OI-10; 15, 7d4a299; 16, 0ddfd28; 17, no tag and no token, icon, font, script, workflow or check changed; 20, 9510caa; 21, 939050d). No High or Medium finding. Recorded, none fixed in this iteration (the owner's A, 2026-12-12):
- **L1 (Low).** intent-cr-04 problem 14 says spec.md 4.1 and OI-10 "cite a commit on an unmerged branch", and outcome 14 that they keep "their citation of the spike at a8a3591"; spec.md cites the spike as "PR #16, closed unmerged" and names no commit (OI-10 does cite a8a3591). spec.md is right; the change request's description of it is not.
- **L2 (Low).** intent.md section 4, Versions, and spec.md's Source line point to "plan/open-items.md", not to OI-11 or OI-11 to OI-17. Both resolve, less directly. For a later change request.
- **L3 (Low; known, deferred).** spec.md section 1 still says "brands, each a palette under the same roles (D-53)", while intent.md lets a house-of-brands brand define more. spec.md's Source line says such effects wait for their change requests; OI-17 widens D-53.
- **L4 (Low).** The intent.md proof is a command recorded in section 9, not a check in scripts/, so CI does not repeat it. By design: this iteration changes no check.
- **I1 (Info).** intent.md section 6 keeps answers later work has overtaken (open questions 2, 3 and 5), word for word by the owner's rule (intent-cr-04 section 5).
- **I2 (Info).** README.md line 148, "send a message to the owner", kept: the route is still valid, and intent-cr-04 does not quote it.
- **I3 (Info).** Iteration 08's open review findings are carried, untouched: Medium, the first app's build reasoned, not run; Medium, the catalog's hand-written CSS not compared with the files; Low, the catalog's fonts from file:// in Firefox **[UNVERIFIED]**; Low, D-55's "228 names" against the name check's 180.

Pull request drafted for the owner (title "Iteration 09: intent.md restated from the ten-year spike (intent-cr-04)"); documents only, no tag. After the merge: the merge record in a second small pull request, as #18.
