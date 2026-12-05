# Spike: the ten-year picture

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

S1 to S4 were the owner's opening statements; S5 to S8 the owner's answers, 2026-12-05, to the agent's first open points 3, 4, 5 and 8; S9 to S11 the owner's answer to open point O3 (section 5), S12 to O7 and S13 to O1, the same day. S1's "one or more subsidiaries may operate in a single industry" is read as several subsidiaries sharing one industry (L3).

## 3. Constraints
Stated: the owner said it. Derived: it follows from what was said.

| # | Constraint | Basis |
|---|---|---|
| L1 | The enterprise has more than one subsidiary. | Stated, S1 |
| L2 | Across its subsidiaries, the enterprise operates in more than one industry. | Stated, S1 |
| L3 | One industry may be served by one subsidiary or by several. | Stated, S1 |
| L4 | Every product belongs to an industry. | Stated, S2 |
| L5 | Every product is offered by exactly one subsidiary. | Stated, S2, S3, S5 |
| L6 | A subsidiary offers none, one or several products. | Stated, S2, S6 |
| L7 | Every product is offered in at least one market. | Stated, S3 |
| L8 | Every product belongs to exactly one brand. | Stated, S4, S7 |
| L9 | Brands are designated by someone with authority, not chosen by whoever builds the product. | Stated, S4 |
| L10 | A subsidiary's markets are those of its products; one with no product is in none. Its industry is its own (S13), whether or not it offers a product. (Revised 2026-12-05: its industries were those of its products.) | Derived, L5 to L7; S13 |
| L11 | A product's markets are independent of its industry and its brand; no statement ties a market to either. (Revised 2026-12-05: brand and industry are no longer independent, L16.) | Derived, no statement links them |
| L12 | The product is the one thing with an industry, markets and a brand, so it is the unit that applies the system: an app or a web site. | Derived, L4, L7, L8 |
| L13 | A product is one app in all its markets. | Stated, S8 |
| L14 | A product shows the same brand in every market. | Derived, L8 and L13 |
| L15 | Every brand is owned and decided by exactly one subsidiary. | Stated, S9 |
| L16 | Every brand belongs to exactly one industry. | Stated, S10 |
| L17 | A brand covers none, one or several products. | Stated, S11, S12 |
| L18 | A subsidiary may hold several brands, all in its one industry; an industry may hold several brands, from one subsidiary or several. | Derived, L3, L15, L16, S13 |
| L19 | A brand's markets are those of its products, so one brand may be in several markets, and one with no product is in none. | Derived, L7, L17 |
| L20 | A product's subsidiary is its brand's subsidiary. | Derived, L5, L8, L15, reading "a subsidiary offers a product" as "the product belongs to the subsidiary" |
| L21 | A product's industry is its brand's industry, so every product belongs to exactly one industry. | Derived, L4, L8, L16, by the same reading as L20 |
| L22 | A subsidiary's brands and products are all in its industry. | Derived, S13, L15, L20, L21 |
| L23 | A subsidiary designates its brands: it creates them and assigns each of its products to one of them. The enterprise has no stated role over brands. | Derived, S4, S9, L9, L20 |
| L24 | A brand may change colours, typeface, corner shape and motion feel, for the core's roles and its own pack's only. | Stated, S14; L16 |
| L25 | Layout, components, icons and the rules are the same for every brand. | Stated, S14 |
| L26 | A brand's typeface holds Latin and sits beside the system's script fonts, or the brand brings its own font for every script; a brand in reserve must cover every market's scripts either way. | Derived, S14, L19 |

**The five dimensions.** An example, not the group's real names: each box sits inside exactly one larger box; the markets sit outside, and each app is offered in one or more of them.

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
- A subsidiary owns and decides none or more brands; a brand belongs to exactly one subsidiary (L15, L23). Whether a subsidiary may hold no brand is not stated (O8).
- A brand covers none or more products; a product belongs to exactly one brand (L8, L17).
- A product is offered in one or more markets, as one app (L7, L13); a market may hold none or more products.
- Derived, not drawn: a product's subsidiary and industry are its brand's (L20, L21); a brand's industry is its subsidiary's (L22); a brand's and a subsidiary's markets are those of their products (L10, L19). So the four dimensions above the market form one chain, and the market is the only one that varies freely (L11).

