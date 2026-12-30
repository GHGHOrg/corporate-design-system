# intent-cr-11-spacing-density-grid.md: a spacing scale, density modes and a grid system, for web and mobile

Status: accepted by the owner 2026-12-28 (CLAUDE.md section 1, rule 2) at SHA-256 63eefcf66fe9074ecdecdb1686100a4b32366288a7d1d08718f4762655ebbb32 (CRLF working copy), after staged checks (CLAUDE.md section 5). Agreed with the acceptance: whether density may also change component heights (buttons, fields, rows), and not only space, is left open for Design, with open questions 8 and 10; no touch target goes below the minimum. Answered by the owner in Plan, 2026-12-28: open question 2 (mobile is Android phones and tablets now, iOS later), with the direction that landscape orientation be considered (outcome 3; open question 14); and open question 13 (the group brand team proposes a spacing scale, three density modes and two grids, recorded in section 5 as Design's starting point, not as agreed). Section 5's constraints were settled with the owner the same day; the one on touch targets keeps 48 and records the group brand team's proposal of 24, subject to the council's approval. Accepted by the owner the same day: section 5's new wording for intent.md section 4, Platform-neutral.
Source: the owner's brief of 2026-12-28, which replaces any earlier one on this item; the group brand team's proposals and answers, given by the owner 2026-12-28 (two pictures, not in the repository, and text); plan/open-items.md OI-14 (step 11), widened by the owner to a grid system and platform rules, OI-15, which needs the layout patterns, and OI-22, if a token is deprecated; plan/spikes/ten-year-picture.md S39, S49, S50, S54 (a8a3591); plan/reviews/brand-reviews-compared.md section 4; intent/intent.md section 2 (the brand models), section 3 and section 4 (Platform-neutral, Industries, Who contributes); intent/intent-cr-08-locks-and-endorsement.md; spec.md section 3 rule 7, 4.1, 4.4, 4.7, section 7, 7.10; decisions.md D-15, D-17, D-18, D-48, D-49, D-54, D-55, D-59 to D-62, D-64, D-97, D-106, D-115, D-143, D-147, D-161; CLAUDE.md sections 4 and 8.

## 1. Problem
- **Spacing has values but no scale.** Four tokens are shared: `space.margin` 12, `space.gap` 8, `space.inset` 10 and `space.touch` 48. Every other gap and padding is set component by component, so nothing says which value a new component should take.
- **The count, made again.** On main at 2e11637, tokens/base.tokens.json holds 32 current spacing tokens (gaps, paddings, margins, insets and offsets; `space.touch` is a size and is left out), with 10 distinct values:

  | Value | Current tokens | On a grid of 4? |
  |---|---|---|
  | 2 | 2: `bar.icon-gap`, `focus.ring-offset` | no |
  | 3 | 1: `bar.line-gap` | no |
  | 4 | 5: `card.gap`, `band.side`, `rail.item-gap`, `bar.pill-padding-side`, `bar.pill-padding-bottom` | yes |
  | 6 | 4: `bar.pill-padding-top`, `chip.check-gap`, `chip.item-gap`, `picker.dense-padding` | no |
  | 8 | 4: `space.gap`, `button.small-free-space`, `field.dense-padding`, `checkbox.dense-label-gap` | yes |
  | 10 | 1: `space.inset` | no |
  | 12 | 8: `space.margin`, `button.small-padding`, `button.text-padding`, `field.padding`, `chip.padding`, `row.control-gap`, `layer.dialog-gap`, `picker.padding` | yes |
  | 16 | 3: `layer.dialog-padding`, `layer.menu-item-padding`, `picker.dense-top` | yes |
  | 20 | 2: `button.medium-padding`, `layer.dialog-side` | yes |
  | 24 | 2: `button.large-padding`, `picker.top` | yes |

  The deprecated `chip.gap` (6) is not counted. The finance pack has no spacing token. Review A's "28 distinct values" matches the count of every distinct size in the file at v1.1.2 outside `type.*`, icon sizes, heights and outlines included; that release's spacing tokens alone already had these 10 values.
- **There are no density modes.** S49 has each branded-house or endorsed pack name one for all its brands, and intent.md section 4 (Industries) repeats it. Today only single components have a `dense` size.
- **There is no grid system.** From 840 up there are one to three columns of 360 to 516 with `space.gap` between, inside a maximum width. Landscape has one rule: under 480 tall, the bottom bar becomes the side rail (D-60). Nothing gives margins and gutters by window width, how many columns an item may span (only that the summary card and full-width items span all), or standard screen layouts. OI-15 cannot let a pack narrow layout patterns that do not exist.
- **Web and mobile share rules that should differ.** Breakpoints, content widths, columns and the touch target are one set for both platforms (section 5).

## 2. Outcome
In the owner's order: the scale, then density, then the grid.

1. **A spacing scale, shared by both platforms.** One base unit and a short list of named steps in the core. It says which step to use where, so a new component takes a step and never a new number. Design starts from the group brand team's proposal (section 5).
2. **Density modes built on the scale.** The principles are shared: what density may change (space) and what it may not (text sizes, contrast). Touch targets keep their minimum of 48; the group brand team proposes a floor of 24, subject to the council's approval (section 5). Each platform has its own configuration. Each branded-house or endorsed pack names a mode for all its brands (S49), the finance pack included, and a check refuses a missing or unknown one.
3. **A grid system for each platform.** Columns, margins and gutters by window width; how many columns an item may span; and a short list of named standard screen layouts, such as a list beside its details, which OI-15 later lets a pack narrow. **Portrait and landscape are both covered** (the owner, 2026-12-28), on phones and tablets: a phone in landscape is wide but short, so width alone does not choose its layout. Each standard layout says what it does in both, and is drawn in both. Turning the device never loses content or what the reader has entered.
4. **Every part marked shared or platform-specific**, as the owner requires, in spec.md:

   | Part | Web and mobile |
   |---|---|
   | Spacing scale | Shared |
   | Density | Shared principles, platform-specific configurations |
   | Grid system | Platform-specific |
   | Breakpoints | Platform-specific |
   | Container widths | Platform-specific |
   | Component sizing | Shared base, platform-specific variants |
   | Touch targets | Mobile-specific requirements |
   | Responsive behaviour | Platform-specific |

   Corrected 2026-12-30 (D-210): the grid and the responsive behaviour follow the same rules on both platforms; the breakpoints, the content widths and, within a density mode, the side margin and gutters may differ. Touch targets are 48 on both; only a web page may use less, for a precise pointer. The table above is kept as accepted; spec.md 4.4 holds what was decided.

5. **Token files, outputs and checks that carry it.** Each platform's app gets its own platform's values, and the checks cover the new parts, each with a made-up broken file that fails (CLAUDE.md section 8).
6. **No look changes by accident.** No existing token is renamed or removed; one may be deprecated (section 5). Every changed value is listed, with today's and the new one, and decided on its own. Every other release output value stays the same, shown by comparing with v1.8.0.
7. **The documents and the catalog brought level:** spec.md; decisions.md, with new decisions and the amendments in section 5, D-147 among them; README.md, whose "The breakpoints are the same on Android and the web" may stop being true; the catalog, with the scale, the modes and the grid drawn; CLAUDE.md sections 3 and 8; intent.md sections 2, 4 and 6, as section 5 says; and plan/open-items.md: OI-14's row widened to match this intent, OI-22 if a token is deprecated, its rule of thumb (section 5), and the dated change paragraph.
8. **A release**, made by the owner: MINOR, expected v1.9.0, as long as nothing is renamed or removed. Its notes say what an app must do.

## 3. Users
- **The owner of this repository:** approves each stage; makes the tag.
- **The council:** approves every core change (intent.md section 3; D-161), here the scale, the modes, the grids and the platform values. The owner no longer approves for it.
- **The finance pack's owner**, finance's council member: names the pack's density mode (S49; intent.md section 3).
- **The group brand team:** proposes a spacing scale, density modes, grids and a lower touch minimum (section 5; open question 13). It decides nothing inside the system.
- **Designers and app developers, web and mobile:** choose a step, a mode and a layout instead of a number.
- **The apps:** the first app, ATS, on Android; and the web app, in browsers on desktop and phone (intent.md open question 3).
- **The working agent:** writes the files and runs the checks.

## 4. Markets
The EU, North America, Singapore and Japan (intent.md section 4). Nothing here is specific to one market or one brand: it serves the core and so every brand, and the one that exists today through the finance pack's density mode. Three rules bind every mode and layout: WCAG 2.2 AA (D-49); room for longer text (spec.md section 3 rule 15); and layouts written by start and end, so they mirror (rule 16).

## 5. Constraints

**Conflicts with today's records, and what Design amends**

| Record | What it says today | Conflict with the brief |
|---|---|---|
| decisions.md D-60 | Five width breakpoints shared by Android and the web; separate web classes were rejected. It also shares when the bar becomes a rail, and the 480 height rule | Breakpoints and responsive behaviour are platform-specific. For landscape, the height rule may need to reach beyond the bar and the rail (open question 14) |
| decisions.md D-62 | Maximum content widths (1040, 1600) and column rules shared by both | Container widths and the grid are platform-specific |
| spec.md section 3 rule 7 | Touch targets are at least `space.touch` (48), everywhere | Touch targets are a mobile requirement (open question 3), and the group brand team proposes a minimum of 24, subject to the council's approval; 48 stands until then |
| spec.md 4.4 | Repeats the shared breakpoints, widths and columns | As D-60 and D-62 |
| spec.md section 7 and D-64 | Many components name `space.touch` with no platform; the date picker changes form at the shared medium width | Component variants and responsive behaviour are platform-specific |
| spec.md 4.1 and D-55, ready for Figma | "base files have one mode" | Platform values and density modes may need more than one |
| intent.md section 4, Platform-neutral | "apps on any platform: phones, tablets, desktop and the web" | Two platforms, web and mobile |

**Amendment of intent.md section 4, Platform-neutral**, its wording accepted by the owner 2026-12-28 and written into intent.md in Design. In place of "the system is for apps on any platform: phones, tablets, desktop and the web (open question 2)":

> the system supports two platforms, web and mobile. Mobile is apps on phones and tablets, in portrait and landscape, Android today; the web is reached in a browser on any device, desktop included. iOS comes later, by its own change request, as would any other platform, such as a native desktop app.

Section 2 ("through apps on phones, tablets, desktop and the web") and open question 2's answer there say the same as today's text, and are brought level with it.

Corrected 2026-12-29 (the owner): intent/intent.md is the system's original intent and is not edited. The wording above, and what outcome 7 says of intent.md, hold here, in this change request.

**Constraints** (the owner, 2026-12-28)
- **No existing token is renamed or removed in this release**, so it can be MINOR (D-54; CLAUDE.md section 4). Design may deprecate one where a new token replaces it, each decided on its own. The old name then keeps its value, its replacement holds an equal one (D-54), and it stays in the token files and the released outputs until v2.0.0 (D-115). Corrected 2026-12-29 (D-199): where no token has an equal value, as for `layout.max-width` and `layout.max-width-wide`, the text says so and names the token whose rule takes its place. For this case it departs from intent/intent.md section 4, Removals, which is not edited. These would be the first names deprecated after appearing in an output, so OI-22, how an output marks them, is then settled in this change.
- **Density never shrinks a touch target below the minimum, wherever touch is used: 48 today; 24 is the group brand team's proposal, subject to the council's approval.** 48 (spec.md section 3 rule 7; D-15), which the brief had proposed to keep, stands until then. The owner passed the proposal on 2026-12-28. The team decides nothing inside the system (intent.md section 3); if the council approves this core change, Design amends both records. 24 is WCAG 2.2 AA's own minimum (2.5.8; confirmed 2026-12-28, D-175), so nothing would be left between the system's floor and the standard's. Targets under 48 are harder to hit by finger, so Design shows any on a rendered screen first, and says where they would be used.
  Note of 2026-12-30: decided. The council approved D-175 to D-177: 48 stays, and 24 by 24 is only the lowest size for exceptions on a closed list, which holds one, the date picker's days in a window under 336 wide. The proposal of 24 everywhere was not taken. The same holds where outcome 2, the table's row on spec.md section 3 rule 7, and open question 3 call the 24 a proposal.
- **Any visible change is decided on its own**, seen on a rendered screen first.
- **Core changes need the council's approval** (D-161), recorded in decisions.md with its date, before spec.md is approved.

**The group brand team's proposed scale** (given by the owner 2026-12-28). Design's starting point; nothing in it is agreed yet. Section 3 of intent.md has the team propose the enterprise's colours, not its spacing, so this is input, and the council decides.

| Name | Value | Today's current spacing tokens with this value |
|---|---|---|
| `xxxs` | 4 (the team, 2026-12-28; the picture gives no number) | 5 |
| `xxs` | 8 | 4 |
| `xs` | 12 | 8 |
| `sm` | 16 | 3 |
| `md` | 24 | 2 |
| `lg` | 32 | none |
| `xl` | 40 | none |
| `xxl` | 48 | none (`space.touch` is a size) |
| `xxxl` | 64 | none |
| `xxxxl` | 80 | none |
| `xxxxxl` | 128 | none |

Replaced 2026-12-28: the team then proposed Polaris's scale up to 96 (0, 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 and 96), which the council approved the same day (decisions.md D-162). The table above, the concerns and the working agent's leaning below are kept as the record of the first proposal.

The scale's two columns are the two directions, as the team's second picture shows (2026-12-28): purple is vertical space, above and below; green is horizontal space, at the sides and between items. Both use the same steps, so it is one scale. The picture's example has 24 above and below, 16 at the sides and 24 between two pieces of content. It is read here as showing the directions, not as proposing those values: today's are tighter (`space.margin` 12, `space.inset` 10, `space.gap` 8).

Concerns for Design to settle:
- **Ten of today's 32 tokens have no step:** the two at 20, the one at 10, the four at 6, the two at 2 and the one at 3. Moving any of them is a visible change (open question 5).
- **Few small steps.** Every spacing value today is 24 or less, where the proposal has five steps, which leaves density modes little room.
- **Large steps without a use.** Six of the 11 are above 24. The web's grid may need some; 80 and 128 look like sizes for marketing pages, which are out of scope (intent.md section 5). Adding a step later is MINOR; removing one is MAJOR.
- **The names.** `xxxxl` and `xxxxxl` are easy to miscount, and no name fits between `sm` and `md` if 20 is added. A released name stays until a MAJOR (D-115).
- **48 has two meanings:** a space here, a touch target in `space.touch`. The two stay separate, so that a change to one never changes the other by accident.

The working agent's leaning, not a decision: 4, 8, 12, 16, 20, 24, 32, 40, 48 and 64, with numbered names; 80 and 128 wait until something needs them.

**The group brand team's proposed density modes** (2026-12-28; input, as above): three, Comfortable, Default and Compact. No values were given. For Design to settle:
- **Which one is today's look** (open question 7). D-15 chose today's spacing as "tight" (12, 8, 10) over "standard" (16, 12, 12) and "airy" (20, 16, 16), so today's look may be nearer to Compact than to Default. If Default is roomier than today, every app that takes it changes visibly.
- **The word "compact" is taken:** D-60 uses it for windows under 600 wide and under 480 tall (open question 8).

Replaced 2026-12-30: there are four modes, Compact, Default, Comfortable and Sparse, with the values the group brand team gave or confirmed, approved by the council the same day (decisions.md D-168, D-182). Default is today's look, except that the space inside cards and rows goes from 10 to 12 (D-167) and the gutters and side margins grow in wider windows (D-182, D-183). The names stay, and "Compact mode" and "compact window" are always written in full. The text above is kept as the record of the first proposal.

**The group brand team's proposed grids** (2026-12-28; input, as above): web, "typically" 12 columns; mobile in portrait, "typically" 4 columns. For Design to settle:
- **Not covered:** mobile in landscape and tablets, which this change must cover (outcome 3; open question 14); the web in a narrow window, such as a phone's browser, where 12 columns are very thin; and the margins and gutters.
- **"Column" would mean two things:** a thin grid column here, and today's content column of 360 to 516 (D-62). They can fit together, an item spanning 12, 6 or 4 of 12 giving one, two or three content columns. At today's 1040 with a gutter of 8, a span of 6 is exactly 516; at 1600, a span of 4 is 528, over today's 516 limit.

**Known limits**
- **Little height in landscape.** Under 480 tall, the title band alone takes 64 and a large button 48, before any on-screen keyboard. Two columns at today's values need 848 (two of 360, a gap of 8, the rail's 96 and margins of 12), so some phones in landscape could reach them and others not.
- **Orientation is not locked.** WCAG 2.2 AA asks that content work in both orientations unless one is essential (1.3.4; confirmed 2026-12-28, D-175).
- **The first app's generator follows references for spacing tokens.** Source: the advisor's reading of ATS on GitHub, 2026-12-27 (main 4d81745, after its iteration 53; it pins v1.8.0), not repeated by the working agent. The generator, now in ATS's buildSrc/, follows references for colours and for number and dimension tokens outside `type.*`; the sizes, line heights and weights in `type.*`, and `shadow.card`, must stay literal. So a spacing token may become a reference without a change in ATS first (open question 6).
- **The first app's tests check four values:** `space.margin` 12, `space.gap` 8, `space.inset` 10 and `space.touch` 48 (the same reading). Changing one of them needs a change in ATS too, and the release notes say so.
- **Records to bring level with that reading:** D-147, and plan/open-items.md's rule of thumb. Both rest on the older one, of 2026-12-03, by which base.tokens.json's dimensions had to stay literal.
- **A new file or token is compatible; a changed file format is MAJOR** (CLAUDE.md section 4).
- **Not every small value need be a step.** The focus ring's offset (2) and the bar's line gap (3) may be drawing details rather than layout space; Design says which tokens the scale governs.

