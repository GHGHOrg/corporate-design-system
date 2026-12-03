# intent.md: the Corporate Design System

Status: accepted by the owner 2026-12-03. Deepened the same day by an interview (brand, industries, languages, accessibility, markets, delivery, contributors, removals, reach, success signals); each answer is recorded where it applies.
Written 2026-12-03, after the fact: the system already exists (v1.0.0, decisions.md D-01 to D-48) and so does spec/spec.md v1. This is a one-time exception the owner chose. The intent records why the repository exists and what it must achieve, so that spec.md and every later change request can be checked against it. From now on the order is the playbook's: a change starts as an intent file (intent/intent-cr-NN-short-name.md), then spec.md, then plan/plan.md (CLAUDE.md section 1).
Sources: decisions.md D-01, D-02, D-06, D-09, D-21, D-22, D-48; spec/spec.md v1; README.md; CLAUDE.md.

## 1. Problem
- **The brand fragments.** A multinational selling to consumers in several industries and countries builds many apps, often by different teams at different times. Without a shared system, each app picks its own colors, type, icons and behaviour, and customers meet a different company in each product, industry and country (D-01, D-06, D-09).
- **Every launch pays again for the basics.** Each new app, market or industry redesigns, rebuilds and rechecks the same buttons, fields and colors, and each team repeats the same contrast and usability checks. Launches are slower and dearer than they need to be.
- **Each market adds legal exposure.** The EU, North America, Singapore and Japan each have their own accessibility law and languages. When every app meets them on its own, gaps are found late, by customers or regulators, and are fixed app by app.
- **What is designed is not what ships.** When design tools and app code each hold their own copy of the values, they drift, and the difference is found only after release (D-01, D-02).
- **The system has outgrown its first home.** It was first built inside one app's repository (D-21). Serving several apps, it cannot live in any one of them: a change there would be that app's change, and the other apps could not choose when to take it (D-48).

## 2. Outcome
**Business context.** The company is a multinational that sells to consumers in several industries, finance first and retail next. It sells in the EU, North America, Singapore and Japan at the same time, in each market's official languages, through apps on phones, tablets, desktop and the web. It has one brand today, and may add more. Every app it builds must look, behave and feel like the same company, meet each market's law, and reach the market without redesigning the basics.

**The expected structure.** One repository holds one core and one pack per industry, each released together under one version tag. Each app takes the core, only the packs and fonts it needs, in the form for its platform:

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

**What the business gets:**
1. **One recognisable brand across every product.** Customers meet the same colors, type, icons and behaviour in every app, industry and country. A second brand can be added as its own set of values, without rebuilding the system or the apps (section 4, Brands).
2. **Faster, cheaper launches.** A new app, market or industry starts from the shared core and only the industry packs it needs, instead of designing the basics again. Each industry's needs live in its own pack, so the core stays lean and one industry's rules never constrain another's (section 4, Industries).
3. **Ready for every market and language from launch.** The system covers every official language of the four markets from launch: Latin, Greek, Cyrillic, Japanese, Simplified Chinese and Tamil scripts. Layouts allow for longer text and for right-to-left. Each app carries only the fonts its own languages need, so no app pays for languages it does not sell in (section 4, Languages).
4. **Lower legal and reputational risk.** Every app can meet the accessibility law of each market it sells in, measured against one standard an audit can check. The fonts and icons ship with their licence notices, unchanged from their sources (section 4, Accessibility and Licences).
5. **Quality protected before release.** Automatic checks run on every change: the token files, the fonts and the icons, each against its own record (open question 5). Until the font and icon checks exist, those two are checked by hand.
6. **Change under control, at each app's pace.** One source of truth, the token files in the standard DTCG format (D-02, D-22). Every change starts here as a reviewed request; no app changes the system in its own copy (D-48). Each app pins a release and moves up when it is ready; the version number tells it the cost (nothing, a look to check, or build work), and anything removed is announced a release ahead (section 4, Removals).
7. **No drift between apps.** The rules are written once, in spec.md, with the reason for each in decisions.md. The values come ready to use for each platform, so every app reads them the same way and no app keeps its own copy (section 4, Platform-neutral).
8. **Ready for the design team's tools.** Figma, the coming primary design tool, can be brought in at any time without renaming or restructuring the system (section 4, Design tool).
9. **Adoption without engineering help.** README.md lets designers and app owners who do not read code apply the system to an app.

**Done means:** an app applies a release using only this repository's files and README; each release's version number matches what changed; the checks pass on main and on every tag.

