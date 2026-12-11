# intent-cr-04-ten-year-picture.md: intent.md restated from the ten-year spike

Status: accepted by the owner 2026-12-12 (CLAUDE.md section 1, rule 2). Written 2026-12-11; revised 2026-12-11 and 2026-12-12 after reviews against the whole spike. Open questions 2 and 3 answered 2026-12-11, questions 1 and 4 on 2026-12-12; none is open.
Source: the spike plan/spikes/ten-year-picture.md at commit a8a3591 (branch spike-ten-year-picture, pull request #16 closed unmerged, the branch kept; not on main), sections 1 to 8, with its statements (S), constraints (L) and open points (O) by number; intent/intent.md, every section; plan/open-items.md OI-10; spec.md 4.1 and section 9 point 15; decisions.md D-56 and D-102 to D-105 (iteration 08, released as v1.2.0); the comparison of the two reviews of the system that led to the spike's brand models (outcome 15). Chosen by the owner, 2026-12-11: one change request that restates intent.md, builds nothing and has no tag (spike section 8.2).

## 1. Problem
Each point names what the spike, or iteration 08 as built, has made wrong in intent.md, and under "Replaces" quotes every line of intent.md, as it stands on main at 9daa1ac, that the restatement replaces or rewrites, so the old wording stays readable here once intent.md is rewritten whole (open question 3). Points 7 and 14 replace no line.
1. **One look is promised.** intent.md section 1's first problem, "The brand fragments", counts any difference between products as the harm: "customers meet a different company in each product, industry and country". Under the brand models some difference is deliberate, set per industry by its model; the harm is difference no one controls (S36, S41). intent.md section 2's business context says the company "has one brand today" and that every app "must look, behave and feel like the same company"; outcome 1 promises "the same colors, type, icons and behaviour in every app". The spike settled that each industry's pack names a brand model, a branded house, an endorsed model or a house of brands (S36), and that in a house of brands each brand stands alone in its colours, corners, motion, shadow, spacing and component styling, its icons' stroke width and line joins, and its chart styling (S39, S51, S52). Recognition is per model (S41).
   Replaces:
   - Section 1: "**The brand fragments.** A multinational selling to consumers in several industries and countries builds many apps, often by different teams at different times. Without a shared system, each app picks its own colors, type, icons and behaviour, and customers meet a different company in each product, industry and country (D-01, D-06, D-09)."
   - Section 2, outcome 1: "**One recognisable brand across every product.** Customers meet the same colors, type, icons and behaviour in every app, industry and country. A second brand can be added as its own set of values, without rebuilding the system or the apps (section 4, Brands)."
   - Section 2, the business context: see point 2.
2. **The group's structure is missing.** The business context says "the company … sells to consumers". The enterprise has no products of its own (S23); its subsidiaries offer them, each subsidiary in exactly one industry (S13), owning and deciding its brands (S9, L15, L23). A brand belongs to exactly one subsidiary and one industry (S9, S10); a product belongs to exactly one brand (S7) and is one product however many platforms it is built for, an app and a web site included (S8, S34). One industry may hold several subsidiaries (L3); the market is the only dimension that varies freely (L11; spike section 3, the five dimensions).
   Replaces:
   - Section 2: "**Business context.** The company is a multinational that sells to consumers in several industries, finance first and retail next. It sells in the EU, North America, Singapore and Japan at the same time, in each market's official languages, through apps on phones, tablets, desktop and the web. It has one brand today, and may add more. Every app it builds must look, behave and feel like the same company, meet each market's law, and reach the market without redesigning the basics."
   - Section 2: "**The expected structure.** One repository holds one core and one pack per industry, each released together under one version tag. Each app takes the core, only the packs and fonts it needs, in the form for its platform:"
3. **The brand sits in the wrong place, and the core's colours have no owner.** intent.md section 2's diagram places brand values above the core, applying to every pack. A brand sits inside its one industry pack; the layers nest core, then pack, then brand, and a brand's values cover the core's roles and its pack's (spike section 4, L16). The core's palette values are the enterprise's own colours, proposed by the group brand team and approved by the council (S20, S43), and reach products only through packs and brands (L38); today's colours are held as the enterprise's provisionally (D-102, spec.md 4.1).
   Replaces: section 2's diagram, whole (its fonts node is point 4's):
   ```mermaid
   flowchart TB
     subgraph CDS["Corporate Design System: one repository, one tag per release"]
       direction TB
       BRAND["Brand values<br/>one brand today; a later brand adds its own values"]
       subgraph CORE["Core: every app"]
         direction LR
         FOUND["Foundations<br/>color roles (light, dark), type,<br/>shape, spacing, motion"]
         FONTS["Fonts<br/>Asap + one font per script<br/>(Greek, Cyrillic, Japanese, ...)"]
         ICONS["Icons<br/>Lucide, pinned"]
         COMP["Components<br/>buttons, fields, rows, cards,<br/>layers, navigation, charts"]
         RULES["Rules<br/>contrast, accessibility,<br/>color never alone, ..."]
         FOUND ~~~ FONTS ~~~ ICONS ~~~ COMP ~~~ RULES
       end
       subgraph PACKS["Industry packs: only where needed"]
         direction LR
         FIN["Finance pack<br/>gain and loss, donut,<br/>price state, amounts"]
         RET["Retail pack (later)<br/>price, sale price,<br/>stock line, image frame"]
         MORE["Further packs<br/>as needed"]
         FIN ~~~ RET ~~~ MORE
       end
       BRAND --> CORE
       CORE --> PACKS
     end

     CDS -- "spec.md + token files (source of truth)<br/>+ ready-to-use tokens per platform (web CSS, Android theme)<br/>+ Figma libraries mirroring the same layers (later)" --> APPS

     subgraph APPS["Apps: each pins a tag vX.Y.Z"]
       direction LR
       A1["Finance app (Android)<br/>core + finance pack<br/>fonts for its languages"]
       A2["Web app<br/>core + its packs<br/>fonts loaded on demand"]
       A3["Retail app (later)<br/>core + retail pack<br/>fonts for its languages"]
       A1 ~~~ A2 ~~~ A3
     end
   ```
