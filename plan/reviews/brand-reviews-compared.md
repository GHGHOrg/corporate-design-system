# Two reviews of the Corporate Design System, compared

Status: a record, not a plan. The source of intent/intent-cr-04-ten-year-picture.md (outcome 15), which restated intent/intent.md from the owner's decisions below. Cleaned 2026-12-12 for this public repository from a comparison kept outside it: no local paths or research notes; Review B in summary only; the owner's decisions written as decisions.
Read it as of 2026-12-10: both reviews looked at the system as released in v1.1.2. What has changed since is in decisions.md, and each of Review A's findings carries a note on where it stands at v1.2.0 (section 4). References (a file, a decision D-nn, a statement Snn or constraint Lnn of the ten-year spike) let each point be checked; the spike is plan/spikes/ten-year-picture.md at commit a8a3591, on the branch spike-ten-year-picture, kept but not merged.

Sections 1 to 6 take no side: they show what each review found, which claims hold against the repository, and the one question on which the two pull in opposite directions. Section 7 records the owner's decisions on that question.

## 1. The two reviews

| | Review A: "Strong guard rails protect a borrowed identity" | Review B |
|---|---|---|
| Written by | A deep-research report by Claude Code, made at the owner's request, taking a senior brand designer's view | A second reviewer, supplied by the owner on 2026-12-10 |
| Read | The whole repository, read-only: token files, decisions, spec, intent, open items, the ten-year spike, the checks and their run (73 of 73 passed) | The ten-year spike, README.md, intent.md and spec.md (its own scope note) |
| Method | Evidence from files and values, benchmarks against Carbon, Material 3, Polaris, Atlassian and GOV.UK | Strategic analysis of the brand architecture and the operating model; no audit of files, rendered screens or apps |
| Focus | Design quality defects and delivery risk today | Brand strategy, differentiation and how the organisation sustains the system over ten years |
| Main recommendation | Turn the token restructuring then in progress (plan/open-items.md OI-4) into a real brand foundation: generated palette ramps, locked group colours, surface levels, gold for the main action only | A framework with three levels of freedom (what the enterprise shares, how each brand expresses itself, how each product adapts) and a personality profile per brand |

Both are informed perspectives, to be weighed by the people who decide.

## 2. Where both reviews agree

| Finding | Review A | Review B |
|---|---|---|
| Much more is specified than built: packs, brands, outputs, motion, charts and Figma are "planned" (spec.md C8) | Weaknesses 6 and 8 | Weakness 4 |
| There is no working path from design tool to code: no Figma library, no generated platform outputs | Weakness 8; suggestions 3 and 4 | Weakness 5; recommendation 2 |
| Brand assets outside the system (logo, imagery, illustration, voice) have no framework where they meet the product | Weakness 10 | Weakness 9 |
| Success is measured by compliance, not by design quality or brand recognition (intent.md, "Working means") | Weakness 9, in passing | Weakness 10, with measures of its own |
| Governance must grow beyond its present form | Weakness 9 (today: one owner and one agent) | Weakness 7 (later: a central team as a bottleneck) |

On governance the two look at different times. Review A sees too few people deciding now; Review B sees too much passing through one central team later. Both can be true.

## 3. Found only in Review B
- **Release coupling.** Every app and web site of one product pins the same release (spike S35, L50), so the slowest platform sets the pace for all. Review B proposes compatibility contracts that let platforms ship at different times under shared brand rules.
- **Brand lifecycle.** A brand never moves subsidiary (S19), an app's brand never changes (S18), a brand belongs to one subsidiary (S9). Review B asks for a formal lifecycle: creation, evolution, consolidation, migration, retirement, restructuring.
- **Contribution model.** Only the core team edits the repository (L46). Review B proposes four levels (adopt, extend, contribute, govern), with approved teams contributing directly to their packs and brands.
- **Brand quality assurance.** Automated checks, expert design review and product validation, with a cross-brand review every six months.
- **Three levels of freedom.** What the enterprise shares, how each brand expresses itself, how each product adapts.
- **Positioning.** Presenting the system as a brand experience platform rather than a design system.
- **A twelve-month roadmap** in four phases, including a pilot of two brands with distinct positions.

The first three challenge answers the owner gave in the ten-year spike; adopting them would reopen those answers.

## 3a. What became of Review B's proposals
"Not adopted" marks the owner's decision of 2026-12-10. "Taken up in another form" is the agent's reading of the spike statement it cites. "Not taken up" means no decision covers the proposal.

