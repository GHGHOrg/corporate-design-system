# intent-cr-10-neutral-surfaces.md: five new core ramps, and the core's surfaces from navy to grey

Status: accepted by the owner 2026-12-26 (CLAUDE.md section 1, rule 2) at SHA-256 dde861d6e8937c43aa01c8b58180864515d57535524044afb167b0550992a505 (CRLF working copy), after staged checks (CLAUDE.md section 5). Agreed with the acceptance: Design also updates "until a pack owner is named" in spec.md 4.2 and decisions.md D-136, since finance's council member is the pack owner (intent.md section 3). Decided by the owner in Plan, 2026-12-25: both parts in one change request; the ramps' names and codes, and the use of `softgrey` (outcomes 1 and 2); today's navy surfaces go to the finance pack, not to the first app's brand (outcome 3), which answers intent-cr-09's open question 8. Questions 2 and 4 answered 2026-12-25: the council met and approved the 75 codes and the core's new surfaces. Design ended 2026-12-26. Open questions answered: 2 and 4 in Plan, 2026-12-25, recorded by D-157 and D-158; 1 by D-159 (the owner's A, 2026-12-26: the dark title band follows the page); 5 by D-160 (both approvals given 2026-12-25: the council's, to add `neutral` to the families a pack may re-point, and finance's council member's, as the pack's owner, to point the finance pack's `neutral` back to navy). Question 3 stays for later. spec.md accepted by the owner 2026-12-26 at SHA-256 6e50e2bcceae119088e69942d4324c0fcb5ee28562aef8b664ef1c6925f60ea1, and this intent at SHA-256 707c374ad3a2e8915c9c8af870719fc4419d367f1d85a73167d240f40438c135 (CRLF working copies), after a staged check (CLAUDE.md section 5).
Source: the owner's brief of 2026-12-25, with the group brand team's proposal as agreed with the owner; plan/open-items.md OI-24 (and OI-25, which follows it); intent/intent.md section 2 (the palette cascade), section 3 (the owner for the council, S48; the council; the group brand team) and section 4 (Brands, Versions); intent/intent-cr-09-palette-and-cascade.md open question 8; spec.md 4.1, 4.2, 4.5, 4.7, section 9 points 8 and 16; decisions.md D-07, D-08, D-48, D-57, D-102 (7), D-134 to D-139, D-141, D-143, D-149 to D-152, D-154; CLAUDE.md sections 4 and 8.

## 1. Problem
- **The core's surfaces are one product's navy.** `page`, `card`, `float` and `divider` take navy through the `neutral` family (D-141). These colours are held as the enterprise's only provisionally, until the group brand team proposes its own (intent.md section 2; spec.md 4.1). The team has now proposed more neutral ones, so every industry's apps would otherwise keep starting from navy.
- **The team's other colours have no place yet.** It proposed five colour ranges: three greys, a red and a blue. A new hue enters the core only as a whole ramp of 15 steps (D-134).
- **Finance apps should keep their look.** The finance pack may re-point only the four status families today (`ALLOWED_REPOINTINGS`, D-151), so it cannot hold on to navy surfaces when the core changes.
- **The records disagree on where today's colours go.** D-102 (7) and spec.md 4.1 say the first app's brand; plan/open-items.md OI-24 and intent-cr-09's open question 8 left it undecided.