## 4. What the constraints mean for the system
- **A brand is fixed when the app is built** (L8, L14). An app takes one brand's values, as it takes its packs; no switching between brands while it runs.
- **Markets are not fixed when the app is built** (L13). One app carries the fonts and script files for every language of its markets, meets the strictest accessibility law among them (WCAG 2.2 AA, plus 4.1.1 where a market's law names WCAG 2.0 or 2.1; spec.md rule 14), and chooses anything that varies by market at run time, from the reader's locale.
- **A subsidiary has no look of its own** (L5, L6, L10). It is not a layer in the token files. It sits within one pack (L22), which several subsidiaries may share (L3). It matters for who may ask for a change and who owns a pack (intent.md section 4, Who contributes).
- **A brand sits inside one industry pack** (L16, with intent.md's one pack per industry). The layers nest: core, then a pack, then one of that pack's brands. A brand's values cover the core's roles and its own pack's roles, never another pack's; several brands share one pack (L18). This differs from intent.md section 2's diagram, where brand values sit above the core and apply to every pack, and from D-53, where a brand is a palette under the core's roles only.
- **An app is its brand and its markets** (L13, L21). The brand fixes the industry pack and the subsidiary (L20); the markets fix the languages, fonts and laws.
- **Only markets combine freely** (L11): any brand, in any of the markets, in one app.
- **A brand can exist before any app uses it** (L17, L19). Its values may be held and checked here with no app to try them on, and in no market, so the checks cannot lean on an app; a brand in reserve is checked against the core's own rules and every market's languages.
- **Brand values come from the subsidiaries** (L15, L23). Each subsidiary decides its brands; this repository's owner still decides what enters the system (intent.md section 3). With several subsidiaries each bringing brands, intent.md section 4's "central, for now" contributor model meets its revisit trigger (a second team) early.
- **A brand has an owner** (L15): its subsidiary. Who may change a brand's values is a question for the contributor model (intent.md section 4, Who contributes).
- **What a brand is** (L24 to L26): colours, a typeface, a corner shape and a motion feel, per pack; what the group shares is layout, components, icons and rules. Conflicts for the intent file this spike may lead to: spec.md rule 3 (the system's fonts only; a brand's typeface enters the system, or the rule changes); decisions.md D-53 (a brand is a palette only); D-74 (a pack names the motion set; a brand's motion feel overrides it); intent.md section 2, outcome 1 ("the same colors, type, icons and behaviour in every app" becomes the same layout, components, icons, behaviour and rules).

## 5. Open points
Numbered O1 on and never renumbered; an answered point stays, struck out, with its answer.
- ~~O1. Can one subsidiary operate in several industries?~~ Answered 2026-12-05 by the owner: no, exactly one (S13, L22).
- ~~O2. Does a product belong to exactly one industry?~~ Answered 2026-12-05: it follows from O6's answer (L21). A product spanning two industries (a store card) is ruled out.
- ~~O3. Can one brand span subsidiaries, industries or markets?~~ Answered 2026-12-05: S9 to S11 (one subsidiary, one industry); markets, yes (L19).
- ~~O4. Who designates brands: the enterprise, the subsidiary, or a brand team?~~ Answered 2026-12-05 by the owner: the subsidiary that owns them (S9, L23).
- ~~O5. Must a product's subsidiary be its brand's subsidiary?~~ Answered 2026-12-05 by the owner: it follows from L8 (L20). So no subsidiary sells under another's brand.
- ~~O6. Must a product's industry be its brand's industry?~~ Answered 2026-12-05 by the owner: it follows from L8, as O5 does (L21). So choosing the brand chooses the pack.
- ~~O7. Can a brand have no product (one held in reserve)?~~ Answered 2026-12-05 by the owner: yes (S12, L17).
- O8. Can a subsidiary hold no brand? One with a product must hold at least one (L8); one with no product (S6) may or may not. Found while drawing the diagram (section 3).

Held until the owner has shared the rest of the end picture; answered 2026-12-05 by the owner: B (S14, L24 to L26).
- ~~**What a brand may change** [Plan].~~ Updated 2026-12-05 with L15 to L23. What every option now shares: a brand changes the core's roles and its own pack's roles only (L16); its subsidiary decides it, and this repository's owner decides whether it enters (L23); it is fixed when the app is built, so an app carries one brand's values and nothing to switch (L14); a brand in reserve has no market yet, so it must be ready for every market's languages (L19).
  - A, colours only (D-53 as planned, but per pack, L16). The least each subsidiary must hand in and the owner must review; every brand shares Asap, Lucide, shapes and motion. Many subsidiaries' brands told apart by colour alone.
  - B, colours, typeface, corner shape and motion feel. A brand's typeface must hold Latin as Asap does and sit beside the system's script fonts, or bring its own for every script, since a brand in reserve may meet any market (L19); rewrites spec.md rule 3. A brand's motion feel overrides its pack's set (D-74), as an app may today. Widens D-53.
  - C, anything but the shared rules. Each subsidiary nearly runs its own system on the shared skeleton; the most for the owner to review, and the most drift between brands.
  - A conflict for the intent file this spike may lead to: intent.md section 2, outcome 1, promises customers "the same colors, type, icons and behaviour in every app". With brands owned and decided by subsidiaries (L23), what stays the same across the group can no longer be the look; under A it is everything but colour, under B the layout, components, icons and rules, under C the rules only.
  - Leaning B: brands with real character, while the components, icons and rules stay shared and checked once.