| Review B's proposal | What became of it |
|---|---|
| Three levels of freedom | Taken up in another form: the three brand models, one named by each industry's pack (S36) |
| A personality profile per brand | Not taken up |
| Platforms of one product shipping at different times | Not adopted; one release per product stands (S35) |
| A formal brand lifecycle | Not adopted; its concern is weighed in how a change of model is made (S46) |
| Four levels of contribution, approved teams editing directly | Not adopted; its concern is weighed in who approves until the council meets (S48) |
| Brand quality assurance with a cross-brand review every six months | Taken up in another form: a yearly side-by-side review (S47), beside the checks |
| Success measured by brand recognition as well as compliance | Taken up in another form: "Working means" per model (S55) |
| Presenting the system as a brand experience platform | Not taken up |
| A twelve-month roadmap with a pilot of two brands | Not taken up; the later change requests are ordered with the owner after iteration 09 (spike section 8.3), with no pilot |
| A path from design tool to code (shared with Review A) | Already planned (plan/open-items.md OI-5 and OI-8) |

## 4. Found only in Review A
Each finding as Review A made it against v1.1.2, then where it stands at v1.2.0 (iteration 08 renamed and moved tokens but changed no value).
- **Hierarchy defects in the tokens.** In dark mode 12 of 48 colour roles are one gold (#E0BC4A), so focus looks like selection and "one main action" rests on fill alone. One shadow for every layer; the light card is darker than the page (1.09:1); dialogs share the card's colour. *At v1.2.0: not settled.* 12 of the 45 current dark roles are still that gold, focus among them; `focus-inverse`, added in iteration 08, was kept off it (D-103). One shadow, `shadow.card`; the light card still darker than the page, 1.09:1; no colour of its own for dialogs.
- **Chart colours.** 11 of 14 are stock Material 2014 swatches; no pair of data colours reaches 3:1 against each other; purple and blue nearly merge under simulated deuteranopia (one calculation, not cross-checked). *At v1.2.0: not settled.* The colours are renamed `data-1` to `data-7` (D-76) with their values unchanged.
- **Type and spacing.** 14 type styles over 6 sizes (12 to 32 px), no display tier, no letter-spacing; spacing is 28 distinct values with no scale. *At v1.2.0: not settled.* A spacing scale is a later change request (spike section 8.3).
- **Fonts.** The Japanese and Chinese font, Glow Sans, is archived (2023), pre-1.0 and about 9 MB per weight; Asap lacks U+202F, which French numbers use. *At v1.2.0: not settled* (D-67 unchanged).
- **Components.** An app kit (about a third are one app's screen patterns); no data table, search, toast, switch or tooltip; no state or keyboard model except the date picker. *At v1.2.0: not settled.*
- **Visibility.** The only drawing (catalog/component-catalog.html) is stale, uses old names and loads fonts from Google, against the system's own rule; the evidence for 14 decisions sits in private pages outside the repository. *At v1.2.0: the catalog part settled* in iteration 08: redrawn with the final names, Asap loaded from fonts/ and no Google Fonts, kept level with the files by its own check (scripts/catalog-check.mjs). *The private evidence not settled*; D-103's render is private too.
- **Pace and bus factor.** 101 decisions in ten days; one human author; three tags in about 46 minutes for the first real minor release. *At v1.2.0: not settled*; it concerns how the work is done, not the files.
- **Strengths credited.** Review A also lists ten strengths with evidence: the DTCG source of truth, the checks, contrast as data, the colour semantics, localisation depth, the font and icon supply chain, the version policy, the chart rules, icon governance, and an honest decision log. Review B's strengths section was not supplied for this comparison. *Not a finding; nothing to settle.*

## 5. Review B's claims checked against the repository

| Review B's claim | Holds? | Repository evidence |
|---|---|---|
| W1: a brand varies palette, typeface, corners and motion; layout, components and icons stay shared | Mostly; slightly out of date | S14 said so first. S24 to S31 then narrowed it: a brand *defines* only its palette values, and *chooses or inherits* its typeface (from the set its pack allows), corners and motion. Brands have less freedom than Review B describes, which strengthens its concern. |
| W3: apps choose among inherited variants | Partly | Apps choose some variants (the bar style, spec.md 7.7) and their own icons and wording; there is no composition or layout-variant framework. |
| W4: the table of planned versus existing capabilities | Yes | spec.md C8; plan/open-items.md OI-4 to OI-9 |
| W5: no Figma library | Yes | spec.md C6; plan/open-items.md OI-8 "waiting for Figma" |
| W6: one release for every platform of a product | Yes | Spike S35, L50 |
| W7: only the core team edits; others request | Yes | Spike L46, section 7.6 |
| W8: a brand never moves; an app's brand never changes | Yes | Spike S9, S18, S19, L33 to L36 |
| W9: logos, illustration, photography and marketing are outside the system | Yes, but incomplete | intent.md section 5; spec.md section 8. The system does govern some interfaces Review B asks for: the chart brand-mark slot (D-79), the empty, loading and error baselines (D-80), the icon rules and market review (D-88 to D-95). |
| W10: success measures are operational | Yes | intent.md section 2, "Working means" |
| R5's direct contribution by approved teams | A change of an accepted answer | Reverses L46 (accepted by the owner as S33) |

No material misreading was found. Review B cites no file values, so its points cannot be checked more closely than this.

## 6. The point of conflict
The two reviews agree that the brand layer is the system's weakest part, but they see the risk running in opposite directions.

**Review B: brands will look too alike.** Layout, components, icons and rules are shared by every brand (S14, L25), and a brand defines only its palette (L24). A private bank and a consumer retailer in the same group would then differ in colour and typeface but share structure, density, composition and interaction, and read as one generic corporate product. Brands need a defined space in which to express personality: density, composition, imagery, motion, data-visualisation styling.

**Review A: brands could drift apart.** A brand may redefine any palette value it inherits (S22, L37), and no group colour or mark is protected; contrast checks guard accessibility, not identity. With subsidiaries deciding their own brands (S9, L23), the group's signature could disappear from its own products. Some group constants should be locked.

**Why both can be true.** They concern different layers. Review B is about structure and expression (layout, density, composition, motion), where the system allowed brands too little. Review A is about colour identity, where it allowed brands everything. A model could give brands more room in one layer and less in the other.

**What decides it.** The group's brand architecture: how visible the enterprise should be in each brand's products, and how far each brand may go. The spike recorded many specific rules (S14 to S31) but did not name the overall model, so each review assumed a different one. Settling that model resolves both concerns together.

## 7. The owner's decisions
The question: which brand architecture should the system serve? A branded house (one look with light variation), an endorsed model (shared group DNA, distinct brands), a house of brands (each brand its own look on shared infrastructure), or a defined mix?

**Decided by the owner, 2026-12-10: per industry** (S36). Each industry's pack names one brand model, which all its brands follow. An industry that needs recognition across its brands locks group signatures (Review A's concern); one that needs distinct brands lets them stand alone (Review B's concern). There is no default: a pack's model is approved before any of its brands enters the system. The decisions below are the spike's statements S36 to S55, with constraints L51 to L53; intent-cr-04 carries them into intent.md.

**The three models:**

| Model | What the group locks | What a brand defines | The endorsement mark |
|---|---|---|---|
| Branded house | Nearly everything: the core minimum plus a long pack list | Name, logo, one accent colour; typeface, corners and motion chosen as in the endorsed model, within what the pack allows | Shown |
| Endorsed | The core minimum plus optional pack extras | Its palette (outside the locked list); typeface, corners and motion chosen from the core's sets, within what the pack allows | Shown |
| House of brands | Nothing visible: rules, accessibility, behaviour and checks only | Palette, corners, motion, shadow, spacing and component styling, icon stroke and line joins within the core's range, chart styling; a typeface that joins the core's set once the council approves it; type sizes stay the core's | Never shown; ownership stated only by a plain disclosure in the app's own wording |

**Decisions on the models:**
- **Who chooses an industry's model:** its pack owner proposes, the council approves; a later change takes the same route (S37).
- **What a branded-house or endorsed industry locks:** a core minimum, the same for every such industry, decided by the council, plus optional extras for its own brands, proposed by its pack owner and approved by the council. A house of brands locks nothing visible (S38).
- **The core minimum:** the endorsement mark on the About screen of every branded-house and endorsed product, and the values of the four status colours (error, warning, success, information), locked group-wide. The other usual shared foundations (spacing, layout, the shadow, motion timing, icon geometry, type sizes, contrast) are already shared by other rules (S53). Whether the status colours' finance-driven limits stay for every industry is for the locks change request (spec.md section 9 point 15).
- **What loosens in a house of brands:** the look is free and the fonts come through the core. Corners, motion, the shadow, spacing and component styling are the brand's own; a new typeface is proposed by the brand and joins the core's set with its script fonts; type sizes stay the core's; rules, accessibility, component behaviour and the checks stay shared (S39).
- **"One look" in a branded house:** one palette apart from one accent colour, and the same locked signatures, layout, components and icons. Its brands choose typeface, corners and motion as in an endorsed model; a pack makes it literally one look by narrowing each to one (S40, S45).
- **Recognition per model:** every product is recognisable as its brand; each industry's brands are related as its model sets (one look, a visible family, or standing alone); and every product shares the group's quality, accessibility and behaviour (S41).
- **A pack's narrowing:** a branded-house or endorsed pack may narrow the core's corner styles and motion sets down to one each, as it narrows typefaces (S45), and its component variants and layout patterns, each app choosing within (S50). In a house of brands the pack may name a default from the core's sets, which a brand keeps only until it sets its own (S30).
- **The enterprise's own colours:** proposed by the group brand team, approved by the council (S43).
- **The group brand team:** a role that speaks for the group, supplies the endorsement mark's artwork, approves its phrases and proposes the enterprise's colours; it decides nothing inside the system and differs from a brand steward, who speaks for one subsidiary's brands (S44).
- **A change of model:** always a MAJOR release, announced with a deprecation period; the council sets the date by which the industry's apps raise their pin (S46).
- **Whether a family still reads as one:** judged by the lead designer at each change, and once a year by the council side by side, with the group brand team and the pack owner (S47).
- **Until the council first meets:** the owner of this repository approves its decisions, each recorded in decisions.md as taken for the council, which confirms or reopens them at its first meeting (S48).
- **Density:** each branded-house or endorsed pack names one density mode from the core's modes for all its brands (S49).
- **Icon style:** a branded house uses the core's icons; a house-of-brands brand may set stroke width and line joins within the core's range (S51).
- **Chart styling:** a branded house as endorsed; a house-of-brands brand styles its charts as its components, the chart rules staying the core's (S52).
- **What "working" means**, per model: in every model, the checks pass, accessibility law is met, and model changes are taken by the council's date; in a branded house and an endorsed industry, the yearly review finds the family reads as one and the mark shows in every named place; in a house of brands, the same review finds each brand stands apart (S55).

**The endorsement mark** (S42, S54). The visible sign, inside a branded-house or endorsed brand's product, that the brand belongs to the group, for example "part of" the group. A house of brands never shows it; its products state the group's ownership only by a plain disclosure ("operated by …") in About or the legal terms, in the app's own wording under its markets' laws.

| Aspect | Decision |
|---|---|
| Form | Four are allowed: words with the group symbol, words only, the group symbol only, and the full group logo |
| Which form a product uses | The pack names the forms allowed in each of its places; each brand picks one form for each place, approved by its brand steward, as typefaces work (S31, L44) |
| Where it appears | Each branded-house or endorsed pack names the places, approved by the council; the About screen always (S53). Every product of the pack's brands shows the mark in each named place, in the form its brand picked |
| Artwork (symbol and logo) | Supplied and owned by the group brand team, outside the system. The system holds only the slot and its rules, as it does for the chart brand-mark slot (D-79); the logo stays out of scope (intent.md section 5) |
| Words, in each language | The group brand team approves a few phrases per language (for example "part of", "by", "a … company"); each pack picks which its brands use. The system itself holds no text (rule 13) |
| Visual and accessibility rules | The core defines the slot once, for every pack: minimum size, clear space, colour from a text role (the words at 4.5:1, the symbol at 3:1), read aloud as its words or text alternative, never cut off (rule 15), words following the reading direction, the symbol never mirrored. Packs and brands only fill it |
| Minimum size and clear space | Tied to the core's tokens: the words never below the body text style, the symbol never below the standard icon size; clear space on every side equal to the symbol's height, or the words' line height when there is no symbol, and never below the smallest spacing step (S54) |

**Where the decisions went.** intent-cr-04 restated intent.md from them; the later change requests that build them are listed in plan/open-items.md, OI-11 on: pack models and their check first, then the locks and the core minimum, which together gate brands entering; then the endorsement slot, a spacing scale and density modes, a pack's narrowing, a house-of-brands brand's icon stroke and chart styling, and the core's set of typefaces.

## Sources
- Review A: a deep-research report by Claude Code, made at the owner's request, with its research notes; kept outside this repository.
- Review B: supplied by the owner on 2026-12-10 (its weaknesses, recommendations, roadmap, measures and verdict); summarised here, not reproduced.
- The repository, read-only, as on the branch spike-ten-year-picture on 2026-12-10: plan/spikes/ten-year-picture.md, intent/intent.md, spec/spec.md, decisions.md, plan/open-items.md, tokens/. Section 4's notes on v1.2.0 were read from the tag on 2026-12-12.