## 2. Outcome
1. **Five new ramps in the core**, `coolgrey`, `violetgrey`, `softgrey`, `garnet` and `cerulean`, each of 15 steps, the same in both theme files, with exactly these codes. They are written as given and never recomputed:

   | Step | `coolgrey` | `violetgrey` | `softgrey` | `garnet` | `cerulean` |
   |---|---|---|---|---|---|
   | 1 | #EEF0F2 | #EFEFF3 | #F1F3F5 | #FBF0F1 | #F0F4F8 |
   | 2 | #EAECEE | #E9E9EE | #EAECEE | #F8E8E9 | #E5EDF2 |
   | 3 | #E4E7EA | #E6E6EB | #E5E7E9 | #F6E1E3 | #E1EAF0 |
   | 4 | #D1D5DB | #D4D4D9 | #D3D5D7 | #F2D2D5 | #C3D5E2 |
   | 5 | #C7CCD3 | #C3C3C7 | #C2C3C5 | #EAB5BA | #B4CADB |
   | 6 | #A3A7AD | #A7A7AA | #A6A7A8 | #E1979E | #86AAC5 |
   | 7 | #898D91 | #8C8C8F | #8B8C8E | #D46A74 | #6895B6 |
   | 8 | #777A7E | #79797C | #797A7B | #CC4D59 | #4A80A8 |
   | 9 | #65676B | #676769 | #666768 | #C32F3D | #2C6B99 |
   | 10 | #56585B | #58585A | #585859 | #A32B35 | #285C83 |
   | 11 | #494B4D | #4A4A4C | #4A4A4B | #88272E | #244E6E |
   | 12 | #393A3C | #3A3A3B | #3A3A3A | #692225 | #1E3D54 |
   | 13 | #292A2B | #2A2A2A | #292A2A | #491B1C | #182C3B |
   | 14 | #1A1B1B | #1B1B1B | #1A1B1B | #2C1414 | #121C24 |
   | 15 | #0D0D0D | #0D0D0D | #0D0D0D | #130B0B | #0A0D10 |

   All 75 are recorded as chosen: none carries the provisional mark (D-136), because each was agreed. Where they come from: each grey was built with spec.md 4.2's method from one team colour (`coolgrey` step 5, `violetgrey` step 2, `softgrey` step 1); `garnet` and `cerulean` hold the team's own eight colours at steps 1 and 3 to 9, and the method gave steps 2 and 10 to 15. The core then holds 19 ramps, up from 14, and 287 hues, up from 212.
2. **The core's surfaces in `softgrey`.** The `neutral` family points to `softgrey` instead of `navy`, and every role on it keeps its step. `text-secondary` moves from the `primary` family to `neutral`, also on its own steps; D-141 left that move to this change request.

   | Core role | Light: step, today, new | Dark: step, today, new |
   |---|---|---|
   | `page` | 1, #EBF0F8, #F1F3F5 | 14, #0A1A36, #1A1B1B |
   | `card` | 3, #DFE7F6, #E5E7E9 | 13, #0E2B47, #292A2A |
   | `float` | 3, #DFE7F6, #E5E7E9 | 12, #153D5A, #3A3A3A |
   | `text-secondary` | 10, #295C85, #585859 | 5, #B0C4E8, #C2C3C5 |
   | `divider` | 5, #B0C4E8, #C2C3C5 | 11, #1C4F6C, #4A4A4B |

   `icon-chevron` follows `text-secondary` (D-46). No other core role changes. **Not all the navy moves:** main text, buttons, the summary card, the bottom bar, the light title band, and in light also links, field outlines, the focus ring, selected chips and checkboxes stay as they are, and so do the card shadow and the press, hover and scrim layers. Dark's title band is open question 1.