## 6. Not in scope
- The shadow scale (OI-25), motion and charts (OI-7).
- New components. Platform variants of existing ones are in scope.
- iOS: its output, units and rules come later, by their own change request (open question 2).
- A pack's narrowing of layout patterns (OI-15); this change only gives it the list.
- A house-of-brands brand's own spacing (S39; OI-16), beyond open question 9.
- Renaming or removing any token (OI-9).
- The work in ATS or the web app.

## 7. Open questions
Asked one at a time, each at its stage. The stages are proposed.

1. **Breakpoints and container widths.** (A) Separate values per platform, starting equal to today's: no look changes, and each can move later (the advisor's leaning). (B) Separate values chosen anew: visible changes. (C) Shared values, with only the behaviour differing: this departs from the brief's "platform-specific". Design.
2. **What does "mobile" cover?** Answered 2026-12-28 (the owner): Android phones and tablets now, iOS later, by its own change request (spec.md 4.1). Landscape orientation must be considered (open question 14). Section 5's wording for intent.md section 4 follows this. Plan.
3. **Do touch targets follow the platform or the input?** The web app also runs in phone browsers. The group brand team proposes a minimum of 24 wherever touch is used (2026-12-28, through the owner), subject to the council's approval; 48 stands until then (section 5). The advisor's leaning: 48 stays the usual touch size, and 24 is only a floor for listed exceptions. Also for Design: the usual size on each platform, and pointer use, never below WCAG 2.2 AA's target size rule (2.5.8: 24 by 24 CSS px, with exceptions; confirmed 2026-12-28, D-175). Design.
4. **Where do platform values live in the token files, and how do the generators, checks and outputs carry them?** Bears on it: every folder of tokens/ that holds the core's three files is read as a pack. Design.
5. **Do 6 and 10 stay as steps, or move onto the 4 grid?** The count adds 2 and 3, also off it. 20 is on the grid but has no step in the team's proposal (section 5), so it is settled here too. Moving `space.inset` (10) changes every card and row. Design.
6. **Do today's spacing tokens become references to the scale?** They may, without a change in ATS first: its generator follows references for number and dimension tokens outside `type.*` (the advisor's reading, 2026-12-27; section 5). If they stay literal, a check can hold each equal to its step. Design.
7. **Which density modes are there on each platform, and which one is today's look?** The team proposes Comfortable, Default and Compact (section 5); D-15 calls today's spacing "tight". Design.
8. **How do modes relate to the existing dense variants**, so that "dense" does not mean two things? They are `field.dense-*`, `checkbox.dense-*`, `picker.dense-*`, `row.dense-read-height` (the only `row.dense-*` token) and `icon.size-dense`. The team's mode name Compact also meets D-60's compact window. Design.
9. **Where does a pack name its mode**, since token-check allows only `model` in pack.json (D-106)? Is it one per platform? What does a house-of-brands pack do, whose brands own their spacing (S39)? Design.
10. **Which components need platform variants, and which keep the shared size?** Design.
11. **Does density change the grid's margins and gutters?** Design.
12. **Does the endorsement slot's clear space move to a step?** Its floor is `space.gap` (8) until the scale exists (D-147; spec.md 7.10), and S54 asks for the smallest spacing step. A smallest step under 8 would lower the floor, with no visible effect today, since the clear space starts at 24. Design.
13. **Does the group brand team already have a scale, modes or a grid?** Answered 2026-12-28 (the owner): yes, all three, recorded in section 5 as Design's starting point. The team's answers, 2026-12-28: `xxxs` is 4; the two columns are vertical and horizontal space. It has three density modes, Comfortable, Default and Compact, and typically a 12-column grid on the web and a 4-column grid on mobile in portrait. Plan.
14. **How do layouts handle landscape?** Added with the owner's direction of 2026-12-28. Does a window's height choose only the bar or the rail, as today, or also the columns, the density mode, and how the title band, dialogs, the date picker and the screen foot behave when there is little height? Does a tablet's layout differ by orientation, or only by its width? Design.

Note of 2026-12-30: every question is answered, in decisions.md: 1 in D-166; 3 in D-175 to D-177; 4 in D-169; 5 in D-162 and D-167; 6 in D-164; 7 in D-168; 8 in D-168 and D-211; 9 in D-170 to D-173; 10 in D-174 and D-210; 11 in D-179, D-182 and D-183; 12 in D-165; 14 in D-185 to D-190. Questions 2 and 13 were answered in Plan, above.
