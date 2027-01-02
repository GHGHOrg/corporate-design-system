# plan/iterations/17-visible-faults.md

Stage: Deploy. Status: **Done** 2027-01-02: pull request #36 merged as a45dba6; released as v1.9.1 (tag 827ab71a on a45dba6, published 2027-01-02 03:42:19 UTC, immutable, 92 files, each equal to v1.9.0's). Approved by the owner 2027-01-02 at SHA-256 5f2c35204bb385e18532be7bec98744c7b57954e1408d19e98f422e5f425d8ff (CRLF working copy), after a staged check (CLAUDE.md section 1, rule 4); section 10's decisions 1 to 5 answered the same day. Agent: Claude Code.
Source: intent/intent-cr-12-visible-faults.md and spec/spec.md, accepted by the owner 2027-01-02 at the end of Design, after a staged check. SHA-256 (CRLF working copies), the accepted version, then as committed in 5e44b92: spec.md 6831eadc09d514e4f484009e6656381d8eb50d0e63131f4a61dc8b7913ee8963, then the same; intent-cr-12 4b4cd72f3883bd94f2a8ca357ffef649268df3b17134867dee51d6893345ab3c, then the same. decisions.md D-216 to D-221, approved by the council 2027-01-02, and D-222, the owner's; plan/open-items.md OI-29, OI-30, OI-31, OI-33 and OI-32 (point 5). Branch iter-17-visible-faults from main at e20af91.

## 1. Outcome
intent-cr-12's nine outcomes as rules, in one PATCH, v1.9.1. No token, value or name changes, and every release file stays byte for byte v1.9.0's.

## 2. Refs
intent-cr-12 sections 2, 5 and 6; spec.md 4.2, 4.5, 7.1, 7.2, 7.4 to 7.8; D-216 to D-222, D-131, D-214, D-215; OI-7, OI-29 to OI-34; iteration 16's plan.

## 3. Out of scope
intent-cr-12 section 6: new colours, charts (OI-7), OI-32 points 1 to 4, OI-34, and the work in ATS or the web app.