4. **The fonts are described as one typeface.** The diagram's "Asap + one font per script" and section 4's Languages pair the script fonts with Asap alone. The core is to hold a set of typefaces, each paired with script fonts for every market's scripts, from which a brand chooses (S24, S25, L26).
   Replaces:
   - Section 2's diagram, the fonts node: "Fonts<br/>Asap + one font per script<br/>(Greek, Cyrillic, Japanese, ...)" (quoted whole in point 3).
   - Section 4, Languages: "So each of the five other scripts needs a font paired with Asap, with its licence, its files recorded and checked as Asap's are, and its own type settings where needed; the change request that adds them also settles how rule 3 (never a system font) reads for them."
5. **Each app is said to move at its own pace.** Outcome 6 says "each app pins a release and moves up when it is ready", and section 4, Removals, "no fixed pace". A product is one app or web site across platforms, and every app and web site of one product pins the same release, so a product moves up on all its platforms at once (S34, S35, L49, L50). An industry's change of model is always a MAJOR release, announced first with a deprecation period, and the council sets the date by which the industry's apps take it (S46).
   Replaces:
   - Section 2, outcome 6: "**Change under control, at each app's pace.** One source of truth, the token files in the standard DTCG format (D-02, D-22). Every change starts here as a reviewed request; no app changes the system in its own copy (D-48). Each app pins a release and moves up when it is ready; the version number tells it the cost (nothing, a look to check, or build work), and anything removed is announced a release ahead (section 4, Removals)."
   - Section 3: "**The apps themselves:** each pins a tag and only reads it. The first app is named in decisions.md D-09."
   - Section 4: "**Versions:** vMAJOR.MINOR.PATCH, as D-48 and CLAUDE.md section 4 define them."
   - Section 4, Removals: "No fixed pace: a release ships when it is ready; old versions get no fixes, so apps move up to get them."
