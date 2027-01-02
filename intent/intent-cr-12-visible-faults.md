# intent-cr-12-visible-faults.md: four visible faults in states and focus, settled before motion and charts

Status: accepted by the owner 2027-01-02 (CLAUDE.md section 1, rule 2) at SHA-256 9b056ff786ad994743277baaa75ba9129543d03f78ec8c225e3ab5dbe836a7aa (CRLF working copy), after a staged check (CLAUDE.md section 5). Answered by the owner in Plan, 2027-01-02: open question 1 (OI-32 and OI-34 go as section 6 recommends). Corrected in Design, 2027-01-02 (the owner's answer to open question 6): outcomes 1, 3 and 5 widened, outcome 9 added, and the limit in section 6. Open question 2 answered 2027-01-02, recorded by D-216; open question 3 answered 2027-01-02, recorded by D-217; open question 4 answered 2027-01-02, recorded by D-218; open question 5 answered 2027-01-02, recorded by D-219; the rest of outcome 9 answered 2027-01-02, recorded by D-220 and, for the pale current row, by D-221; open question 7 answered 2027-01-02, recorded in D-217; open question 8 answered 2027-01-02, recorded by D-222.
Source: the owner's brief of 2027-01-01, which places this change request before OI-7; plan/open-items.md OI-29, OI-30, OI-31, OI-32 (point 5) and OI-33, and OI-34; plan/iterations/16-spacing-density-grid.md section 11 (v1.9.0's notes, Known gaps) and section 12; intent/intent.md section 3 and section 4 (Accessibility, Who contributes); spec.md section 3 rules 4 to 7, 4.1, 4.2, 4.4, 4.5, 7.1, 7.3 to 7.6, 7.8; decisions.md D-07, D-17, D-18, D-30, D-54, D-63, D-102, D-103, D-131, D-136, D-139, D-149, D-161, D-184, D-202, D-214, D-215; CLAUDE.md sections 4 and 8.

## 1. Problem
v1.9.0 has four known faults that a person can see. Each concerns a control while it is pressed, under a pointer or holding the keyboard focus. The checks do not catch them, because no check covers these cases yet.

| Item | What a person sees | Where | Since |
|---|---|---|---|
| OI-29 | A press or a hover on a selected filter chip, or on the picked day in the date picker, hardly shows | Every app, both themes | Before v1.9.0 |
| OI-30 | A gain or a loss is a little too faint while its row is pressed | Finance apps, light | Before v1.9.0 |
| OI-31 | The focus ring of the title band's outermost icon is cut off at the screen's edge, so it shows on three sides only | Every app in Compact or Default mode, in windows under 840 wide, at the places listed below | New in v1.9.0 |
| OI-33 | The text of the outline button on the summary card is too faint under a pointer and while pressed | Every app with that button, dark | Before v1.9.0 |

**The figures**, measured again 2027-01-02 on main at e20af91 with scripts/contrast-check.mjs's own functions, and repeated by the adviser the same day with the same results. They agree with plan/open-items.md. "Android" is the same figure with the alpha Android holds (D-131).

- **OI-29, how much the fill changes.** It does not change the text's contrast, which stays at 9.44 to 1 or more.

  | Theme | Hover today | Press today | A normal row, hover and press (D-214) |
  |---|---|---|---|
  | Light | 1.01 to 1 | 1.02 to 1 | 1.10 and 1.22 |
  | Dark | 1.04 to 1 | 1.06 to 1 | 1.20 and 1.37 |

- **OI-30 and OI-33, the text's contrast.** Rule 6 asks for 4.5 to 1.

  | Text | At rest | Hover | Press | Press, Android |
  |---|---|---|---|---|
  | A gain on a card, light | 5.33 | 4.84 | **4.38** | **4.36** |
  | A loss on a card, light | 5.26 | 4.77 | **4.32** | **4.30** |
  | The outline button on the summary card, dark | 4.81 | **4.09** | **3.67** | **3.66** |

  The gain and loss figures are on the finance pack's core copy. The button's figures are the same there and in the core. Its line has the same colour and needs only 3, so it passes.