## 4. Design decisions
As spec.md states them. Tried in memory on 5e44b92, nothing written:
- **Today's colours under today's layers:** 132 measurements per copy; 36 fail in the core and 35 in finance's copy. They are gains and losses, links, the refused label's `error`, `field-line`, the three status icons, and the summary card's button text, labels, gains and losses in dark.
- **How much each surface changes, hover/press** (core; finance's copy differs only on the dark band, 1.17/1.32 today and 1.15/1.29 with the rule):

  | Surface | Light, today | Light, rule | Dark, today | Dark, rule |
  |---|---|---|---|---|
  | `chip-on` | 1.01/1.02 | 1.15/1.35 | 1.04/1.06 | 1.12/1.21 |
  | `main-action` | 1.09/1.19 | 1.09/1.19 | 1.04/1.06 | 1.12/1.21 |
  | `band` | 1.00/1.00 | 1.14/1.32 | 1.18/1.34 | 1.16/1.30 |
  | `bar` | 1.00/1.00 | 1.14/1.32 | 1.13/1.27 | 1.12/1.24 |
  | `summary` | 1.02/1.05 | 1.16/1.34 | 1.17/1.31 | 1.12/1.21 |

- **Found: not every case can be seen to fail first.** The main button in light has the same figures today and with the rule. The dark band, bar and summary card change slightly more today than with the rule, so they fail only against the exact figure, not because today's layer is too weak. The step's report names them.
- **Found:** scripts/contrast-check.mjs cannot state D-219's rule. A layer takes a token's alpha once, and two layers of 0.1 give 0.19, not 0.2 (decision 1).
- **Found:** a pull request's rehearsal counts as MINOR (scripts/rebuild-check.mjs), so it guards names and does not compare every file with v1.9.0's. Only the real tag does. Step 7 therefore compares them by hand, before the merge.
- **Found:** the catalog holds the core's colours and finance's own, not finance's copy of the core (decision 3). Its rings are drawn; most of its controls cannot take the focus (decision 4).

## 5. Files
- New: this file.
- Changed: scripts/contrast-check.mjs, scripts/contrast-pairs.json, scripts/contrast-check.test.mjs; catalog/component-catalog.html; scripts/catalog-check.mjs and its test (decision 3); plan/open-items.md; CLAUDE.md sections 3, 4 and 8; README.md only where step 6's search finds a sentence that is no longer true; decisions.md only for an amendment of D-48 (decision 5).
- Unchanged: tokens/, icons/, fonts/, every generator, .github/, proof/web-outputs.html, intent/intent.md. spec.md too, unless a finding needs it; that is asked first.

## 6. Order of work
Each step: git status, the work, checks, report, stop; one signed commit with the owner's yes. At every step `git diff --stat v1.9.0 -- tokens icons fonts .github` shows nothing.
1. **This file.** The commit body records the acceptance of spec.md and intent-cr-12 and the approval of this plan, both SHA-256s of each.
2. **contrast-check learns a layer's strength** (D-219). Tests first, shown failing: a layer at twice a token's alpha; a strength that is zero, negative or not a number is refused, and so is a layer that reaches 1; D-131's rounding on the doubled alpha. Every result of today's pairs stays the same.
3. **The pairs, and the test on how much each surface changes.** First with today's colours and layers, with the real failing output in the report; then with the rules. Today's figures stay in the test as the "before", as D-215's do.

   | Rule | Pairs (light and dark; both copies; Android's alpha) |
   |---|---|
   | D-216 | text and icons on `chip-on`, `main-action`, `band`, `bar` and light `summary`, under hover and press; the light pill's name at rest, since the layer lies under it |
   | D-217 | gains and losses under a hover, `text` under a press, on `card`, `page`, `float` |
   | D-218 | `focus` under both layers on ordinary and pale rows; `focus-inverse` on band, bar and summary under theirs, and on `bar-pill` in light at 3, with no layer, since with five tabs the ring's sides lie on the pill (8.81); `on-chip-on` on the filled row |
   | D-219 | on `summary`: the button's line (3) and text (4.5) at rest (**OI-32 point 5**), and with labels, gains and losses under hover and press |
   | D-220 | `text` under both layers on `card`, `page`, `float`; the focused outline; a refused field's outline and mark at 3 |
   | D-221 | `text` on the pale row at rest, hovered and pressed, on `page` and `float` too (`card` exists since D-215) |

   The change test holds the exact figures of section 4's rule columns (decision 2). Made-up broken files fail with their messages.
4. **The catalog's components, in the core.** In light and dark, each at rest, hovered, pressed and focused where it applies: chip, picked day, main button, band icons, bar and rail tabs (the layer under the pill), the summary card and its button; gains and losses on a row; link, field, refused field, focused field under a layer, status icons in a control; the pale row's status icon. The ring by D-218: icon, tab, day, row, menu item, filled row, beside the indicator, tabs inside a screen, and at the screen's edge at 320 and 360. The sentences and comments D-214 to D-221 made untrue are corrected. The owner looks before the commit.
5. **Finance's copy, and the keyboard.** The same rules in finance's copy of the core (decision 3). A small part of the catalog whose controls take the real focus. **The owner tries it with a real keyboard** (decision 4): every ring whole, on all sides, at 320, 360 and a wide window, in light and dark; browser and version recorded. Then the commit.
6. **Documents,** each wording shown first: plan/open-items.md, CLAUDE.md, the release notes (below). Then the last search for "question 5", "later change", OI-29 to OI-33 and the old ring rule, and spec.md's changed sections read against the files.
7. **Test.** The owner pushes the branch and opens the pull request, as a draft (CLAUDE.md section 5); Claude Code drafts its title and text. All checks, CodeQL and the rehearsal. **The byte proof:** every rehearsal file against v1.9.0's published ones by SHA-256: 92 names, 92 equal. Downloads and any overwriting in proof/release-files/ are asked first. If one file differs, stop: question 8 is open again (D-222).
8. **Deploy.** Review against the intent, spec.md and this file, findings by severity. The owner merges, tags v1.9.1, and publishes only after `rebuild` passes ("PATCH after v1.9.0", every file compared). Then the immutable check, and the merge record.

**The order with OI-7** (D-222). Its intent and Design may go on. Nothing of it that changes tokens/ or an output is merged before v1.9.1 is published. If it were, no PATCH could be made from main. ATS's order is its own; it can go from v1.8.0 straight to v1.9.1.

**plan/open-items.md.**

At step 6, before the release:
- OI-7: its two chart cases (the chart message and the faded data colours under a layer), and "nothing that changes tokens/ or an output is merged before v1.9.1 is published".
- "New tag?": D-222's one exception named.

With the merge record, after the release:
- OI-29, OI-30, OI-31 and OI-33: done, v1.9.1, with their decisions.
- OI-32: point 5 done; points 1 to 4 stay open.
- OI-7: the line on v1.9.1 goes.
- OI-28 and OI-34: unchanged.

**Release notes for v1.9.1**, as published 2027-01-02 03:42:19 UTC (the first line is the release's title):
> **v1.9.1: presses, pointers and the focus ring show everywhere**
>
> No file changes: all 92 are the same as v1.9.0's. This release brings rules, which an app has to build itself. Until then it looks as before.
>
> **ATS Asset System: what to build**, for each part it uses
> 1. **Press and hover on colored controls:** on a selected chip, a picked day, the main button, the title band, the bottom bar, the side rail and the summary card in light, use the control's or surface's own text color at the usual strengths (press 0.1; hover 0.05 in light, 0.06 in dark). On a selected tab in light, draw it under the pill.
> 2. **Summary card in dark:** darken instead, with the bar's color at 0.12 (hover) and 0.2 (press).
> 3. **Gains and losses:** in the normal text color while an ordinary row is pressed, and with them the percentage after a figure and the change line under it. The sign stays. On a filled current row they keep the row's own text color in every state, as v1.9.0 asks.
> 4. **Links, a refused field's label, a field's outline, a status icon in a control:** in the normal text color while hovered or pressed. A link stays underlined, and a status icon keeps its shape. A refused field's outline, mark and message, and a focused field's outline, keep their color. On a filled current row, status icons take the row's own text color in every state.
> 5. **Status icons on a current row with the pale fill:** always in the normal text color.
> 6. **Focus ring:** around the shape people see, 2 outside it. For an icon button that is the icon, and for a day its box. For a tab it is the pill and the room for the line under it, in dark too, where no pill shows; without names, it is the icon and its line. Where there is no room, that side moves inwards; it is never cut. On rows and menu items it lies inside; on a filled current row 2 in from the edge, in the row's text color. On a current row with the indicator it stops 2 beside the indicator. Tabs inside a screen keep 4 free below them for it.
>
> **Coming from v1.8.0?** You can skip v1.9.0, but everything in its notes applies too, its four points for ATS first.
>
> **Settled:** three known gaps of v1.9.0, by rules: the focus ring cut at the screen's edge, gains and losses on a pressed row in light, and the outline button's text on the summary card in dark.
>
> **Known gaps:** the rules were seen in the component catalog, not in an app. The focus ring was tried there with a keyboard on a PC, in Chrome 159 and Firefox 162, at 320, 360 and a wide window, in light and dark; the catalog was also looked at on a phone. Not tried: a keyboard on a phone, a screen reader, or Safari. The other known gaps of v1.9.0 stay.
>
> See decisions.md D-216 to D-222, and spec.md 4.2, 4.5, 7.1, 7.2 and 7.4 to 7.8.

The known gaps are corrected to what was really tried. ATS's code is not read for this plan, so which parts it uses is not checked.

## 7. Stubs
None.

## 8. Risks
1. A release file changes after all: the diff at every step, step 7's comparison, and the tag's own.
2. OI-7 is merged first: the order above, and the note in its row.
3. A check is loosened while it learns strengths: today's results must stay equal, and each refusal has its own test.
4. The pairs pass while an app draws something else: no check sees an app, so the notes give the rules in plain words.
5. The ring's shape is held by no check, only drawn: the owner's look with a keyboard.
6. The catalog's finance copy drifts: decision 3's checked block.
7. Not tried on a phone or with a screen reader: the notes say so.

## 9. Proof
All tests (356 today) and nine checks after each step. The failing output of steps 2 and 3 in their reports. Renderings of steps 4 and 5 in both themes and both copies. The keyboard record. 92 of 92 files equal by SHA-256. `rebuild` at the tag, then `.immutable` true. Links, CR/LF and `git diff --check` clean.

## 10. Decisions needed from you
Asked one at a time after the staged check. None changes what an app gets, and none makes a real difference in run time.
1. **How the check states "twice the alpha"** (Build). **A (leaning):** a strength on the layer, `"times": 2`, which follows the token. B: the number 0.2 written in the pair, which goes stale if `press` changes. Answered 2027-01-02 (the owner's A): a strength that follows the token.
2. **What the change test holds** (Build). **A (leaning):** the exact figures, as D-214's test does; any change is seen. B: a minimum per theme; fewer numbers, but it passes today's layers on the dark band and bar. Answered 2027-01-02 (the owner's A): the exact figures.
3. **How the catalog shows finance's copy** (Build). **A (leaning):** one more marked block with the copy's colours, held level by catalog-check, as the density modes are; more lines in the catalog and its check. B: pictures outside the repository; no upkeep, but nobody can look at them later. Answered 2027-01-02 (the owner's A): a marked block, held level by catalog-check.
4. **Who tries the keyboard, and where** (Build). **A (leaning):** the owner, on the PC, in Chrome and Firefox, and a look at the catalog on a phone. B: also a keyboard on an Android device; it covers the browser there, not an app. Answered 2027-01-02 (the owner's A): the owner on the PC, in Chrome and Firefox, and a look at the catalog on a phone.
5. **CLAUDE.md section 4's PATCH list** (Deploy). **A (leaning):** add "checks that leave every release output byte-identical", as an amendment of D-48; OI-34 meets the same gap later. B: leave it, and rely on D-222, which holds for this change only. Answered 2027-01-02 (the owner's A): the list gains it, as an amendment of D-48, the wording shown first (step 6).

## 11. Status and notes
2027-01-02: drafted after Design ended (5e44b92).

2027-01-02: approved by the owner after a staged check; then section 10's five decisions asked one at a time and answered, A in each.

2027-01-02: step 5's keyboard test (decision 4), by the owner on the PC, in the catalog's three parts "To try with a keyboard" (the core, a larger window, finance's own surfaces): **Chrome 159.0.8154.113** and **Firefox 162.0.2**, the versions last recorded in full (iteration 15), as the owner said ("same as before"). At 320, 360 and a wide window, in light and dark: every ring whole on all sides, one at a time. Also looked at on a phone, nothing odd; its model and browser were not named. Not tried: Safari, a keyboard on a phone, a screen reader. Before it, by the working agent in headless Chrome: the Tab key through all 230 controls at 320 and 360 and in a wide window, and at 320 with text at 200%, each ring whole, and none on a mouse click.

2027-01-02, step 7, Test, each with the owner's word: the branch pushed once at 3666c21, and draft pull request #36 opened, `msfsgh` asked to review; the branch's upstream, left out of the push, set afterwards. On 3666c21 all passed: **Checks** (run 53238958073), 367 of 367 tests; **CodeQL** (53238956589), no open alert; **the release rehearsal** (53238957998), 92 files, and its rebuild on a fresh runner, `rebuild-check: ok`, as a MINOR after v1.9.0 (section 4). Its throwaway draft was deleted. **The byte proof:** that run's artifact `release-files`, 92 files and 117,145,006 bytes, downloaded once into a new folder outside the repository, against the SHA-256 digests GitHub gives for v1.9.0's files: **92 names, 92 equal, none missing, none extra.** Compared a second time independently, as the owner said. proof/release-files/ was not written to. So v1.9.1 stays a PATCH, and question 8 stays closed (D-222).

2027-01-02, step 8, Deploy: the review, section 12. Nothing else changed then (0d02a6c). The owner's answer, the same day: findings 1 to 4, 6 and 7 fixed in the next commit, finding 5 recorded as OI-35.

2027-01-02, step 8, the merge and the release. Two commits after 3666c21, each signed: 0d02a6c, the review and step 7's result; 3aed651, the review's fixes, with 370 pairs instead of 302. Pushed once on the owner's word. On 3aed651 all of #36's checks passed: **Checks** (run 53241309727), 367 of 367 tests; **CodeQL** (53241305390), no open alert; **the rehearsal with its rebuild** (Release run 53241309760), "92 files rebuilt", "MINOR after v1.9.0", "ok". The byte proof was not repeated there, since nothing that goes into a release file had changed since 3666c21. #36 was marked ready on the owner's word. msfsgh approved it at 03:28:33 UTC, with no comments, and the owner merged it at 03:29:05 UTC as a45dba6, whose tree equals 3aed651's (5a135a86). Local main was fast-forwarded with the owner's yes; on main, Checks (53242181558) and CodeQL (53242181229) passed, no open alert.

The owner made and pushed the signed tag v1.9.1 (tag object 827ab71a, on a45dba67506e4d0c3c73a08e1ed855945700a8a0; GitHub verifies its signature). On the tag, Checks passed (53242761169), and in Release run 53242761067 `attach` and `rebuild` passed: "92 files rebuilt", "PATCH after v1.9.0", "rebuild-check: ok". The draft's 92 files equalled v1.9.0's by the SHA-256 digests GitHub gives. Claude Code set the title and the notes (SHA-256 e0018e177315ee4be51862101b277a0513796e28659d9b71966ba21c8b74988a, an LF file) on the draft on the owner's word, and read them back equal. The owner published it at 03:42:19 UTC; `gh api repos/GHGHOrg/corporate-design-system/releases/tags/v1.9.1 --jq .immutable` printed `true`; `gh release verify v1.9.1`: "Release v1.9.1 verified!"; it is the latest release, and its 92 files equal v1.9.0's. Not done, as the notes say: an app, a keyboard on a phone, a screen reader, Safari.

2027-01-02, the merge record: this Status, this entry, the notes' heading, and plan/open-items.md's OI-29, OI-30, OI-31, OI-33 and OI-32 point 5 done, on the branch docs-iter-17-merge-record.

## 12. Findings
The review at step 8 (Deploy), 2027-01-02, by Claude Code, which built the change, against intent-cr-12's nine outcomes, spec.md's changed sections, D-216 to D-222 and this file, on 3666c21, the whole branch from e20af91 (17 commits, each signed). Outcomes 1 to 4 and 6 to 8 are met, but for what the merge record closes in plan/open-items.md; 5 and 9 are met but for finding 4. D-216's, D-217's, D-218's and D-219's main figures were computed again from the rehearsal's own files, with arithmetic that shares no code with the checks; they match within 0.01. No finding changes a token or a release file.
1. **Medium:** the draft release notes, point 3 (section 6, line 82), leave out the percentage after a figure and the change line, which take `text` too while an ordinary row is pressed (D-217; spec.md 7.4, 7.8). An app built from the notes alone could leave them green or red, at 4.36 and 4.30 to 1 in light, which is OI-30's fault. **Fixed in Deploy** (2027-01-02, the owner's yes to the wording).
2. **Low:** the notes, point 6 (line 85), do not say which shape a tab has: the pill with the room for its line, in dark too, where no pill shows, or the icon with its line (D-218; spec.md 4.5, 7.7). A ring drawn close around the name would cut the selected tab's line in dark, one of the faults D-218 removes. **Fixed in Deploy** (2027-01-02, the owner's yes to the wording).
3. **Low:** the notes, point 4 (line 83), do not say that a link stays underlined and a status icon keeps its shape while they take the text color (D-220; spec.md 4.5). Without the line or the shape, nothing would mark the link or tell the icons apart once the color goes. **Fixed in Deploy** (2027-01-02, the owner's yes to the wording).
4. **Low:** no pair holds the colors that keep their own color under a layer. Under a hover: `text-secondary`, `button-text`, `button-line`, `icon-action`, `icon-chevron` and `check` on `card`, `page` and `float`. Under a press: `button-line`, `icon-action` and `check` on all three, and the other three on `page` and `float`; on `card` they have a pair (scripts/contrast-pairs.json, lines 37 to 92). Outcomes 5 and 9 ask for them, and section 6's table left them out. All pass today, in both copies and with Android's alpha; the closest is `button-text` on dark `float` under a press, 4.54 where 4.5 is needed. So a later change of a color could break one unseen. **Fixed in Deploy** (2027-01-02, the owner's yes): six entries, 68 measurements in each copy, so 302 become 370, all passing. **Corrected:** the list above comes to 66, since it took the pair for `button-text` on `card` under a press as the button's; that pair is the current row's indicator, at 3, and the button's text needs 4.5.
5. **Low:** the catalog draws a checkbox hovered, but never pressed or with the keyboard focus, and a radio button in none of the three (catalog/component-catalog.html, lines 654 to 666), and its keyboard parts hold neither. spec.md 4.5 (line 347) does not name them among the drawn shapes; 7.3 gives both as rows, so the ring would lie inside the row, but it does not say so. **Recorded as OI-35** (2027-01-02, the owner's choice); spec.md and the catalog stay as they are.
6. **Info:** the source of the pair for the ring on the pill says "with five tabs" (scripts/contrast-pairs.json, line 90); at 320 wide it happens with four too, as the catalog draws it. The pair itself is right. **Fixed in Deploy** (2027-01-02, the owner's yes to the wording).
7. **Info:** the notes do not end with the decisions and sections to read, as v1.9.0's do. **Fixed in Deploy** (2027-01-02, the owner's yes to the wording).

**Held by no check,** only drawn or stated: the shape, the place and the room of every focus ring, the 4 free below tabs inside a screen among them; that the layer lies under the light pill, and the pill's 1.73 and 1.48 to 1 against the bar there, left out on purpose (D-10, D-216); which color the catalog's drawings take in each state (catalog-check holds the values, not their use); and everything an app builds.

**Not checked in this review:** an app, ATS's code, a phone, a keyboard on a phone, a screen reader, Safari. The ring was not tried in a mirrored layout, with five tabs, or in a window under 480 tall; D-218 calculates mirroring and five tabs. The keyboard test was not repeated, since the catalog is the same file as then.