6. **One person decides every change.** intent.md section 3 ("the owner decides every change"), section 4, Who contributes ("central, for now"), and open question 4's answer ("the owner alone decides either way") have met their own revisit trigger: several subsidiaries will each bring brands (L15, L23). The spike gives the core to a council and names the roles around it (S32, S33, S44, L45 to L47; spike section 7).
   Replaces:
   - Section 3: "**The owner:** decides every change, approves each stage, pushes, merges and makes tags."
   - Section 4: "**Who contributes:** central, for now (the owner's A, 2026-12-03). Only the owner, working with Claude Code, changes the system; app teams ask (open question 4). Revisit when a second team builds an app on the system, or when a pack's industry is one the owner does not know well."
   - Section 6, open question 4, its answer's second sentence: "The owner alone decides either way; an accepted request becomes an intent file."
7. **"Working means" names no brand and no model.** Its four signs say nothing of whether brands read as their model intends (S55).
   Replaces no line: the heading and signs 1 to 4 stay, each still true under the models, and the per-model signs are added after them (outcome 7).
8. **An intent names its markets but not its brand.** Every app is planned with its markets and one designated brand, and its plan says everything it takes from the system (S16, L31). Nor does intent.md say what may change over a product's life: its markets may change, each change planned; its brand, and so its subsidiary and industry, never; a product under another brand is a new product; and a brand never moves to another subsidiary (S17 to S19, L32 to L36).
   Replaces: section 4: "**Markets:** every intent, this repository's and each app's, names the markets it serves, so its spec can name the standards and laws that apply there. The system serves the markets of all the apps built on it (open question 6)."
9. **Section 4, Brands, is out of date.** Its trigger, "until a second brand is planned, nothing else changes", skips what must come first: a brand enters only after its pack's model is approved (S36); plan/open-items.md OI-10 carries the same trigger. Its "exceptions today are `gold` and `on-gold`, listed for a rename … (a MAJOR release)" was done in v1.2.0: `main-action` and `on-main-action`, the old names kept and deprecated, a MINOR release (D-56, D-102).
   Replaces: section 4: "**Brands:** the system serves one brand today, with room for more (the owner's C, 2026-12-03). A second brand must come as a set of brand values under the same role tokens, never as a rename of a role token. Color tokens are named by role (`page`, `card`, `error`), not by color; the exceptions today are `gold` and `on-gold`, listed for a rename by a later change request (a MAJOR release). Until a second brand is planned, nothing else changes."
10. **Section 4, Industries, is out of date.** It says a later change request moves rule 5 and the finance tokens into the finance pack "(a MAJOR release, since tokens are renamed)", and lists the pack as holding "the donut and `slice-cash`". Done in v1.2.0 as a MINOR release, the old names kept and deprecated: rule 5 split, with `error` kept in the core; the donut's kind and its rules stay in the core and only its sizes moved; cash is `finance.color.cash` (D-102). It also describes a pack only by its components, tokens and rules; a pack is also to name its brand model (S36), its default typeface, corner style and motion set (S30, S31), its narrowed sets of typefaces, corners and motion (S31, S45), and, in a branded-house or endorsed industry, its density mode and its narrowed component variants and layout patterns (S49, S50).
   Replaces, section 4, Industries:
   - "Each pack holds its industry's own components, tokens and rules, and binds only its own components; a pack never overrides a core rule."
   - "Finance is the first pack (gain and loss figures, price state, the amount field, ratio, the donut and `slice-cash`, spec.md C2); retail follows when a retail app needs it (for example a sale price and a stock line)."
   - "spec.md v1 has no packs, and its rule 5 (green and red mean gain and loss only) is a finance rule in the core: a later change request moves it and the finance tokens into the finance pack (a MAJOR release, since tokens are renamed)."
