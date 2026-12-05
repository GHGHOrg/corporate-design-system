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

Status: open, started 2026-12-05. Branch spike-ten-year-picture, from main at 3ad0a1f; never merged, its pull request a draft closed unmerged. No iteration number (the owner, 2026-12-05).
Question: how will the current release, v1.1.2, be applied to the group's apps and web sites over the next ten years, and what must the system become for that?
Method: the owner shares the end picture; the agent sets each point against what v1.1.2 delivers and what spec.md v2 plans. Nothing but this note changes on this branch. Its findings end in a new intent file (CLAUDE.md section 1, rule 7), or in nothing.
Inputs: the v1.1.2 release (read on GitHub 2026-12-05); intent/intent.md; spec/spec.md v2; CLAUDE.md.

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
- S9. A brand belongs to exactly one subsidiary: it is owned by that subsidiary, and decided by it (the owner's reading, 2026-12-05, answering O4).
- S10. A brand belongs to exactly one industry.
- S11. A brand can have several products or services.
- S12. A brand may have no product or service (one held in reserve).
- S13. A subsidiary operates in exactly one industry.
- S14. A brand may change its colours, typeface, corner shape and motion feel; layout, components, icons and the rules stay shared (the owner's B, 2026-12-05, answering the held question, section 5).
- S15. A subsidiary that offers no product may hold no brand (the owner's A, 2026-12-05, answering O8).
- S16. Every app or web site must be planned with its target markets and one designated brand, new or predefined (the owner, 2026-12-05).
- S17. An app's target markets may change after it is planned: a market added or dropped later (the owner, 2026-12-05, answering O9).
- S18. An app's brand never changes after it is planned (the owner, 2026-12-05, answering O10).
- S19. A brand never moves to another subsidiary (the owner, 2026-12-05, answering O11).
- S20. The core's palette values are the enterprise's own colours (the owner, 2026-12-05).
- S21. A pack inherits the core's palette values or defines its own, in part or in full (the owner, 2026-12-05).
- S22. A brand inherits its pack's palette values and may redefine any of them (the owner, 2026-12-05).
- S23. The enterprise has no products of its own (the owner's A, 2026-12-05).
- S24. All typefaces and script fonts are defined only in the core; packs, brands and apps inherit them from the core only, and none defines its own (the owner, 2026-12-05).
- S25. The core holds a set of typefaces, each with script fonts paired for every market; a brand chooses its typeface from that set (the owner's A, 2026-12-05). S14's "a brand may change its typeface" reads, with S24, as this choice.
- S26. The card shadow is inherited from the core; packs, brands and apps do not change it (the owner, 2026-12-05, answering O12).
- S27. Type sizes are inherited from the core only: one set for every typeface in the core's set; packs, brands and apps do not change them (the owner, 2026-12-05, answering O13).
- S28. A brand's motion feel is inherited only, from the core or from its pack; a brand defines no motion of its own (the owner, 2026-12-05, answering O14). S14's "a brand may change its motion feel" reads, with this, as that choice.
- S29. A brand's corner shape is inherited only, from the core or from its pack; a brand defines none of its own (the owner, 2026-12-05, answering O15). With S24 and S28, a brand inherits its typeface, corners and motion, and defines only its palette values (S22).
- S30. A pack defines no corner shape or motion of its own; it names them from the core's sets (the owner's A, 2026-12-05, answering O16 b and c).
- S31. A pack may name a default typeface from the core's set, and may narrow the core's set for its brands (the owner, 2026-12-05, answering O16 a).
- S32. The core is owned by a council: one member from each industry, and the enterprise's own team (the owner's C, with the enterprise team added, 2026-12-05).
- S33. The teams and roles of section 7 are accepted as proposed by the agent (the owner, 2026-12-05, answering O17 to O21): one standing team, the core team; the council; pack owners; brand stewards; market contacts.
- S34. A service offered as an app and a web site is one product (the owner, 2026-12-06, answering O22). S8's "one app" reads, with this, as one product however many platforms it is built for.
- S35. Every app and web site of one product pins the same release of the system (the owner, 2026-12-06, answering O23).

S1 to S4 were the owner's opening statements; S5 to S8 the owner's answers, 2026-12-05, to the agent's first open points 3, 4, 5 and 8; S9 to S11 the owner's answer to open point O3 (section 5), S12 to O7 and S13 to O1, the same day; S14 to S33 each name their source. S1's "one or more subsidiaries may operate in a single industry" is read as several subsidiaries sharing one industry (L3).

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
| L23 | A subsidiary designates its brands: it creates them and assigns each of its products to one of them. The enterprise has no stated role over brands. | Derived, S4, S9, L20 |
| L24 | A brand defines only its palette values, for the core's roles and its own pack's; it chooses its typeface within the set its pack allows (L44), and takes its corner shape and motion feel from the core or its pack. (Revised 2026-12-05: typeface, corner shape and motion feel were among what a brand changes, S24, S25, S28, S29; "the core's set" became "the set its pack allows", S31.) | Stated, S14, S22, S25, S28, S29, S31; L16 |
| L25 | Layout, components, icons and the rules are the same for every brand. | Stated, S14 |
| L26 | Every typeface in the core's set holds Latin and comes with script fonts paired for every market's scripts, so any brand, a brand in reserve included, can serve any market. (Revised 2026-12-05: the brand could bring its own fonts, S24.) | Derived, S24, S25, L19 |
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
| L37 | Palette values cascade: core, then the brand's pack, then the brand; each layer inherits from the one above and may redefine (a pack in part or in full, a brand any value). | Stated, S20 to S22; L16 |
| L38 | The core's palette values reach products only through packs and brands; no product uses them directly. | Derived, S20, S23, L5 |
| L39 | The palette's names are the same in every layer; only values are redefined. | Derived, D-53, D-55 rule 5 |
| L40 | The card shadow, its colours included, is the same for every brand, in each theme; a brand's colours (L24) do not reach it. | Stated, S26 |
| L41 | Every typeface in the core's set works at the core's one set of type sizes, so a typeface is admitted to the set only if it does. | Derived, S25, S27 |
| L42 | The core holds a set of corner styles and the motion sets; a pack names one of each as its default and a brand inherits from the core or its pack, so every corner and motion value in use is defined in the core and checked there once. | Derived, S28 to S30 |
| L43 | Of what a brand may vary (colour, typeface, corners, motion), only palette values are defined below the core, in a pack or a brand; typeface, corners and motion are named, chosen or inherited from the core. A pack still defines its industry's own parts: components, icons, rules, colour roles and scales. (Revised 2026-12-05: it read "only palette values are ever defined below the core".) | Derived, S21, S22, S24, S28 to S31; spec.md 4.1 |
| L44 | A brand keeps its pack's default typeface or chooses another from the set its pack allows: the pack's narrowed set, or the core's whole set if the pack narrows none. A pack's default is within its own narrowed set. | Derived, S25, S31 |
| L45 | Every core decision is taken by the council, with every industry and the enterprise's team in it; a new industry adds a member. | Stated, S32; L2 |
| L46 | Only the core team edits the repository; pack owners and brand stewards change their parts by change request, which the core team makes and checks. | Stated, S33 |
| L47 | A brand's or a pack's values are approved by its own steward or owner, with the core team's checks; only core changes go to the council. | Stated, S33 |
| L48 | Adding an industry adds one part-time role (its council member, who is also its pack owner), not a team; the core team grows only as section 7.2 says. (Revised 2026-12-05: it read "adds one person".) | Derived, S33, L45 |
| L49 | Every app and web site of one product shares its brand, its pack and its markets; only the platform differs. | Derived, S34; L8, L13, L21 |
| L50 | A product raises its pin on all its platforms together, so its brand looks the same on each; its slowest platform sets the pace for all. | Derived, S35, L49 |

Removed 2026-12-05, each covered by a later constraint; their numbers are not reused: L4, every product belongs to an industry (by L21); L9, brands are designated by someone with authority (by L23, which names the subsidiary); L14, a product shows the same brand in every market (by L36).

### The five dimensions
An example, not the group's real names: each box sits inside exactly one larger box; the markets sit outside, and each app is offered in one or more of them.

```mermaid
flowchart LR
  subgraph ENT["The enterprise (the MNC)"]
    subgraph IND["Industry: Finance"]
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
    subgraph IND2["Industry: Retail"]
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
- A subsidiary owns and decides none or more brands; a brand belongs to exactly one subsidiary (L15, L23). One with no product may hold no brand (L27).
- A brand covers none or more products; a product belongs to exactly one brand (L8, L17).
- A product is offered in one or more markets, as one app (L7, L13); a market may hold none or more products.
- Derived, not drawn: a product's subsidiary and industry are its brand's (L20, L21); a brand's industry is its subsidiary's (L22); a brand's and a subsidiary's markets are those of their products (L10, L19). So the four dimensions above the market form one chain, and the market is the only one that varies freely (L11).

## 4. What the constraints mean for the system
- **A brand is fixed when the app is planned** (L8, L29, S18, L36; revised 2026-12-05, was "when the app is built"). An app takes one brand's values, as it takes its packs; no switching between brands while it runs.
- **An app's markets are set when it is planned, and change only by a new plan; the reader's market is chosen while the app runs** (L13, L29, L32; revised 2026-12-05, was "Markets are not fixed when the app is built", then "fixed when it is planned"). One app carries the fonts and script files for every language of its markets, meets the strictest accessibility law among them (WCAG 2.2 AA, plus 4.1.1 where a market's law names WCAG 2.0 or 2.1; spec.md rule 14), and chooses anything that varies by market at run time, from the reader's locale.
- **A subsidiary has no look of its own** (L5, L6, L10). It is not a layer in the token files. It sits within one pack (L22), which several subsidiaries may share (L3). It matters for who may ask for a change and who owns a pack (intent.md section 4, Who contributes).
- **A brand sits inside one industry pack** (L16, with intent.md's one pack per industry). The layers nest: core, then a pack, then one of that pack's brands. A brand's values cover the core's roles and its own pack's roles, never another pack's; several brands share one pack (L18). This differs from intent.md section 2's diagram, where brand values sit above the core and apply to every pack, and from the scope of D-53, where a brand's palette serves the core's roles only; here it serves its pack's roles too.
- **An app is its brand and its markets** (L13, L21). The brand fixes the industry pack and the subsidiary (L20); the markets fix the languages, fonts and laws.
- **A product spans platforms** (S34, L49). Its Android app and its web site are one product: one brand, one pack, one set of markets, each built from the same system's outputs for its platform (CSS, Android), and all pinned to one release (S35). A product therefore moves up a release on every platform at once (L50), so every release must carry working outputs for every platform it supports.
- **Only markets combine freely** (L11): any brand, in any of the markets, in one app.
- **A brand can exist before any app uses it** (L17, L19). Its values may be held and checked here with no app to try them on, and in no market, so the checks cannot lean on an app; a brand in reserve is checked against the core's own rules and every market's languages.
- **Brand values come from the subsidiaries** (L15, L23). Each subsidiary decides its brands; its brand steward approves their values once the core team's checks pass (L47, section 7.4). With several subsidiaries each bringing brands, intent.md section 4's "central, for now" contributor model meets its revisit trigger (a second team) early; the council and section 7 replace it (S32, S33). (Revised 2026-12-05: it said this repository's owner decides what enters.)
- **The core has a council, not one owner** (S32, L45). This replaces intent.md section 4's "central, for now" (only the owner, with Claude Code, changes the system) and section 3's "the owner decides every change". The enterprise's own colours (S20) sit with a council where the enterprise's team is one member among the industries.
- **A brand has an owner** (L15): its subsidiary, which names a brand steward to change and approve the brand's values (L47, section 7.4).
- **An app's plan says everything it takes from the system** (L31). From its brand and its markets alone follow its pack, its brand's values, its fonts and script files, and the laws it meets. A new brand (L30) must enter the system before the app that needs it is built. This matches intent.md section 4, Markets ("every intent, this repository's and each app's, names the markets it serves") and adds the brand to it.
- **Over an app's life, markets move and the brand stays** (L32 to L36). Its brand, subsidiary and pack never change. Adding a market is the app's planned change: it takes that market's fonts and script files, and meets its law. A rebrand is a new app, never a switch in place; a brand's own look changes through the system's releases, at each app's pace.
- **What a brand is** (L24 to L26): its own palette values, per pack, a typeface chosen from the core's set, and a corner shape and motion feel taken from the core or its pack (S28, S29); what the group shares is layout, components, icons and rules. Conflicts for the intent file this spike may lead to: spec.md rule 3 (the system's fonts only) stands, but grows from one typeface, Asap, to a set, each with its own script fonts (S24, S25), and section 6's script fonts, chosen to sit beside Asap, are paired again for each new typeface; decisions.md D-53 (a brand is a palette only) nearly holds again in content: a brand defines only its palette values, and chooses or inherits everything else (S29); its scope widens to the pack's roles (above); D-74 (a pack names the motion set) widens: a brand takes its pack's set or one of the core's, and defines none (S28); intent.md section 2, outcome 1 ("the same colors, type, icons and behaviour in every app" becomes the same layout, components, icons, behaviour and rules).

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

Held until the owner has shared the rest of the end picture; answered 2026-12-05 by the owner: B (S14, L24 to L26).
Superseded in part, and kept as the record of the question: what a brand may do with type, corners and motion by S24 to S31 (it chooses or inherits, never defines), and who approves a brand by S32, S33 (its brand steward, L47, not this repository's owner).
- ~~**What a brand may change** [Plan].~~ Updated 2026-12-05 with L15 to L23. What every option now shares: a brand changes the core's roles and its own pack's roles only (L16); its subsidiary decides it, and this repository's owner decides whether it enters (L23); it is fixed when the app is built, so an app carries one brand's values and nothing to switch (L36); a brand in reserve has no market yet, so it must be ready for every market's languages (L19).
  - A, colours only (D-53 as planned, but per pack, L16). The least each subsidiary must hand in and the owner must review; every brand shares Asap, Lucide, shapes and motion. Many subsidiaries' brands told apart by colour alone.
  - B, colours, typeface, corner shape and motion feel. A brand's typeface must hold Latin as Asap does and sit beside the system's script fonts, or bring its own for every script, since a brand in reserve may meet any market (L19); rewrites spec.md rule 3. A brand's motion feel overrides its pack's set (D-74), as an app may today. Widens D-53.
  - C, anything but the shared rules. Each subsidiary nearly runs its own system on the shared skeleton; the most for the owner to review, and the most drift between brands.
  - A conflict for the intent file this spike may lead to: intent.md section 2, outcome 1, promises customers "the same colors, type, icons and behaviour in every app". With brands owned and decided by subsidiaries (L23), what stays the same across the group can no longer be the look; under A it is everything but colour, under B the layout, components, icons and rules, under C the rules only.
  - Leaning B: brands with real character, while the components, icons and rules stay shared and checked once.

## 6. The system's elements: defined or inherited
Each element in two levels, where v1.1.2 and spec.md v2 put it today, and where this spike's constraints put it. Read from one app under one brand: "defined in X" means layer X sets it; "inherited from X" means the brand and the app take it unchanged from X. The layers: core, pack, brand, market, app.

### 6.1 Colour
| Part | Today | From this spike |
|---|---|---|
| Palette | Brand tier, planned (D-53) | Names inherited from core (L39). Values defined in core, the enterprise's colours (S20); inherited from core or defined in pack, per pack (S21); inherited from pack, redefinable in brand (S22, L37) |
| Surface, text, action and control roles | Core | Names inherited from core; values inherited from palette |
| Navigation roles | Core | Names inherited from core; values inherited from palette |
| Data colours and highlights | Core | Names inherited from core; values inherited from palette; highlights generated from them (D-82) |
| Industry colours: gain, loss, cash | Core; finance pack planned (OI-4) | Names inherited from pack (L16, L21); values inherited from palette |
| Sequential and diverging scales | Pack (D-81) | Defined in pack; values redefinable in brand (L24) |
| Light and dark | Every layer (D-04) | Rule inherited from core (L25); both themes in every layer that defines values |

### 6.2 Type
| Part | Today | From this spike |
|---|---|---|
| Typefaces | Core (rule 3) | Defined in core, as a set (S24, S25); the pack may name a default and narrow the set (S31); the brand keeps the default or chooses within what its pack allows (L44) |
| Script fonts | Core, per script (D-67, D-99) | Defined in core, paired with each typeface in the set (S24, L26); inherited from core with the brand's typeface; which ones, inherited from market (L31) |
| Type styles: sizes, weights | Core | Inherited from core, one set for every typeface (S27, L41) |
| Line heights per script | tokens/scripts/ (D-101) | Inherited from core; which ones, inherited from market (L31) |
| Type rules: tabular digits, palt, line breaking | Core (D-12, D-70, D-71) | Inherited from core (L25) |

### 6.3 Shape
| Part | Today | From this spike |
|---|---|---|
| Corners | Core | Defined in core, as a set of styles (L42); the pack names a default (S30); inherited by the brand from core or its pack (S29) |
| Outline widths | Core | Inherited from core |

### 6.4 Space and layout
| Part | Today | From this spike |
|---|---|---|
| Spacing | Core | Inherited from core (L25) |
| Window widths, columns, rail | Core, planned (D-60 to D-62) | Inherited from core (L25) |
| Component sizes | Core; finance's to the pack | Inherited from core, or from pack for industry components (L25) |

### 6.5 Elevation and states
| Part | Today | From this spike |
|---|---|---|
| Card shadow | Core, per theme (D-08) | Inherited from core, its colours included (S26, L40) |
| Opacities | Core | Inherited from core (L25) |
| Focus ring, hover | Core, planned (D-63) | Widths inherited from core; colours inherited from palette |

### 6.6 Motion
| Part | Today | From this spike |
|---|---|---|
| Durations and easings | Seven sets, planned (D-72, D-73) | Defined in core only; never in a pack or a brand (S28, S30) |
| Which set is used | The pack names it (D-74) | Inherited by the brand from core or from its pack (S28) |
| Reduced motion | Core rule | Inherited from core (L25) |

### 6.7 Icons
| Part | Today | From this spike |
|---|---|---|
| Core icons | Core | Inherited from core (L25) |
| Industry icons | Pack (D-85) | Inherited from pack (L16, L25) |
| An app's own icons | App | Defined in app |
| Size, stroke, mirroring | Core (D-83, D-86) | Inherited from core (L25) |
| Icon colour roles | Core (D-46) | Names inherited from core; values inherited from palette |

### 6.8 Components
| Part | Today | From this spike |
|---|---|---|
| Basic: buttons, fields, selection, rows, surfaces, messages, layers, navigation | Core | Inherited from core (L25) |
| Industry: amount field, ratio, price state, donut, gain and loss | Core; finance pack planned (C2) | Inherited from pack (L21, L31) |
| Variant choice, for example the bar variant | App | Defined in app, among the variants inherited from core (L25) |

### 6.9 Charts
| Part | Today | From this spike |
|---|---|---|
| Kinds | Core and pack (D-75) | Inherited from core and pack (L25) |
| States and highlight | Core (D-79 to D-82) | Inherited from core; highlight colours generated from the palette's data colours |
| Axes and number formats | App (D-78) | Axes defined in app; formats inherited from market, chosen while the app runs (section 4) |
| Brand mark slot | Filled by the brand | Slot inherited from core; mark defined in brand, held outside the system (L15) |

### 6.10 Language and content
| Part | Today | From this spike |
|---|---|---|
| Language and script coverage | Core, 28 languages (D-50) | Defined in core; an app's share inherited from market (L31, L32); a brand in reserve covers all (L26) |
| Right-to-left and text length | Core (rules 15, 16) | Inherited from core (L25) |
| Wording | App (rule 13) | Defined in app |
| Market laws | The app's own spec | Inherited from market, through the app's plan (L31, L32) |

### 6.11 Rules and checks
| Part | Today | From this spike |
|---|---|---|
| System rules 1 to 16 | Core; rule 5 to the pack | Inherited from core (L25); rule 5 inherited from pack (L16) |
| WCAG 2.2 AA | Core (D-49) | Inherited from core |
| Contrast checks | Core and packs (D-98) | Defined in core; run for every pack and brand palette in both themes, brands in reserve included (L37, L19) |

### 6.12 Outside the system
| Part | Today | From this spike |
|---|---|---|
| Logo, illustration, photography, marketing | The brand team (intent.md section 5) | Defined by the brand's subsidiary, outside the system (L23) |

### 6.13 Delivery
| Part | Today | From this spike |
|---|---|---|
| Releases | One tag for everything (D-97) | Defined in core: one release holds every pack and brand (L19); an app inherits from core, its pack, its brand and its markets (L31) |

## 7. Teams and roles
Accepted 2026-12-05 (S33). One standing team, the core team; every other role is a part-time duty held by someone who already works in a subsidiary or an enterprise function. Each role below gives its purpose, what it does, what it decides and what it does not, who holds it, its time, and who it works with.
Each role also has a **mental model**: guidance for the people who hold it, added 2026-12-05 at the owner's request. It is a way of thinking, not a rule: a picture of the role, the questions to ask before deciding, the habit to resist, and the conflict it is most likely to meet, with how to settle it. Where it and a rule seem to differ, the rule wins.
What S33 accepted: the roles, what each does and decides, the council's decision rule, and how a change travels (7.6). Added after S33 by the agent, for the owner's review: the yearly rotation of a disputed seat (7.1), the core team's growth (7.2), each role's time, and the mental models with their potential conflicts.

### 7.1 The council
(S32, L45)
- **Purpose:** owns the core; settles what every industry and brand shares.
- **Members:** the core team's lead, who chairs it, and one member per industry, who is also that industry's pack owner (7.3). An industry's subsidiaries choose their member together; if they cannot agree, the seat rotates among them each year. A new industry adds one seat (L48).
- **Decides:** every core change: the sets (typefaces with their script fonts, corner styles, motion sets), type sizes, components, core icons, the rules and the accessibility standard, a new market or script, the enterprise's palette (S20); MAJOR releases; disputes between packs.
- **Does not decide:** a pack's or a brand's values (L47); an app's own choices.
- **How:** consensus first; failing that, a majority of members; the chair breaks a tie. Change requests are voted on in writing as they come; the council meets once a quarter to review the open requests, the release plan and the checks' findings.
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
- **Lead designer** (the council's chair): owns the core's look and its sets; turns change requests into intent files and spec changes; reviews every pack's and brand's values against the rules; plans releases; chairs the council and breaks its ties.
- **Design engineer:** owns the token files, the checks, the generators and outputs (CSS, Android, icons), the release workflow and pinned versions; works with Claude Code under CLAUDE.md; answers app developers' questions on applying a release.
- **Accessibility and localisation specialist:** owns the accessibility standard and the contrast pairs; keeps each market's languages, scripts and law current with the market contacts (7.5); pairs each typeface in the set with its script fonts (L26, L41) and checks every brand in every market's scripts; clears the spec's **[UNVERIFIED]** marks.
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
- **Decides:** the pack's palette values (inherited or its own, S21); the defaults it names (typeface, corner style, motion set) and its narrowed typeface set (S30, S31); its industry components, icons and rules (for example rule 5 in finance); whether a pack icon is admitted (spec.md 5.1).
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
- **Decides:** its brands' palette values (S22); each brand's typeface choice within what its pack allows (L44); whether a brand keeps its pack's defaults; a new brand's entry, including one held in reserve (S12), before the first app that needs it is built (L30).
- **Does not decide:** the pack's defaults or the core's sets; any app's own choices.
- **Time:** a few hours a quarter, more when a brand is added.
- **Works with:** its pack owner; the core team, which checks each brand in both themes and in every market's scripts.
- **Mental model: the brand's voice inside the system.** You bring the brand's character, and you bring it through the system's choices: its palette, its typeface from the set, its pack's defaults. The rules are what let your brand sit safely in any market.
  - Ask: is this the brand's identity, or one campaign's wish? Does every colour still pass in both themes? Will an app planned next year find the brand ready (L30)?
  - Resist: asking for a component, a font or a shape only your brand would have. The brand's difference lives in its values, not in new parts.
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
| An app's own choices | The app's team | The app | The app | No |

Apps are not a role in the system: each app's team applies its pin, records its own choices in the app, and raises change requests like anyone else.

### 7.7 What keeps it light
- One standing team; every other role is a part-time duty in a team that already exists.
- The pack owner and the council member are one person.
- Most changes (brand and pack values) never reach the council; the core team's checks keep them safe.
- Contributors never learn the repository; CLAUDE.md and the checks stay in one place.
- Later, if the core team becomes the bottleneck: pack owners may open pull requests for their own folders, guarded by GitHub's per-folder review rules (CODEOWNERS). Not now.