- **OI-31, by calculation, not seen on a device.** The icon's 48 touch area ends at the screen's edge, since `space.margin` is 12. The ring needs 4 outside that area: `focus.ring-offset` 2 and `focus.ring-width` 2. Until v1.8.0 `band.side` (4) left exactly that room; D-184 moved the icons outwards. In Comfortable (16) and Sparse (24) the ring fits, and so it does from 840 wide up. Where it is cut, in Compact and Default mode:
  - **On a phone held upright:** at the start of the band where there is a back arrow, and at its end where there is an icon.
  - **In a medium window:** only at the end away from the rail, where there is an icon and two columns fill the width (in Default from 676 wide at normal text size). A single column there takes 90% of the space and leaves room.
- **Found in Design, 2027-01-02, beyond the four items** (measured and calculated, not seen on a device; "under a layer" means under a hover or a press):
  - **The layers hardly show on other controls.** In light, a press and a hover change nothing at all (1.00) on the title band's icons and on the tabs of the bar and the rail, whose surface has the layer's own colour, and only 1.05 and 1.02 on the summary card's outline button. In dark they change the filled main button by 1.06 and 1.04.
  - **The ring is cut at other places.** The band's outermost icon at the end away from the rail, in a window under 600 wide and under 480 tall, in Compact and Default mode; and, depending on the shape the ring follows, the tabs of the bar and the rail, and the date picker's days in a window under 344 wide.
  - **Other colours fall below their minimum under a layer:** `link` in light; the label of a refused field, in `error`, in both themes; `field-line` on dark `float`; the labels, gains and losses on the dark summary card, if the card can be pressed; and the three status icons, if an app puts them in a control.

## 2. Outcome
1. **A press and a hover show on every control** (OI-29, widened by open question 6), in both themes, about as clearly as on a normal row, and the control's text and icons keep their contrast: a selected filter chip, a picked day, the filled main button, the title band's icons, the tabs of the bar and the rail, and the outline button on the summary card.
2. **Gains and losses keep 4.5 to 1 on a pressed row** (OI-30), in both themes, with Android's alpha too. The sign still tells them apart (the finance pack rule).
3. **The focus ring shows on all its sides on every control that reaches the screen's edge** (OI-31, widened by open question 6), in every density mode and every window, and mirrored: the title band's outermost icons, at both ends; the tabs of the bar and the rail; and the date picker's days. spec.md says which shape the ring follows, the drawn one or the touch area.
4. **The outline button's text on the summary card keeps 4.5 to 1** (OI-33) at rest, under a hover and under a press, in both themes, with Android's alpha too.
5. **The checks hold what was settled.** scripts/contrast-pairs.json gains the pairs for outcomes 1, 2, 4 and 9, among them the outline button's line and text at rest (OI-32 point 5). The pairs that fail today are seen to fail first. For OI-29 a pair is not enough: on `chip-on` it tests only the text, which passes today. So a test also holds how far the press and the hover change the fill or surface of each control in outcome 1, as the D-214 test in scripts/contrast-check.test.mjs does for the filled current row. It is seen to fail first, with today's layers. If Design settles the ring by a size, a check holds that size, with a made-up broken file that fails.
6. **Each fix is seen before it is accepted:** rendered in light and dark, in the core and in the finance pack's core copy, and the ring also with the keyboard.
7. **Nothing else changes by accident.** No released value changes (D-216 to D-221), so every release output stays byte for byte v1.9.0's (D-222). If one changes after all, open question 8 is open again.
8. **The documents and the catalog brought level:** spec.md, decisions.md, the catalog, README.md where it shows a changed value, and plan/open-items.md after acceptance.
9. **No other text, outline or icon falls below rule 6's minimum under a layer** (open question 6), in both themes, with Android's alpha too: text links; the label of a refused field; a field's outline in a dialog; and the labels, gains and losses on the summary card, where the card can be pressed. For the status icons of the notice banner, the warning line and the done heading, spec.md says whether they may lie under a layer at all. Answered by D-219 (the summary card), D-220 (the rest) and D-221 (a status icon on the pale current row); see open question 6.

**The version each way of settling leads to** (CLAUDE.md section 4; plan/open-items.md, "New tag?"):