11. **Section 4, Format, is short of the rule as checked.** It says light and dark "hold the same tokens of the same types"; since iteration 08 they hold them in the same order, in the core and each pack (D-04; CLAUDE.md section 8).
   Replaces: section 4: "**Format:** W3C design tokens, DTCG 2025.10; colors as srgb objects, never plain hex strings; light and dark hold the same tokens of the same types (spec.md 4.1; D-04)."
12. **Section 4, Reach, gives motion and charts to the core for every brand.** In a house of brands a brand may define its own motion (S28, S39) and styles its charts as it styles its components, while the chart kinds, states, highlight and accessibility rules stay the core's (S52); elsewhere a pack names its default motion set and may narrow the sets (S30, S45).
   Replaces: section 4, Reach: "Motion (speed, easing, reduced motion) belongs to the core; general chart rules to the core and each industry's charts to its pack; image frames to the packs that need them."
13. **Section 5, Not in scope, does not name the endorsement mark.** Its artwork and phrases come from the group brand team, outside the system, while its slot is the core's; a house of brands never shows it and states the group's ownership only by a plain disclosure in the app's own wording (S42, S44, L53).
   Replaces: section 5: "Illustrations, the logo, photography and marketing (pages, email): the brand team's, not this system's (section 4, Reach)."
14. **The spike's findings are not on main.** spec.md 4.1 and plan/open-items.md OI-10 cite a commit on an unmerged branch (iteration 08 review, finding 4, Low), and the reviews behind the brand models are outside the repository.

