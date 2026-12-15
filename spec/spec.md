# Table of contents

- [1. Summary](#1-summary)
- [2. Concerns and conflicts (read first)](#2-concerns-and-conflicts-read-first)
- [3. System rules](#3-system-rules)
- [4. Tokens](#4-tokens)
  - [4.1 Files and format](#41-files-and-format)
  - [4.2 Color roles](#42-color-roles)
  - [4.3 Type](#43-type)
  - [4.4 Shape, spacing and sizes](#44-shape-spacing-and-sizes)
  - [4.5 Elevation and states](#45-elevation-and-states)
  - [4.6 Motion](#46-motion)
  - [4.7 Outputs and versions](#47-outputs-and-versions)
    - [4.7.1 Web outputs](#471-web-outputs)
    - [4.7.2 Android outputs](#472-android-outputs)
- [5. Icons](#5-icons)
  - [5.1 Icon framework](#51-icon-framework)
- [6. Fonts](#6-fonts)
- [7. Components](#7-components)
  - [7.1 Buttons](#71-buttons)
  - [7.2 Fields](#72-fields)
  - [7.3 Selection controls](#73-selection-controls)
  - [7.4 Rows](#74-rows)
  - [7.5 Surfaces and messages](#75-surfaces-and-messages)
  - [7.6 Layers](#76-layers)
  - [7.7 Navigation](#77-navigation)
  - [7.8 Data display](#78-data-display)
  - [7.9 Charts](#79-charts)
- [8. Out of scope](#8-out-of-scope)
- [9. Open design points](#9-open-design-points)

# spec.md (v2)

Source: intent/intent.md as accepted (79f49b2), and as rewritten by intent/intent-cr-04-ten-year-picture.md (iteration 09), which changes this spec only in its Source line and 4.1; intent/intent-cr-05-pack-models.md (iteration 10) adds the pack models to 4.1; intent/intent-cr-06-generators.md (iteration 11) adds the web outputs to section 3 rule 3, 4.7 and section 6; intent/intent-cr-07-android-and-icons.md (iteration 12) adds Android's and the icons' outputs to 4.7, 5, 5.1 and section 6; intent-cr-04's other effects on this spec (locks, the endorsement slot, a set of typefaces) wait for their own change requests (plan/open-items.md); decisions.md D-01 to D-133; v1.0.0's tokens/, icons/icons.json and fonts/fonts.json. v1 was written 2026-12-02 without an intent file, by the owner's decision, and approved 2026-12-03; v2 aligns it with intent.md in iteration 05 (plan/iterations/05-spec-v2.md), one Design question at a time, approved 2026-12-04 (pull request #6, merged as caf15b1).
Design answers of 2026-12-02, kept: (1) the spec names tokens and their rules, the values stay in the token files; (2) only the system's rules, no app's own choices; (3) README.md becomes a short overview that points here.
Parts not yet in the files are marked "planned", most with their plan/open-items.md step. Nothing in this file has been checked against an app as a whole; single points were read in the first app's code where a decision needed it (D-104, D-105, D-106); no web app exists yet to check the web outputs against. Items marked **[UNVERIFIED]** rest on the records or on memory, not on checks done for this version. The Component Catalog was read against v2 in iteration 06 and redrawn from the token files in iteration 08 (C5); scripts/catalog-check.mjs keeps it level.

## 1. Summary
The Corporate Design System is the shared look of the apps made here (D-09, D-48), on Android and the web (D-59, D-60). It holds color, type, shape, spacing, motion, icons, fonts, components and charts for a light and a dark theme. Its source of truth is the token files (D-02); this spec says what each token and component is for and the rules it follows. Values live in the token files only. Each rule names the decision it comes from.
- **Layers**: a core every app takes; industry packs, of which an app takes only its own (D-52); and brands, each a palette under the same roles (D-53).
- **Reach**: WCAG 2.2 AA (D-49); the 28 official languages of the EU, the United States, Canada, Singapore and Japan, in six scripts, with a font for each (D-50, D-67); layouts ready for right-to-left (D-66).
- **Frameworks**: chart states and highlight (7.9), and icons (5.1), each with a baseline the apps must keep and room for packs and apps to extend.
- **Outputs**: generators and ready-made outputs at every tag, one version for all (4.7).
An app's own choices (which variant it uses, its wording, its screens, its extra icons) are recorded in the app, not here.

## 2. Concerns and conflicts (read first)

| # | Severity | Concern | Handling | Status |
|---|----------|---------|------------------------------------------|--------|
| C1 | Medium | **The tokens carry one app's choices.** `bar.height` and the pill tokens are the icon-and-text bar one app picked (D-37); the text-only and icon-only variants have no tokens. The files' `$description`s name that app and cite its spec, and icons.json's "use" names its screens. | This spec describes all three bar variants (7.7); the missing tokens and the app's wording are removed or added in plan/open-items.md OI-4 (9). | Done in iteration 08: the bar heights are tokens; the files and icons.json name no app |
| C2 | Medium | **Some components serve money screens**: the amount field, ratio, price state, the donut's sizes, gain and loss figures (D-102). | v1 kept them as system components. v2: the finance pack takes `gain`, `loss`, cash's slice and the finance components (D-52, D-76, D-102; plan/open-items.md OI-4); the core keeps each old name, deprecated, until OI-9. | Done in iteration 08 |
| C3 | Medium | **Rules taken from one app's spec become the system's** (section 3, rules 4, 6, 7 and 8). | They change here, by change request. A later change in an app's spec that contradicts one is a conflict settled here. | Approved |
| C4 | Low | **Some sizes exist only in decisions, not as tokens** (for example the slice label threshold of 5%, the small button's 8 free around it, the 3 dp line under a selected tab). | Tokens since iteration 08: `chart.donut-label-threshold`, `button.small-free-space`, `tab.indicator-height` and `tab.indicator-width`, `bar.text-only-height` and `bar.icon-only-height`. | Done in iteration 08 |
| C5 | Low | **The catalog drawing differs in places**: it draws icons from memory under old names, with the first app's wording and old token names (plan/iterations/06-checks-and-hashes.md section 12). | This spec and the token files win; the catalog is a working drawing, not a source. Redrawn in iteration 08 from the token files and icons/, one file with a marked finance pack part; scripts/catalog-check.mjs keeps it level with them. | Done in iteration 08 |
| C6 | Low | **The Figma set does not exist** (D-04, D-21, D-23). | Its groundwork is in scope (D-55: names, collections, modes; Figma notes in 4.3, 4.6, 5.1, 7.9); the set itself waits for the change request that brings Figma in (8). | Approved |
| C7 | Low | **Release.** spec.md and decisions.md change; no token, icon or font does. | PATCH-level by the tag rules (CLAUDE.md section 4), with no tag of its own: it rides with the next tag. Apps see nothing until the planned steps ship. | Approved |
| C8 | Medium | **The spec runs ahead of the files.** Most of v2 (packs, brands, motion, charts, the icon framework, outputs) is planned, not built. | Each such part says "planned"; plan/open-items.md is restated against v2 at iteration 05's step 11, so every planned part has its Build step and compatibility check. | Open |
| C9 | Medium | **Licences not yet checked for some sources**: Carbon's and eBay's motion values (D-73); Material Symbols (Apache 2.0) and Fluent (D-88). | Each is checked before its Build step (9). | Open |
| C10 | Low | **Facts from memory or forums**, marked **[UNVERIFIED]** where they stand (for example the private-sector accessibility law in some markets). | Each is confirmed when its part is built, or by a look-up asked first. | Open |
| C11 | Medium | **The web's font limits.** Han text takes whichever CJK font comes first: Japanese, unless a zh tag applies where the type style is set. Line heights follow the tag, so untagged Japanese, Chinese or Tamil text gets Latin line heights. Condensed Tamil is drawn at normal width. An ideographic variation sequence may come from the platform's fonts: Glow Sans holds none. | Stated in 4.7, section 6 and D-119; condensed Tamil is plan/open-items.md OI-21; the variation sequences are plan/open-items.md OI-23. | Open |

## 3. System rules
1. **The system owns every color.** No wallpaper or dynamic color; both themes define the whole palette, so every contrast pair can be checked (D-06).
2. **Two themes, the same tokens.** Light and dark hold the same tokens of the same types, in the same order, in the core and in each pack (D-04; the order since iteration 08); scripts/token-check.mjs checks it.
3. **Never a system font.** The system bundles Asap and Asap Condensed (D-11, D-12; section 6). Every script the system covers is drawn in a font the system holds: Asap leads, and each other script's font is chosen to sit beside it (D-51; fonts/scripts/, the files on each release, D-99). Exceptions, where a character may come from the platform's fonts: (1) U+202F, the narrow no-break space, which Asap lacks (D-50); (2) a character outside the scripts the app carries (D-51), and so every character outside the six (D-119), usually in user content such as a name in Arabic or an emoji; on the web the stacks end with `sans-serif` for it (section 6); (3) an ideograph followed by U+E0100–E01EF that the script's system font lacks (an ideographic variation sequence; D-119). The rule governs the font text ends in, not the moment while a font loads (D-116): a web page may show the platform's font until a system font has loaded (`font-display: swap`); `fallback` and `optional` are not used, since either can keep a whole visit in the platform's font, likely with the large CJK files. Han characters on the web (D-119): Japanese and Chinese share them, so Han text takes whichever CJK font comes first in its stack, the Japanese font unless `zh-Hans`, `zh-SG` or `zh-CN` applies where the type style is set; so untagged Han text, and Han text in a zh-tagged element inside Japanese-styled text, is drawn in Japanese forms, still in a system font. A web app serves the fonts from its own site, never from a third-party font service (D-51). A font whose licence reserves its name (today none of the system's sources) is served whole, unchanged or as WOFF with its data untouched; other fonts may be cut down to the characters a page uses (D-100).
4. **Color never carries meaning alone.** A sign, a word or a symbol always goes with it (C3).
5. **Errors are bronze (`error`), never red (D-16); a done heading is never green (D-35).** Their reason is the finance pack's rule below (D-102), kept in the core so an error or a finished step never reads as a loss or a gain.

   **Finance pack rule** (D-102, the finance pack's rule 5): green and red mean gain and loss only, always with the sign. Zero is never colored. A slice is never `finance.color.gain` or `finance.color.loss` colored.
6. **Contrast.** Text at least 4.5:1; large text, control outlines and graphics at least 3:1; in both themes (C3). One accepted exception: the light bar's selected pill (D-10, 7.7). The checked pairs are listed in scripts/contrast-pairs.json and tested by CI on every change (D-98; scripts/contrast-check.mjs); decisions.md's "Contrast check for D-07 and D-08" holds their first measurement.
7. **Touch targets** are at least `space.touch`, whatever the padding (D-15; C3).
8. **Text follows the platform's font size** up to its largest setting. Nothing is cut off; screens scroll instead (C3).
9. **Figures use tabular digits**, so amounts line up in columns (D-12).
10. **One main action per screen** is filled in `main-action` (was `gold`, D-56); every other action is an outline or text button.
11. **Layers are drawn inside the window**: dialogs, menus, pick lists and date pickers sit over `scrim`, never in a separate window (D-18, D-30, D-34).
12. **One rule for everything disabled**: `opacity.disabled` with a solid outline, for anything that cannot be used yet; assistive technology reads it as unavailable and a note line says why (D-29, D-34).
13. **The system gives no wording.** Each app writes its own.
14. **The accessibility standard is WCAG 2.2 level AA** (D-49), in both themes and on every platform; rules 4, 6, 7, 8 and 12 are parts of it, not the whole of it. An app that must claim WCAG 2.0 or 2.1 conformance (for example under Section 508, Ontario's AODA or JIS X 8341-3:2016) also meets 4.1.1 Parsing, which 2.2 removed: valid, well-formed markup.
15. **Text is never cut, in any language** (D-65). No truncation and no "…". Short labels (buttons, chips, tabs, bar and rail names, menu items) wrap to two lines at most and the control grows in height; beyond that the app shortens its own wording. Long text wraps. Components allow up to three times the English length for labels under 10 characters and 40% for long text. Each app tests its screens in a pseudo-locale (Android's en-XA; on the web a generated one) at the largest font size in both themes, and checks the real translations before each language ships.
16. **Layouts are written by start and end, never left and right,** so they mirror for right-to-left (D-66), though no market needs it today. They mirror by Material 3's rules: the rail sits on the leading edge, a row's trailing items stay at its end, directional icons mirror (section 5), numbers keep their own left-to-right order. Each app runs its screens once mirrored (Android's ar-XB pseudo-locale; on the web `dir="rtl"`).

**The markets' standards** (official sources read 2026-12-03; D-49). WCAG 2.2 AA meets each, since content meeting 2.2 meets 2.1 and 2.0 except 4.1.1 (rule 14):

| Market | Standard the law names | Notes |
|---|---|---|
| EU | EN 301 549 v3.2.1 (WCAG 2.1 AA) | v4.1.1 (September 2026) adopts WCAG 2.2; not yet cited in the Official Journal |
| United States | ADA Title II: WCAG 2.1 AA (state and local government); Section 508: WCAG 2.0 AA (federal agencies) | **[UNVERIFIED]** the private-sector law (ADA Title III), which names no technical standard as far as known |
| Canada | CAN/ASC-EN 301 549:2024 (WCAG 2.1 AA; later versions apply automatically); Ontario's AODA: WCAG 2.0 AA | **[UNVERIFIED]** the exact scope of each for private companies |
| Japan | JIS X 8341-3:2016 (= WCAG 2.0) | A revision aligned with WCAG 2.2 in preparation; **[UNVERIFIED]** whether the law binds private companies to it |
| Singapore | Digital Service Standards: WCAG A and AA (government); high-traffic government sites WCAG 2.1 AA by 2030 | **[UNVERIFIED]** a rule for private companies |

Each app's own spec checks the law of its markets (intent.md section 4, Markets).

**The markets' languages** (official sources read 2026-12-03; D-50). The system covers all 28 at launch; each app picks its own launch languages from them:

| Market | Official languages | Scripts |
|---|---|---|
| EU | Bulgarian, Croatian, Czech, Danish, Dutch, English, Estonian, Finnish, French, German, Greek, Hungarian, Irish, Italian, Latvian, Lithuanian, Maltese, Polish, Portuguese, Romanian, Slovak, Slovenian, Spanish, Swedish | Latin; Cyrillic (Bulgarian); Greek |
| United States | English | Latin |
| Canada | English, French | Latin |
| Singapore | English, Malay, Mandarin, Tamil | Latin; Simplified Chinese (**[UNVERIFIED]**, standard practice); Tamil |
| Japan | Japanese (no statute names it; in practice) | Japanese |

Asap covers every letter of the Latin-script languages (D-50), but not U+202F, the narrow no-break space French uses in numbers and before ; : ! ? (section 6). The other five scripts need fonts of their own, named in section 6 (D-67).

## 4. Tokens

### 4.1 Files and format
- tokens/color.light.tokens.json and tokens/color.dark.tokens.json: colors and the card shadow, one file per theme. tokens/base.tokens.json: spacing, radius, sizes, opacity and type, the same in both themes (D-21).
- W3C design tokens, DTCG 2025.10. A color is an object (`colorSpace` "srgb", `components` 0 to 1, a 6-digit `hex` fallback, optional `alpha`); never a plain hex string. Sizes are px, which an app reads one to one: on Android as dp, and sp for type; on the web as CSS px, and for type (font sizes and line heights) as rem, 16 to 1rem (D-59). Line heights never reach an app as fixed px (D-69). So text follows the reader's font setting on both, and layouts let it wrap and scroll (rule 8). Another platform (iOS, a native desktop app) gets its units rule by change request.
- References are `{group.token}`; every reference resolves to a token of the same type. The checks: `node --test "scripts/*.test.mjs"`.
- **Industry packs** (D-52, D-102; the finance pack since iteration 08): one folder per pack under tokens/, holding the same three files as the core (tokens/finance/color.light.tokens.json, color.dark.tokens.json, base.tokens.json). The core's three files keep their paths. A pack's tokens sit under a top group named after it (`finance.color.gain`, `finance.donut.size`), so no name clashes. A pack may refer to core tokens; the core never refers to a pack. The checks run on each pack together with the core. Each pack states its brand model (intent.md section 2, The brand models; D-106; since iteration 10) in a file of its own, `pack.json`, in the pack's folder (tokens/finance/pack.json), never in a `*.tokens.json` file. Its shape is exactly `{"model": "<value>"}`, the value one of `branded-house`, `endorsed` or `house-of-brands`. The checks refuse a pack with no pack.json, a value outside these three, or any other key. The finance pack's model is `endorsed` (D-107, approved by the owner for the council, intent.md section 3). An app takes the core and only its own packs. A pack names its motion set (4.6, D-74). A pack may bring its own sequential or diverging colour scales; the core holds none (7.9, D-81). A pack's icons sit in `icons/<pack>/` (5.1, D-85). Image frames belong to the packs that need them (intent.md section 4, Reach).
- **Brands: two tiers, palette and roles** (D-53, D-102; planned, plan/open-items.md OI-10). Each core theme file holds a `palette` group with the enterprise's own colours under neutral names (`primary-1` to `primary-10`, `action`, tints, `error` (see section 9 point 15), data colors), and every color role in 4.2 is a reference to a palette color in the same file. Today's colours are held as the enterprise's provisionally, until the group brand team proposes the enterprise's colours and the council approves them; they are then confirmed, or move to the first app's brand (D-102). Palette values cascade core, then pack, then brand: a pack may redefine them in part or in full, and a brand any of its pack's, except those later locked (section 9 point 15). The core's palette reaches products only through packs and brands. A brand's palette sits in its brand layer inside its one industry pack, not in a folder of its own, and its values cover the core's roles and its pack's. A role is never renamed for a brand. (From the ten-year spike, PR #16, closed unmerged; recorded in D-102, and carried onto main by intent/intent-cr-04-ten-year-picture.md.)
- **Scripts** (D-68, D-101; scripts/script-check.mjs). tokens/scripts/ holds one file per script (latin, greek, cyrillic, japanese, simplified-chinese, tamil), each with the same `type` token names as base.tokens.json; latin equals base's values. base.tokens.json is unchanged. See 4.3.
- **Motion** (D-72, D-73; planned, plan/open-items.md OI-7). tokens/motion/ holds seven motion sets, one file each, with the same durations and easing curves. See 4.6.
- **Deprecation** (D-54; intent.md section 4, Removals). A token, or a whole group, to be renamed or removed stays for at least one MINOR release with DTCG's `$deprecated` property, as a text naming its replacement and the release that removes it: `"$deprecated": "Use {color.action}. Removed in v2.0.0."`. It keeps its own literal value in its own file, never a reference into a pack; the checks require the replacement to exist with an equal value. Only a MAJOR release removes it. Each tag's release notes list what is deprecated. In Figma, the old variable's description reads "Deprecated: use …" and it is hidden from publishing.
- **Ready for Figma** (D-55; intent.md section 4, Design tool). (1) Each name segment is lowercase words or digits joined by hyphens, digits always their own segment (`primary-10`, never `primary10`). (2) Groups are separated by dots, which Figma's import turns into "/" folders. (3) Names are unique once normalised, since Figma drops the second of two equal names. (4) Each layer's file pair is one Figma collection with its files as modes: Palette (Light, Dark; one mode per brand later), Core roles (Light, Dark), each pack (Light, Dark); base files have one mode. (5) Every mode holds the same names and types. (6) Composite tokens (`type.*`, `shadow.card`) become text and effect styles. (7) Units: px for sizes, s for durations, sRGB for colors. The checks enforce 1, 3 and 5 (scripts/name-check.mjs).

### 4.2 Color roles
Every role below exists in both themes; where a role is drawn in one theme only, its token is fully transparent in the other.

| Tokens | Role and rule | From |
|--------|---------------|------|
| `page`, `card`, `float` | The screen behind the cards; a card; a dialog, menu or date picker. | D-07, D-08 |
| `band`, `on-band` | The title band and its title. In dark, `band` equals `page`, so no band shows. | D-07 |
| `summary`, `on-summary`, `on-summary-muted` | The summary card, its figures, its labels. | D-07 |
| `text`, `text-secondary` | Main text; secondary text (labels, notes, secondary lines). | D-07 |
| `divider` | Lines between rows inside a card. | D-08 |
| `main-action`, `on-main-action` | The one main action on a screen, and its text (rule 10). Were `gold` and `on-gold`, which stay deprecated until a MAJOR release (D-54; plan/open-items.md OI-9). | D-07, D-56 |
| `button-line`, `button-text` | An outline button's line; an outline or text button's text. | D-07 |
| `button-on-summary-line`, `button-on-summary-text` | An outline button placed on the summary card. | D-30 |
| `field-line`, `focus` | A text field's outline; a focused field's outline. | D-17 |
| `chip-on`, `on-chip-on` | A selected chip and its text; the picked day in a date picker. | D-17, D-18 |
| `check`, `on-check` | A checked checkbox or selected radio button, and the check mark. | D-18, D-36 |
| `bar`, `bar-label`, `bar-selected` | The bottom bar; a tab's icon and name; the selected tab's icon and name, bold. | D-07, D-37 |
| `bar-pill`, `bar-line` | The selected tab's pill (light only) and line (dark only). | D-10, D-37 |
| `finance.color.gain`, `finance.color.loss` | Finance pack. A gain or loss figure only, always with its sign (the finance pack rule, section 3). A percentage after a figure takes the figure's color. The core's `gain` and `loss` stay deprecated until a MAJOR release (plan/open-items.md OI-9). | D-07, D-102 |
| `finance.color.gain-on-summary`, `finance.color.loss-on-summary` | Finance pack. Replace `finance.color.gain` and `finance.color.loss` on the summary card only. The core's `gain-on-summary` and `loss-on-summary` stay deprecated until OI-9. | D-07, D-102 |
| `error` | A refused field (its outline, mark and message) and the blocked card; nothing else (rule 5). | D-16, D-27 |
| `press`, `scrim` | The layer over a pressed control; the shade behind a layer (rule 11). | D-17 |
| `data-1` to `data-7` | Chart series and slices, in turn (7.9). At most 7 in one chart. Were `slice-1` to `slice-6` and `slice-cash` (now `data-7`), which stay deprecated until a MAJOR release (D-54; plan/open-items.md OI-9). Cash's slice is the finance pack's `finance.color.cash`, a reference to `data-7`, counted apart from the others, so an item keeps its color whether cash is shown or not. | D-07, D-41, D-76 |
| `data-1-highlight` to `data-7-highlight` | A highlighted series (7.9). Never written by hand: the generator works each out from its data color. | D-82 |
| `slice-label` | A percentage drawn on a slice. | D-38 |
| `icon-action`, `icon-chevron`, `icon-band` | The three icon color roles (section 5). | D-46 |
| `link` | Text links, always underlined as well (rule 4). Was `accent`, which had no role and stays deprecated until a MAJOR release (D-54; plan/open-items.md OI-9). At least 4.5:1 on `page`, `card` and `float` in both themes: today 4.55:1 on light `card` and `float`, so a change to those surfaces is checked against it. | D-57 |

### 4.3 Type
Families: `font.asap` for text and figures; `font.asap-condensed` for small, dense parts. Weights 400, 500 and 700, each with its italic (D-12). Sizes follow the platform's font size (rule 8). The scale is figure-led: the summary card's big figure is the one large thing on a screen (D-13).

**Script groups** (D-68, D-101). Line heights follow Material 3's three script groups: **English-like** (Latin, Greek, Cyrillic), **dense** (Japanese, Simplified Chinese) and **tall** (Tamil).
- English-like keeps today's type tokens. Dense and tall give each text style its own line height, a fixed px value like every size here (D-59), never a ratio: Figma variables hold numbers only.
- One file per script in tokens/scripts/ (latin, greek, cyrillic, japanese, simplified-chinese, tamil), each holding every `type` token with its script's font stacks (Asap first, then the script's font; section 6, D-67) and its group's line heights (D-101). The latin file equals base.tokens.json's values, scripts in one group share their line heights, and checks prove both. base.tokens.json is unchanged, so an app that reads only the three core files sees nothing: a MINOR release.
- In Figma, the six files are the six modes of one Script collection, bound to the text styles (4.1, ready for Figma: the same names and types in every mode).
- A control grows with taller lines, as it does with longer text (rule 15, D-65).
- The values (D-69), px like every size, rounded to even: dense about 1.5 times the size, tall about 1.7 times. Each `type` token takes the line height of its size.

  | Size | English-like (today) | Dense | Tall |
  |---|---|---|---|
  | 12 | 16 | 18 | 20 |
  | 14 | 20 | 22 | 24 |
  | 16 | 24 | 26 | 28 |
  | 22 | 28 | 32 | 36 |
  | 28 | 36 | 40 | 44 |
  | 32 | 40 | 46 | 52 |

- Line heights grow with the reader's text size (rule 8): an app sets them in rem on the web and in sp on Android, never in fixed px. Anything drawn to line up with text is sized from the text as laid out (D-69).

**Proportional kana** (D-70; a rule each app applies). Japanese sets kana and punctuation proportionally (OpenType `palt`) in short display text and at full width in running text.
- On: `type.screen-title`, `type.big-figure`, `type.big-figure-fallback`, `type.section-heading`, `type.button`, `type.label`, `type.column-head`, `type.tab`, and chips.
- Off: `type.body`, `type.small`, `type.note`, `type.message`, `type.day-head`, `type.one-day`.
- Chinese and the other scripts: never.
- A rule, not a token: DTCG's type tokens have no field for font features. On the web `font-feature-settings: "palt"`; on Android `TextStyle.fontFeatureSettings` in Compose. Glow Sans J has `palt`. The Android string is in CSS `font-feature-settings` form (`"palt"`; **[UNVERIFIED]**, confirmed on a device by the first app that sets Japanese); whether Figma's text styles keep it is open (section 9, point 10).

**Line breaking** (D-71; a rule each app applies).
- Japanese and Chinese break by strict rules: no small kana, closing bracket or full stop at a line's start, no opening bracket at its end. On the web `line-break: strict`; on Android 13 (API 33) and later the strict line-break style; before that, the platform's default.
- Short Japanese display text (the "on" styles of Proportional kana above) also wraps by phrase where the platform has it: on the web `word-break: auto-phrase` (with `lang="ja"`); on Android 13 and later the phrase word style. Elsewhere it breaks as usual, which is never an error.
- An app tests strict and phrase breaking together.

| Token | Use |
|-------|-----|
| `type.screen-title` | A screen's title; a dialog's title. |
| `type.big-figure` | The summary card's figure. `type.big-figure-fallback` replaces it where it wraps badly at the largest font (D-13). |
| `type.section-heading` | A heading inside a card or over a block. |
| `type.body` | Body text, row titles and row figures. A transaction-like row's title is body, not heading (D-44). |
| `type.small` | Secondary lines; dense rows and dense fields. |
| `type.button` | A medium button's text. |
| `type.label` | A heading over a group of cards, in `text-secondary` (D-36, D-38). |
| `type.column-head` | A column head over figures, in `text-secondary` (D-38). |
| `type.note` | A field's note line and floating label; an original value (D-33). |
| `type.message` | A refused field's message, in `error` (D-16). |
| `type.day-head` | A date picker's weekday heads (D-18). |
| `type.one-day` | A short change line under a figure; a tag beside a choice (D-36). |
| `type.tab` | Tabs inside a screen and the bottom bar's names; 700 when selected. |

### 4.4 Shape, spacing and sizes
- **Corners**: `radius.default` for cards, buttons and the selected tab's pill; `radius.checkbox` for checkboxes only, so a checkbox never reads as a radio button (D-14, D-18).
- **Spacing**: `space.margin` (screen sides), `space.gap` (between cards), `space.inset` (inside a card and its rows), `space.touch` (rule 7), `card.gap` (between lines inside a card). Tight, so more rows fit (D-15).
- **Window widths** (D-60, D-62): Material 3's five width breakpoints, the same on Android (dp) and the web (CSS px): compact below `breakpoint.medium` (600), medium to `breakpoint.expanded` (840), expanded to `breakpoint.large` (1200), large to `breakpoint.extra-large` (1600), extra-large above. A window, not a device, is measured. Compact height (below 480) counts on Android and, as this system's own rule, on the web. From expanded up, content beside the rail is centred and capped (D-62): up to `layout.max-width` (1040) with up to two columns in expanded and large; up to `layout.max-width-wide` (1600) with up to three columns in extra-large, which every 4K screen reaches. A column is at least `layout.column-min-width` (360) and at most `layout.column-max-width` (516), `space.gap` between; the summary card and full-width items span all columns. A web app uses these breakpoints, not its framework's defaults.
- **Component sizes** are grouped by component: `button.*`, `field.*`, `chip.*`, `checkbox.*`, `radio.*`, `row.*`, `layer.*`, `band.*`, `picker.*`, `chart.*`, `bar.*`, `rail.*`, `tab.*`, `focus.*`, `icon.*`, with `breakpoint.*` and `layout.*` for window widths; the finance pack's under `finance.` (`finance.donut.*`, `finance.field.*`); `donut.*`, deprecated until OI-9 (D-102). Section 7 names each where it is used.

### 4.5 Elevation and states
- **Cards have no border.** `shadow.card`, two layers in each theme, lifts them; rows inside a card keep their dividers (D-08). In dark the shadow barely shows and a card stands off the page only faintly (decisions.md, contrast check note).
- **Focus** (D-63, D-103): one ring for every control, `focus.ring-width` wide, `focus.ring-offset` outside it, following its corners; on keyboard focus only, never removed. In `focus` on page, card and float; in `focus-inverse` on the band, summary card, bar and rail, which is `on-band`'s colour in each theme (D-103). Fields keep their focused outline (7.2). A sticky band or bar never covers a focused control.
- **Hover** (D-63, D-103): the `hover` layer, `press`'s colour at a lower alpha, on pointer devices only; none on a disabled control.
- **Pressed**: the `press` layer over the control (D-17); `press` is a color with its own alpha, per theme. `opacity.pressed` is deprecated in its favour (D-58; plan/open-items.md OI-9).
- **Disabled**: `opacity.disabled` with a solid outline (rule 12). A control that cannot be used yet: it becomes usable once something else is done, and a note line says what.
- **Unavailable item**: `opacity.unavailable` with a dashed outline in `text-secondary` (D-18, D-102). An item in a list that cannot be picked here at all, for example a size that is sold out or a time already booked; nothing the reader does in this place makes it pickable. Not a synonym of disabled. Was `opacity.unavailable-lot`, deprecated until a MAJOR release (plan/open-items.md OI-9).

### 4.6 Motion
Planned, plan/open-items.md OI-7 (D-72, D-73, D-74).
- **Tokens**: `duration.short`, `duration.medium` and `duration.long` (DTCG `duration`, in s, the unit Figma's import takes; D-54), and `easing.standard`, `easing.enter` and `easing.exit` (DTCG `cubicBezier`). Short is for leaving and small changes in place, medium for entering, long for large changes of layout; enter for what appears, exit for what leaves, standard for the rest. `duration.loop` (D-80) times repeating motion, such as a chart's loading shimmer (7.9): 5 × the set's `duration.long` (brisk 1.5, steady 2.0, crisp 1.665, calm 2.0, soft 2.5, fluid 2.5, expressive 3.5), with `easing.standard`.
- **Sets** (D-73): seven, each a file in tokens/motion/ (`brisk.tokens.json` and so on) with the same seven tokens, and each a mode of Figma's Motion collection. The default is **brisk**. An app that reads only the three core files sees nothing: a MINOR release.

  | Set | short · medium · long (s) | standard · enter · exit |
  |---|---|---|
  | brisk (default) | 0.1 · 0.2 · 0.3 | (0.2, 0, 0, 1) · (0.05, 0.7, 0.1, 1) · (0.3, 0, 0.8, 0.15) |
  | steady | 0.11 · 0.24 · 0.4 | (0.2, 0, 0.38, 0.9) · (0, 0, 0.38, 0.9) · (0.2, 0, 1, 0.9) |
  | crisp | 0.167 · 0.25 · 0.333 | (0.3, 0, 0, 1) · (0, 0, 0, 1) · (1, 0, 1, 1) |
  | calm | 0.15 · 0.25 · 0.4 | as brisk |
  | soft | 0.167 · 0.333 · 0.5 | (0.3, 0, 0, 1) · (0, 0, 0.7, 1) · (0.3, 0, 1, 1) |
  | fluid | 0.25 · 0.35 · 0.5 | (0.25, 0.1, 0.25, 1) · (0.2, 0.8, 0.3, 1) · (0.4, 0, 0.8, 0.4) |
  | expressive | 0.24 · 0.4 · 0.7 | (0.4, 0.14, 0.3, 1) · (0, 0, 0.3, 1) · (0.4, 0.14, 1, 1) |

- **Who chooses** (D-74): an industry pack names its set; with no pack, or none named, brisk. An app may override its pack's set, recorded in the app with its reason (CLAUDE.md section 3). `expressive` is for named moments only (onboarding, a launch); everyday components stay on the chosen set.
- **Android**: components play the set's durations and curves as timed animations, so Android and the web move alike.
- **Checks**: every moving component is checked in every set, and once with reduced motion.
- **Reduced motion**: when the reader asks for less motion (`prefers-reduced-motion` on the web, the system's animation setting on Android), non-essential motion is off or jumps to its end state. Essential motion stays, without movement where it can: a running step still shows that it runs, its loader standing still (D-35).

### 4.7 Outputs and versions
The web outputs are built at every tag since iteration 11 (intent/intent-cr-06-generators.md; D-96, D-97, D-108 to D-121; scripts/web-tokens.mjs, scripts/web-fonts.mjs, .github/workflows/release.yml). Android's and the icons' are designed in iteration 12 (intent/intent-cr-07-android-and-icons.md; D-122 to D-133), built at every tag from v1.5.0, and proven by an Android build before that tag (D-133).
- **What ships**: the source files (tokens, icons, fonts), the generators (the highlight generator, 7.9; the Figma set's script, D-23; one per output), and ready-made outputs, built by CI at every tag and attached to the release, never committed:
  - web: CSS custom properties and JSON for code, and an @font-face stylesheet per script (section 6);
  - Android: XML resources, one zip per layer (4.7.2);
  - icons: SVG for the web (4.7.1) and Android vector drawables (4.7.2), under their system names (5, 5.1).
- Each output format has its own tests. An app may use the outputs or run the generators itself; the first app keeps its own Kotlin generator until it chooses to switch.
- **Versions** (CLAUDE.md section 4): source and outputs share one tag. MAJOR when an existing output's names or structure change, even with no token changed; MINOR for a new output format or field; PATCH for a generator fix that leaves every output byte-identical. CI rebuilds each tag's outputs and checks them against the release.
- **Release file names** (D-113, D-124): each output file on the release is named `corp-<layer>[-<part>].<ext>`. The layer is `core` or a pack's name: one word, no hyphens, none of the reserved words `core`, `light`, `dark`, `base`, `type`, `fonts`, `android`, `icon` (the last two since D-124). A script's name (as in tokens/scripts/) always comes last, so it may hold hyphens. No two release assets share a name: the web outputs, the zips, the SVGs, the fonts and the licences together.
- **Deprecated tokens** (D-115): a name that has appeared in a released output stays in it, marked deprecated, until the MAJOR release that removes it; a name deprecated before it ever appeared in an output is left out. Today's 22 (plan/open-items.md OI-9) are left out of the web outputs, and out of Android's (D-125).
- **Icons** (D-122 to D-124; section 5): SVGs for the web (4.7.1), drawables in the Android zips (4.7.2), and Lucide's licence flat on the release as `LICENSE-lucide.txt`. The six icons leaving the core (D-98) are in no core output (D-123).

#### 4.7.1 Web outputs
- **Files** (D-113):
  - `corp-<layer>.css`: the layer's tokens, both themes (`corp-core.css`, `corp-finance.css`).
  - `corp-<layer>-light.json`, `corp-<layer>-dark.json`, `corp-<layer>-base.json`: one file per theme, and base. A new theme later is a new file (MINOR).
  - `corp-core-type-<script>.css` and `.json`: Japanese, Simplified Chinese and Tamil only (below).
  - `corp-core-fonts-<typeface>-<script>.css` and `.json`: the font sheets, today `asap` with latin, greek, cyrillic, japanese, simplified-chinese and tamil (section 6).
  - `corp-<layer>-icon-<name>.svg` (`corp-core-icon-move-up.svg`): each icon's source file byte for byte as git stores it, renamed only (D-122, D-124; section 5).
- **CSS names** (D-109): every variable is `--corp-` plus the token's name with dots as hyphens (`finance.color.gain` is `--corp-finance-color-gain`). JSON keys and file names don't carry the prefix. The Component Catalog uses the same names; its own variables are `--catalog-…`.
- **Themes in the CSS** (D-110): light on `:root, [data-corp-theme="light"]`; dark on `[data-corp-theme="dark"]` and, inside `@media (prefers-color-scheme: dark)`, on `:root:not([data-corp-theme="light"])`, so the attribute always beats the system setting. The selectors aren't tied to `:root`, so a section of a page can take its own theme. Each theme block sets `color-scheme`. Values the same in both themes (spacing, sizes, line heights) are written once, in a plain `:root` block, never in a theme block.
- **Values** (D-111, D-112): every reference is resolved to its value, so each file stands alone and depends on no other file's selectors or loading order; the links between tokens are seen in the token files. Colors, in CSS and JSON, are `rgba(R, G, B, A)` with commas: R, G and B from the token's hex, A its exact alpha, or 1.
- **Units in the CSS** (D-59, 4.1; D-112): `type.*.size` and `type.*.line-height` in `rem`, every other dimension in `px`, as in the JSON, so text follows the browser's font-size setting (section 3, rule 8); the type outputs' line heights (Japanese, Simplified Chinese, Tamil) are in `rem` too. A rem value is the px value ÷ 16, written as the exact decimal with no trailing zeros (a whole px value always ends within four places: 13 px is `0.8125rem`, 24 px is `1.5rem`); a test checks that rem × 16 equals the token's px exactly, in the CSS and in the JSON. Line heights are lengths, not unitless ratios, so each type style's size and line height are applied together: an element given one style's size with another's line height, or inheriting a line height across a change of size, is spaced wrong.
- **The JSON** (D-112): each file is `{"tokens": {…}}`, a flat map from each token's dotted name to an object `{"value": …}`, so a field can be added later to a file or an entry as MINOR.
  - Dimensions are `{"value": n, "unit": "px"}`, except `type.*.size` and `type.*.line-height`: `{"value": n, "unit": "rem"}`, the px value ÷ 16 (always an exact eighth today). A future type property gets its own rule. Numbers and weights are bare numbers.
  - `shadow.card` is a list of layers, each with DTCG's part names (`color`, `offsetX`, `offsetY`, `blur`, `spread`), its color rgba and its lengths px dimension objects; it sits in the theme files, as in the token files. Layers keep the token file's order, the first painted on top as in CSS `box-shadow`, so code drawing its own shadow draws them last to first.
  - The font sheets' JSON (D-120, D-121): `{"tokens": {…}, "faces": […], "licence": "<file>"}`. `tokens` holds the family tokens with the fonts' real names: in the latin sheet's JSON the combined stacks, in the Chinese sheet's the Chinese-first order, in the others none. `faces` lists each face's real family, release file, style, weight and width; `licence` names the licence file.
- **Families** (D-114, D-120): the layer outputs carry no family tokens; families come only from the font sheets (section 6), so no variable has two sources. The sheets carry the script files' 16 family tokens: `--corp-font-text` and `--corp-font-condensed`, the combined text and condensed stacks, and the 14 `--corp-type-<style>-family`, each equal to the stack its token points to. base's `font.asap` and `font.asap-condensed` are in no web output.
- **Type outputs** (D-108): only Japanese, Simplified Chinese and Tamil, carrying line heights only, under the core's names, scoped by `:lang()`: `ja`; `zh-Hans`, `zh-SG`, `zh-CN`; `ta`. Each rule is written `:root:lang(x), :lang(x)`. Chinese tagged any other way, such as plain `zh`, gets no Chinese styles. Latin, Greek and Cyrillic differ from base only in their families, so they have no type output. Line heights follow the tag (web outputs only): an app that knows the language tags the element that carries the type style, or a container around it; a tag on an element inside a styled block doesn't change its line heights, because of inheritance. So untagged Japanese, Chinese or Tamil text in Latin-styled text gets Latin line heights; its font is still right (section 6).

#### 4.7.2 Android outputs
- **Files** (D-124 to D-133): `corp-<layer>-android.zip`, one per layer (`corp-core-android.zip`, `corp-finance-android.zip`), each holding a ready `res/` tree and, at the zip's root beside it, Lucide's licence (`res/…` and `LICENSE-lucide.txt`), so `res/` holds only resources and an app copies it whole, the licence beside it. A `.txt` at `res/`'s top built without error (the Android Gradle Plugin 9.4.1, compileSdk 37; iteration 12, step 8); a file inside a resource folder, and other plugin versions, were not tested. Each folder holds one file per layer, `corp_<layer>.xml` (`values/corp_core.xml`, `values/corp_finance.xml`), so two layers' trees copy into one `res/` without a clash; the drawables are one file each. The `res/` tree:
  - `values/`: the light colours, and the dimens, numbers and weights, none of which differs by theme; `values-night/`: the dark colours only; `values-ja/`, `values-b+zh+Hans/` and `values-ta/`: the script line heights only, under the core's names (D-108's shape); `drawable/`: the icons (section 5).
- **Names** (D-122, D-127): `corp_` plus the token's name with each `.` and `-` turned into `_` (`R.color.corp_color_link`, `R.dimen.corp_space_touch`, `R.color.corp_finance_color_gain`); a drawable is `corp_ic_<name>`, a pack's `corp_<layer>_ic_<name>`. A test refuses two outputs of one name across every layer and file.
- **Forms**: a colour is `<color>#AARRGGBB</color>`, RRGGBB from the token's hex and AA = round(alpha × 255), halves up (0.5 is `80`, 0.05 is `0D`; D-131); a dimension is `<dimen>` in `dp`, `type.*.size` and `type.*.line-height` in `sp` (4.1; D-59, D-69), the number exactly as in the token file; a `fontWeight` is `<integer>`; a `number` is a float item, `<item type="dimen" format="float">` (D-128, D-133); `type.*` is one resource per part, `…_size`, `…_line_height`, `…_weight` (D-130). Every reference is resolved (D-111).
- **Left out**: the 22 deprecated names (D-125); the family tokens (D-126), so until the change request that brings Android fonts an app reads each style's family from base.tokens.json in its pinned release (4 of the 14 styles are condensed: `column-head`, `day-head`, `one-day`, `tab`), and that change request carries the mapping with the fonts; `shadow.card`, which an app reads from the theme files (D-129). Tabular digits (every style but `day-head`) and the tab's 700 when selected are in the token files' descriptions only.
- **Reading** (the Android references read 2026-12-15, D-128, D-130, D-133): an integer with `getInteger()`, in Compose `integerResource()` (`Int`); a colour with `getColor(id, theme)`, in Compose `colorResource()`; a float item with `Resources.getFloat()` or `ResourcesCompat.getFloat()` (androidx.core 1.1.0), never `getDimension()` or `dimensionResource()`; `dimensionResource()` returns `Dp`, and Compose has no resource reader that returns `Float` or `TextUnit`. Proven on a device at iteration 12's step 8 (an emulator at API 37.2; the Android Gradle Plugin 9.4.1; compileSdk 37): the float item's declaration syntax, read as 0.38 by `ResourcesCompat.getFloat()`; `getDimension()` applies the font scale to `sp`, non-linearly at large sizes (16 sp at font scale 2.0 read as 16 × density × 1.75 px); and Compose reads an `sp` resource as `TextUnit` with `with(LocalDensity.current) { resources.getDimension(id).toSp() }`, which gives back 16.sp at font scale 1.0 and 2.0, so the scale is not applied twice. `Resources.getFloat()` is API 29 and later (the SDK's `api-versions.xml`, platform 37.1, read 2026-12-16; Android's reference page shows no level), so below API 29 an app reads a float item with `ResourcesCompat.getFloat()`.
- **Scripts on Android** (D-132): the line heights follow the app's locale, not an element's language. `values-b+zh+Hans/` is read from Android 7.0 (API 24), so before it the Simplified Chinese line heights don't apply. Traditional Chinese gets none, as on the web; plain `zh` differs: on the web it gets none, on Android 7.0 and later the platform infers Hans and it gets the Simplified ones (proven on API 37.2 at iteration 12's step 9; rare there, since the locale picker sets a region or a script). A region-only `zh-CN` or `zh-SG` reaches `values-b+zh+Hans/`, and `zh-TW` or `zh-HK` does not (proven at iteration 12's step 8 on API 37.2; earlier API levels not tested). That Android infers Hant for `zh-TW` and `zh-HK` is not shown, only that they get no Simplified line heights. The line heights were set for Glow Sans J and SC and Noto Sans Tamil; with no Android fonts in the outputs, they apply to the system's font the text is drawn in.
- **The zip's bytes** (D-124): every entry stored (method 0), never deflated; dated 1980-01-01 00:00; sorted by path in byte order; version, flags and attributes fixed; no extra fields, data descriptors, comment or ZIP64; a CRC-32 per entry. Two runs give the same bytes, so a tag rebuilds whatever Node runs it.
- **Proof before the tag** (D-133): in the Test stage the owner builds both zips in a real Android project (the first app or a throwaway), proving every form above together; the result is recorded in the iteration file. A wrong form found after publication could be fixed only by a MAJOR (D-97).

## 5. Icons
- **Lucide**, pinned at 1.72.0 (D-19, D-25, D-47). The SVGs in icons/lucide/ are unchanged from that release, with LICENSE-lucide (ISC, plus MIT for the icons from Feather); both notices ship with each app. icons.json lists each icon with its release file name and the name the drawings use; four were renamed in 1.72.0 (chart-pie, ellipsis, circle-exclamation-point, triangle-exclamation-point). Where a drawing and a release file differ, the release file wins (D-47).
- **Sources** (D-88): Lucide first; Material Symbols and Fluent only where Lucide has no icon (5.1). Today's core icons are all Lucide.
- **Stroke** `icon.stroke`, Lucide's own 2 at `icon.size`, scaled with the icon: about 1.67 at `icon.size-small` and 1.33 at `icon.size-dense` (D-24, D-83). Material Symbols and Fluent icons bring their own drawing per size (5.1).
- **Hashes** (D-84): `icons/hashes.json` holds every icon file and licence with its git blob, as fonts.json does; this repository's CI checks them, nothing downloaded (scripts/icon-check.mjs).
- **Sizes**: `icon.size` by default; `icon.size-small` in standard fields' marks, the notice banner and the warning line; `icon.size-dense` in dense fields' marks.
- **Colors** (D-46): `icon-action` for action and field icons; `icon-chevron` for chevrons that only show where a row leads or that open it in place; `icon-band` for icons on the title band. Bar icons take `bar-label` and `bar-selected`.
- **No filled forms**: a selected state shows by color (and the light pill), never by a filled icon (D-19).
- **Icons a component requires**: circle-alert (refused field, blocked card; D-27); triangle-alert (warning line; D-34); info (notice banner; D-33); circle-check (done heading; D-35); check (selected chip, checkbox, finished step); loader-circle (a running step; turning while it runs, standing still under reduced motion; D-35); calendar (date field); chevron-down and chevron-up (pick field, a row that opens in place; D-42); chevron-right (a row that leads elsewhere); chevron-left (back); ellipsis-vertical (a menu); x (closes the dense date picker); eye and eye-off (show, hide); lock (locked); arrow-up and arrow-down (move up, move down; D-36).
- **Mirroring** (D-66, D-86): in the core, chevron-left and chevron-right mirror in right-to-left; no other core icon does (check marks, slashes, the loader and vertical arrows never). A pack's list marks each of its icons.
- An icon a pack needs sits in the pack; an icon only one app needs stays in the app, recorded there (D-85). Icons are added under 5.1.
- **Outputs** (D-122 to D-124; 4.7): each icon of the core and of each pack, as an SVG and as an Android vector drawable.
  - **Names**: the system name is the icon's `meaning` in its meanings.json (`date`, `move-up`); the SVG is `corp-<layer>-icon-<name>.svg`, hyphens kept; the drawable `corp_ic_<name>` in the core and `corp_<layer>_ic_<name>` in a pack, each `-` turned into `_`. No name changes at OI-9, which writes the same system names into icons.json.
  - **The six leaving the core** (D-98, D-123) are in no core output: wallet, briefcase and chart-pie reach apps through the finance pack's outputs. Settings, ellipsis and plus are in no output: until OI-9 an app takes them from the source SVGs in icons/ of its pinned release and converts them itself; after OI-9 they are the app's own (D-85). The generator leaves an icon out by its `leaving` field.
  - **SVGs**: each the source file byte for byte, renamed only, so it keeps Lucide's `currentColor`.
  - **Drawables**: written by a Node converter from the SVGs (not Android Studio's), which turns `path`, `circle`, `rect` (with `rx` and `ry`) and `line`, the four elements today's icons use, into path data, and refuses any other element or attribute, naming the file. The stroke is solid black, tinted by the icon roles (D-46, D-47); `android:autoMirrored` marks exactly the icons that mirror (D-86).
  - **The stroke's guard** (D-83): a test fails any drawable whose `strokeWidth` is not 2, whose viewport is not 24 by 24, whose caps or joins are not round, or which has a fill, naming it.

### 5.1 Icon framework
The check (scripts/icon-check.mjs) and the core's records (icons/meanings.json) since iteration 06; the core list's new fields and system names at OI-9 (D-83 to D-95). One framework for the core and every pack (D-87).

**Tiers** (D-85, D-89, D-93):

| | Core (`icons/`) | Pack (`icons/<pack>/`) | App |
|---|---|---|---|
| Holds | Icons core components require | Icons for the industry's own components and screens, never one the core holds | Icons only that app uses, recorded in the app |
| Admission test | A core component requires it | A pack component or an app in the industry uses it, and the core does not already have it | The app's own |
| Proposes | Anyone, by a change request here | An app team in the industry, by a change request here | The app |
| Approves | The owner | The pack's named owner; a new meaning, the owner | The app |

- **Sources** (D-88): only Lucide, Material Symbols and Fluent UI System Icons, each pinned to a release with its licence shipped. Lucide first; Material Symbols where Lucide has no icon; Fluent only where neither has one; a fallback's reason recorded. No custom drawings, no other sets. Material Symbols reach apps as SVGs from the pinned release, never as a hosted font (rule 3).
- **Admission** (D-89), every tier: (1) real use, a named component or screen needs it now; (2) no icon in its tier or the core has this meaning, or this shape with another meaning; (3) the source order above; (4) the market review below. Then the tier's own test (the table).
- **One meaning, one icon** (D-90): each icon has a `meaning` from one shared word list and a one-line `use` note. One vocabulary covers the core and every pack: an icon means the same wherever it appears, and a meaning has one icon. A pack keeps its own copy of an icon another pack also uses. The first tier to claim a meaning or an icon sets it.
- **Use standard** (D-91): shapes unchanged, as released. Lucide at stroke 2, scaled. Material Symbols Outlined, unfilled, no grade, weight matched to Lucide's line (one value, measured in Build), optical size by size (20 for 16 px). Fluent Regular at its drawn sizes; a missing size takes the next larger drawing, noted. Never filled styles (D-19), edits or combined icons; color only through the icon roles; a badge or dot only as a component.
- **Market review** (D-92): a checklist at admission: gestures; animals and food with cultural weight; religious or national symbols, flags and maps; letters and digits inside an icon; local objects; marks that read differently (○ and × in Japan). An icon that fails is not used; its meaning is shown in words or another icon.
- **Lifecycle** (D-94): every icon has a stable system name after its meaning, used by apps, drawables and Figma, and mapped to the release file, so an upstream rename is MINOR. A set's release is raised deliberately, one set at a time, when a needed icon requires it or at a yearly review; every used icon is hash-compared and visible changes listed in the release notes. An icon is deprecated, naming its replacement and the removing release (as 4.1, D-54), and removed only at a MAJOR release. The first app's `ic_lucide_*` drawable names move to system names at plan/open-items.md OI-9. The outputs carry the system names from their first release (D-122), so OI-9 changes no output.
- **Records** (D-95): each icon's entry holds its system name, source set, release, file, hash, meaning, use, mirror, fallback reason, market review date, approver, the release that added it, and any deprecation. An icon on its way to another tier also names its destination and the open item that moves it (`leaving`, D-98); the check reports it on every run. The core's icons.json keeps its format until OI-9; its new fields sit in a file beside it.
- **Checks** (D-95): CI fails on a hash mismatch, a missing field, a pack icon the core holds, a meaning or icon clash across tiers, a non-Lucide icon without its reason, and a deprecated icon whose replacement does not exist. Review judges real use, near-synonyms and the market checklist.
- **Figma** (D-86, D-90): the Figma set's script (D-23) writes each icon component's description (meaning, use, source, whether it mirrors) and a Direction variant for mirroring icons only. Names stay `<set>/<name>`. Icons are resized with "Scale strokes" on, or outlined (D-83).

## 6. Fonts
- **Asap** (normal width, variable in width and weight, with its italic) and **Asap Condensed** (400, 500 and 700, each with its italic), from Google Fonts at the commit fonts.json names (D-12).
- Each file is copied byte for byte; fonts.json records its git blob, and `git hash-object` must match it.
- Licence: SIL Open Font License 1.1, OFL-asap.txt, which ships with each app and is on each release (below).
- **Script fonts** (D-67, D-99; fonts/scripts/, the files on each release), one per script Asap does not hold, each with a condensed width for the places Asap Condensed is used:

  | Script | Text | Condensed |
  |---|---|---|
  | Greek, Cyrillic | Fira Sans | Fira Sans Condensed |
  | Japanese | Glow Sans J, Normal (v0.93) | Glow Sans J Condensed |
  | Simplified Chinese | Glow Sans SC, Normal (v0.93) | Glow Sans SC Condensed |
  | Tamil | Noto Sans Tamil | Noto Sans Tamil, its width axis (one variable file) |

  - Every font stack starts with Asap (or Asap Condensed), then the script's font: Latin letters, digits and currency signs are Asap in every language.
  - Weights 400, 500 and 700 (Glow Sans: the files Regular, Book and Bold; its Medium is 600). Italic only where the font has one; a script without italics stays upright.
  - Lists in fonts/scripts/, one folder per script (greek, cyrillic, japanese, simplified-chinese, tamil), each with its fonts.json (file, git blob, pinned source) and licence; Greek and Cyrillic both list Fira. The files are attached to each release, downloaded by CI from the pinned source and checked against the lists, never committed (D-99). fonts.json keeps its 8 entries, so an app's font check is unchanged: a MINOR release. An app carries only its languages' scripts (D-51).
  - Open concerns: Glow Sans's last release is v0.93 (2021), its repository has been archived since 2023, it is not on Google Fonts, and each weight is a static file of about 9 MB (D-99 keeps them out of the repository). Reserved names: none of the pinned sources reserves a name (D-100; read 2026-12-05 in their licence files and name tables). Glow Sans ships no licence file, so its folders hold the SIL OFL 1.1 text under the fonts' own copyright line.
- **Font sheets** (D-114, D-116, D-117, D-119, D-120): one @font-face stylesheet per script, `corp-core-fonts-asap-<script>.css` with its `.json`, on each release (4.7). Each starts with a comment naming its fonts and licence file.
  - **Aliases**: each @font-face rule and each stack names a family as `Corp ` plus the family name exactly as in fonts.json, case kept (`Corp Glow Sans J Normal`). An installed font of the real name never matches, so a script whose sheet isn't linked falls to the platform's fonts (section 3, rule 3, exception 2). Every `src` is `url()`, never `local()`.
  - **The latin sheet** is always linked. It holds Asap's faces and sets on `:root` the combined stacks: text `"Corp Asap", "Corp Fira Sans", "Corp Noto Sans Tamil", "Corp Glow Sans J Normal", "Corp Glow Sans SC Normal", sans-serif`, each script file's `font.text` in this fixed order with Fira Sans once; condensed the same from `font.condensed`. `--corp-font-text` and `--corp-font-condensed` are the two stacks; each of the 14 `--corp-type-<style>-family` equals the stack its token points to.
  - **Each other sheet** holds its font's faces only. The Simplified Chinese sheet also sets all 16 family variables again, with the Chinese font before the Japanese one, under `:lang(zh-Hans)`, `:lang(zh-SG)` and `:lang(zh-CN)`, each written `:root:lang(x), :lang(x)`: values are resolved (D-111), so the 14 type-family variables would otherwise keep Japanese first.
  - **Ranges**: each script font's face carries a `unicode-range` generated at release time: its cmap intersected with the table below, plus the joining characters (Combining Diacritical Marks U+0300–036F, ZWNJ and ZWJ U+200C–200D, Variation Selectors U+FE00–FE0F and U+E0100–E01EF) where its cmap has them. Asap's faces carry none. A face is downloaded only for a character in its range, and a page that doesn't link a sheet never downloads its font. A test checks each range equals the cmap ∩ the table. Glow Sans holds no variation sequences (its cmap has no format 14). A name written with one, such as a Japanese name with an ideographic variation selector, is drawn, depending on the browser and the reader's machine, either by a platform font that holds the variant (Chrome 158 on Windows: Noto Sans JP) or in its base form by Glow Sans (Firefox 161 on Windows) (section 3, rule 3, exception 3; plan/open-items.md OI-23).

    | Font | Blocks |
    |---|---|
    | Fira Sans, Fira Sans Condensed | Greek and Coptic U+0370–03FF, Greek Extended U+1F00–1FFF; Cyrillic U+0400–04FF, Cyrillic Supplement U+0500–052F, Cyrillic Extended-A U+2DE0–2DFF, Extended-B U+A640–A69F, Extended-C U+1C80–1C8F, Extended-D U+1E030–1E08F |
    | Noto Sans Tamil | Tamil U+0B80–0BFF, Tamil Supplement U+11FC0–11FFF, the dandas U+0964 and U+0965 |
    | Glow Sans J and SC, Normal and Condensed | CJK Unified Ideographs U+4E00–9FFF, Extension A U+3400–4DBF, Extension B and later and CJK Compatibility Ideographs Supplement (U+20000–2FFFF, U+30000–3FFFF), CJK Compatibility Ideographs U+F900–FAFF, CJK Symbols and Punctuation U+3000–303F, Hiragana U+3040–309F, Katakana U+30A0–30FF, Katakana Phonetic Extensions U+31F0–31FF, Kana Supplement U+1B000–1B0FF, Kana Extended-A U+1B100–1B12F, Enclosed CJK Letters and Months U+3200–32FF, CJK Compatibility U+3300–33FF, Halfwidth and Fullwidth Forms U+FF00–FFEF, CJK Radicals Supplement U+2E80–2EFF, Kangxi Radicals U+2F00–2FDF, Ideographic Description Characters U+2FF0–2FFF, CJK Strokes U+31C0–31EF, CJK Compatibility Forms U+FE30–FE4F, Kana Extended-B U+1AFF0–1AFFF, Small Kana Extension U+1B130–1B16F |

  - Every CSS stack ends with `sans-serif`, the one generic family the test allows, so a character none of the system's fonts holds falls back to a sans system font, not the browser's default serif (section 3, rule 3). The JSON's family arrays don't carry it.
  - Each face: `src: url("<release name>") format("truetype")` (or `"opentype"`), the file alone, relative to the sheet, no `tech()`; `font-style` and `font-weight` from the lists; a variable file's weight and width ranges from its `fvar` table (Asap) or its list (Noto Sans Tamil: 100 to 900, 62.5% to 100%), written as `font-weight` and `font-stretch` ranges; `font-display: swap` (section 3, rule 3); its generated range (above).
  - Tests: every stack family is the alias rule applied to the token's family, with one trailing `sans-serif`; the CSS stacks equal the combined stacks built from the script files; each type-family variable equals the stack its token points to; the Simplified Chinese sheet sets all 16 family variables, each equal to its Chinese-first stack; every alias has an @font-face rule in some sheet; every `src` names a release file and is `url()` only, never `local()`; the JSON keeps the real names.
- **Asap and the licences on the release** (D-118, D-121): Asap's eight files are committed in fonts/, the source, and each release carries a copy. A file's release name is its name with each `[` and `,` turned into `.` and each `]` dropped (`Asap[wdth,wght].ttf` is `Asap.wdth.wght.ttf`); a test applies the rule to every listed file and checks it gives that list's release name. No two different files may share a release name (33 today: Asap's 8 and the script fonts' 25, Fira Sans, listed for Greek and Cyrillic, counted once). Before uploading, release.yml checks each Asap file against fonts.json's gitBlob; fonts.json is unchanged. The licences are attached too, merged by blob like the fonts and named `OFL-` plus the typeface in lower case with hyphens: `OFL-asap.txt`, `OFL-fira-sans.txt`, `OFL-glow-sans.txt`, `OFL-noto-sans-tamil.txt`; release.yml checks each by blob. The uniqueness check covers fonts and licences together (37 names today), and from iteration 12 every release asset (4.7, D-124).
- **Known gap: condensed Tamil.** Where Asap Condensed is used, Tamil letters are drawn by Noto Sans Tamil at its normal width, on both platforms: a family name cannot select its width axis (plan/open-items.md OI-21).
- **Android** (D-126): the outputs carry no fonts and no family tokens. An Android app ships its own copies of the fonts (Asap from fonts/, as the first app does in its own resources) and reads each style's family from base.tokens.json in its pinned release, until the change request that brings Android fonts, which carries the style-to-family mapping with them (4.7).

## 7. Components
Where a component names Asap or Asap Condensed with a size and no type token, it means `font.text` or `font.condensed`, the combined stacks (D-120). A new component names a type token or `font.text`/`font.condensed`, never a bare family.

### 7.1 Buttons
- **Kinds** (D-17): filled (`main-action`, text `on-main-action`; one per screen, rule 10), outline (`button.outline` in `button-line`, text `button-text`), text (`button-text`). Corners `radius.default`.
- **Sizes** (D-17): large (`button.large-height`, `button.large-padding`, Asap 16); medium, the default (`button.medium-height`, `button.medium-padding`, `type.button`); small (`button.small-height`, `button.small-padding`, Asap Condensed 14, with a `space.touch` touch area and `button.small-free-space` free around it). A text button uses `button.text-padding`.
- **On the summary card**: an outline button uses `button-on-summary-line` and `button-on-summary-text` (D-30).
- **Disabled**: rule 12 (D-34).
- **Icon button**: a `space.touch` square, an `icon.size` icon in `icon-action`, no outline, an accessible label that names the action; disabled at `opacity.disabled` (D-36).
- **Screen foot** (entry screens, wizard steps): the main action a large full-width filled button; a step back a large outline button under it; cancel a text button (D-31, D-35).

### 7.2 Fields
- **Text field, standard** (D-16, D-17): outlined, `field.height`, `field.padding`, outline `field.outline` in `field-line`, label on the outline, a note line under it in `type.note`. Focused: `field.focus-outline` in `focus`.
- **Refused** (D-16, D-27, D-34): outline `field.focus-outline` in `error`; circle-alert at `field.mark-size` in `error` at the field's end (before a calendar icon); the message in `type.message` in place of the note. A field's own rule shows on the field, never only in a blocked card.
- **Text field, dense** (D-18): `field.dense-height` in a `space.touch` area, `field.dense-width` wide, `type.small`, `field.dense-padding`, the label beside it; a refusal's mark at `field.dense-mark-size` and its message right-aligned under the field.
- **Pick field** (D-30, D-31): standard (as the text field, a chevron-down at `icon.size`) and dense (as the dense field, a chevron-down at `icon.size-small`, label beside). Its list opens inside the window, as a menu (7.6).
- **Amount field** (D-31): the standard field with the currency symbol before the number in `text-secondary`; typed without it.
- **Ratio** (D-31; finance pack, D-102): two dense fields, each at least `finance.field.ratio-width` and sized to content, with a word between.
- **Date field** (D-18, D-28): the standard or dense field with a calendar icon (`icon.size` or `icon.size-small`) and a note under it; it opens the date picker of its own size (7.6). The dense date field is at least `field.dense-width`, grows to keep date and icon on one line, and never wraps; when a row has no room, the next field moves under it.
- **Original value** (D-33): under a prefilled field that was changed, the original as the field's note line; only where it differs.
- **Derived value** (D-32): a plain line in `text-secondary` under the fields it comes from; never a field.

### 7.3 Selection controls
- **Checkbox** (D-18): standard `checkbox.size` with `checkbox.outline` and `type.body`; dense `checkbox.dense-size` with `checkbox.dense-outline` and `type.small`. Corners `radius.checkbox`. Checked: `check` with the check icon at `checkbox.mark-size` in `on-check`, in both sizes (D-105); a dense checkbox's label `checkbox.dense-label-gap` from it. Rows at least `space.touch`.
- **Radio button** (D-36): `radio.size` circle with `radio.outline`; selected adds a `radio.dot` dot; both in `check`. Rows `space.touch` tall; a default option tagged in `type.one-day`. A choice that only saves applies on tap; a choice with side effects confirms with a filled button and cancel.
- **Filter chip** (D-17, D-29): `chip.height` with a `space.touch` area, `chip.padding`, `chip.item-gap` between chips. Selected: `chip-on` with `on-chip-on` and a check at `chip.check-size`, `chip.check-gap` from its label. `chip.gap` is deprecated (D-104; until OI-9). Disabled: rule 12.
- **One-at-a-time choice** (D-31): filter chips, the check on the picked one.

### 7.4 Rows
- **Standard row** (D-17): padding `space.inset`, `type.body`, as many lines as needed; at least `space.touch` tall when tappable.
- **Dense row** (D-17): one line in `type.small`, a change figure in `type.one-day`; `space.touch` tall when tappable, `row.dense-read-height` when read-only.
- **Leading and opening**: a row that leads elsewhere ends in chevron-right in `icon-chevron`; a row that opens in place shows chevron-down closed and chevron-up open (D-42). A link to another item is a tappable row with a chevron (D-31).
- **Label-and-value rows** (D-31): the label in `text-secondary`; a result is a total line under a divider in medium weight. A long value goes under its label at full width (D-33).
- **Settings row** (D-36): in a card under a `type.label` heading; the name in `type.body`, the current value under it in `type.small` `text-secondary`, a chevron.
- **Progress row** (D-35): `space.touch` tall; check when done, loader-circle while running, the state in words.

### 7.5 Surfaces and messages
- **Title band** (D-07, D-08): `band` with its title in `type.screen-title` `on-band`, `band.height`, `band.side`; its icons are icon buttons in `icon-band`. In dark no band shows.
- **Card** (D-08): `card`, no border, `shadow.card`, `radius.default`, padding `space.inset`, `card.gap` between lines.
- **Summary card** (D-07, D-38): `summary`; figures `on-summary`, labels `on-summary-muted`, the figure in `type.big-figure`; gains and losses in `finance.color.gain-on-summary` and `finance.color.loss-on-summary` (finance pack, D-102).
- **Notice banner** (D-33): a card at the top of a screen with info (`icon.size-small`, `icon-action`) and the text in `type.small`. Never `error`.
- **Warning line** (D-34): Asap 14 medium with triangle-alert (`icon.size-small`, `icon-action`), for a consequence before it happens. Never `error`.
- **Blocked card** (D-31): one card at the top of a form with a `layer.blocked-outline` outline in `error`, circle-alert, a short heading in medium `error`, the reason in normal text.
- **Nothing to enter** (D-32): a card with the reason in medium weight and an outline button where an action exists.
- **Done heading** (D-35): circle-check in `icon-action` beside a `type.section-heading`. Never green.
- **Report list** (D-35): the blocked card with the count, then a card with one row per item, dividers between, each item's reference in medium weight.
- **Combined review** (D-33): one card per part, each headed in `type.section-heading` and ending in its total line; the combined result its own card with one uncolored total line.
- **Wizard step** (D-35): a line under the band in Asap Condensed 14 medium, `text-secondary`; no progress bar. Its foot is the screen foot (7.1).

### 7.6 Layers
All are drawn inside the window over `scrim`, on `float` (rule 11).
- **Dialog** (D-34): `layer.dialog-padding`, `layer.dialog-gap`, `layer.dialog-side`; the title in `type.screen-title`; guidance as a field's note line; actions at the bottom right, cancel a text button and the one main action a medium filled button; no card inside it. A refused field shows on the field. An action that cannot happen is a dialog naming it, with the blocked card inside and a close button only.
- **Menu** (D-17, D-30): `layer.menu-width`; items `space.touch` tall with `layer.menu-item-padding`; it opens next to its control.
- **Choice layer** (a pick field's list): at most `layer.choice-max-width` wide.
- **Date picker** (D-18): standard (`picker.cell`, `picker.top`, `picker.padding`; cancel and a confirm button) and dense (`picker.dense-cell`, `picker.dense-top`, `picker.dense-padding`; one `space.touch` header row with previous, month, next and close; tapping a day picks it and closes). Days are `space.touch` apart each way; edge to edge on narrow screens. Weekday heads in `type.day-head`; the picked day in `chip-on`. From medium up (D-60), it opens next to its date field like a menu, at its natural width, with no scrim, and closes when focus leaves it; in compact, as above (D-64). On every size it works by keyboard: arrow keys move by day, Page Up and Page Down by month, Enter picks, Escape closes without picking, and focus returns to the field. Which day a week starts on is the app's or locale's choice.

### 7.7 Navigation
- **Bar or rail** (D-60): the bottom bar only in a compact width with a normal height (a phone held upright); everywhere else the same tabs sit in a side rail on the leading edge, icon over name, with the bar's colors and selected rules. The rail is `rail.width` wide, on `bar`; each tab is the bar's own icon-and-text tab unchanged (its pill in light, its line in dark), stacked from `space.margin` below the top with `rail.item-gap` between (D-61).
- **Bottom bar** (D-07, D-10, D-18, D-37): three variants; each app picks one.
  - Text only: `bar.text-only-height`.
  - Icon and text: `bar.height`; an `icon.size` icon over the name in `type.tab`, `bar.icon-gap` between. In light, one `bar-pill` pill behind icon and name, the same size on every tab, at least `bar.pill-min-width`, padded by `bar.pill-padding-top`, `bar.pill-padding-side` and `bar.pill-padding-bottom`, growing only when a name at a large font needs it. In dark, a `bar-line` line (`bar.line-width` by `bar.line-height`, `bar.line-gap` from the icon).
  - Icon only: `bar.icon-only-height`; tab names for assistive technology only.
  - In every variant: `bar` behind, `bar-label` for tabs, `bar-selected` bold for the selected tab. The light pill is 1.96:1 against the bar, an accepted exception to rule 6: the bold name in `bar-selected` carries the selection (D-10).
- **Tabs inside a screen** (D-17): `type.tab`; the selected tab in `button-text` with an indicator under it, `tab.indicator-height` by `tab.indicator-width`.
- **Back and menu** on the title band: chevron-left and ellipsis-vertical as icon buttons (7.1).

### 7.8 Data display
- **Gain and loss figures** (finance pack, D-102): the finance pack rule (section 3); `finance.color.gain` and `finance.color.loss` (on the summary card, `finance.color.gain-on-summary` and `finance.color.loss-on-summary`); a percentage in brackets takes the figure's color.
- **Change line** (finance pack, D-102): a short line under a figure in `type.one-day`, colored as gain or loss.
- **Price state** (D-32; finance pack, D-102): where a figure has no current value, a word in `text-secondary` in its place; a stale value's age in Asap Condensed 12 under it.
- **Donut** (D-38, D-41, D-75, D-102): a core chart kind with the core's rules (7.9): at most 5 slices, values shown; slice colors as in 4.2, with gaps between slices; a slice of `chart.donut-label-threshold` (5%) or more labelled in Asap Condensed 12 medium in `slice-label`; a single slice of 100% is a full ring with no gap; a slice under 5% shows its percentage after the amount; every row names its slice. The core donut has no sizes until `chart.*` (plan/open-items.md OI-7), like the other chart kinds. The finance pack's donut is `finance.donut.size` across, with a `finance.donut.ring` ring and `finance.donut.gap-degrees` between slices, and rows `space.touch` tall with a round `finance.donut.swatch` swatch. The core's `donut.*` stay, deprecated, until OI-9.
- **Comparison table** (D-35): two right-aligned number columns under `type.column-head` heads, labels in `text-secondary`.

### 7.9 Charts
Planned (D-75 to D-82); built in plan/open-items.md OI-7. The `chart.*` and `opacity.chart-*` names below are proposed here and settled in Build.
- **Kinds** (D-75): bar (with stacked and 100% stacked), line (with area), donut (at most 5 slices, values shown; 7.8), sparkline and tree map (part to whole with many items or a hierarchy). Each kind's purpose is stated with it. Every other kind (scatter, maps, heatmaps, funnels) belongs to a pack.
- **Colors** (D-76): `data-1` to `data-7` in turn (4.2); at most 7 in one chart. Each mark at least 3:1 against its background; neighbours separated by a gap or a stroke in the background color; never color alone (rule 4). A colour-blindness simulation of the set is run before Build.
- **Accessibility** (D-77): every chart has a title and a one-sentence summary of what it shows, which assistive technology reads as its description. Its data is also a table, reached through a Chart / Table switch: up to about 30 rows in place, more paged or downloaded. The switch's text is smaller than the chart's title, its touch area `space.touch` (rule 7). Names sit next to the data or in a legend beside it; meaningful marks and gridlines reach 3:1.
- **Numbers and axes** (D-78): numbers, percentages, currency, compact forms and dates come from the platform's language data (`Intl` on the web, ICU on Android), never typed by hand. Axis rules (starting at zero, gridline count, where the unit goes, a legend or names beside the data) are the app's, recorded in the app.
- **Color scales** (D-81): the core holds no sequential or diverging scale. A pack that needs one brings it, with values per theme, its darkest step at least 3:1, never color alone, and the colour-blindness simulation. An app that reads several packs uses one pack's scale for all its charts, recorded in the app.
- **States** (D-79, D-80): Empty, Loading, Missing data, Error and Right-to-left.
  - Every state has a baseline defined here. An app MUST use it, MAY extend it (its own text, actions, an icon) and MUST NOT change it.
  - The message is a slot the app fills with its own words (rule 13): `text-secondary`, medium weight, at `opacity.chart-message` (0.89, the lowest that keeps 4.5:1 on `card` in both themes).
  - The brand mark: a slot for the brand's own mark, centred in the plot area, `chart.mark-height` (0.12) of the plot area's shorter side tall, its aspect ratio kept, at `opacity.chart-mark` (0.13) of `text-secondary`. The mark comes from the brand, never from this system. It is decorative: hidden from assistive technology, with no contrast requirement (WCAG 1.4.3, logotypes). The message sits under it.
  - States with no chart (Empty, Loading, Error) show the mark and no Chart / Table switch. Missing data and Right-to-left show the chart and never the mark.
  - **Empty**: the plot area keeps its size and holds only the mark and the message. An app may add the time axis as its own extension.
  - **Loading**: the mark with a shimmer cut to its outline (a band of `text-secondary` up to `opacity.chart-shimmer`, 0.3, passing over it once per `duration.loop`), the message under it, no chart shapes. Under reduced motion the mark stands still (4.6).
  - **Missing data**: a gap is never drawn as zero; a line breaks, a bar is absent and its label stays. In the table, a missing cell holds the app's words for "no data" in `text-secondary` at `opacity.chart-message`, regular weight, in the condensed font, italic where the script's font has one (section 6), never a faked slant.
  - **Error**: two forms, the app choosing which fits. One that can be retried: the mark, circle-alert in `error` (D-16, D-27), the message and a Retry button. One that cannot: the same without a button. An app may add its own actions (for example "Request access").
  - **Right-to-left**: mirrored by rule 16 (D-66): time runs from the right, the value axis on the start side, names beside the data on the other side; numbers keep their own order.
- **Highlight** (D-82): one series, picked by the app or the reader, stands out; the others recede.
  - The highlighted series keeps its own color, boosted: `data-N-highlight` (4.2). The boost, in HSV: saturation × 1.5; value × 0.5 in light and × 1.5 in dark, toward more contrast; each capped at 100%. The generator works it out from the data colors in use, the core's or a brand's, pack's or app's; nobody writes a highlight value by hand.
  - The other series keep their own colors at `opacity.chart-context` (0.75, the lowest at which `data-1` to `data-7` keep 3:1 on `card` in both themes).
  - Lines: `chart.line-highlight` (3.5) for the highlight, `chart.line-context` (1.5) for the others, `chart.line` (2) for all with nothing highlighted. A `chart.halo` (4) in `card` on each side of the highlight. The highlight's name bold in `text`, the others' regular in `text-secondary`.
  - With nothing highlighted, every series shows its own color.
  - **The guarantee**: this system ships the generator, a check and test vectors. The check recalculates every `data-N-highlight` from its data color, and tests each faded color at `opacity.chart-context` for 3:1 on the app's real colors; it fails on any mismatch. An app MUST run the check in its CI. An app that works highlights out at runtime (colors the reader picks) tests its code against the vectors.
  - In Figma, Core roles holds `data/1-highlight` to `data/7-highlight`; the catalog's chart marks have a Role variant (series, context).

## 8. Out of scope
- The Figma set itself (D-04, D-21, D-23) and the spike that writes it; its groundwork is in scope (C6).
- An app's own choices: which bar variant it uses, its tab icons and other extra icons (5.1), how it formats with the platform's language data (7.9), its chart axes, its motion set override (4.6), its wording, its screens.
- Component code on any platform; each app builds its components from this spec and the tokens or outputs (4.7).
- The logo, illustrations, photography and marketing: the brand team's (intent.md section 5). A brand's mark fills the charts' slot (7.9) but is never kept here.
- How the repository is worked on (CLAUDE.md).

## 9. Open design points
Points still open, and what must be checked before each part is built.

**Carried from v1, with their Build step**
1. **Bar variants without tokens** (C1): settled in iteration 08 (`bar.text-only-height`, `bar.icon-only-height`).
2. **App wording in the files** (C1): settled in iteration 08; the descriptions and icons.json's "use" name no app.
3. **Values not in tokens** (C4): settled in iteration 08 (C4 names the tokens).
4. **`accent`** and **`opacity.pressed`**: settled by D-57 (`link`) and D-58 (`press` stays); deprecated in iteration 08; removed at OI-9.
5. **Checks on a phone** named by D-13, D-15 and D-18: the big figure at the largest font, the dense field's width with long values. Each app runs them.
6. **Icon stroke at smaller sizes**: settled by D-83 (scaled), seen on Android in iteration 06 (5.01 px at 24 dp, 4.24 px at 20 dp). Left for Build: Material Symbols' matching weight (D-91).
7. **The catalog** (C5): redrawn in iteration 08, findings 1 to 8 settled (D-104, D-105); its icons were already drawn at stroke 2 in 24, scaled (iteration 06 finding 9); scripts/catalog-check.mjs keeps it level.

**Before Build, from v2**
8. **Charts** (7.9): the colour-blindness simulation of `data-1` to `data-7` and their highlights (D-76); whether WCAG 1.4.11 would allow paler context marks when the values are also in the table (**[UNVERIFIED]**; 0.75 is kept until then); the `chart.*` and `opacity.chart-*` names; 0.89 and 0.75 hold only for today's `card`, `text-secondary` and data colors, so the contrast check (scripts/contrast-check.mjs) covers them.
9. **Fonts** (section 6, C9): placement and reserved names settled by D-99 and D-100; the sources read 2026-12-05: Glow Sans is OFL 1.1 by its fonts' name table, Noto Sans Tamil's width runs 62.5 to 100 (plan/iterations/07-readme-and-script-fonts.md section 12).
10. **Type settings** (4.3; D-70, D-71): looked up 2026-12-05. Android's strict line-break style (API 33) and phrase word style exist and combine (confirmed); Compose's names for them and the `palt` string's form are **[UNVERIFIED]**, confirmed on a device by the first app that sets Japanese or Chinese. Whether Figma's text styles keep `palt` is **[UNVERIFIED]**; Figma's plugin API reads OpenType features but cannot write them (forum, 2026), so the Figma set's script (D-23) may not set it: tested when Figma arrives (OI-8). CLREQ's rule lists are left to the platforms' strict rules.
11. **Motion** (4.6, C9): the licences of Carbon's and eBay's values; `fluid` on a real device; DTCG's ms standard against Figma's import in s (D-72, D-73).
12. **Icons** (5.1, C9): the licence notices for Material Symbols and Fluent; Material's matching weight; the system names and the core list's new fields at OI-9 (D-88, D-91, D-94).
13. **Outputs** (4.7): the web outputs settled by D-108 to D-121 and built in iteration 11; Android's and the icons' settled by D-122 to D-133 in iteration 12, proven by an Android build before their first tag (D-133). Still open: the browser floor (OI-19), metric overrides for the swap (OI-20), condensed Tamil (OI-21), line heights for untagged text on the web (4.7), an Android minSdk floor (none is named; D-132), Android fonts (D-126) and a shadow output for Android (D-129).
14. **How packs and apps extend core components** (D-102): only charts (7.9) and icons (5.1) have a baseline-and-extension rule. A general rule is settled when a second case arises; until then the summary card stays in the core as described (7.5).
15. **Status colours and the locks change request** (D-102; the ten-year spike's section 8.3, recorded in D-102). That change request locks the four status colours (error, warning, success, information) group-wide. `error` is bronze, never red, and a done heading is never green, only because green and red mean gain and loss in the finance pack (section 3, rule 5 and the finance pack rule). Locking them as they stand would carry a finance rule to every industry, including those that never take the finance pack. No success token exists today; when that change request adds one, it meets the same limit (never green while the finance pack's rule holds, since green means gain there). That change request decides whether these limits stay for every industry or apply only where the finance pack is taken.