| Outcome | If only a rule changes | If a released value changes | Settled in Design |
|---|---|---|---|
| 1 (OI-29) | No release of its own | MINOR | A rule: D-216 |
| 2 (OI-30) | No release of its own | MINOR: a colour | A rule: D-217 |
| 3 (OI-31) | No release of its own | MINOR: a side margin, a ring size or a new token | A rule: D-218 |
| 4 (OI-33) | No release of its own | MINOR: a colour | A rule: D-219 |
| 5 (the pairs and checks) | No release of its own | Does not apply | In Build |
| 9 (the other colours) | No release of its own | Does not apply: a colour goes to its own open item (section 6) | Rules: D-219, D-220, D-221 |

Rules settled all of them, so by the version rules no release is needed. **There is one all the same: a PATCH, v1.9.1, before OI-7** (open question 8; decisions.md D-222), an exception to "no tag of its own" for this change only. It carries the rules, the catalog and the checks. OI-7's tokens are not merged before its tag, since a PATCH changes no release output. A changed value would make the whole change request a MINOR release instead, and would open question 8 again. Nothing is renamed or removed, so no way leads to MAJOR.

## 3. Users
- **People who use the apps:** anyone who presses a chip, a day or a row; people with low vision, who need the contrast; and people who use a keyboard, on the web or with a tablet, who need the whole ring.
- **The owner of this repository:** approves each stage; makes the tag, if there is one.
- **The council:** decides every core change, rules included (section 5).
- **The finance pack's owner,** finance's council member: decides the pack's values, so `finance.color.gain` and `finance.color.loss`.
- **App developers:** draw the states and the ring from spec.md, so a rule reaches people only once each app has built it.
- **The working agent:** measures, renders, writes the files and runs the checks.

## 4. Markets
The EU, North America, Singapore and Japan (intent.md section 4). Nothing here is specific to one market. All are held to WCAG 2.2 AA (D-49), whose text contrast is rule 6's 4.5. This serves the core and so every brand; OI-30 concerns finance brands only, of which one exists today.

## 5. Constraints
**Approvals.** Each is recorded in decisions.md with its date, before spec.md is approved.

| Change | Who approves |
|---|---|
| Any rule or value in the core: how a press and a hover show (OI-29), the ring, the band or the side margin (OI-31), the summary card's button (OI-33), the `press` layer | The council (intent.md section 3; D-161). It approved D-214 and D-215, which were rules only |
| The values of `finance.color.gain` and `finance.color.loss` (OI-30) | The finance pack's owner |
| A rule for gains and losses on a pressed row (OI-30) | The council if it stands in the core's rules for rows (7.4), as D-215 does. It does (D-217), so the council alone approves it; finance's owner takes part as finance's council member (open question 7, answered 2027-01-02) |

**What binds every solution**
- **No name is renamed or removed,** so the release can be MINOR at most.
- **Touch areas stay 48** (rule 7), and the focus ring is never removed (D-63).
- **Colour never carries meaning alone** (rule 4), and no check is loosened to pass.
- **The core's old `gain` and `loss` change with the finance pack's.** They are deprecated copies, and token-check requires each to equal its replacement (D-54). So a new finance colour also edits the core's light file, though no core output changes, since the outputs leave these two names out.
- **The next darker or lighter steps are provisional.** `gain-11`, `loss-11` and the dark `action-3` and `action-4` are computed steps. One that a role uses needs its owner's approval and loses the mark (D-136).
- **A changed gain or loss colour is measured against the status colours again** (D-149), and a changed button colour may depart from D-30, D-102 or D-139. Design names any it amends.
- **The side margin binds other things.** The check holds it at 12 or more (D-184), and a change moves the content of every screen in that mode.

**What it could mean for the finance pack**
- OI-29, OI-31 and OI-33 reach finance apps through the finance pack's core copy. The pack re-points neither family involved (`primary`, `action`), and its density mode is Default, so it has all four faults and gets every fix.
- OI-30 is the pack's own. A new colour shows on every gain and loss in light, at rest too, not only under a press. A rule shows only while a row is pressed.
- Its four locks are not touched: they cover the status families only.

