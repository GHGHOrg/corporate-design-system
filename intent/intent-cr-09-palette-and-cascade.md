# intent-cr-09-palette-and-cascade.md: the core's palette and the cascade, with no visible change

Status: accepted by the owner 2026-12-16 (CLAUDE.md section 1, rule 2) at SHA-256 0dad57b2…, after the owner's A the same day (the guard before overrides is an interim constraint of this change request only, section 5, and intent.md stays unchanged) and corrections from the owner's review (the Status line; open question 8 narrowed to pack or brand; section 1 on what check 5 refuses; a layer tag on each outcome; outcome 4's lock check). Open questions 1 to 7 are for Design; open question 8 (Plan) stays open, since it shapes OI-24 and intent-cr-10, not this change's files. intent/intent-cr-08-locks-and-endorsement.md is paused for it (the owner's D, 2026-12-16) and resumes after it.
Source: plan/open-items.md OI-10 (step 8, revised 2026-12-16, the owner's D) and OI-24; intent/intent.md section 2 (the palette cascade; The brand models) and section 4 (Brands); intent/intent-cr-08-locks-and-endorsement.md open question 1 (the owner's A: the guard before overrides); decisions.md D-53, D-97, D-102 (7), D-103, D-111, D-115; spec.md 4.1 (Brands), 4.2, 4.7; plan/spikes/ten-year-picture.md S20 to S22, S38, S43, L37 (a8a3591); CLAUDE.md sections 4 and 8.

## 1. Problem
- **The roles hold raw values.** Each core theme file writes every colour role as a literal: color.light.tokens.json holds 56 literal colour values (counted 2026-12-16 by their `hex`, the 14 deprecated colours and the card shadow's two layers included) and 5 references from role to role. One value often serves many roles (#0A1A36 is `page` in dark and `band`, and in light `text`, `focus` and `bar`), and nothing records which roles share a colour by intent rather than by chance.
- **No palette exists.** D-53 and spec.md 4.1 (Brands) define two tiers, a `palette` group of the enterprise's colours and roles that refer to it, but neither tier is built (plan/open-items.md OI-10).
- **No cascade exists.** intent.md section 2 says palette values cascade core, then pack, then brand (L37). No file says where a pack writes a redefinition, and no check reads one. A pack can today add a token under its own top group only: check 5 refuses a core name written in a pack's file, but only as a token outside the pack's top group, with no cascade rule behind it; nothing lets a pack redefine a core role.
- **What follows waits on it.** The group brand team wants more neutral core surfaces, and today's colours are to live on in the finance pack or the first app's brand (plan/open-items.md OI-24). That move is a cascade redefinition, and the locks (OI-12) are to be read on the real cascade (the owner's D).

## 2. Outcome
1. **The palette group** in tokens/color.light.tokens.json and color.dark.tokens.json, holding today's values under names Design chooses (open question 1). **Layer:** the core (a palette in the finance pack is open question 7).
2. **Every core colour role a reference** to a palette colour in the same file, so every resolved value is unchanged; except the colours that cannot be plain references (the translucent ones, and the deprecated ones, which check 7 keeps literal), whose form Design settles (open question 6). `focus-inverse` and `on-band` point to one palette colour (D-103; open question 5). **Layer:** the core (the finance pack's colours are open question 7).
3. **The cascade's form defined and checked**, for packs now and brands later: where a pack writes a redefinition of a core palette colour or role (open question 4), and how a pack's outputs would carry it (open question 3). **Layers:** packs now; brands later, the form only (no brand layer is built). The core is what is redefined and does not change for it.
4. **An allowed list, empty for now.** A pack may redefine only what is on it, and a check refuses any other redefinition, naming the pack and the token. Its tests show the real files pass and a made-up pack that redefines something fails with its message (CLAUDE.md section 8). No pack redefines anything. intent-cr-08, resumed, turns the empty list into "everything not locked". **Layer:** packs, read with the core; brands come under the lock check, tested on made-up files, when intent-cr-08 resumes.
5. **The proof:** every release output byte for byte equal to v1.5.0's (the web outputs, the Android zips, the icons), rebuilt from the changed token files. **Layers:** the core and the finance pack, each layer's own outputs.
6. **The documents brought level:** spec.md 4.1 (Brands) and 4.2; decisions.md under the next numbers; README.md as far as the palette is visible to a reader; CLAUDE.md section 8 for the new check and its count; plan/open-items.md OI-10 marked done in the merge record. **Layers:** none; the documents cover all three.
7. **A release** made by the owner: MINOR, with no visible change (CLAUDE.md section 4: tokens added). **Layers:** none; one tag covers every layer.

## 3. Users
- **The owner of this repository:** approves each stage and the palette names, which are frozen once released in an output (D-97); makes the tag.
- **The group brand team:** none of their work is in this change; it prepares the place their neutral values go (OI-24).
- **Pack owners:** the finance pack's owner is not named; the cascade's form is where a pack will later redefine, and today it may redefine nothing.
- **App developers:** an app that raises its pin sees the same look and, if the outputs carry roles only, the same output files (open question 2). The first app reads the token files and resolves references within one file (plan/open-items.md, rule of thumb), so it gains palette entries in its generated theme (D-53) and keeps its roles' values.
- **The working agent:** writes the files and the check, runs the checks, asks before each look-up and before reading outside this repository.

## 4. Markets
The EU, North America, Singapore and Japan (intent.md section 4). Nothing here is market-specific.

## 5. Constraints
- **No visible change; MINOR.** Every resolved value stays as v1.5.0's in both themes; no token is renamed or removed; no output name changes (D-97). A new output name would be frozen once released, so the outputs gain none unless Design chooses so (open question 2).
- **References within one file.** A role refers to a palette colour in its own theme file only, never across files: the first app resolves references only within one file (plan/open-items.md, rule of thumb). Whether its generator reads a palette group as expected is checked against ATS's app/build.gradle.kts before Design closes (reading outside this repository, asked first).
- **Deprecated colours stay literal** (check 7; D-54) until v2.0.0 removes them (OI-9).
- **The guard before overrides, an interim rule** (intent-cr-08 open question 1, the owner's A): until locks exist, a pack may redefine nothing; the empty allowed list is the guard. This is stricter for now than intent.md section 2 and spec.md 4.1 (Brands), which let a pack redefine the core's values in part or in full, except what its model locks. intent.md stays as it is, stating where the system ends up; the guard holds until intent-cr-08 builds the locks (the owner's A, 2026-12-16). Design records the same interim rule in spec.md 4.1 and decisions.md.
- **Reference depth:** a reference is followed at most 4 steps (token-check); `icon-action` to `button-text` to a palette colour is 2.
- **Checks:** Node's built-in modules only; a new check is exported, added to `checkAll()` and tested; scripts/catalog-check.mjs keeps comparing resolved values, with a test of a role that refers to a palette colour. Never weaken a check to pass.
- **Public repository; app-neutral** (intent.md section 4).

## 6. Not in scope
- Any new value: the group brand team's neutral values and the move of today's colours to the finance pack or the first app's brand (OI-24, intent-cr-10).
- Locks, the status colours and the core minimum (OI-12); the endorsement slot (OI-13); intent-cr-08 resumes after this.
- Brands: no brand layer is built; the cascade's form names where one will sit (D-102 (7)).
- Removing the deprecated names (OI-9); Figma (OI-8); motion and the chart highlights (OI-7).

## 7. Open questions
1. **The palette names.** Neutral names (S20, S43); spec.md 4.1 gives examples (`primary-1` to `primary-10`, `action`, tints, `error`, data colours), and D-55's rules apply. Frozen once they appear in an output (D-97). Design.
2. **Whether the outputs carry the palette or only resolved roles.** Roles only keeps every output byte-identical (outcome 5) and freezes no palette name now; carrying the palette adds output names, which D-97 freezes and which outcome 5 would then exempt. Design.
3. **How a pack's outputs will carry redefined core roles**, decided now so that intent-cr-10 is a plain MINOR: for example, the pack's output repeating the core's role names with its values, or a pack-named variable for each. Design.
4. **The cascade's form:** where a pack writes its redefinitions (for example, a `palette` group under its top group, or the core's names in a file of its own in the pack's folder), and how a brand will later write its own. Design.
5. **D-103:** `focus-inverse` and `on-band` share one palette colour; its name and whether any other role joins it. Design.
6. **Which colour tokens become references**, and the form for the translucent ones (`press`, `hover`, `scrim`, the colours inside `shadow.card`), which carry their own alpha and cannot be plain references (a reference is the whole value); the deprecated colours stay literal (check 7). Design.
7. **Does the finance pack get a palette group now, or only the core?** Of its five colours, four are literal (`finance.color.gain`, `loss`, `gain-on-summary`, `loss-on-summary`) and `cash` already refers to `data-7`. Design.
8. **Pack or brand for today's navy:** whether today's colours move to the finance pack or to the first app's brand. Plan: it shapes OI-24 and intent-cr-10, not this change's files.
