# plan/iterations/05-spec-v2.md

Stage: Design. Status: Done 2026-12-04: pull request #6 merged into main as caf15b1 (merge commit caf15b121f09a1e098181cc145e767f20c9b8ca4), approved by msfsgh. No tag (spec.md C7). Agent: Claude Code (CLAUDE.md section 6).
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
- D-49 (step 2, 2026-12-03, the owner's A after the look-ups): WCAG 2.2 level AA; 4.1.1 Parsing too wherever an app must claim WCAG 2.0 or 2.1. spec.md section 3, rule 14 and the markets' table. Six searches on official sites (EU, US, Canada, Japan, Singapore, W3C), run at the owner's "Look up now".
- D-50 (step 2, 2026-12-03, the owner's A, A and A): North America is the United States and Canada; the system covers the 28 official languages of the four markets in six scripts; Spanish through the EU's list. spec.md section 3, the languages' table. Five searches on official sites (EU, US, Canada, Singapore, Japan), the owner's A; a read-only check of the Asap files for each Latin-script language's letters (scratchpad latin-letters.mjs): all present but U+202F, a finding for step 6.
- D-51 (step 2, 2026-12-03, the owner's A): rule 3 holds for every script, the system holding each script's font; one exception, single characters no system font holds, listed in the rule (today U+202F); web fonts served from the app's own site. spec.md section 3, rule 3.
- D-52 (step 3, 2026-12-03, the owner's A): one folder per pack with the core's three files; pack tokens under a top group named after the pack; packs may refer to the core, never the reverse. spec.md section 4.1.
- D-53 (step 3, 2026-12-03, the owner's A after an illustration): two tiers, a palette per brand under neutral names and roles as references to it; a second brand brings only its palette files. spec.md section 4.1. Illustrated in the Brand and Pack Map page (claude.ai artifact, private, not in the repository).
- D-54 (step 3, 2026-12-03, the owner's A after look-ups): DTCG `$deprecated` as a text naming the replacement and removal version; equal-value check; Figma marks by description and hidden from publishing. spec.md section 4.1. Four searches and two Figma pages read (the owner's "Look up and clear unverified topics"). For later: Figma's import takes durations in s only (step 7, motion); the intent's "[UNVERIFIED] whether native import is live" is now confirmed live (correct when the intent is next edited).
- D-55 (step 3, 2026-12-03, the owner's A after look-ups): seven Figma-ready rules, the check enforcing name form, uniqueness once normalised, and equal names and types per mode. spec.md section 4.1. Two searches (the owner's "Look up the unverified topics"); all 228 token names checked against rule 1, none breaks it. The name check is added to plan/open-items.md step 1 at step 11.
- D-56 (step 4, 2026-12-03, the owner's A): `gold` and `on-gold` become `main-action` and `on-main-action`; deprecated until step 9. spec.md rule 10, 4.2, 7.1, 7.3, 7.6, 7.7 (the color word removed where a role is meant).
- D-57 (step 4, 2026-12-03, the owner's A after a contrast measurement): `accent` becomes `link`, text links underlined; deprecated until step 9. spec.md 4.2. For step 11: our checks test no contrast today; a contrast check (at least `link` on light `card`, and the pairs decisions.md's contrast check lists) belongs in plan/open-items.md step 1.
- D-58 (step 4, 2026-12-03, the owner's A): `press` stays; `opacity.pressed` deprecated until step 9. spec.md 4.5.
- D-59 (step 5, 2026-12-03, the owner's A): on the web, type in rem (16 to 1rem), everything else in CSS px. spec.md 4.1.
- D-60 (step 5, 2026-12-03, the owner's A after look-ups): Material 3's five width breakpoints, shared by Android and the web; bar only in compact width and normal height, side rail elsewhere; max content width and two columns from expanded. spec.md 4.4, 7.7. Five searches (Android, Material 3, Apple, W3C), the owner's A; one claim corrected (dp and CSS px are not the same physical size).
- D-61 (step 5, 2026-12-03, the owner's A after a render): the rail is the bar's own tab stacked, `rail.width` 96, `rail.item-gap` 4. spec.md 7.7. Rendered in the Side Rail Options page (claude.ai artifact, private, not in the repository).
- D-62 (step 5, 2026-12-03, the owner's A, with 4K screens considered): content capped at 1040 (two columns) in expanded and large, 1600 (three columns) in extra-large; columns 360 to 516. spec.md 4.4.
- D-63 (step 5, 2026-12-03, the owner's A after a render): one focus ring (2 wide, 2 outside) in `focus` or the new `focus-inverse`; a new `hover` layer on pointer devices. spec.md 4.5. Rendered in the Focus and Hover Options page (claude.ai artifact, private, not in the repository). For step 11: the contrast check of step 1 covers both ring colors.
- D-64 (step 5, 2026-12-03, the owner's A after a render): the date picker anchored to its field from medium up, no scrim; keyboard on every size. spec.md 7.6. Rendered in the Date Picker Options page (claude.ai artifact, private, not in the repository).
- D-65 (step 5, 2026-12-03, the owner's A after look-ups and a render): text never cut; short labels wrap to two lines, the control grows; plan for 3x short, 40% long; pseudo-locale tests. spec.md section 3, rule 15. Two searches (W3C, IBM, Microsoft, Material, Android); rendered in the Longer Text Options page (claude.ai artifact, private, not in the repository).
- D-66 (step 5, 2026-12-03, the owner's A after look-ups): start and end everywhere; mirrored by Material 3's rules; tested once mirrored; no mirrored Figma frames yet. spec.md section 3, rule 16. Two searches (Material 3, Figma). For step 8: the list of icons that mirror, by Material's exceptions.
- D-67 (step 6, 2026-12-03, the owner's choice per script after look-ups and renders): Fira Sans for Greek and Cyrillic, Glow Sans J and SC for Japanese and Simplified Chinese, Noto Sans Tamil for Tamil, each with its condensed width; files in fonts/scripts/, fonts.json unchanged. spec.md section 3 (the pointer) and section 6. Four searches on the script fonts, five on condensed faces, four on condensed Japanese and Chinese, and `palt` (the owner's A each time); Glow Sans v0.93 Condensed and Normal downloaded to the scratchpad (MD5 checked) and cut down with subset-font 2.9.0 for the renders (the owner's A); rendered in the Script Fonts Option A, Option B and Compared pages (claude.ai artifacts, private, not in the repository). For the type settings (next question): `palt` for Japanese.
- D-68 (step 6, 2026-12-03, the owner's A after look-ups): line heights by Material 3's three script groups; one file per group in tokens/scripts/, english-like equal to base; Figma modes of one Script collection. spec.md 4.1 (the pointer) and 4.3. Six searches (Google Fonts, Material and Android, W3C JLREQ and CLREQ, Tamil, design systems) and four on Figma (typography variables, localization, Auto line height, the forum), the owner's A each time. For step 11: the check that english-like equals base belongs in plan/open-items.md step 1. Before Build: the number of modes per collection on Figma's Professional plan.
- D-69 (step 6, 2026-12-04, the owner's A after a render checked on the web and a phone): dense and tall line heights (about 1.5 and 1.7 times the size, even px); line heights reach apps in rem and sp, never fixed px. spec.md 4.1 (the units sentence) and 4.3 (the table). Rendered in the Script Line Heights page (claude.ai artifact, private, not in the repository), three versions; the Glow Sans files lost from the scratchpad were downloaded again and checked against the release's MD5 list (the owner's A).
- D-70 (step 6, 2026-12-04, the owner's A after a render): Japanese `palt` on in short display text, off in running text, never in Chinese; a spec rule, not a token. spec.md 4.3. Rendered in the Japanese Proportional Kana page (claude.ai artifact, private, not in the repository); Glow Sans J's features read from its files. Before Build: whether Figma's text styles hold OpenType features, and Android's font-feature property.
- D-71 (step 6, 2026-12-04, the owner's A after look-ups): Japanese and Chinese break by strict rules; short Japanese display text also wraps by phrase where the platform has it. spec.md 4.3; D-70 gains Android's `TextStyle.fontFeatureSettings`. Five searches (CSS line-break, word-break auto-phrase, Android LineBreakConfig and Compose, W3C CLREQ, Compose fontFeatureSettings), the owner's A. Before Build: CLREQ's rule lists, the Compose LineBreak mapping, the `palt` string format on Android, Figma's OpenType features in text styles.
- D-72 (step 7, 2026-12-04, the owner's A after look-ups): motion tokens as durations (in s) and cubic Bézier curves in tokens/motion.tokens.json; Android uses `MotionScheme.standard()` springs mapped to them; reduced motion turns off non-essential motion. spec.md 4.1, the new 4.6 and the table of contents. Five searches (Material 3 Expressive and Compose, Material 3 durations and easings, DTCG, Figma Motion, WCAG 2.3.3), the owner's A. D-68's open point closed: at most 10 modes per collection on Professional (intent.md, 2026-12-03).
- D-73 (step 7, 2026-12-04, the owner's B then A after renders and look-ups): seven motion sets in the core under neutral names (brisk, steady, crisp, calm, soft, fluid, expressive), brisk the default; D-72 amended (tokens/motion/; Android plays the sets as timed animations). spec.md 4.1 and 4.6. Five searches (Carbon, Fluent 2, Polaris, Spectrum, Apple; the Polaris search failed), five page reads (Fluent 2, Polaris, Spectrum, Atlassian: no values; eBay: full set) and one read of @carbon/motion 11.45.0, the owner's A each time. Rendered in the Motion Values page (claude.ai artifact, private, not in the repository), three versions. Before Build: Carbon's and eBay's licences.
- D-74 (step 7, 2026-12-04, the owner's B): the industry pack names its motion set; an app may override, recorded in the app; `expressive` for named moments only. spec.md 4.1 (the pack bullet) and 4.6.
- D-75 (step 7, 2026-12-04, the owner's A plus the tree map, after look-ups): the core's charts are bar, line, donut, sparkline and tree map; every other kind belongs to packs. spec.md 7.9. Five searches (Material, Carbon, WCAG 1.4.11, the EU guide, GOV.UK and Morningstar, Carta), the owner's A.
- D-76 (step 7, 2026-12-04, the owner's A after a contrast measurement): `data-1` to `data-7` carry today's slice colours; `slice-*` deprecated until step 9; `finance.color.cash` refers to `data-7`. spec.md 4.2 and 7.9.
- D-77 (step 7, 2026-12-04, the owner's A after a render): title, summary and the data as a table behind a small Chart / Table switch; never colour alone; 3:1 marks and gridlines. spec.md 7.9. Rendered in the Chart Summary and Table page (claude.ai artifact, private, not in the repository), two versions.
- D-78 (step 7, 2026-12-04, the owner's B): number and date formats from the platform's language data; axis rules left to apps. spec.md 7.9.
- D-79 (step 7, 2026-12-04, the owner's rules, then A, the rule restated, and A): baseline and extension rules for the five chart states; the message a slot the app fills; the brand mark slot (13%, 12%, centred, aspect kept) in Empty, Loading and Error only; no switch without a chart. The first brand-icon rule conflicted with intent.md section 5 (the logo is the brand team's); the owner restated it as a slot filled by the brand. spec.md 7.9. Rendered in the Empty Chart Options and Chart States pages (claude.ai artifacts, private, not in the repository).
- D-80 (step 7, 2026-12-04, the owner's B, B, D, A, D and B after renders, a look-up and two calculations): the states' details: Empty bare; message at 89% (13% conflicted with spec.md rule 6 and was measured at 1.20:1 and 1.33:1; WCAG 2.2 read at the owner's "fetch"); Loading as the shimmering mark; `duration.loop`, 5 × `duration.long`, amending D-72 and D-73; "no data" muted and condensed; two Error forms. spec.md 4.6 and 7.9. One WebFetch (W3C WCAG 2.2) and two Node calculations (the owner's yes each time). Rendered in the Chart States, Loading Placeholder Options, Missing Value Options and Chart Error Forms pages (claude.ai artifacts, private, not in the repository).
- D-81 (step 7, 2026-12-04, the owner's A after renders and look-ups): no sequential or diverging scales in the core; packs bring their own. spec.md 4.1 (the pack bullet) and 7.9. Five searches (palette kinds, Carbon, ColorBrewer, highlight, Spectrum), the owner's "look up". Rendered in the Colour Scale Options page (claude.ai artifact, private, not in the repository).
- D-82 (step 7, 2026-12-04, the owner's rules over chart questions 16 to 21, after renders and a calculation): highlight keeps its own colour, boosted in HSV toward contrast; the others at 75%; widths, halo and names; `data-N-highlight` tokens always generated; a generator, a CI check and test vectors, the check required of apps. Two conflicts raised and settled: highlighted lines first took one highlight colour (the owner: they keep their own), and 35% muting failed spec.md rule 6 (the owner's A). spec.md 4.2 and 7.9. Rendered in the Highlight Muting Options page (claude.ai artifact, private, not in the repository), eight versions, interactive. For step 11: plan/open-items.md gains a charts Build step (the `data-*` tokens, the generator, the highlight check, the vectors, `duration.loop`, the chart base tokens), and its step 1 contrast check covers 0.89 and 0.75.
- D-83 (step 8, 2026-12-04, the owner's A after look-ups): icon strokes scale with the icon, as Lucide ships them. spec.md section 5 and 9 (point 6 settled). Three searches (Lucide, Figma's forum, Android VectorDrawable), the owner's "look up".
- D-84 (step 8, 2026-12-04, the owner's A): `icons/hashes.json` with git blobs; icons.json unchanged. spec.md section 5.
- D-85 (step 8, 2026-12-04, the owner's A): core, pack (`icons/<pack>/`) and app tiers; apps' own icons stay in the app. spec.md 4.1 (the pack bullet), section 5 and 5.1.
- D-86 (step 8, 2026-12-04, the owner's A after a look-up, with Figma considered): the mirroring rule plus lists; in the core, chevron-left and chevron-right. spec.md section 5 and 5.1. Two searches on check marks (the owner's "check first").
- D-87 to D-95 (step 8, 2026-12-04, the owner's answers in an interview the owner asked for, Claude Code as a veteran brand designer; all A except D-88's sources (the owner's own: Lucide, Material Symbols, Fluent) and D-90's C across packs): the icon framework: one framework with tier settings; sources and their order, amending D-19 and D-25; admission with the owner's pack-against-core rule; one vocabulary; the use standard; market review; roles; lifecycle with stable system names; records and checks. spec.md 5.1 and the table of contents. Rendered in the Icon Sets Compared page (claude.ai artifact, private, not in the repository), after one registry read and 41 SVG downloads (Fluent 1.1.347, Lucide 1.72.0) with the owner's yes, scanned for scripts before use. For step 11: plan/open-items.md step 1's icon check takes D-95's rules; Material's matching weight is measured in Build; the core list's new fields and system names come at step 9; licence notices for Material Symbols (Apache 2.0) and Fluent are checked before Build.
- D-96 (step 9, 2026-12-04, the owner's B): generators plus ready-made outputs (CSS and JSON, Android, icons), built by CI at every tag and attached to the release. spec.md 4.7 and the table of contents.
- D-97 (step 9, 2026-12-04, the owner's A): one tag for source and outputs, with output rules for MAJOR, MINOR and PATCH; reproducible outputs. spec.md 4.7; CLAUDE.md section 4 gains the output rules (the owner's yes). For step 11: plan/open-items.md gains an outputs Build step.
- Step 11 complete (no new decision): plan/open-items.md restated against spec.md v2. Each step names the v2 decisions and spec sections it builds; the order is unchanged. Step 1 gains the icon check with D-95's rules and `icons/hashes.json`, the meanings file, the contrast check (with 0.89 and 0.75) and the name check; steps 2 and 3 are marked done in the spec, README.md open; step 4 lists D-52 to D-63, D-76 and D-83; step 5 is D-96 and D-97; step 6 is D-67 to D-71 with the english-like check; step 7 becomes motion and charts (D-72 to D-82); step 9 gains the icon framework's core fields and system names (D-90, D-94, D-95). Checks 9 of 9.
- Step 10 complete (the owner's yes; no new decision): spec.md's frame for v2: the header ("v2, draft", sources to D-97, "planned" explained), section 1 rewritten, section 2's C1 to C7 restated with the decisions that settle them and C8 to C10 added (the spec ahead of the files, unchecked licences, unverified facts), section 8 updated, section 9 regrouped (carried from v1; before Build from v2), the table of contents checked. Checks 9 of 9.
- Step 9 complete: D-96, D-97, and CLAUDE.md section 4. Checks 9 of 9; held as a tree with its message.
- Step 8 complete: D-83 to D-95. Checks 9 of 9; held as a tree with its message.
- Step 7 complete: D-72 to D-82. Checks 9 of 9; held as a tree with its message.
- Step 6 complete: D-67 to D-71. Checks 9 of 9; held as a tree with its message.
- Step 5 complete: D-59 to D-66. Checks 9 of 9; held as a tree with its message.
- Step 4 complete: D-56 to D-58. Checks 9 of 9; held as a tree with its message.
- Step 3 complete: D-52 to D-55. Checks 9 of 9; held as a tree with its message.
- Step 2 complete: D-49, D-50, D-51. Checks 9 of 9; held as a tree with its message (section 11 below records it when committed).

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
- Step 1 committed (d51099b, signed, the owner's A): the five iteration files; checks 9 of 9.
- Steps 2 to 6 committed 2026-12-04 from their held trees, in order, signed, the owner's A: 6293bb4 (step 2), 790ae87 (step 3), 88c1540 (step 4), fbb65b6 (step 5), 38ddfe3 (step 6); checks 9 of 9. Not pushed by Claude Code (CLAUDE.md section 5).
- Steps 9 and 10 committed 2026-12-04 from their held trees, in order, signed, the owner's "commit steps 9 and 10 first": 9df5348 (step 9), fbc55f4 (step 10); checks 9 of 9. Not pushed by Claude Code.
- Steps 7 and 8 committed 2026-12-04 from their held trees, in order, signed, the owner's "do some commit now": 27c5cb4 (step 7), 3f4d38a (step 8); checks 9 of 9. Not pushed by Claude Code.
- Step 11 committed 2026-12-04, signed, the owner's "commit": d184ca5; checks 9 of 9. Not pushed by Claude Code.
- Step 12 committed 2026-12-04, signed, the owner's "commit": 3643c60 (the review in section 12, findings 1 to 4 fixed); checks 9 of 9.
- 2026-12-04: branch pushed once by Claude Code at the owner's "push once" (an exception to CLAUDE.md section 5, for this push only); pull request #6 created by Claude Code with msfsgh as reviewer. CI on #6: checks, Analyze (actions), Analyze (javascript-typescript) and CodeQL all pass. Approved by msfsgh; merged by the owner at 09:18 UTC as caf15b1. No tag: spec and decisions only, riding with the next tag (spec.md C7).
- The owner asked (2026-12-03) to go on through the steps until a commit is needed, with separate commit details for each step: each green step's content is held as a tree (`git write-tree`) with its message in the scratchpad, and committed in order, one signed commit per step, with the owner's yes. Design questions still stop the work until answered.

## 12. Review against intent.md
Step 12, 2026-12-04: spec.md v2 (as committed at d184ca5) read against intent/intent.md as accepted (79f49b2). Each intent point and the spec section that covers it; "not a spec matter" where the point belongs to CLAUDE.md, README.md or the release review.

| Intent point | spec.md v2 |
|---|---|
| 1. The brand fragments | 1; section 3, rules 1 to 13; 4.2 |
| 1. Every launch pays again for the basics | 1 (layers); 4.1, industry packs; 7; 4.7 |
| 1. Each market adds legal exposure | section 3, rule 14 and the markets' standards |
| 1. What is designed is not what ships | 4.1 (source of truth, ready for Figma); 4.7 |
| 1. The system has outgrown its first home | 1; 4.7, versions; C1, C2 |
| 2. Outcome 1, one brand, room for a second | 4.1, brands; 4.2 |
| 2. Outcome 2, faster launches through packs | 4.1, industry packs; 5.1, tiers; 7.9 (pack scales and kinds) |
| 2. Outcome 3, every market's languages | section 3, the languages' table, rules 3, 15 and 16; 4.3, script groups; 6 |
| 2. Outcome 4, legal risk and licences | section 3, rule 14; 5; 5.1, sources; 6; C9 |
| 2. Outcome 5, checks on every change | 4.1 (checks; ready for Figma, points 1, 3, 5); 5, hashes; 5.1, checks; 6; 7.9, the guarantee |
| 2. Outcome 6, change under control | 4.1, deprecation; 4.7, versions; 5.1, lifecycle |
| 2. Outcome 7, no drift between apps | 1; 4.7 |
| 2. Outcome 8, ready for Figma | 4.1, ready for Figma; Figma notes in 4.3, 4.6, 5.1, 7.9; C6 |
| 2. Outcome 9, README for people who do not read code | not a spec matter: README.md, plan/open-items.md step 3 (open) |
| 2. Done means | 4.7 (CI at every tag); C7 |
| 2. Working means 1, 2, 4 | not a spec matter: the release review |
| 2. Working means 3 | section 3, rule 14 |
| 3. Users | 1; 4.7 (developers, apps); 5.1, roles; 8 (the owner and the agent, through CLAUDE.md) |
| 4. Format | 4.1 |
| 4. Platform-neutral | 1; 4.1 (units); 4.4, window widths; 4.5, focus and hover; 4.7; 7.7, rail; 8 |
| 4. Design tool | 4.1, ready for Figma; C6 |
| 4. Reach | 1; 4.6; 7.9; 8. Image frames: none (finding 3) |
| 4. Brands | 4.1, brands; 4.2 (`main-action`, D-56) |
| 4. Industries | 4.1, industry packs; 4.2; C2 |
| 4. Languages | section 3, the languages' table, rules 3, 15 and 16; 4.3; 6 |
| 4. Accessibility | section 3, rule 14 |
| 4. Markets | section 3, the markets' standards and languages |
| 4. App-neutral | section 3, rule 13; 8; C1 |
| 4. Sources kept unchanged | 5; 5.1, use standard; 6 |
| 4. Licences | 5; 5.1, sources; 6; C9 |
| 4. Versions | 4.7; C7 |
| 4. Removals | 4.1, deprecation and release notes; 5.1, lifecycle |
| 4. Public repository; Checks; How work is done | not a spec matter: CLAUDE.md sections 5 and 8 |
| 4. Who contributes | 5.1, roles (who proposes and approves); the route is README.md's, plan/open-items.md step 3 |
| 5. Not in scope | 8 |
| 6. Open question 1, Figma | C6; 8 |
| 6. Open question 2, platforms | 4.1 (units); 4.4; 4.5; 7.7 |
| 6. Open question 3, further apps | C1; section 9, point 2 |
| 6. Open question 4, who may ask | 5.1, roles; README.md, plan/open-items.md step 3 |
| 6. Open question 5, outcome 5's gap | 5, hashes; 5.1, checks; 6 |
| 6. Open question 6, markets | section 3, the markets' tables |

Every point has a place, in spec.md or named elsewhere; one part of a point has none (finding 3).

**Findings, by severity** (none High):
1. Medium. **Stale pointers to "step 11"** in spec.md: 4.7 ("its step added at step 11"), 7.9 ("its Build step is added … at step 11") and section 9, point 13. Step 11 is done: outputs are plan/open-items.md step 5, charts step 7. A Build reader would look for a step that is not named.
2. Medium. **The release rule for a spec-only change reads three ways.** spec.md C7 says "a PATCH by the tag rules"; CLAUDE.md section 4's PATCH line names "README, decisions and catalog only", not spec.md; plan/open-items.md and this file's section 3 say no tag of its own. plan/open-items.md step 2 already plans to add spec.md to CLAUDE.md's PATCH line.
3. Low. **Image frames** (intent.md section 4, Reach: "image frames to the packs that need them") have no place in spec.md.
4. Low. **Platforms named.** spec.md section 1 names Android and the web; intent.md names phones, tablets, desktop and the web. Tablets are covered by the window widths (4.4), desktop by the web; a native desktop or iOS app has no units rule in 4.1.
5. Low, outside this iteration (section 3). **intent.md is behind the decisions**: open question 5's "for example in icons.json" (now `icons/hashes.json`, D-84); Industries' "a MAJOR release" (MINOR with deprecation, then MAJOR, D-54); Industries' `slice-cash` (now `data-7` and `finance.color.cash`, D-76); Design tool's [UNVERIFIED] native import (confirmed live, D-54); Removals' [UNVERIFIED] `$deprecated` (settled, D-54). Corrected when the intent is next edited, with the owner's yes.
6. Low, outside this iteration (section 3). **README.md** still describes v1 (outcome 9, open question 4's route): plan/open-items.md step 3.

**Handling** (the owner's A, 2026-12-04): findings 1 to 4 fixed in step 12. spec.md 4.7, 7.9 and section 9 point 13 name plan/open-items.md steps 5 and 7; C7 reads PATCH-level with no tag of its own; CLAUDE.md section 4's PATCH line names spec.md, and plan/open-items.md step 2 records it; 4.1 gains the image frames line (packs) and the line on other platforms' units. Findings 5 and 6 stay as recorded.
