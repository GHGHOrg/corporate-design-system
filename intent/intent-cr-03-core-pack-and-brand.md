# intent-cr-03-core-pack-and-brand.md: the core, the finance pack and the brand-ready names

Status: accepted by the owner 2026-12-05, after open questions 1, 2 and 5 were answered the same day (3 withdrawn); question 4 is for the Design stage, question 6 for Build (CLAUDE.md section 1, rules 2 to 4). Open question 2 answered 2026-12-05 (the owner's B): the brand palette leaves this change request and OI-4 for plan/open-items.md OI-10. Amended 2026-12-11 after the spike plan/spikes/ten-year-picture.md (section 8.1): a dated note in open question 2 (X1 to X3); the nine outcomes unchanged; accepted again by the owner 2026-12-11.
Source: plan/open-items.md OI-4 (the owner's choice, 2026-12-05: next, before OI-7); intent/intent.md outcomes 1, 2, 6 and 8, section 4 (Brands, Industries, Platform-neutral, Design tool, Removals, App-neutral); spec.md v2: C1, C2, C4, C5, 4.1, 4.2, 4.4, 4.5, 7.7, section 9 points 1 to 4 and 7; decisions.md D-52, D-54 to D-58, D-60 to D-63, D-76, D-83, D-98; plan/iterations/06-checks-and-hashes.md section 12 (the nine catalog findings).

## 1. Problem
- **The core still carries one finance app.** `gain`, `loss`, the `slice-*` colours, the donut and the money components sit in the shared files that every app takes (spec.md C2). An app in another industry would inherit green and red money colours and a cash slice it has no use for (intent.md section 4, Industries).
- **Some names describe a look, not a job.** `gold` and `on-gold` name a colour, `accent` has no role, and `slice-*` are donut words (D-56, D-57, D-76). A second brand whose main action is not gold would have to rename them (intent.md section 4, Brands).
- **The web and large screens are described but not in the files.** Window widths, layout widths, the rail, the focus ring and hover are in spec.md (D-60 to D-63) with no tokens an app can read.
- **Some values exist only in the spec** (C4): the text-only and icon-only bar heights, the small button's free space, the tab line, the slice label threshold.
- **The files and the catalog carry the first app.** The token files' `$description`s and icons.json's "use" name its screens (C1); the Component Catalog draws icons from memory, under old names, with that app's wording, and lacks most of v2 (C5; iteration 06 findings 1 to 9).

## 2. Outcome
1. **The finance pack, the first industry pack** (D-52), in tokens/finance/ with the same three files as the core, its tokens under `finance.`: gain and loss (and their summary-card forms), cash's slice as `finance.color.cash`, a reference to `data-7` (D-76), and the sizes of the finance components (the donut and the others spec.md C2 names). Rule 5 (green and red mean gain and loss only) becomes the pack's rule. wallet, briefcase and chart-pie copied into icons/finance/ with their records; the core's records mark them as the pack's (D-98).
2. **Role names** (D-56, D-57, D-58, D-76): `main-action` and `on-main-action`, `link`, `data-1` to `data-7`. Each old name (`gold`, `on-gold`, `accent`, `slice-*`, and `opacity.pressed` in favour of `press`) stays, marked `$deprecated` with its replacement and the release that removes it (D-54).
3. **The web and large-screen tokens** (D-60 to D-63): breakpoints, layout widths, the rail, the focus ring (`focus-inverse` among them) and hover.
4. **The spec-only values as tokens** (C4; spec.md section 9 points 1 and 3): the text-only and icon-only bar heights, the small button's free space, the tab line, the slice label threshold (the last into the finance pack); and what the catalog redraw finds without a token (iteration 06 finding 8).
5. **App-neutral files** (C1; spec.md rule 13): no app's wording in the token files' `$description`s or icons.json's "use"; `icon.stroke`'s description says it scales with the icon (D-83).
6. **Checks that keep the promise**: each deprecated token equals its replacement; the pack is checked with the core; the core never refers to a pack; the contrast pairs and the name check under the new names; the name check's known list stays empty.
7. **The Component Catalog redrawn** from the release files with the final names and the real icons, settling iteration 06's nine findings and drawing the finished step that always shows its text (iteration 06 step 4).
8. **spec.md and README.md brought level**: the built parts lose "planned"; the brand layer (spec.md 4.1, D-53) points to OI-10; C5 and section 9 point 7 corrected (iteration 06 finding 9); README.md names the pack and the new names.
9. **A release**: tokens and files added and renamed with the old names kept, so MINOR (CLAUDE.md section 4), made by the owner with release notes that list everything deprecated (D-54).

## 3. Users
- **The owner:** decides, approves each stage, makes the tag.
- **App developers:** an app in finance takes the core and the finance pack; any other app takes the core only. An app on the previous tag raises its pin and sees no change in its build or its look (section 5).
- **People who apply the system** (README.md's readers): names that say what each colour is for; a catalog they can trust.
- **The first app (ATS):** keeps building on the old names until it moves across, before OI-9.
- **The working agent:** writes the files, runs the checks, asks before each look-up.

## 4. Markets
The EU, the United States and Canada, Singapore and Japan (intent.md section 4). Nothing here is market-specific; the focus ring serves WCAG 2.2 AA (D-49, D-63).

## 5. Constraints
- **Compatible, or it is MAJOR** (plan/open-items.md OI-4): (a) each old name stays in its current file with its own literal value, marked deprecated, never a reference into a pack file, and a check confirms it equals its new one; (b) base.tokens.json's number and dimension tokens stay literal, so `opacity.pressed` does not become a reference; (c) icons.json keeps `drawable` and `drawingName` until OI-9; (d) `icon.stroke` stays 2. The core's icons.json gains no icon.
- **intent.md section 4 read as a whole:** its Brands and Industries lines call the `gold` rename and the finance move MAJOR; its Removals line says a renamed token first stays, deprecated, in at least one MINOR release. This change request is that MINOR release; the MAJOR one that ends the old names is OI-9. intent.md is unchanged (open question 2).
- **Within one file:** the first app resolves references only within the file they sit in, so the core's files hold no reference across files; a pack's references into the core are read by apps that take the pack.
- **Ready for Figma** (D-55): the core roles and each pack are collections with Light and Dark modes; names follow D-55's rules 1, 3 and 5.
- **Values unchanged:** no colour, size or icon drawing changes; this release moves and names, it does not restyle.
- **Checks:** Node's built-in modules only (CLAUDE.md section 8). Never weaken a check to pass.
- **Public repository; app-neutral** (intent.md section 4).

## 6. Not in scope
- The brand palette with every role a reference to it (D-53): plan/open-items.md OI-10, waiting for a second brand to be planned (open question 2). The roles keep their values in place.
- Removing the deprecated names, the icon framework's new fields and the system names: OI-9 (MAJOR).
- Generated outputs (OI-5); motion and charts (OI-7), including `data-N-highlight` and the finance pack's motion set (D-74); the Figma set (OI-8).
- A second brand, and any pack other than finance.
- New colours or sizes for their own sake; any restyling.

## 7. Open questions
1. **One iteration or several, under one tag?** OI-4's row allows a split. For example: iteration 08 the tokens and checks (outcomes 1 to 6); iteration 09 the catalog redraw (outcome 7); spec.md, README.md and the release with the last. Or all in iteration 08. Answered 2026-12-05 (the owner's B): one iteration, 08, on branch iter-08-core-pack-and-brand, one pull request, then the owner's MINOR tag.
2. **A conflict with intent.md section 4, Brands**: it says "until a second brand is planned, nothing else changes"; D-53 (spec.md v2) plans the palette now. Answered 2026-12-05 (the owner's B, after the effect on the other outcomes was shown): intent.md stays as it is; the palette leaves OI-4 for a new item, OI-10, waiting for a second brand; this change request's outcome 2 (the brand layer) is removed. Cost accepted: when OI-10 is built, a second pass turns every colour role into a reference, in its own release; a Figma set made before then is rebound. Amended 2026-12-11, after the spike plan/spikes/ten-year-picture.md closed (branch spike-ten-year-picture, final commit a8a3591, section 8.1; not on main): (X1) **whose colours the core holds**: the core's palette values are the enterprise's own colours (spike S20, S43), which reach products only through packs and brands (L38); today's colours (Midnight gold in navy, D-07) are held as the enterprise's provisionally, until the group brand team proposes the enterprise's colours and the council approves them (S43), when they are confirmed or move to the first app's brand (the owner's C, 2026-12-11); (X2) **where a brand sits**: inside its one industry pack, its values covering the core's roles and its pack's (spike section 4, L16), not in tokens/brands/<brand>/; (X3) **intent.md as it stands**: it stays unchanged only until iteration 09 restates it (intent/intent-cr-04-ten-year-picture.md, spike section 8.2). The nine outcomes are unchanged, and no token value changes either way (section 5, values unchanged).
3. **The palette's names**: withdrawn with question 2's answer; they belong to OI-10.
4. **Which tokens move to the finance pack**: spec.md C2 names the groups (the amount field, ratio, price state, unavailable item, donut, gain and loss, the summary card's big figure). The token-by-token list, and whether `summary`, `on-summary` and `type.big-figure` are finance or core, is for Design (its options change spec.md C2, 4.1 and 4.2). Answered 2026-12-11 in Design, decisions.md D-102: gain and loss (and their summary-card forms), cash's slice and the ratio width to the pack; the summary card stays in the core; the donut split (its kind and rules in the core, its sizes in the pack); `opacity.unavailable-lot` renamed `opacity.unavailable` in the core; rule 5 split, with `error` kept in the core.
5. **The deprecated names' release**: the `$deprecated` text names the release that removes them (D-54's example says v2.0.0). Confirm v2.0.0, or name it when OI-9 is planned. Answered 2026-12-05 (the owner's A): "Removed in v2.0.0." OI-10 is MINOR and does not take it; if another MAJOR comes before OI-9 (OI-8 if Figma leads and renames, or a format change), OI-9's removals go into that release, so the text stays true.
6. **The catalog's form**: redraw the single HTML file in place, or split it (core and finance pack), since apps take only their packs. For Build: asked with plan/iterations/08, with each option's maintainability, check run time and cost to each app (CLAUDE.md section 2).