3. **The finance pack keeps today's surfaces.** Its palette.tokens.json points all 15 `neutral` slots back to the core's `navy`, so a finance app that reads the finance copy of the core (`corp-core-finance*`) sees no change, `text-secondary` and `divider` included. The navy is the finance pack's value, so its pack owner decides it: finance's council member (intent.md section 3). `ALLOWED_REPOINTINGS`, a core change and so the council's, gains the `neutral` family, from 60 slots to 75, under D-154's rules; every other family stays refused. Both approvals are open question 5. The finance pack does not lock `neutral`, so a later finance brand may choose its own surfaces.
4. **The other four ramps wait unused.** `coolgrey`, `violetgrey`, `garnet` and `cerulean` are in the token files, and no slot or role points to them. The team's intended uses are recorded for later: `coolgrey` and `violetgrey` for other page and surface uses, and hovering and clicking; `garnet` and `cerulean` for accents and small highlights, probably not text. Section 5 gives the cautions that go with them.
5. **Proof that only the intended files change.** With the ramps alone, every release output is byte for byte v1.7.0's, since hues reach no output (D-138). With the surfaces too, the outputs that change are `corp-core.css`, `corp-core-light.json`, `corp-core-dark.json` and `corp-core-android.zip`; every finance output, the finance copy of the core included, stays byte for byte v1.7.0's. The contrast and colour-blindness checks pass on the core's new values and on the finance copy.
6. **The documents and the catalog brought level:**
   - spec.md: 4.1 (the allowed list, and where today's colours went), 4.2 (the ramps, the placement table, the families, the role split and the counts), section 9 point 16, and wherever open question 1's answer reaches.
   - decisions.md: new decisions under the next numbers, among them the council's approval of the 75 codes and of the core's new surfaces (open questions 2 and 4), with their dates. Amended: D-102 (7), which says today's colours move to the first app's brand; D-141 (the split); D-150 (its list of close pairs, section 5); D-151 (the allowed list); and D-07, if open question 1's answer departs from it.
   - README.md: the Colors row ("Navy, with gold for the one main action on a screen"), which no longer describes the core once its surfaces are grey; the finance pack's row on the core colours it changes; the JSON example, which shows today's `page`; and the sentence saying the finance copy's values are the same as the core's, which stopped being true at v1.7.0.
   - The catalog: the core's new values. CLAUDE.md sections 3 and 8: the allowed list and the counts.
   - plan/open-items.md, after acceptance: OI-24's Status, which still waits for OI-12 and OI-13, both done 2026-12-24; its place in the order, before OI-14 (step 10); and the answer pack over brand.
   - Three CLAUDE.md additions proposed in the last session, each shown to the owner for a yes of its own: say before overwriting a folder; convert a CRLF file after a heredoc appends to it; never build a RegExp from a string in a test.
7. **A release**, made by the owner: MINOR, expected v1.8.0 (CLAUDE.md section 4: hues added, values changed; nothing renamed or removed). Its notes say which core colours change, and what an app must do first (section 5).

## 3. Users
- **The owner of this repository:** approves each stage; makes the tag. The owner approved for the council only until it first met (S48), which it has.
- **The council:** decides the enterprise's colours (S43) and every core change (intent.md section 3). It approved the 75 codes and the core's new surfaces (outcome 2) on 2026-12-25. Adding `neutral` to the allowed list (outcome 3) is its decision too (open question 5).
- **The finance pack's owner:** finance's council member (intent.md section 3). Decides the pack's values, so the navy its `neutral` family points back to (outcome 3; open question 5).
- **The group brand team:** proposed the colours. It decides nothing inside the system (intent.md section 3).
- **Apps outside the finance pack:** their surfaces, dividers and secondary text turn grey when they raise their pin.
- **Finance apps:** see no change if they read the finance copy of the core. An app that reads the core's own values turns grey.
- **The working agent:** writes the files, runs the checks, and asks before reading outside this repository.

## 4. Markets
The EU, North America, Singapore and Japan (intent.md section 4). Nothing here is specific to one market. The new surfaces meet D-49's accessibility standard through their contrast pairs. No brand's values change here; the first app's brand is not built yet.

## 5. Constraints
- **The codes are fixed.** If a check refuses one, the work stops and the owner decides; no code is adjusted to pass, and no check is loosened. The checks hold an unmarked step to spec.md 4.2's Placement rule, so each of the 75 must sit on the step whose lightness is nearest its own.
- **Contrast that is already tight.** On light `card` and `float`, `link` measures 4.55:1 today against a minimum of 4.5, and `status-info` 3.01:1 against 3. spec.md 4.2 requires both to be checked when those surfaces change. The chart opacities 0.89 and 0.75 hold only for today's `card` and `text-secondary`, and are measured again (spec.md section 9 point 8).
- **Close colour pairs.** D-150 lists thirteen pairs just above the floor of 10. One of them, in the core and in the finance copy, is dark `status-info` against `text-secondary` (10.68, protan). The core's `text-secondary` changes, so its pair is measured again, and D-150's list and the test that pins it follow the result.
- **The first app, ATS** (GHGHOrg/ATSAssetSys), before it raises its pin, in a change request of its own coordinated with this one: its generator handles or skips `color.hue` and `color.palette`, or its build may break (D-143); and it reads the finance copy of the core, or its surfaces turn grey.
- **Cautions for later use of the unused ramps** (CIEDE2000, where the floor for status colours is 10; the advisor's figures, not yet measured here):
  - `garnet` is close to the `error` red: step 9 is 5.9 away in light, and step 6 is 8.2 away in dark. Step 9 is also 7.9 from the finance pack's light loss colour. It stays away from errors and figures.
  - `cerulean` step 9 is 2.7 from light `link`. It stays away from anything that could look tappable.
  - The three greys look almost the same at the same step, so colour alone never tells them apart.
- **The advisor's trial is a pointer, not proof.** On a copy outside the repository, both parts together passed the token, palette, contrast, distinct, name and script checks. The catalog check failed until its values are updated, and 19 of the 306 tests failed: apparently pinned values and counts, the catalog, and one that needs a git folder, not confirmed one by one. Of the 18 web files, the three core ones in outcome 5 changed. Not tried: the Android and icon outputs, any rendered screen, and the title band following the page. Build runs everything again; a test's pinned value changes only where this intent changes it.
- **Public repository; app-neutral** (intent.md section 4).

## 6. Not in scope
- Moving the rest of the navy (outcome 2), and any change to the finance pack's look.
- Roles for `coolgrey`, `violetgrey`, `garnet` and `cerulean`, and any change to hover and press (open question 3).
- A brand layer, and a brand's own surfaces.
- The shadow scale (OI-25), which this unblocks, and the spacing scale (OI-14), which follows it in the order.
- Renaming or removing any token (OI-9).
- The work in ATS (section 5).

## 7. Open questions
1. **The title band in dark.** Today dark `band` equals `page` (#0A1A36), so no band shows (D-07). Once the core's page is grey, that no longer holds by itself (D-141; spec.md section 9 point 16). (A) The band follows the page, #1A1B1B, and stays invisible, as D-07 has it. (B) The band stays navy and shows faintly against the grey, which amends D-07. Under both, the finance copy looks as it does today. The advisor leans towards A. Decided on a rendered dark screen, together with the bottom bar, which stays navy-black (#050D1C), before spec.md is approved. Design.
2. **The approval of the 75 codes.** The group brand team proposes and the council approves (intent.md section 3; S43). Answered 2026-12-25 (the owner): the team agreed the 75 codes on 2026-12-24, and the council met and approved them on 2026-12-25. Recorded in decisions.md in Design. Plan.
3. **Later, not blocking:** which roles `coolgrey` and `violetgrey` get, and whether hover and press stay the translucent layers they are today. Each is a later change request.
4. **The council's approval of the core's new surfaces.** The council decides every core change (intent.md section 3), and the owner no longer approves for it (S48). Did it also approve the codes' use: the core's surfaces, dividers and secondary text in `softgrey` (outcome 2)? Answered 2026-12-25 (the owner's A): yes, on 2026-12-25, together with the codes. Recorded in decisions.md in Design. Plan.
5. **The approval of outcome 3.** Has the council approved adding `neutral` to the allowed list, and has the finance pack's owner, its finance member, approved pointing `neutral` back to navy? Each approval is recorded in decisions.md with its date. To be answered before spec.md is approved.