## 2. Outcome
This change request builds nothing: it changes documents only. Each outcome answers the problem of the same number up to 14; outcome 15 also answers problem 14. intent.md is rewritten whole, with one revision note under its status; the lines it replaces are quoted in section 1 (section 5; open question 3).
1. **Recognition per model** (S41): outcome 1 restated as "every product is recognisable as its brand; each industry's brands are related as its model sets (one look, a visible family, or standing alone); and every product shares the group's quality, accessibility and behaviour"; its second sentence, "A second brand can be added as its own set of values, without rebuilding the system or the apps", kept in substance and restated for the layers: a brand is added as its own values in its pack's brand layer, once its pack's model is approved, without rebuilding the system or any other brand's apps (S36, L16, L37); the business context's "one brand" and "the same company" restated with it; and section 1's "The brand fragments" restated as difference no one controls, which the models turn into difference each industry decides (S36, S41).
2. **The group's structure** in intent.md section 2, its text and its diagram: the enterprise, its industries, subsidiaries, brands, products and markets, as the spike's five dimensions draw them (spike section 3); the layers nesting core, pack, brand (spike section 4, L16); the three brand models, what each locks and what a brand defines in each (S36 to S40, L24); each pack naming exactly one model, with no default, approved before any of its brands enters (S36).
3. **The palette's owner:** the core's palette values are the enterprise's own colours, held provisionally until the group brand team proposes them and the council approves them (S20, S43, D-102); a brand's colours sit in its brand layer inside its pack (L16, L37, L38).
4. **The fonts' direction:** the core holds a set of typefaces, each with script fonts paired for every market's scripts, and a brand chooses from it (S24, S25, L26); the diagram and section 4, Languages, say so. Changing spec.md rule 3 itself stays a later change request (section 6).
5. **Releases per product:** outcome 6, section 3's apps and section 4, Removals, say that a product pins one release on all its platforms (S35, L50); section 4, Versions, gains a change of model as a MAJOR trigger, citing S46 and saying that decisions.md D-48 and CLAUDE.md section 4 gain it in the pack-models change request; and Removals' "no fixed pace" gains its one exception, the council's date for a change of model (open question 4).
6. **The council and the roles** (S32, S33, S44; spike section 7, including 7.8, the group brand team): intent.md section 3, section 4, Who contributes, and open question 4's answer give way to them. Until the council first meets, the owner of this repository approves what the spike gives the council, each approval recorded in decisions.md as taken for the council, and the council confirms or reopens each at its first meeting (S48).
7. **"Working means" per model** (S55): its heading and its signs 1 to 4 are kept as they stand, with their attribution (the owner's A, 2026-12-03); the signs S55 gives are added after them: in every model, the checks pass, every product meets its markets' accessibility law, and apps take a change of model by the council's date (S46); in a branded house and an endorsed industry, the yearly review (S47) finds the family still reads as one and the endorsement mark shows in every named place; in a house of brands, the same review finds each brand still stands apart.
8. **Every intent names its brand** as well as its markets (S16, L31): intent.md section 4, Markets, widened. With it, a product's life: its brand is fixed for its life, and with it its subsidiary and industry; its markets may change, each change planned; a rebrand is a new product; a brand never moves to another subsidiary (S17 to S19, L32 to L36).
9. **Section 4, Brands, restated** for the models: the trigger restated so a brand enters only after its pack's model is approved (S36), and plan/open-items.md OI-10's trigger restated to match; the `gold` rename recorded as done (D-56, D-102).
10. **Section 4, Industries, brought level with v1.2.0** (D-102): the finance pack as built; and what a pack names besides its own parts (its model, defaults, narrowed sets and density mode; S30, S31, S36, S45, S49, S50).
11. **Section 4, Format, brought level with the checks** (D-04): light and dark hold the same tokens of the same types in the same order, in the core and each pack.
12. **Section 4, Reach, restated for the models:** motion's sets and the reduced-motion rule stay the core's, a pack names its default set and may narrow the sets, and a brand chooses within them, except that a house-of-brands brand may define its own motion (S28, S30, S39, S45); the chart kinds, states, highlight and accessibility rules stay the core's and each industry's charts its pack's, while a house-of-brands brand styles its charts as it styles its components (S39, S52).
13. **Section 5, Not in scope, names the endorsement mark:** its artwork and phrases are the group brand team's, outside the system; its slot is the core's; a house of brands states ownership only by a plain disclosure in the app's own wording (S42, S44, L53).
14. **The spike's findings reach main:** this change request and the restated intent.md carry them onto main. spec.md 4.1 and plan/open-items.md OI-10 keep their citation of the spike at a8a3591, whose branch is kept, and also cite this change request, so a reader on main finds the findings without the branch; iteration 08 review finding 4 is then resolved. spec.md 4.1 changes only with the owner's yes (CLAUDE.md section 5).
15. **The comparison of the two reviews** comes into the repository as this change request's source, cleaned for a public repository (section 5; open questions 1 and 2).
16. **spec.md and decisions.md only where the restated intent needs them**, with new decisions from D-106; plan/open-items.md gains one row for each later change request of spike section 8.3; the pack-models row names S46 and, as part of its work, the update of decisions.md D-48 and CLAUDE.md section 4 with the MAJOR trigger for a change of model (open question 4).
17. **No release:** documents only; no tag.

## 3. Users
- **The owner:** decides, approves each stage, pushes, merges; and, until the council first meets, approves for it (S48).
- **The enterprise and its subsidiaries:** each subsidiary owns and decides its brands (S9, L23); the enterprise acts on brands through the council and the group brand team (L23).
- **The council and the roles** (spike section 7: the core team, pack owners, brand stewards, market contacts, the group brand team): future readers, for whom intent.md becomes the statement of what they own and decide.
- **People who plan an app:** name its brand as well as its markets.
- **Pack owners:** each will propose its industry's model (S37).
- **The working agent, Claude Code:** writes the documents and runs the checks under CLAUDE.md.
- **The first app (ATS):** no change to its build or its look; nothing it pins changes.

## 4. Markets
The EU, the United States and Canada, Singapore and Japan (intent.md section 4). Nothing here is specific to a market; the Markets constraint gains the brand beside the markets (outcome 8).

## 5. Constraints
- **No decision changes:** each restated line brings intent.md level with something already decided in the spike or built in v1.2.0.
- **Builds nothing:** no token, icon, font, generated output or check changes, and there is no tag (spike section 8.2, the owner's A, 2026-12-11).
- **Every edit of intent/intent.md and spec/spec.md is asked first** (CLAUDE.md section 5).
- **Records are revised, not lost:** intent.md is rewritten whole, with one revision note under its status that names this change request and main at 9daa1ac for the old text; every line it replaces is quoted in this file's section 1; lines it keeps keep their attributions (the owner's answers and their dates) unchanged (open question 3).
- **Citations:** the spike is cited as plan/spikes/ten-year-picture.md at a8a3591, with its S, L and O numbers; spec.md cites decisions (D-102 and on), not spike numbers.
- **Iteration 08 stays true as built (v1.2.0):** the finance pack exists without a model until the pack-models change request; the tension over the status colours (spec.md section 9 point 15) stays open for the locks change request.
- **Public repository** (intent.md section 4): the comparison enters without local paths or research notes, its record of decisions written as decisions rather than a dated history, and Review B, written by another reviewer, as a summary only, never its text (open question 2, answered).
- **Line endings:** files stored LF, CRLF in this working copy (CLAUDE.md section 7).

## 6. Not in scope
- The later change requests of spike section 8.3, one each, in an order set with the owner after this iteration: pack models and their check; locks, the core minimum and the lock check; the endorsement slot and its checks; a spacing scale, then density modes; a pack's narrowing of corners, motion, variants and layout patterns; a house-of-brands brand's icon stroke and chart styling; spec.md rule 3 as a set of typefaces, with D-53 and D-74 widened.
- Review A's design defects and the points of Review B the owner did not adopt (2026-12-10): no action unless the owner chooses one.
- The spike file itself: it stays on its branch, never merged.
- Any change in the first app.

## 7. Open questions
1. **Where the comparison goes** (Build: a file's location). Leaning: plan/reviews/brand-reviews-compared.md, beside plan/spikes/. Answered 2026-12-12 (the owner's A): plan/reviews/brand-reviews-compared.md, a new folder for review records.
2. **Review B in a public repository** (Plan): may a summary of Review B, pasted by the owner from another reviewer, be published here, or does the comparison keep Review A and the decisions only? Answered 2026-12-11 (the owner's A): a summary of Review B in the comparison's own words, never its text: its main claims, where it conflicts with Review A, and which of its points the owner adopted or not.
3. **How intent.md is restated** (Plan: neither option changes spec.md): in place, each changed line with a dated note of what it read (leaning: the pattern of OI-10 and intent-cr-03), or rewritten whole with one revision note under its status. Answered 2026-12-11 (the owner's B): rewritten whole, with one revision note, on three conditions: section 1 quotes every line of intent.md it replaces; lines kept keep their attributions; and section 5's constraint on records says so.
4. **Where the new MAJOR trigger is recorded** (Plan). Outcome 5 makes a change of model a MAJOR trigger (S46), while the version rules are defined in decisions.md D-48 and CLAUDE.md section 4, to which intent.md's Versions line points. Either intent.md states it now and D-48 and CLAUDE.md section 4 gain it in the pack-models change request, since no pack has a model before then (leaning, the agent's own reading), or it is recorded now as a new decision from D-106, with CLAUDE.md section 4 edited in this iteration. Answered 2026-12-12 (the owner's A, after the question was restated): intent.md states the trigger now, and decisions.md D-48 and CLAUDE.md section 4 gain it in the pack-models change request, on two conditions: the pack-models item in plan/open-items.md names S46 and the update of D-48 and CLAUDE.md section 4 as part of its work (outcome 16); and intent.md's line cites S46 and says where the rule will be recorded (outcome 5).