**What it could mean for ATS,** the first app, which pinned v1.8.0 when last checked on 2027-01-01. Its code was not read for this draft.
- **Nothing changes in ATS until it raises its pin,** in its own change request.
- **OI-31 is not in v1.8.0.** If this change is released before ATS raises its pin, ATS can go straight to it and never show the cut ring. If ATS raises its pin to v1.9.0 first, it takes that fault.
- **The other three are older than v1.9.0,** so they are in the system as ATS pins it. OI-33 probably shows in its dark Cash screen, which D-30 drew with an outline button on the summary card. Which of the other parts ATS uses is not checked.
- **A changed colour** reaches ATS through the token files its build reads. **A rule** needs code in ATS, which its release notes name.
- **A changed `space.margin`** also needs a change in ATS's tests, which check it as 12, and moves the content of every screen.
- **v1.9.0's four points for ATS still apply** when it skips that version; the new notes repeat or link them.

## 6. Not in scope
- **OI-32, points 1 to 4, and OI-34** (the reasons and the exceptions are below; the owner's answer to open question 1, 2027-01-02).
- **A new or changed colour for any case beyond the four original faults** (OI-29, OI-30, OI-31 and OI-33 as accepted). Such a case is settled here by a rule; if it needs a colour, it becomes its own open item (the owner's limit, 2027-01-02).
- The chart message and the faded data colours under a layer: they stay with OI-7, which builds the charts.
- OI-28, several density modes per pack; OI-7, motion and charts, which follows this change.
- New components, a new focus design, and a redrawn title band.
- The work in ATS or the web app.

**Should OI-32 and OI-34 go with this?** The working agent's recommendation, taken by the owner 2027-01-02 (open question 1):

| Item | Recommendation | Why |
|---|---|---|
| OI-32 point 5, the outline button's pairs at rest | **Yes** | The same button and the same list as OI-33. Apart, the list would hold the pressed pair without the one at rest. Both pass today, so it costs two entries |
| OI-32 points 1 to 4, spec.md's older differences | No | Nobody sees them in an app. They touch many unrelated sections, which would make a small review large. Part of point 2 (the highlights, the motion sets) is settled by OI-7 itself. They need no release, so they can go at any time |
| OI-34 point 1, the check on platform values | No, with one exception | No platform file holds a value, so nothing is wrong in an app. The exception: if Design settles OI-31 by a value in a platform's file, that would be the first one, and OI-34 must come before it |
| OI-34 point 2, `space.margin`'s description | Only if OI-31 changes `space.margin` | The same line of the file is then edited anyway |

## 7. Open questions
Asked one at a time, each at its stage. None is chosen here. The ways listed can be combined, and Design may add others.

1. **Do OI-32 point 5, the rest of OI-32, and OI-34 go as section 6 recommends?** Answered 2027-01-02 (the owner): yes, as section 6 recommends, its exceptions included. Plan.
2. **OI-29: how do a press and a hover show on every control in outcome 1?** Until question 6 was answered, this named only a selected filter chip and a picked day; the ways below are from then. Answered 2027-01-02 (the owner's A; decisions.md D-216, approved by the council 2027-01-02): a rule. On a filled control or a dark surface both layers take the surface's own text colour, at today's strengths, and on a selected tab in light they lie under the pill. On the summary card in dark question 5's answer holds instead (D-219). Design.
   - **A rule:** as on the filled current row (D-214), both layers take `on-chip-on`, at their own alphas. By measurement the press then changes the fill by 1.35 in light and 1.21 in dark, the hover by 1.15 and 1.12, and the text keeps at least 7.80. Or the same colour at other alphas.
   - **A colour:** tokens of their own for these states on a selected control.
   - **A size:** for example, an outline that appears while the control is pressed.
3. **OI-30: how do gains and losses stay readable on a pressed row in light?** Answered 2027-01-02 (the owner's A; decisions.md D-217, approved by the council 2027-01-02): a rule. While an ordinary row is pressed, its gains and losses take `text`, in both themes, and the percentage after a figure with them; at rest and under a hover they keep their colours, and the sign stays at all times. The council alone approves it (open question 7). Design.
   - **A rule:** while the row is pressed, they take `text`, as on the pale current row (D-215). The colour then changes during the press.
   - **A colour:** darker gain and loss colours in light; the next steps, `gain-11` and `loss-11`, give 5.78 on Android. Or a lighter `press` layer in light, which changes every press in every app.
   - **A size:** rule 6 allows 3 to 1 for large text, so large figures would pass; rows would grow.
4. **OI-31: how does the whole ring stay on the screen?** Answered 2027-01-02 (the owner's, in two rounds; decisions.md D-218, approved by the council 2027-01-02): a rule. The ring follows the drawn shape, 2 outside it: an icon button's icon, a tab's pill or icon with the room for its line, a day's box. Where a control has no room, that side moves in, and the ring is never cut. Where it has to move inside a control's own fill, it lies 2 in from the edge, in the fill's own text colour. On a current row with the indicator it stops 2 beside the indicator, and tabs inside a screen keep 4 free below them. Design.
   - **A rule:** for these icons the ring is drawn inside the touch area, or around the icon instead of its touch area. Or the outermost icons move inwards again by at least 4, as before v1.9.0, which amends D-184.
   - **A size:** `space.margin` at 16 in Compact and Default, which moves the content of every screen. Default would then equal Comfortable, so Comfortable's own `space.margin` must go from tokens/density/: token-check's check 15 refuses a value that does not differ. Comfortable keeps its look. Or a smaller ring offset or width, which changes every ring; an offset of 0 alone still leaves 2 outside.
   - **A colour:** does not help, since the ring is off the screen.
5. **OI-33: how does the outline button's text on the summary card stay readable in dark?** Answered 2027-01-02 (the owner's A; decisions.md D-219, approved by the council 2027-01-02): a rule. On the summary card in dark both layers take `bar`'s colour at twice `hover`'s and twice `press`'s alpha, 0.12 and 0.2 today, on the outline button and, where an app makes the card pressable, on the whole card. In light D-216 holds. It also settles the labels, gains and losses on the dark card (outcome 9). Design.
   - **A rule:** on the summary card, a hover and a press show in another way, for example with a layer that darkens instead of lightens.
   - **A colour:** a lighter text. On Android under a press, `action-4` gives 4.53, `action-3` 5.39, and white, which light already uses, 6.70. The line may follow or stay. Or a darker `summary` in dark, which changes the whole card (D-07).
   - **A size:** rule 6 allows 3 to 1 for large text, so a large enough label would pass; that is larger than any button's text today.
6. **How far does each answer reach?** Measuring for this draft showed three cases that no open item holds. The same answer may settle them, or each may become an open item of its own. Answered 2027-01-02 (the owner's A): every case, as outcomes 1, 3 and 9 now say, with the limit in section 6. The facts are in section 1. Chosen over the layers and the rings only, and over the four original faults only. **The rest of outcome 9** answered 2027-01-02 (the owner's A; decisions.md D-220, approved by the council 2027-01-02): a rule. Under a hover and a press a text link, a refused field's label, a field's normal outline, and a status icon where an app puts it in a control take `text`, in both themes; the list is closed. So the status icons may lie under a layer. A refused field keeps its outline, mark and message in `error`, and a focused field its focus outline. On the current row with the pale fill, whose fill is a pressed row's, a status icon takes `text` in every state, at rest too (the owner's A, 2027-01-02; decisions.md D-221, approved by the council 2027-01-02). No case needs a new colour. Design.
   - The filled main button in dark has the fill colour of a selected chip, so a press changes it by only 1.06 and a hover by 1.04 (OI-29's fault).
   - `link` in light falls to 4.13 under a hover and 3.72 under a press on a card, on Android, and `error` text falls below 4.5 on some surfaces too, in both themes (OI-30's fault). Whether either ever lies under such a layer is not checked.
   - Other controls that reach the screen's edge, such as the bottom bar's tabs and the date picker's days on a narrow phone, may have their ring cut off too (OI-31's fault). Not calculated.
7. **Who approves a rule for gains and losses in the core's rules for rows:** the council alone, as for D-215, or the finance pack's owner as well? To be answered before spec.md is approved. Answered 2027-01-02 (the owner's A; recorded in decisions.md D-217): the council alone, as for D-215. The rule changes no finance value, and finance's owner takes part as finance's council member. Design.
8. **If rules alone settle everything, is there still a release?** By the version rules none is needed, and the fixes wait for the next tag. The owner may prefer a PATCH, so that an app can pin them sooner. Answered 2027-01-02 (the owner's B; decisions.md D-222): yes, a PATCH, v1.9.1, before OI-7. Every release output stays byte for byte v1.9.0's, OI-7's tokens are not merged before the tag, and a changed output opens this question again. Design.