**Working means** (the owner's A, 2026-12-03), reviewed at each release, with no numbers or dashboards yet:
1. Every app is on the latest MAJOR, or moving to it.
2. No app holds its own values: every value comes from the ready-to-use tokens; each app's review checks it.
3. Every app passes the accessibility standard spec.md names.
4. Every change request is answered: accepted as an intent file, or declined with a reason.

## 3. Users
- **The owner:** decides every change, approves each stage, pushes, merges and makes tags.
- **People who apply the system to an app,** new or existing; designers and app owners who may not read code (README.md's readers).
- **App developers:** take the ready-to-use tokens for their platform (the core and their packs), build the app's components from spec.md, bundle the fonts and icons, and raise the app's pinned tag.
- **The apps themselves:** each pins a tag and only reads it. The first app is named in decisions.md D-09.
- **The working agent, Claude Code:** writes the files and runs the checks under CLAUDE.md.

## 4. Constraints
- **Format:** W3C design tokens, DTCG 2025.10; colors as srgb objects, never plain hex strings; light and dark hold the same tokens of the same types (spec.md 4.1; D-04).
- **Platform-neutral:** the system is for apps on any platform: phones, tablets, desktop and the web (open question 2). The repository delivers the spec, the token files and the assets, plus the tokens ready to use on each platform, per layer (the core and each pack): for example CSS custom properties for the web and a theme file for Android, generated here from the token files and checked against them (the owner's B, 2026-12-03). No components: each app builds its own from the spec. spec.md section 8 puts all platform code out of scope; a later change request narrows that to components.
- **Design tool:** Figma will be the primary design tool and may arrive at any time (the owner, 2026-12-03). Until the change request that brings it, every change keeps the system ready for it: token names, groups, types and the light and dark modes stay in a shape Figma's variables, modes, text styles and effect styles can take without a rename, and so do the core, the packs and a later brand's values. How, and how it is checked, is the spec's choice. Checked in Figma's own pages on 2026-12-03, for that change request: variables are Color, Number, String, Boolean, Timing and Easing (the last two for Figma Motion, in open beta); extended collections, Figma's way to several brands, need the Education (K-12), Government or Enterprise plan, while decisions.md D-20 chose Professional (at most 10 modes per collection); native variable import and export tied to DTCG was announced for November 2025, **[UNVERIFIED]** whether it is live and reads this repository's DTCG 2025.10 files.
- **Reach:** the system covers app screens only, and completely (the owner's A, 2026-12-03). In Figma's terms, its libraries would be Foundations (color variables in Light and Dark modes, number variables, timing and easing variables for motion, text and effect styles), Icons, Core components, and one library per pack; this split is common practice, not Figma's own rule. Motion (speed, easing, reduced motion) belongs to the core; general chart rules to the core and each industry's charts to its pack; image frames to the packs that need them.
- **Brands:** the system serves one brand today, with room for more (the owner's C, 2026-12-03). A second brand must come as a set of brand values under the same role tokens, never as a rename of a role token. Color tokens are named by role (`page`, `card`, `error`), not by color; the exceptions today are `gold` and `on-gold`, listed for a rename by a later change request (a MAJOR release). Until a second brand is planned, nothing else changes.
- **Industries:** a shared core plus one pack per industry (the owner's A, 2026-12-03). The core holds what every industry needs: color roles, type, shape, spacing, icons, fonts, the basic components (buttons, fields, selection controls, rows, cards, layers, navigation) and the rules every app keeps. Each pack holds its industry's own components, tokens and rules, and binds only its own components; a pack never overrides a core rule. An app takes the core and only the packs it needs. Finance is the first pack (gain and loss figures, price state, the amount field, ratio, the donut and `slice-cash`, spec.md C2); retail follows when a retail app needs it (for example a sale price and a stock line). spec.md v1 has no packs, and its rule 5 (green and red mean gain and loss only) is a finance rule in the core: a later change request moves it and the finance tokens into the finance pack (a MAJOR release, since tokens are renamed).
- **Languages:** at launch the system covers every official language of its markets (open question 6): the scripts Latin, Greek, Cyrillic, Japanese, Simplified Chinese and Tamil (the owner's B, 2026-12-03; first answered C, Latin only, then changed once the markets were known). The language list per market is from memory, **[UNVERIFIED]**; the spec confirms it. Checked 2026-12-03 from each font file's character map: all eight Asap files cover Latin (Basic, Latin-1, Extended-A, part of Extended-B and Extended Additional) and 16 currency signs; no Greek alphabet (4 signs only), and no Cyrillic, Japanese, Chinese or Tamil. So each of the five other scripts needs a font paired with Asap, with its licence, its files recorded and checked as Asap's are, and its own type settings where needed; the change request that adds them also settles how rule 3 (never a system font) reads for them. The system holds every script's font; each app bundles only the fonts its own languages need, and a web app loads a script's font only when a page uses it. Every component allows for longer text (30 to 40% longer than English) and works mirrored for right-to-left, though no market needs right-to-left today.
- **Accessibility:** people with disabilities can use every app built on the system, in both themes and on every platform. The apps must meet the accessibility law of each market they sell in. spec.md names one standard an audit can check, chosen to satisfy those laws, and keeps to it; which standard is the spec's choice, by change request (the owner's A, 2026-12-03).
- **Markets:** every intent, this repository's and each app's, names the markets it serves, so its spec can name the standards and laws that apply there. The system serves the markets of all the apps built on it (open question 6).
- **App-neutral:** the system gives no wording and records no app's own choices; those stay in the app (spec.md rule 13 and section 8).
- **Sources kept unchanged:** the Lucide icons as their pinned release ships them; the Asap files byte for byte, each checked against fonts.json (spec.md sections 5 and 6).
- **Licences:** SIL OFL 1.1 for the fonts; ISC, plus MIT for the Feather icons; each notice ships with every app.
- **Versions:** vMAJOR.MINOR.PATCH, as D-48 and CLAUDE.md section 4 define them.
- **Removals:** deprecate before removing (the owner's A, 2026-12-03). A token, icon or font to be renamed or removed first stays in at least one MINOR release, marked deprecated with its replacement; only a later MAJOR removes it, so an app can move across while its build still works. Every tag has release notes: what changed and what an app must do. No fixed pace: a release ships when it is ready; old versions get no fixes, so apps move up to get them. How tokens are marked (for example DTCG's `$deprecated`, **[UNVERIFIED]** in 2025.10) and how the checks treat it is the spec's choice.
- **Public repository:** everything here can be read by anyone. No secrets, no app's private data.
- **Checks:** Node's built-in modules and test runner only; no packages (CLAUDE.md section 8).
- **How work is done:** the AI-Native SDLC playbook and CLAUDE.md. Only the owner pushes, merges and tags.
- **Who contributes:** central, for now (the owner's A, 2026-12-03). Only the owner, working with Claude Code, changes the system; app teams ask (open question 4). Revisit when a second team builds an app on the system, or when a pack's industry is one the owner does not know well.

## 5. Not in scope
- An app's own choices: its bar variant, its extra icons, its formats, its wording, its screens.
- Component libraries: code for the components themselves, on any platform. Each app builds its components from spec.md and the ready-to-use tokens (section 4, Platform-neutral).
- Illustrations, the logo, photography and marketing (pages, email): the brand team's, not this system's (section 4, Reach).
- The Figma set itself, until the change request that brings Figma in (open question 1). The groundwork for it is in scope (section 4, Design tool).

## 6. Open questions
1. **Figma.** D-01, D-02 and D-04 make a Figma set that both design tools and code read a goal of the system; spec.md section 8 puts it out of scope, and it does not exist (spec.md C6). Answered 2026-12-03 (the owner's A): a goal for later. It stays out of scope for now (section 5) and becomes its own change request when the owner wants it; spec.md and decisions.md do not change. Updated the same day by the owner: Figma will be the primary design tool and may arrive at any time. The change request that brings it settles which side leads (D-22 covers tokens only); until then the system lays the groundwork (section 4, Design tool).
2. **Platforms.** Sizes are px read as dp and sp, and the rules speak of phones. Answered 2026-12-03 (the owner's C): any platform, phones, tablets, desktop and the web (section 4). spec.md v1 is written for phones (touch targets, the bottom bar, px read as dp, checks on a phone), so it falls short of this intent: a change request must widen it before an app on another platform adopts the system. Until then, a phone app can adopt it as it is.
3. **Further apps.** Is a second app planned? It decides how soon the first app's wording in the token files and icons.json (spec.md section 9, point 2) must go. Answered 2026-12-03 (the owner's B, then B): yes, soon, and it is a web app, in a browser on desktop and phone; its name and date are not given yet. So two change requests come first, in this order: (1) widen spec.md and README.md beyond phones (open question 2): sizes in CSS px, pointer and keyboard use, layouts without a bottom bar; (2) remove the first app's wording from the token files and icons.json.
4. **Who may ask for a change.** README.md invites anyone who applies the system to ask for a change here. Through what route (an issue, a message to the owner), and does the owner alone decide? Answered 2026-12-03 (the owner's C): both routes, a GitHub issue on this repository or a message to the owner. The owner alone decides either way; an accepted request becomes an intent file. README.md says how in a later change request.
5. **Outcome 5's gap.** Icons and fonts are checked by hand only. Should automatic checks for them be an outcome, or stay as they are? Answered 2026-12-03 (the owner's A): an outcome, for both (outcome 5). A later change request decides how: the fonts against fonts.json, nothing fetched; the icons against expected hashes stored first (for example in icons.json), so CI does not download the Lucide release on each run.
6. **Markets.** Which countries or regions do the apps built on the system sell in, today and planned (section 4, Markets)? Answered 2026-12-03 (the owner's C): the EU, North America, Singapore and Japan, all at the same time.
