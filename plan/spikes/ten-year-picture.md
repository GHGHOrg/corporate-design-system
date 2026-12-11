# Spike: the ten-year picture

**Contents**
1. [The starting point: v1.1.2](#1-the-starting-point-v112)
2. [The owner's statements](#2-the-owners-statements)
3. [Constraints](#3-constraints)
   - [The five dimensions](#the-five-dimensions)
4. [What the constraints mean for the system](#4-what-the-constraints-mean-for-the-system)
5. [Open points](#5-open-points)
6. [The system's elements: defined or inherited](#6-the-systems-elements-defined-or-inherited)
   - [6.1 Colour](#61-colour)
   - [6.2 Type](#62-type)
   - [6.3 Shape](#63-shape)
   - [6.4 Space and layout](#64-space-and-layout)
   - [6.5 Elevation and states](#65-elevation-and-states)
   - [6.6 Motion](#66-motion)
   - [6.7 Icons](#67-icons)
   - [6.8 Components](#68-components)
   - [6.9 Charts](#69-charts)
   - [6.10 Language and content](#610-language-and-content)
   - [6.11 Rules and checks](#611-rules-and-checks)
   - [6.12 Outside the system](#612-outside-the-system)
   - [6.13 Delivery](#613-delivery)
7. [Teams and roles](#7-teams-and-roles)
   - [7.1 The council](#71-the-council)
   - [7.2 The core team](#72-the-core-team)
   - [7.3 Pack owner](#73-pack-owner)
   - [7.4 Brand steward](#74-brand-steward)
   - [7.5 Market contact](#75-market-contact)
   - [7.6 How a change travels](#76-how-a-change-travels)
   - [7.7 What keeps it light](#77-what-keeps-it-light)
   - [7.8 Group brand team](#78-group-brand-team)
8. [Findings and where they go](#8-findings-and-where-they-go)
   - [8.1 To iteration 08](#81-to-iteration-08)
   - [8.2 To iteration 09](#82-to-iteration-09)
   - [8.3 To later change requests](#83-to-later-change-requests)

Status: closed 2026-12-11, with no open point left; findings as section 8 says. Started 2026-12-05. Branch spike-ten-year-picture, from main at 3ad0a1f; never merged, its pull request (#16) a draft, closed unmerged; the branch is kept. No iteration number (the owner, 2026-12-05).
Question: how will the current release, v1.1.2, be applied to the group's apps and web sites over the next ten years, and what must the system become for that?
Method: the owner shares the end picture; the agent sets each point against what v1.1.2 delivers and what spec.md v2 plans. Nothing but this note changes on this branch. Its findings end in a new intent file (CLAUDE.md section 1, rule 7), or in nothing.
Inputs: the v1.1.2 release (read on GitHub 2026-12-05); intent/intent.md; spec/spec.md v2; CLAUDE.md. Added 2026-12-10: two reviews of the system and a comparison of them, kept outside this repository; the owner's decisions on them are S36 to S55.

## 1. The starting point: v1.1.2
- **Holds:** the core token files; Lucide 1.72.0 with its hashes; Asap; one token file per script in tokens/scripts/; the script fonts, attached to the release (D-99); the checks (token, font, icon, contrast, name, script).
- **Does not hold:** ready-made outputs, so every app or web site turns the DTCG files into its own code (plan/open-items.md OI-5); tokens for the web layouts the spec describes (OI-4); industry packs, with finance still in the core (OI-4); a brand palette (OI-10); motion and charts (OI-7); the Figma set (OI-8).

## 2. The owner's statements
- S1. The enterprise has several subsidiaries operating in several industries; one or more subsidiaries may operate in a single industry.
- S2. A subsidiary can offer one or more products or services in an industry (for example, finance).
- S3. A subsidiary can offer one or more products or services in one or more markets (for example, the EU, North America, Japan).
- S4. Products and services must be offered under designated brands.

- S5. A product or service is never offered jointly by two subsidiaries.
- S6. A subsidiary may offer no product or service.
- S7. A product or service belongs to exactly one brand.
- S8. A product or service is one app in all its markets.
- S9. A brand belongs to exactly one subsidiary: it is owned by that subsidiary, and decided by it (the owner's reading, 2026-12-05, answering O4). Read with S36 and S38 (2026-12-10): the subsidiary decides within its industry's model and not the values that model locks.
- S10. A brand belongs to exactly one industry.
- S11. A brand can have several products or services.
- S12. A brand may have no product or service (one held in reserve).
- S13. A subsidiary operates in exactly one industry.
- S14. A brand may change its colours, typeface, corner shape and motion feel; layout, components, icons and the rules stay shared (the owner's B, 2026-12-05, answering the held question, section 5). Read with S36, S39 and S40 (2026-12-10): component behaviour, accessibility and the rules stay shared in every model; in a branded house, a brand's colours are one accent colour (S40); in a house of brands, the shadow, spacing and component styling are also the brand's own (S39).
- S15. A subsidiary that offers no product may hold no brand (the owner's A, 2026-12-05, answering O8).
- S16. Every app or web site must be planned with its target markets and one designated brand, new or predefined (the owner, 2026-12-05).
- S17. An app's target markets may change after it is planned: a market added or dropped later (the owner, 2026-12-05, answering O9).
- S18. An app's brand never changes after it is planned (the owner, 2026-12-05, answering O10).
- S19. A brand never moves to another subsidiary (the owner, 2026-12-05, answering O11).
- S20. The core's palette values are the enterprise's own colours (the owner, 2026-12-05). The group brand team proposes them, and the council approves (S43).
- S21. A pack inherits the core's palette values or defines its own, in part or in full (the owner, 2026-12-05). Read with S38 (2026-12-10): except the core minimum; the pack's own locked extras are set by the pack, approved by the council.
- S22. A brand inherits its pack's palette values and may redefine any of them (the owner, 2026-12-05). Read with S38 and S40 (2026-12-10): except the core minimum and its pack's locked extras; in a branded house, that leaves one accent colour.
- S23. The enterprise has no products of its own (the owner's A, 2026-12-05).
- S24. All typefaces and script fonts are defined only in the core; packs, brands and apps inherit them from the core only, and none defines its own (the owner, 2026-12-05). It holds in every model: a house-of-brands brand may propose a typeface, which joins the core's set with its script fonts once the council approves it (S39), and is then available as any typeface in the set is (S25, S31).
- S25. The core holds a set of typefaces, each with script fonts paired for every market; a brand chooses its typeface from that set (the owner's A, 2026-12-05). S14's "a brand may change its typeface" reads, with S24, as this choice.
- S26. The card shadow is inherited from the core; packs, brands and apps do not change it (the owner, 2026-12-05, answering O12). Except in a house of brands, where the shadow is the brand's own (S39, 2026-12-10).
- S27. Type sizes are inherited from the core only: one set for every typeface in the core's set; packs, brands and apps do not change them (the owner, 2026-12-05, answering O13). It holds in every model (S39).
- S28. A brand's motion feel is inherited only, from the core or from its pack; a brand defines no motion of its own (the owner, 2026-12-05, answering O14). S14's "a brand may change its motion feel" reads, with this, as that choice. Except in a house of brands, where the brand may define its own (S39, 2026-12-10).
- S29. A brand's corner shape is inherited only, from the core or from its pack; a brand defines none of its own (the owner, 2026-12-05, answering O15). With S24 and S28, a brand inherits its typeface, corners and motion, and defines only its palette values (S22; in a branded house, one accent colour, S40). Except in a house of brands, where the brand may define its own corners and motion (S39, 2026-12-10); what a brand defines in each model is in L24.
- S30. A pack defines no corner shape or motion of its own; it names them from the core's sets (the owner's A, 2026-12-05, answering O16 b and c). It holds in every model (the owner, 2026-12-10): in a house of brands, the pack may name a default from the core's sets, which a brand keeps only until it sets its own (S39). A pack may also narrow the core's corner styles and motion sets for its brands (S45).
- S31. A pack may name a default typeface from the core's set, and may narrow the core's set for its brands (the owner, 2026-12-05, answering O16 a).
- S32. The core is owned by a council: one member from each industry, and the enterprise's own team (the owner's C, with the enterprise team added, 2026-12-05).
- S33. The teams and roles of section 7 are accepted as proposed by the agent (the owner, 2026-12-05, answering O17 to O21): one standing team, the core team; the council; pack owners; brand stewards; market contacts. Their duties widen with S36 to S55, and the group brand team joins them (S44, section 7.8).
- S34. A service offered as an app and a web site is one product (the owner, 2026-12-06, answering O22). S8's "one app" reads, with this, as one product however many platforms it is built for.
- S35. Every app and web site of one product pins the same release of the system (the owner, 2026-12-06, answering O23).
- S36. Each industry's pack names one brand model, which all its brands follow: a branded house (one look), an endorsed model (a visible family) or a house of brands (each brand stands alone) (the owner's D, 2026-12-10, settling the conflict between two reviews of the system). There is no default: a pack's model is approved before any of its brands enters the system, as a brand enters before the first app that needs it (L30); the checks refuse a pack without one (L52) (the owner's A, 2026-12-10).
- S37. An industry's model is proposed by its pack owner and approved by the council; a later change takes the same route (the owner's A, 2026-12-10, answering O24).
- S38. A branded-house or endorsed industry locks a list of visible group signatures that no pack or brand may change: a core minimum, the same for every such industry, decided by the council, plus optional extras for its own brands, proposed by its pack owner and approved by the council. A house-of-brands industry locks nothing visible (the owner's B, 2026-12-10, answering O25). What the core minimum holds is S53.
- S39. In a house-of-brands industry the look is free in these parts and the fonts come through the core: corners, motion, the shadow, spacing and component styling are the brand's own; so, within limits, are icon stroke and line joins (S51) and chart styling (S52); a typeface the brand needs is proposed by it and joins the core's set with its script fonts once the council approves it (S24); type sizes stay the core's (S27); the rules, accessibility, component behaviour and the checks stay shared, as in every model (the owner's A, 2026-12-10, answering O26).
- S40. A branded house is a model a pack may name: one look, its brands differing mainly by name, logo and one accent colour. It locks the core minimum and a long pack list (S38) (the owner's A, 2026-12-10, answering O27). Its brands choose their typeface, corners and motion set as in an endorsed model, within what the pack allows (the owner's B, 2026-12-10). "One look" here means one palette apart from one accent colour, and the same locked signatures, layout, components and icons; a pack makes it literally one look by narrowing the typeface, corners and motion to one each (S31, S45) (the owner's A, 2026-12-10).
- S41. Recognition is per model: every product is recognisable as its brand; each industry's brands are related as its model sets (one look, a visible family, or standing alone); and every product shares the group's quality, accessibility and behaviour. This is the direction for intent.md outcome 1; intent.md changes later, by its own change request (the owner's A, 2026-12-10, answering O28).
- S42. The endorsement mark is the visible sign, inside a branded-house or endorsed brand's product, that the brand belongs to the group (for example "part of" the group). Its forms: words with the group symbol, words only, the symbol only, or the full group logo; each branded-house or endorsed pack names where it appears, the About screen always among them (S53), approved by the council, and the forms allowed in each place; each brand picks one form for each place, within those, approved by its brand steward (which form, the owner's A, 2026-12-10); every product of the pack's brands shows the mark in each named place, in the form its brand picked (the owner's A, 2026-12-10); its artwork comes from the group brand team, outside the system; the group brand team approves a few phrases in each language, and each pack picks which of them its brands use; the core defines its slot once, for every pack (minimum size, clear space, colour from a text role, the words at 4.5:1 and the symbol at 3:1, read aloud as its words or text alternative, never cut off, the words following the reading direction, the symbol never mirrored). A house of brands never shows it; its products state the group's ownership only by a plain disclosure, such as "operated by …" in About or the legal terms, which is the app's own wording under its markets' laws (rule 13, section 6.10) (the owner, 2026-12-10; which models show it, the owner's A, 2026-12-10).
- S43. The enterprise's own colours (S20) are proposed by the group brand team and approved by the council; the core team checks them (the owner's A, 2026-12-10, answering O39).
- S44. The group brand team is a role in section 7 (7.8), shaped like the market contact: it speaks for the group, supplies the endorsement mark's artwork, approves its phrases in each language, and proposes the enterprise's colours; its decisions (artwork, phrases) stay outside the system, and it decides nothing inside it (the owner's A, 2026-12-10).
- S45. A branded-house or endorsed pack may narrow the core's corner styles and motion sets for its brands, down to one each, as it may narrow the typeface set (S31); its brands then choose within the narrowed sets, and its defaults are within them (the owner's A, 2026-12-10).
- S46. An industry's change of model (S37) is always a MAJOR release, announced first with a deprecation period (D-54); the council sets a date by which the industry's apps raise their pin to it (the owner's B, 2026-12-11, answering O31).
- S47. Whether a branded-house or endorsed industry's brands still read as one family is judged by the lead designer at each brand or pack change, against its model, and once a year by the council, which reviews each such industry's brands side by side with the group brand team and the pack owner and decides on any fix (the owner's A, 2026-12-11, answering O32). The same yearly review also judges whether each house-of-brands brand still stands apart (S55).
- S48. Until the council meets, the owner of this repository approves what S37, S38, S42 and S43 give the council, each recorded in decisions.md as taken for the council; at its first meeting the council confirms or reopens each one (the owner's A, 2026-12-11, answering O33).
- S49. The core defines density modes on its spacing scale; each branded-house or endorsed pack names one for all its brands. It waits for a spacing scale in the core, which no open item holds yet (section 8) (the owner's A, 2026-12-11, answering O35).
- S50. A branded-house or endorsed pack may narrow the core's component variants and layout patterns for its brands, as it narrows typefaces, corners and motion (S31, S45); each app chooses within what is left (the owner's A, 2026-12-11, answering O36).
- S51. A branded house uses the core's icons, as an endorsed industry does. A house-of-brands brand may set the stroke width and line joins of the same icons, within a range the core defines; the icons, their meanings and hashes stay the core's (D-95) (the owner's A, 2026-12-11, answering O37).
- S52. A branded house styles its charts as an endorsed industry does. A house-of-brands brand styles its charts as it styles its components (S39): line weights, bar corners, gridlines and data colours from its palette; the chart kinds, states, highlight and accessibility rules stay the core's and are checked (D-75, D-79 to D-82) (the owner's A, 2026-12-11, answering O38).
- S53. The core minimum (S38) holds two things: the endorsement mark on the About screen of every branded-house and endorsed product, and the values of the four status colours (error, warning, success, information), locked group-wide. The other shared foundations (spacing, layout, the shadow, motion timing, icon geometry, type sizes, contrast) are already shared by S26 to S28, S51, L25 and the checks, so they are not on the list (the owner's B, 2026-12-11, answering O29, after a web search of multi-brand practice).
- S54. The endorsement slot's minimum size and clear space are tied to the core's existing tokens: the words are never smaller than the core's body text style, and the symbol never smaller than the core's standard icon size; the clear space on every side equals the symbol's height, or the words' line height when there is no symbol, and is never less than the core's smallest spacing step (the owner's A, 2026-12-11, answering O30).
- S55. The system is working when, in every model, the checks pass, every product meets its markets' accessibility law, and apps take a change of model by the council's date (S46); in a branded house and an endorsed industry, the yearly review (S47) finds the family still reads as one and the mark shows in every named place; in a house of brands, the same yearly review finds each brand still stands apart. This is the direction for intent.md's "Working means" (the owner's A, 2026-12-11, answering O34).

S1 to S4 were the owner's opening statements; S5 to S8 the owner's answers, 2026-12-05, to the agent's first open points 3, 4, 5 and 8; S9 to S11 the owner's answer to open point O3 (section 5), S12 to O7 and S13 to O1, the same day; S14 on each name their source. (Revised 2026-12-10: it read "S14 to S33".) S1's "one or more subsidiaries may operate in a single industry" is read as several subsidiaries sharing one industry (L3).

## 3. Constraints
Stated: the owner said it. Derived: it follows from what was said.

| # | Constraint | Basis |
|---|---|---|
| L1 | The enterprise has more than one subsidiary. | Stated, S1 |
| L2 | Across its subsidiaries, the enterprise operates in more than one industry. | Stated, S1 |
| L3 | One industry may be served by one subsidiary or by several. | Stated, S1 |
| L5 | Every product is offered by exactly one subsidiary. | Stated, S2, S3, S5 |
| L6 | A subsidiary offers none, one or several products. | Stated, S2, S6 |
| L7 | Every product is offered in at least one market. | Stated, S3 |
| L8 | Every product belongs to exactly one brand. | Stated, S4, S7 |
| L10 | A subsidiary's markets are those of its products; one with no product is in none. Its industry is its own (S13), whether or not it offers a product. (Revised 2026-12-05: its industries were those of its products.) | Derived, L5 to L7; S13 |
| L11 | A product's markets are independent of its industry and its brand; no statement ties a market to either. (Revised 2026-12-05: brand and industry are no longer independent, L16.) | Derived, no statement links them |
| L12 | The product is the one thing with an industry, markets and a brand, so it is the unit that applies the system: an app or a web site. | Derived, S2, L7, L8 |
| L13 | A product is one app in all its markets. | Stated, S8 |
| L15 | Every brand is owned and decided by exactly one subsidiary. | Stated, S9 |
| L16 | Every brand belongs to exactly one industry. | Stated, S10 |
| L17 | A brand covers none, one or several products. | Stated, S11, S12 |
| L18 | A subsidiary may hold several brands, all in its one industry; an industry may hold several brands, from one subsidiary or several. | Derived, L3, L15, L16, S13 |
| L19 | A brand's markets are those of its products, so one brand may be in several markets, and one with no product is in none. | Derived, L7, L17 |
| L20 | A product's subsidiary is its brand's subsidiary. | Derived, L5, L8, L15, reading "a subsidiary offers a product" as "the product belongs to the subsidiary" |
| L21 | A product's industry is its brand's industry, so every product belongs to exactly one industry. | Derived, S2, L8, L16, by the same reading as L20 |
| L22 | A subsidiary's brands and products are all in its industry. | Derived, S13, L15, L20, L21 |
| L23 | A subsidiary designates its brands: it creates them and assigns each of its products to one of them. The enterprise's role over brands is through the council and the group brand team: the council approves each industry's model and its locked signatures (S37, S38), and the group brand team supplies the endorsement mark and proposes the enterprise's colours (S42, S43). (Revised 2026-12-10: it read "The enterprise has no stated role over brands.") | Derived, S4, S9, L20; stated, S37, S38, S42, S43 |
| L24 | What a brand defines depends on its industry's model (S36). In a branded house: its name, logo and one accent colour; it chooses its typeface, corners and motion feel as in an endorsed model, and picks its endorsement mark's form for each place (S42); everything else is locked (S40). In an endorsed model: its palette values outside the locked list, for the core's roles and its own pack's; it chooses its typeface within the set its pack allows (L44), takes its corner shape and motion feel from the core or its pack, within what its pack allows (S45), and picks its endorsement mark's form for each place (S42). In a house of brands: its palette values, corners, motion, shadow, spacing and component styling, its icons' stroke width and line joins within the core's range, and its chart styling (S51, S52); its typeface comes from the core's set, which it may propose to widen (S39). (Revised 2026-12-05: typeface, corner shape and motion feel were among what a brand changes, S24, S25, S28, S29; "the core's set" became "the set its pack allows", S31. Revised 2026-12-10: it described one model, now the endorsed.) | Stated, S14, S22, S25, S28, S29, S31, S36, S38 to S40, S42; L16 |
| L25 | Component behaviour, accessibility and the rules are the same for every brand. Layout, components and icons are shared as each model allows: in a branded house and an endorsed industry, a pack may narrow the core's variants and layout patterns (S50); in a house of brands, spacing, component styling, icon stroke and line joins, and chart styling are the brand's own (S39, S51, S52). (Revised 2026-12-10: it read "Layout, components, icons and the rules are the same for every brand." Revised 2026-12-11: S50 to S52 added.) | Stated, S14, S39, S50 to S52 |
| L26 | Every typeface in the core's set holds Latin and comes with script fonts paired for every market's scripts, so any brand, a brand in reserve included, can serve any market. A typeface a house-of-brands brand proposes joins the set only with them. (Revised 2026-12-05: the brand could bring its own fonts, S24.) | Derived, S24, S25, S39, L19 |
| L27 | A subsidiary with a product holds at least one brand; one with no product holds none or more. | Derived, L8, L20; stated, S15 |
| L28 | A product is built as one or more apps and web sites; it is planned before it is built. (Revised 2026-12-06: it read "an app and a web site are both products", S34.) | Stated, S16, S34 |
| L29 | A product's brand and its target markets are known when it is planned, so before it is built. | Stated, S16; L8, L13 |
| L30 | A product's brand is either new, created for it by its subsidiary, or predefined: one the subsidiary already holds, a brand in reserve among them. | Stated, S16; L23, L17 |
| L31 | A product's plan fixes its industry pack and its subsidiary (through its brand) and sets its languages, scripts and laws (through its markets; they change with them, L32). | Derived, L21, L20, L29 |
| L32 | A product's markets may change during its life; each change is planned, and brings or drops that market's languages, scripts and laws. | Stated, S17; L29, L31 |
| L33 | A product keeps its brand for its life, and so its industry; a product under another brand is a new product. | Stated, S18; L21 |
| L34 | Which brand a product carries never changes; that brand's values may change, in a release of the system, and the product takes them when it raises its pin. | Derived, S14, S18; intent.md outcome 6 |
| L35 | A brand stays with its subsidiary, and so in its industry, for its life. | Stated, S19; S13 |
| L36 | A product keeps its brand, subsidiary and industry for its life; only its markets change. | Derived, L32, L33, L35 |
| L37 | Palette values cascade: core, then the brand's pack, then the brand; each layer inherits from the one above and may redefine (a pack in part or in full, a brand any value), except the values its model locks (S38). (Revised 2026-12-10: the exception added.) | Stated, S20 to S22, S38; L16 |
| L38 | The core's palette values reach products only through packs and brands; no product uses them directly. | Derived, S20, S23, L5 |
| L39 | The palette's names are the same in every layer; only values are redefined. | Derived, D-53, D-55 rule 5 |
| L40 | The card shadow, its colours included, is the same for every brand in a branded house or an endorsed industry, in each theme; a brand's colours (L24) do not reach it. In a house of brands it is the brand's own (S39). (Revised 2026-12-10: it held for every brand.) | Stated, S26, S39 |
| L41 | Every typeface in the core's set works at the core's one set of type sizes, so a typeface is admitted to the set only if it does. | Derived, S25, S27 |
| L42 | The core holds a set of corner styles and the motion sets; a pack names one of each as its default, may narrow the sets for its brands (S45), and a brand inherits from the core or its pack, within what its pack allows, so every corner and motion value in use is defined in the core and checked there once. In a house of brands, a brand may instead define its own, checked with the brand (S39). (Revised 2026-12-10: it held for every brand; a pack's narrowing added.) | Derived, S28 to S30, S39, S45 |
| L43 | Of what a brand may vary (colour, typeface, corners, motion), only palette values are defined below the core, in a pack or a brand; typeface, corners and motion are named, chosen or inherited from the core. A pack still defines its industry's own parts: components, icons, rules, colour roles and scales. In a house of brands, a brand also defines its corners, motion, shadow, spacing and component styling, its icons' stroke width and line joins within the core's range, and its chart styling (S39, S51, S52). (Revised 2026-12-05: it read "only palette values are ever defined below the core". Revised 2026-12-10: the house-of-brands exception added; 2026-12-11: S51, S52.) | Derived, S21, S22, S24, S28 to S31, S39, S51, S52; spec.md 4.1 |
| L44 | A brand keeps its pack's default typeface or chooses another from the set its pack allows: the pack's narrowed set, or the core's whole set if the pack narrows none. A pack's default is within its own narrowed set. A typeface outside the core's set enters only by joining it: proposed by a house-of-brands brand, approved by the council, with its script fonts (S39, L26). | Derived, S25, S31, S39 |
| L45 | Every core decision is taken by the council, with every industry and the enterprise's team in it; a new industry adds a member. Until it first meets, this repository's owner approves for it, and it confirms or reopens each approval then (S48). | Stated, S32, S48; L2 |
| L46 | Only the core team edits the repository; pack owners and brand stewards change their parts by change request, which the core team makes and checks. | Stated, S33 |
| L47 | A brand's or a pack's values are approved by its own steward or owner, with the core team's checks; core changes go to the council, and so do an industry's model, its pack's locked extras and where its endorsement mark appears (S37, S38, S42). (Revised 2026-12-10: it read "only core changes go to the council".) | Stated, S33, S37, S38, S42 |
| L48 | Adding an industry adds one part-time role (its council member, who is also its pack owner), not a team; the core team grows only as section 7.2 says. (Revised 2026-12-05: it read "adds one person".) | Derived, S33, L45 |
| L49 | Every app and web site of one product shares its brand, its pack and its markets; only the platform differs. | Derived, S34; L8, L13, L21 |
| L50 | A product raises its pin on all its platforms together, so its brand looks the same on each; its slowest platform sets the pace for all. | Derived, S35, L49 |
| L51 | A locked value is marked as locked in the token files, and a check refuses a pack or a brand that changes it. | Derived, S38, L37 |
| L52 | Each pack states its model where the checks can read it, so they know what its brands may define; a pack with no model is refused, and none of its brands enters before it has one. | Derived, S36, L51 |
| L53 | The endorsement mark is a core slot, as the chart brand-mark slot is (D-79): its rules, contrast pairs, minimum size and clear space live in the core, tied to its existing tokens (S54); its artwork and words do not. | Derived, S42, S54 |

Removed 2026-12-05, each covered by a later constraint; their numbers are not reused: L4, every product belongs to an industry (by L21); L9, brands are designated by someone with authority (by L23, which names the subsidiary); L14, a product shows the same brand in every market (by L36).

### The five dimensions
An example, not the group's real names: each box sits inside exactly one larger box; the markets sit outside, and each app is offered in one or more of them.

```mermaid
flowchart LR
  subgraph ENT["The enterprise (the MNC)"]
    subgraph IND["Industry: Finance (endorsed)"]
      subgraph SA["Subsidiary A"]
        subgraph BX["Brand X"]
          P1["App 1"]
          P2["App 2"]
        end
        subgraph BY["Brand Y, held in reserve"]
          NONE["no app yet"]
        end
      end
      subgraph SB["Subsidiary B"]
        subgraph BZ["Brand Z"]
          P3["App 3"]
        end
      end
    end
    subgraph IND2["Industry: Retail (house of brands)"]
      subgraph SC["Subsidiary C"]
        subgraph BW["Brand W"]
          P4["App 4"]
        end
      end
    end
  end
  subgraph MKT["Markets"]
    EU["EU"]
    NA["North America"]
    SG["Singapore"]
    JP["Japan"]
  end
  P1 --> EU
  P1 --> JP
  P2 --> NA
  P3 --> EU
  P3 --> NA
  P3 --> SG
  P4 --> EU
  P4 --> JP
```

Read it as: the enterprise holds two or more industries through its subsidiaries (L1, L2); an industry holds one or more subsidiaries; a subsidiary sits in one industry and owns its brands; a brand sits in one subsidiary and holds none, one or more apps; an app carries one brand, in every market it is offered in.

- An industry has one or more subsidiaries; a subsidiary is in exactly one industry (L3, S13).
- Each industry's pack names one brand model for all its brands: a branded house, an endorsed model or a house of brands (S36). The labels in brackets are examples.
- A subsidiary owns and decides none or more brands; a brand belongs to exactly one subsidiary (L15, L23). One with no product may hold no brand (L27).
- A brand covers none or more products; a product belongs to exactly one brand (L8, L17).
- A product is offered in one or more markets, as one app (L7, L13); a market may hold none or more products.
- Derived, not drawn: a product's subsidiary and industry are its brand's (L20, L21); a brand's industry is its subsidiary's (L22); a brand's and a subsidiary's markets are those of their products (L10, L19). So the four dimensions above the market form one chain, and the market is the only one that varies freely (L11).

## 4. What the constraints mean for the system
- **A brand is fixed when the app is planned** (L8, L29, S18, L36; revised 2026-12-05, was "when the app is built"). An app takes one brand's values, as it takes its packs; no switching between brands while it runs.
- **An app's markets are set when it is planned, and change only by a new plan; the reader's market is chosen while the app runs** (L13, L29, L32; revised 2026-12-05, was "Markets are not fixed when the app is built", then "fixed when it is planned"). One app carries the fonts and script files for every language of its markets, meets the strictest accessibility law among them (WCAG 2.2 AA, plus 4.1.1 where a market's law names WCAG 2.0 or 2.1; spec.md rule 14), and chooses anything that varies by market at run time, from the reader's locale.
- **A subsidiary has no look of its own** (L5, L6, L10). It is not a layer in the token files. It sits within one pack (L22), which several subsidiaries may share (L3). It matters for who may ask for a change and who owns a pack (intent.md section 4, Who contributes).
- **A brand sits inside one industry pack** (L16, with intent.md's one pack per industry). The layers nest: core, then a pack, then one of that pack's brands. A brand's values cover the core's roles and its own pack's roles, never another pack's; several brands share one pack (L18). This differs from intent.md section 2's diagram, where brand values sit above the core and apply to every pack, and from the scope of D-53, where a brand's palette serves the core's roles only; here it serves its pack's roles too.
- **An industry names its brand model** (S36 to S40, added 2026-12-10). Its pack says whether its brands form a branded house, an endorsed family or a house of brands, as its owner proposes and the council approves. The model decides what the group locks (a core minimum and the pack's extras, or nothing visible), what a brand defines (L24), and whether its products show the endorsement mark (S42). The checks must read each pack's model (L52) and refuse a change to a locked value (L51). Several industries may name different models, so the group's signature shows in some industries and not in others, by design.
- **An app is its brand and its markets** (L13, L21). The brand fixes the industry pack and the subsidiary (L20); the markets fix the languages, fonts and laws.
- **A product spans platforms** (S34, L49). Its Android app and its web site are one product: one brand, one pack, one set of markets, each built from the same system's outputs for its platform (CSS, Android), and all pinned to one release (S35). A product therefore moves up a release on every platform at once (L50), so every release must carry working outputs for every platform it supports.
- **Only markets combine freely** (L11): any brand, in any of the markets, in one app.
- **A brand can exist before any app uses it** (L17, L19). Its values may be held and checked here with no app to try them on, and in no market, so the checks cannot lean on an app; a brand in reserve is checked against the core's own rules and every market's languages, against its model's locks (L51), and, in a house of brands, with its own corners, motion and shadow (S39).
- **Brand values come from the subsidiaries** (L15, L23). Each subsidiary decides its brands; its brand steward approves their values once the core team's checks pass (L47, section 7.4), except the values its model locks (S38). The endorsement mark's artwork and phrases come from the group brand team, not the subsidiary (S42, section 7.8). With several subsidiaries each bringing brands, intent.md section 4's "central, for now" contributor model meets its revisit trigger (a second team) early; the council and section 7 replace it (S32, S33). (Revised 2026-12-05: it said this repository's owner decides what enters.)
- **The core has a council, not one owner** (S32, L45). This replaces intent.md section 4's "central, for now" (only the owner, with Claude Code, changes the system) and section 3's "the owner decides every change". The enterprise's own colours (S20) sit with a council where the enterprise's team is one member among the industries.
- **A brand has an owner** (L15): its subsidiary, which names a brand steward to change and approve the brand's values (L47, section 7.4).
- **An app's plan says everything it takes from the system** (L31). From its brand and its markets alone follow its pack, its brand's values, its fonts and script files, and the laws it meets. A new brand (L30) must enter the system before the app that needs it is built. This matches intent.md section 4, Markets ("every intent, this repository's and each app's, names the markets it serves") and adds the brand to it.
- **Over an app's life, markets move and the brand stays** (L32 to L36). Its brand, subsidiary and pack never change. Adding a market is the app's planned change: it takes that market's fonts and script files, and meets its law. A rebrand is a new app, never a switch in place; a brand's own look changes through the system's releases, at each app's pace, except an industry's change of model, which the council dates (S46).
- **What a brand is** (L24 to L26; revised 2026-12-10 for the models, S36): in an endorsed industry, its own palette values outside the locked list, per pack, a typeface chosen from the core's set, a corner shape and motion feel taken from the core or its pack, within what its pack allows (S28, S29, S45), and its endorsement mark's form for each place (S42); in a branded house, its name, logo and one accent colour, with its typeface, corners, motion and endorsement mark's form chosen as in an endorsed model (S40, S42); in a house of brands, its own palette, corners, motion, shadow, spacing and component styling, icon stroke and line joins, and chart styling, with its typeface from the core's set (S39, S51, S52). What the group shares in every model is component behaviour, accessibility and the rules; in a branded house and an endorsed industry also layout, components, icons and the locked signatures. Conflicts for the intent file this spike may lead to: spec.md rule 3 (the system's fonts only) stands, but grows from one typeface, Asap, to a set, each with its own script fonts (S24, S25), and section 6's script fonts, chosen to sit beside Asap, are paired again for each new typeface; decisions.md D-53 (a brand is a palette only) nearly holds again in content for branded-house and endorsed industries: a brand defines only its palette values, and chooses or inherits everything else (S29); it does not hold for a house of brands (S39); its scope widens to the pack's roles (above); D-74 (a pack names the motion set) widens: a brand takes its pack's set or one of the core's, and defines none (S28), except in a house of brands; intent.md section 2, outcome 1 ("the same colors, type, icons and behaviour in every app") is restated as recognition per model (S41). (Revised 2026-12-10: outcome 1 read "becomes the same layout, components, icons, behaviour and rules".)

## 5. Open points
Numbered O1 on and never renumbered; an answered point stays, struck out, with its answer.
- ~~O1. Can one subsidiary operate in several industries?~~ Answered 2026-12-05 by the owner: no, exactly one (S13, L22).
- ~~O2. Does a product belong to exactly one industry?~~ Answered 2026-12-05: it follows from O6's answer (L21). A product spanning two industries (a store card) is ruled out.
- ~~O3. Can one brand span subsidiaries, industries or markets?~~ Answered 2026-12-05: S9 to S11 (one subsidiary, one industry); markets, yes (L19).
- ~~O4. Who designates brands: the enterprise, the subsidiary, or a brand team?~~ Answered 2026-12-05 by the owner: the subsidiary that owns them (S9, L23).
- ~~O5. Must a product's subsidiary be its brand's subsidiary?~~ Answered 2026-12-05 by the owner: it follows from L8 (L20). So no subsidiary sells under another's brand.
- ~~O6. Must a product's industry be its brand's industry?~~ Answered 2026-12-05 by the owner: it follows from L8, as O5 does (L21). So choosing the brand chooses the pack.
- ~~O7. Can a brand have no product (one held in reserve)?~~ Answered 2026-12-05 by the owner: yes (S12, L17).
- ~~O8. Can a subsidiary hold no brand?~~ Found while drawing the diagram (section 3). Answered 2026-12-05 by the owner: yes, if it offers no product (S15, L27).
- ~~O9. Can an app's target markets change after it is planned (a market added or dropped later)?~~ Answered 2026-12-05 by the owner: yes (S17, L32).
- ~~O10. Can an app's brand change after it is planned (a rebrand, or a move to another of its subsidiary's brands)?~~ Answered 2026-12-05 by the owner: no (S18, L33, L34).
- ~~O11. Can a brand move to another subsidiary (a reorganisation or a sale within the group)?~~ Answered 2026-12-05 by the owner: no (S19, L35, L36).
- ~~O12. Is the card shadow the brand's (its colour, L24) or shared (part of depth, L25)?~~ Found in section 6. Answered 2026-12-05 by the owner: inherited from core (S26, L40).
- ~~O13. Does each typeface in the core's set need its own type sizes, or do all share one set of sizes?~~ Found in section 6; reworded 2026-12-05 after S24, S25. Answered 2026-12-05 by the owner: inherited from core only, one set for all (S27, L41).
- ~~O14. Is a brand's motion feel one of the core's seven motion sets, or its own?~~ Found in section 6. Answered 2026-12-05 by the owner: inherited only, from the core or from its pack (S28).
- ~~O15. Does corner shape cascade as the palette does (core, then pack, then brand; L37), or does the brand define it directly?~~ Found in section 6. Answered 2026-12-05 by the owner: a brand inherits it only, from the core or its pack (S29). Its remaining parts move to O16.
- ~~O16. What may a pack do for its brands? (a) Typeface: name a default from the core's set, or narrow the set; (b) corners: name a value from the core, or define its own; (c) motion: name one of the core's seven sets (D-74), or define its own.~~ Found 2026-12-05, from O15; drawn as variants 2 and 3 of the O15 specimens. Fonts cannot be defined in a pack (S24). Answered 2026-12-05 by the owner: (b) and (c), the pack only names them from the core's sets (S30, L42); (a), both a default and a narrowed set (S31, L44).
- ~~O17. How does the council decide (S32): by consensus, by majority, or with a final say for one member (the enterprise's team)? And is an industry's member chosen by its subsidiaries together (L3)?~~ Answered 2026-12-05 (S33): consensus, then majority, the core team's lead breaking a tie; an industry's subsidiaries choose its member together, or it rotates yearly (section 7.1).
- ~~O18. Who does the core's day-to-day work (files, checks, releases): the enterprise's team for the council, or each member in turn?~~ Answered 2026-12-05 (S33): the core team (section 7.2).
- ~~O19. Who owns a pack when several subsidiaries share its industry (L3, L18)?~~ Answered 2026-12-05 (S33): the industry's council member (section 7.3).
- ~~O20. Who keeps each market's languages and laws current in the core (L32)?~~ Answered 2026-12-05 (S33): the core team's accessibility and localisation specialist, confirmed by each market's contact (sections 7.2, 7.5).
- ~~O21. How does a pack's or a brand's change reach the repository: its owner edits the files, or asks and the core's team makes the change?~~ Answered 2026-12-05 (S33): by change request; the core team makes it (L46, section 7.6).
- ~~O22. Is a service offered as an app and a web site one product or two? S8 says a product is one app in all its markets; S16 and L28 count an app and a web site each as a product. If one, the app and the site share one brand and one set of markets (L8, L13); if two, they may differ.~~ Found 2026-12-05, in the review of this note. Answered 2026-12-06 by the owner: one product (S34, L49).
- ~~O23. Must every app and web site of one product pin the same release of the system? L49 makes them share brand, pack and markets; if their pins differ, the same brand may look different on two platforms of one product for a while.~~ Found 2026-12-06, from S34. Answered 2026-12-06 by the owner: yes (S35, L50).
- ~~O24. Who chooses an industry's brand model (S36): its pack owner, or the council?~~ Found 2026-12-10, from S36. Answered 2026-12-10 by the owner: the pack owner proposes, the council approves; a later change takes the same route (S37).
- ~~O25. What does an endorsed industry lock, and is the list the same for every endorsed industry?~~ Found 2026-12-10, from S36. Answered 2026-12-10 by the owner: a core minimum shared by every such industry, plus optional pack extras (S38). What the core minimum holds moves to O29.
- ~~O26. What loosens for a house-of-brands industry? Its brands bringing their own typeface would conflict with S24; their own corners and motion with S28 to S30.~~ Found 2026-12-10, from S36. Answered 2026-12-10 by the owner: the look is free, the fonts come through the core (S39).
- ~~O27. Is a branded house (one look) also a model a pack may name?~~ Found 2026-12-10, from S36. Answered 2026-12-10 by the owner: yes, a third choice (S40).
- ~~O28. intent.md outcome 1 ("one recognisable brand across every product") no longer holds for house-of-brands industries; how is it restated?~~ Found 2026-12-10, from S36. Answered 2026-12-10 by the owner: recognition per model (S41); only the direction is settled.
- ~~O29. What does the core minimum hold (S38): which group colours, where they appear, and whether the endorsement mark is on it?~~ Found 2026-12-10, from O25. Answered 2026-12-11 by the owner: the mark on the About screen, and the four status colours' values (S53).
- ~~O30. The endorsement slot's values: its minimum size and clear space (S42, L53).~~ Found 2026-12-10. Answered 2026-12-11 by the owner: tied to the core's body text, standard icon size and spacing steps (S54).
- ~~O31. When an industry changes its model later (S37), what happens to the apps already shipped under it: a migration, a MAJOR release, a deadline?~~ Found 2026-12-10, from S37. A brand's lifecycle, raised by one of the reviews, is weighed here. Answered 2026-12-11 by the owner: always a MAJOR release, with a deprecation period and a date set by the council (S46).
- ~~O32. Who judges whether an endorsed family still reads as a family? The checks cannot.~~ Found 2026-12-10, from S36; one of the reviews proposes a cross-brand design review. Answered 2026-12-11 by the owner: the lead designer at each change, and the council once a year, side by side (S47).
- ~~O33. Who carries the council's new approvals (S37, S38, S42, S43) while one person decides today?~~ Found 2026-12-10, from L47. Weighs one review's concern (too few deciding now) and the other's (a central bottleneck later, and direct contribution by approved teams, section 7.7). Answered 2026-12-11 by the owner: the owner, for the council, which confirms or reopens each at its first meeting (S48).
- ~~O34. What measures say the system is working for each model, for intent.md's "Working means"?~~ Found 2026-12-10, from S41. Answered 2026-12-11 by the owner: from the checks and the reviews already set, per model (S55).
- ~~O35. Density: may a branded-house or endorsed brand pick a density mode from the core's scale?~~ Found 2026-12-10. Answered 2026-12-11 by the owner: the pack names one for all its brands (S49).
- ~~O36. Variants and layout patterns: may a branded-house or endorsed brand choose them from an approved list?~~ Found 2026-12-10. Answered 2026-12-11 by the owner: the pack may narrow them; each app chooses within (S50).
- ~~O37. Icon style: may a branded-house or house-of-brands brand add its own icon style?~~ Found 2026-12-10. Answered 2026-12-11 by the owner: a branded house, no; a house-of-brands brand may set stroke width and line joins within the core's range (S51).
- ~~O38. Chart styling: may a branded-house or house-of-brands brand style its charts?~~ Found 2026-12-10. Answered 2026-12-11 by the owner: a branded house, as endorsed; a house-of-brands brand styles them as its components, the chart rules staying the core's (S52).
- ~~O39. Who decides the enterprise's own colours (S20)? They are the group's identity, which the group brand team speaks for (S44).~~ Found 2026-12-10, from S44. Answered 2026-12-10 by the owner: the group brand team proposes, the council approves (S43).

Held until the owner has shared the rest of the end picture; answered 2026-12-05 by the owner: B (S14, L24 to L26).
Superseded in part, and kept as the record of the question: what a brand may do with type, corners and motion by S24 to S31 (it chooses or inherits, never defines), and who approves a brand by S32, S33 (its brand steward, L47, not this repository's owner). Superseded in part again 2026-12-10: B now describes the endorsed model, one of three an industry may name (S36); the reading of outcome 1 below by S41.
- ~~**What a brand may change** [Plan].~~ Updated 2026-12-05 with L15 to L23. What every option now shares: a brand changes the core's roles and its own pack's roles only (L16); its subsidiary decides it, and this repository's owner decides whether it enters (L23); it is fixed when the app is built, so an app carries one brand's values and nothing to switch (L36); a brand in reserve has no market yet, so it must be ready for every market's languages (L19).
  - A, colours only (D-53 as planned, but per pack, L16). The least each subsidiary must hand in and the owner must review; every brand shares Asap, Lucide, shapes and motion. Many subsidiaries' brands told apart by colour alone.
  - B, colours, typeface, corner shape and motion feel. A brand's typeface must hold Latin as Asap does and sit beside the system's script fonts, or bring its own for every script, since a brand in reserve may meet any market (L19); rewrites spec.md rule 3. A brand's motion feel overrides its pack's set (D-74), as an app may today. Widens D-53.
  - C, anything but the shared rules. Each subsidiary nearly runs its own system on the shared skeleton; the most for the owner to review, and the most drift between brands.
  - A conflict for the intent file this spike may lead to: intent.md section 2, outcome 1, promises customers "the same colors, type, icons and behaviour in every app". With brands owned and decided by subsidiaries (L23), what stays the same across the group can no longer be the look; under A it is everything but colour, under B the layout, components, icons and rules, under C the rules only.
  - Leaning B: brands with real character, while the components, icons and rules stay shared and checked once.

## 6. The system's elements: defined or inherited
Each element in two levels, where v1.1.2 and spec.md v2 put it today, and where this spike's constraints put it, in one column for each brand model an industry may name (S36): branded house, endorsed, house of brands. Read from one app under one brand: "defined in X" means layer X sets it; "inherited from X" means the brand and the app take it unchanged from X. The layers: core, pack, brand, market, app. "As endorsed" means the same as the endorsed column. "Locked" means the core minimum and the pack's extras (S38), which no pack or brand changes. (Revised 2026-12-10: one column, "From this spike", which is now the endorsed column. Revised 2026-12-11: cells marked "open" for O35 to O38 now give their answers, S49 to S52.)

### 6.1 Colour
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Palette | Brand tier, planned (D-53) | Names inherited from core (L39). Values as endorsed, but locked by the core minimum and a long pack list; the brand defines one accent colour (S38, S40) | Names inherited from core (L39). Values defined in core, the enterprise's colours (S20, S43); inherited from core or defined in pack, per pack (S21); inherited from pack, redefinable in brand (S22, L37); the core minimum and the pack's extras locked (S38) | As endorsed, with nothing locked (S38) |
| Surface, text, action and control roles | Core | As endorsed | Names inherited from core; values inherited from palette | As endorsed |
| Navigation roles | Core | As endorsed | Names inherited from core; values inherited from palette | As endorsed |
| Status colours: error, warning, success, information | Core | As endorsed | Names and values inherited from core, locked group-wide by the core minimum (S53) | Names inherited from core; values inherited from palette, redefinable in brand (S22) |
| Data colours and highlights | Core | As endorsed; the values are the pack's, as the palette is (S40) | Names inherited from core; values inherited from palette; highlights generated from them (D-82) | As endorsed |
| Industry colours: gain, loss, cash | Core; finance pack planned (OI-4) | As endorsed | Names inherited from pack (L16, L21); values inherited from palette | As endorsed |
| Sequential and diverging scales | Pack (D-81) | Defined in pack; not redefined in brand (S40) | Defined in pack; values redefinable in brand (L24), unless locked (S38) | Defined in pack; values redefinable in brand (L24) |
| Light and dark | Every layer (D-04) | As endorsed | Rule inherited from core (L25); both themes in every layer that defines values | As endorsed |

### 6.2 Type
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Typefaces | Core (rule 3) | As endorsed (S40) | Defined in core, as a set (S24, S25); the pack may name a default and narrow the set (S31); the brand keeps the default or chooses within what its pack allows (L44) | As endorsed; the brand may also propose a typeface, which joins the core's set with its script fonts (S39, L44) |
| Script fonts | Core, per script (D-67, D-99) | As endorsed | Defined in core, paired with each typeface in the set (S24, L26); inherited from core with the brand's typeface; which ones, inherited from market (L31) | As endorsed |
| Type styles: sizes, weights | Core | As endorsed | Inherited from core, one set for every typeface (S27, L41) | As endorsed (S39) |
| Line heights per script | tokens/scripts/ (D-101) | As endorsed | Inherited from core; which ones, inherited from market (L31) | As endorsed |
| Type rules: tabular digits, palt, line breaking | Core (D-12, D-70, D-71) | As endorsed | Inherited from core (L25) | As endorsed |

### 6.3 Shape
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Corners | Core | As endorsed (S40) | Defined in core, as a set of styles (L42); the pack names a default (S30) and may narrow the set (S45); inherited by the brand from core or its pack, within what its pack allows (S29, S45) | The brand's own; until it sets its own, the pack's default from the core's set (S30, S39, L42) |
| Outline widths | Core | As endorsed | Inherited from core | As endorsed |

### 6.4 Space and layout
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Spacing | Core | As endorsed | Inherited from core (L25); the density mode named by the pack, from the core's modes (S49) | The brand's own (S39) |
| Window widths, columns, rail | Core, planned (D-60 to D-62) | As endorsed | Inherited from core (L25) | As endorsed |
| Component sizes | Core; finance's to the pack | As endorsed | Inherited from core, or from pack for industry components (L25) | As endorsed |

### 6.5 Elevation and states
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Card shadow | Core, per theme (D-08) | As endorsed | Inherited from core, its colours included (S26, L40) | The brand's own (S39, L40) |
| Opacities | Core | As endorsed | Inherited from core (L25) | As endorsed |
| Focus ring, hover | Core, planned (D-63) | As endorsed | Widths inherited from core; colours inherited from palette | As endorsed |

### 6.6 Motion
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Durations and easings | Seven sets, planned (D-72, D-73) | As endorsed | Defined in core only; never in a pack or a brand (S28, S30) | The core's sets, or the brand's own (S28, S39) |
| Which set is used | The pack names it (D-74) | As endorsed (S40) | Inherited by the brand from core or from its pack, within what its pack allows (S28, S45) | The brand's own; until it sets its own, the pack's default from the core's sets (S30, S39) |
| Reduced motion | Core rule | As endorsed | Inherited from core (L25) | As endorsed |

### 6.7 Icons
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Core icons | Core | As endorsed (S51) | Inherited from core (L25) | As endorsed; their stroke width and line joins may be set by the brand (row below, S51) |
| Industry icons | Pack (D-85) | As endorsed | Inherited from pack (L16, L25) | As endorsed |
| An app's own icons | App | As endorsed | Defined in app | As endorsed |
| Size, stroke, mirroring | Core (D-83, D-86) | As endorsed | Inherited from core (L25) | Size and mirroring inherited from core; stroke width and line joins the brand's own, within the core's range (S51) |
| Icon colour roles | Core (D-46) | As endorsed | Names inherited from core; values inherited from palette | As endorsed |

### 6.8 Components
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Basic: buttons, fields, selection, rows, surfaces, messages, layers, navigation | Core | As endorsed | Inherited from core (L25) | Behaviour and accessibility inherited from core; styling the brand's own (S39) |
| Industry: amount field, ratio, price state, donut, gain and loss | Core; finance pack planned (C2) | As endorsed | Inherited from pack (L21, L31) | Behaviour and accessibility inherited from pack; styling the brand's own (S39) |
| Variant choice, for example the bar variant | App | As endorsed | Defined in app, among the core's variants and layout patterns, within what its pack allows (S50) | Defined in app, among the core's variants as its brand styles them (S39) |

### 6.9 Charts
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Kinds | Core and pack (D-75) | As endorsed | Inherited from core and pack (L25) | As endorsed |
| States and highlight | Core (D-79 to D-82) | As endorsed (S52) | Inherited from core; highlight colours generated from the palette's data colours | As endorsed |
| Styling: line weights, bar corners, gridlines | Core | As endorsed (S52) | Inherited from core | The brand's own, as its components' (S39, S52) |
| Axes and number formats | App (D-78) | As endorsed | Axes defined in app; formats inherited from market, chosen while the app runs (section 4) | As endorsed |
| Brand mark slot | Filled by the brand | As endorsed | Slot inherited from core; mark defined in brand, held outside the system (L15) | As endorsed |

### 6.10 Language and content
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Language and script coverage | Core, 28 languages (D-50) | As endorsed | Defined in core; an app's share inherited from market (L31, L32); a brand in reserve covers all (L26) | As endorsed |
| Right-to-left and text length | Core (rules 15, 16) | As endorsed | Inherited from core (L25) | As endorsed |
| Wording | App (rule 13) | As endorsed | Defined in app; the endorsement mark's phrases come from the group brand team, as the pack picks them (S42) | Defined in app, the group's ownership disclosure included (S42) |
| Market laws | The app's own spec | As endorsed | Inherited from market, through the app's plan (L31, L32) | As endorsed |

### 6.11 Rules and checks
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| System rules 1 to 16 | Core; rule 5 to the pack | As endorsed | Inherited from core (L25); rule 5 inherited from pack (L16) | As endorsed |
| WCAG 2.2 AA | Core (D-49) | As endorsed | Inherited from core | As endorsed |
| Contrast checks | Core and packs (D-98) | As endorsed | Defined in core; run for every pack and brand palette in both themes, brands in reserve included (L37, L19) | As endorsed |
| Model and lock checks | None | As endorsed | Defined in core: each pack's model read (L52); a change to a locked value refused (L51) | Defined in core: the pack's model read (L52); nothing locked (S38) |
| Endorsement slot checks | None | As endorsed | Defined in core: contrast pairs, minimum size, clear space (L53, S54); the mark present on the About screen (S53) | Not used (S42) |

### 6.12 Outside the system
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Logo, illustration, photography, marketing | The brand team (intent.md section 5) | As endorsed | Defined by the brand's subsidiary, outside the system (L23) | As endorsed |
| Endorsement mark: artwork and phrases | None | As endorsed | Supplied by the group brand team, outside the system (S42, section 7.8) | Never shown (S42) |
| Endorsement mark: slot | None | As endorsed | Slot defined in core (L53, S54); the About screen always, by the core minimum (S53); the pack names its other places and the forms allowed in each, the brand picks a form for each place (S42) | Never shown (S42) |

### 6.13 Delivery
| Part | Today | Branded house | Endorsed | House of brands |
|---|---|---|---|---|
| Releases | One tag for everything (D-97) | As endorsed | Defined in core: one release holds every pack and brand (L19); an app inherits from core, its pack, its brand and its markets (L31) | As endorsed |

## 7. Teams and roles
Accepted 2026-12-05 (S33). One standing team, the core team; every other role is a part-time duty held by someone who already works in a subsidiary or an enterprise function. Each role below gives its purpose, what it does, what it decides and what it does not, who holds it, its time, and who it works with.
Each role also has a **mental model**: guidance for the people who hold it, added 2026-12-05 at the owner's request. It is a way of thinking, not a rule: a picture of the role, the questions to ask before deciding, the habit to resist, and the conflict it is most likely to meet, with how to settle it. Where it and a rule seem to differ, the rule wins.
What S33 accepted: the roles, what each does and decides, the council's decision rule, and how a change travels (7.6). Added after S33 by the agent, for the owner's review: the yearly rotation of a disputed seat (7.1), the core team's growth (7.2), each role's time, and the mental models with their potential conflicts.

### 7.1 The council
(S32, L45)
- **Purpose:** owns the core; settles what every industry and brand shares.
- **Members:** the core team's lead, who chairs it, and one member per industry, who is also that industry's pack owner (7.3). An industry's subsidiaries choose their member together; if they cannot agree, the seat rotates among them each year. A new industry adds one seat (L48).
- **Decides:** every core change: the sets (typefaces with their script fonts, corner styles, motion sets), type sizes, components, core icons, the rules and the accessibility standard, a new market or script, the enterprise's palette (S20), as the group brand team proposes it (S43); each industry's brand model (S37); the core minimum of locked signatures and each pack's locked extras (S38); where each branded-house or endorsed pack's mark appears (S42); the date by which an industry's apps take a change of its model (S46); once a year, whether each branded-house or endorsed industry's brands still read as one family, whether each house-of-brands brand still stands apart, and any fix (S47, S55); MAJOR releases; disputes between packs.
- **Does not decide:** a pack's or a brand's values (L47), beyond what is locked; an app's own choices.
- **How:** consensus first; failing that, a majority of members; the chair breaks a tie. Change requests are voted on in writing as they come; the council meets once a quarter to review the open requests, the release plan and the checks' findings, and once a year also reviews the families side by side (S47). Until it first meets, this repository's owner approves its decisions on models, locks, the mark's places and the enterprise's colours, each recorded in decisions.md as taken for the council, and the council confirms or reopens each at that meeting (S48).
- **Time:** about half a day a quarter per member, plus votes.
- **Works with:** the core team, which brings each request with its cost, its checks and a recommendation.
- **Mental model: the group's trustees.** You hold the shared ground for every industry, including the ones not yet in the room. A core change touches every brand and every app at once, and stays for years.
  - Ask: would every industry, and one that joins in five years, be glad of this? Can the core team check it once for everyone? Could this live in a pack instead?
  - Resist: voting for your own industry's wish as if it were everyone's. A need only your industry has belongs in your pack.
  - Potential conflict: two industries want opposite things from the core. First ask whether either need fits in its own pack; the rules (contrast, accessibility, never colour alone) are not traded in a vote; failing consensus, the majority decides and the chair breaks a tie, with the reasons recorded in decisions.md.

### 7.2 The core team
(the only standing team; L46)
- **Purpose:** keeps the system working: the only team that edits the repository.
- **Size:** three people to start, growing only with the number of packs: about one person per three packs beyond the first two.
- **Lead designer** (the council's chair): owns the core's look and its sets; turns change requests into intent files and spec changes; reviews every pack's and brand's values against the rules and against its industry's model (S36), judging at each change whether a branded-house or endorsed family still reads as one (S47); plans releases; chairs the council and breaks its ties.
- **Design engineer:** owns the token files, the checks (the model and lock checks among them, L51, L52), the generators and outputs (CSS, Android, icons), the release workflow and pinned versions; works with Claude Code under CLAUDE.md; answers app developers' questions on applying a release.
- **Accessibility and localisation specialist:** owns the accessibility standard and the contrast pairs; keeps each market's languages, scripts and law current with the market contacts (7.5); pairs each typeface in the set with its script fonts (L26, L41), including those house-of-brands brands propose (S39), and checks every brand in every market's scripts; owns the endorsement slot's accessibility rules and checks the group brand team's phrases in every language (S42, L53); clears the spec's **[UNVERIFIED]** marks.
- **Decides:** how a change is built and checked; whether a pack's or a brand's request passes the checks; the release's content within what the council and owners approved.
- **Does not decide:** core changes alone (the council does); a pack's or a brand's values (their owners do).
- **Time:** full time.
- **Works with:** everyone; it is the single route into the repository.
- **Mental model, the team: the workshop that serves every brand.** You make what others decide, and you make it safe. Every request is a customer's; the checks are your promise that nothing breaks when an app raises its pin.
  - Potential conflict: every request is urgent to whoever raised it, and the team is the only route in (L46). Keep one open queue everyone can see; the council sets its order each quarter, and a request that fails the checks waits for its owner, not the team.
- **Lead designer: the editor.** Like an editor of a shared house style, you keep the voice whole while many authors write in it.
  - Ask: does this fit the system's grain, or bend it for one case? Which layer does it belong to (L43)? What will it cost each app that raises its pin?
  - Resist: designing every brand yourself. Your job is the sets and the rules; the brands' choices are their stewards'.
  - Potential conflict: you recommend changes to the council and also chair it and break its ties. On a tie over your own recommendation, say so, record both sides in decisions.md, and let any member ask for the vote again at the next meeting.
- **Design engineer: the toolmaker.** The token files are the product; outputs, checks and releases are the tools that deliver it unchanged to every platform.
  - Ask: is it checked by a machine, or only by a person? Does it keep the version promise (MAJOR, MINOR, PATCH)? Could an app apply it from the release alone?
  - Resist: one-off fixes made by hand. If it happened once, write the check that catches it next time.
  - Potential conflict: an app asks for a fix on the old release it pins, or a design change would rename an output an app builds on. Old releases get no fixes (intent.md section 4, Removals); a rename is a MAJOR release with a deprecation first (D-54). The version rules settle it, not the urgency.
- **Accessibility and localisation specialist: the reader's advocate.** Somewhere a reader with low vision, a screen reader, or a language you do not read meets every screen built on this system.
  - Ask: does it pass in both themes, in every market's scripts, at the largest text size, mirrored? Who confirmed this fact, and when? Is anything still marked **[UNVERIFIED]**?
  - Resist: "it looks fine to me". Measure it, or ask the market contact.
  - Potential conflict: a brand steward's colour fails contrast, or a pack owner's default typeface lacks a good pairing for a script. The rules are not negotiable (spec.md rules 6 and 14); offer the nearest value that passes, and let the steward or owner choose among them.

### 7.3 Pack owner
(one per industry; L48)
- **Purpose:** speaks for one industry; keeps its pack fitting all its brands.
- **Who:** the industry's council member, chosen by the industry's subsidiaries (7.1), with a named backup from another subsidiary in the same industry where there is one.
- **Decides:** the pack's palette values (inherited or its own, S21), outside what is locked (S38); the defaults it names (typeface, corner style, motion set) and its narrowed sets of each (S30, S31, S45); in a branded-house or endorsed industry, its density mode (S49) and its narrowed component variants and layout patterns (S50); its industry components, icons and rules (for example rule 5 in finance); whether a pack icon is admitted (spec.md 5.1); in a branded-house or endorsed industry, the mark forms allowed in each of its places, and its phrases, from those the group brand team approves (S42).
- **Proposes, for the council:** the industry's brand model (S37); the pack's locked extras (S38); where its endorsement mark appears (S42).
- **Does not decide:** anything in the core; another pack; a brand's own values.
- **Time:** a few hours a month, more while a pack is first built.
- **Works with:** the brand stewards of its industry's brands, whose needs it gathers; the core team, which makes its changes.
- **Mental model: the curator of an industry.** You set the table for every brand in your industry, including your competitors' within the group (L3). Defaults are a gift; narrowing is a promise.
  - Ask: is this what the industry needs, or what my own subsidiary wants? Would every brand in the pack be well served by this default? Should this go up to the core instead?
  - Resist: narrowing the typeface set or naming defaults to fit one brand. A brand can choose for itself (L44).
  - Potential conflict: you come from one of the industry's subsidiaries, and decide for the others too (L3). When a pack decision favours your own subsidiary's brands, ask your backup, from another subsidiary, to review it first; if the subsidiaries lose trust, the seat rotates (7.1).

### 7.4 Brand steward
(one per subsidiary, for all its brands)
- **Purpose:** keeps the subsidiary's brands right in the system.
- **Who:** named by the subsidiary from its existing brand team; the person who already decides the brand (L23).
- **Decides:** its brands' palette values (S22), outside what is locked (S38); each brand's typeface choice within what its pack allows (L44); whether a brand keeps its pack's defaults; in a branded-house or endorsed industry, its brand's endorsement mark form for each place (S42); in a house of brands, its brands' corners, motion, shadow, spacing and component styling, icon stroke and line joins, and chart styling, and a typeface to propose to the council (S39, S51, S52); a new brand's entry, including one held in reserve (S12), before the first app that needs it is built (L30).
- **Does not decide:** the pack's defaults or the core's sets; any app's own choices.
- **Time:** a few hours a quarter, more when a brand is added.
- **Works with:** its pack owner; the core team, which checks each brand in both themes and in every market's scripts.
- **Mental model: the brand's voice inside the system.** You bring the brand's character, and you bring it through the system's choices: its palette, its typeface from the set, its pack's defaults. The rules are what let your brand sit safely in any market.
  - Ask: is this the brand's identity, or one campaign's wish? Does every colour still pass in both themes? Will an app planned next year find the brand ready (L30)?
  - Resist: asking for a component, a font or a shape only your brand would have. The brand's difference lives in its values, not in new parts. (In a house of brands, corners, motion and styling are your brand's own (S39); a font still joins the core's set for every brand, and a component still comes from the core.)
  - Potential conflict: the brand's own guidelines, made for print or marketing, name a colour that fails contrast on screen or a typeface the core does not hold (S24). On screen the system's rules win; a typeface the brand needs is a request to the council to add it to the core's set, for every brand.

### 7.5 Market contact
(one per market)
- **Purpose:** confirms the market's facts the system relies on.
- **Who:** a named person from the enterprise's existing legal or localisation function; no new team.
- **Does:** confirms once a year, and whenever a law changes, the market's accessibility law and standard and its official languages and scripts; answers the specialist's questions.
- **Decides:** nothing in the system; their confirmation is evidence for the council.
- **Time:** a few hours a year.
- **Works with:** the accessibility and localisation specialist.
- **Mental model: the field reporter.** You report what is true in your market today, with its source, so that the system never rests on memory.
  - Ask: what is the law's current text, and which standard does it name? Has a language or script changed in official use? What changes within the next year?
  - Resist: guessing. "I don't know yet, I'll find out by …" is a good answer.
  - Potential conflict: two sources disagree (an EU rule and a member state's, a law and its draft revision), or a cautious reading delays an app's launch. Report both with their sources; the specialist records them, and the stricter one applies until the council decides (section 4: an app meets the strictest law among its markets).

### 7.6 How a change travels
(L46, L47)

| Change | Raised by | Made and checked by | Approved by | Council |
|---|---|---|---|---|
| A brand's palette values, its typeface choice | Brand steward | Core team | Brand steward | No |
| A pack's palette, defaults, narrowed set, components, icons | Pack owner | Core team | Pack owner | No |
| The core: sets, rules, components, a new typeface, market or script | Anyone, through the core team | Core team | Council | Yes |
| An industry's brand model (S37) | Pack owner | Core team | Council | Yes |
| The core minimum (S38) | Anyone, through the core team | Core team | Council | Yes |
| A pack's locked extras (S38) | Pack owner | Core team | Council | Yes |
| Where a branded-house or endorsed pack's mark appears; its forms and phrases (S42) | Pack owner | Core team | Council for the places; pack owner for the forms and phrases | Places only |
| A brand's endorsement mark form (S42) | Brand steward | Core team | Brand steward | No |
| A house-of-brands brand's corners, motion, shadow, spacing, styling, icon stroke, chart styling (S39, S51, S52) | Brand steward | Core team | Brand steward | No |
| A pack's density mode, narrowed variants and layout patterns (S49, S50) | Pack owner | Core team | Pack owner | No |
| The date for an industry's change of model (S46) | Pack owner, with the model change | Core team | Council | Yes |
| A typeface a house-of-brands brand needs (S39) | Brand steward | Core team | Council | Yes |
| The enterprise's colours (S43) | Group brand team | Core team | Council | Yes |
| The mark's artwork and approved phrases (S42) | Group brand team | Core team (the slot's checks) | Group brand team | No |
| An app's own choices | The app's team | The app | The app | No |

Apps are not a role in the system: each app's team applies its pin, records its own choices in the app, and raises change requests like anyone else.

### 7.7 What keeps it light
- One standing team; every other role is a part-time duty in a team that already exists.
- The pack owner and the council member are one person.
- Most changes (brand and pack values) never reach the council; the core team's checks keep them safe. An industry's model, the locked signatures and the mark's places do reach it (S37, S38, S42), and change rarely.
- Contributors never learn the repository; CLAUDE.md and the checks stay in one place.
- Later, if the core team becomes the bottleneck: pack owners may open pull requests for their own folders, guarded by GitHub's per-folder review rules (CODEOWNERS). Not now.

### 7.8 Group brand team
(S44, added 2026-12-10)
- **Purpose:** speaks for the group's own identity, which every branded-house and endorsed brand shows and the core's colours carry.
- **Who:** the enterprise's existing brand function; no new team. It is not a brand steward: a steward speaks for one subsidiary's brands (7.4), this team for the group.
- **Does:** supplies and owns the endorsement mark's symbol and logo; approves a few phrases for it in each language; proposes the enterprise's colours and any change to them (S43).
- **Decides:** nothing in the system; its artwork and phrases stay outside it (S42), and the council approves its colours.
- **Time:** a few hours a quarter, more when the mark or the colours change.
- **Works with:** the pack owners, who pick the forms and phrases their brands may use; the accessibility and localisation specialist, who checks the phrases in every language and the slot's rules; the council.
- **Mental model: the family name.** Every branded-house and endorsed brand carries your name on its door; you decide how the name looks, the system decides how it sits.
  - Ask: does the mark still read at the slot's smallest size, in both themes, in every script? Would each phrase read naturally in its language? Do the group's colours still pass contrast as every brand meets them?
  - Resist: asking for the mark in more places, or larger, than the packs chose. Where it appears is each pack's proposal and the council's decision.
  - Potential conflict: a group campaign wants a new mark or colour now, while apps raise their pins at their own pace (L34). Changes reach products only through a release; plan the change with the core team, and accept that each app takes it when it raises its pin.

## 8. Findings and where they go
Added 2026-12-11, when the spike closed with no open point left (O1 to O39 answered). Each finding goes to one place; nothing here is decided for that place, which takes it through its own stages (CLAUDE.md section 1). Iteration 08 goes to main first, then iteration 09 restates intent.md, then the later change requests (the owner's choices, 2026-12-11).

### 8.1 To iteration 08
Iteration 08 (branch iter-08-core-pack-and-brand; intent/intent-cr-03-core-pack-and-brand.md, accepted 2026-12-05) keeps its nine outcomes, which fit this spike. Its change request is amended, and accepted again, for three points in plan/open-items.md OI-10 and its own text:
- **X1. Whose colours the core holds.** OI-10 gives the core's theme files "a `palette` group of the current brand's raw colors". Here the core's palette values are the enterprise's own colours (S20, S43), which reach products only through packs and brands (L38); a brand's colours sit in its brand layer.
- **X2. Where a brand sits.** OI-10 places a second brand's palette in tokens/brands/<brand>/. Here a brand sits inside its one industry pack, and its values cover the core's roles and its pack's (section 4, L16).
- **X3. intent.md as it stands.** intent-cr-03's open question 2 keeps intent.md as it is; that holds only until iteration 09 restates it (8.2).
- **A question for iteration 08's Plan stage:** are today's colours (the gold, the navy surfaces and the rest) the enterprise's, or the first app's brand's? X1 depends on the answer.
- **For its Design to keep in view, not to build:** the finance pack will need a model before its brand enters (S36, L52); the status colours become part of the locked core minimum (S53, L51); a pack may later narrow corners, motion, variants and layout patterns (S45, S50).

### 8.2 To iteration 09
One change request, intent/intent-cr-04-ten-year-picture.md, restating intent.md from this spike; it builds nothing and has no tag (the owner's A, 2026-12-11):
- Outcome 1 becomes recognition per model (S41).
- Section 3's "the owner decides every change" and section 4's "central, for now" give way to the council and the roles (S32, S33, section 7), with the owner approving for the council until it first meets (S48).
- "Working means" per model (S55).
- Every intent names its brand as well as its markets (S16, L31).
- The layers nest core, pack, brand, and a brand's values cover its pack's roles (section 4); the three models, what each locks and what a brand defines (S36 to S40, L24).
- OI-10's trigger, "when a second brand is planned", restated for the models.
- A cleaned copy of the comparison of the two reviews goes in with it, as its source.

### 8.3 To later change requests
One change request each, in an order set with the owner after iteration 09; the first two gate brands entering the system:
- Pack models and their check (S36, S37, L52).
- Locks, the core minimum and the lock check (S38, S53, L51).
- The endorsement slot and its checks (S42, S54, L53).
- A spacing scale in the core, which no open item holds yet, then density modes (S49).
- A pack's narrowing of corners, motion, variants and layout patterns (S45, S50).
- A house-of-brands brand's icon stroke and chart styling (S51, S52).
- spec.md rule 3 as a set of typefaces, each with its script fonts (S24, S25, L26); decisions.md D-53 and D-74 widened (section 4).
