# intent-cr-05-pack-models.md: each pack's brand model and its check

Status: accepted by the owner 2026-12-12 (CLAUDE.md section 1, rule 2), after open question 1 was answered the same day (the owner's A: endorsed) and two corrections from the owner's review (open question 3 drops PATCH; outcome 5 adds CLAUDE.md sections 8 and 3); questions 2 to 4 are for Design and Build.
Source: plan/open-items.md OI-11 (step 6 of the order, the owner's C, 2026-12-12); intent/intent.md section 2 (The brand models), section 3 (the owner, the council, pack owners), section 4 (Industries, Brands, Versions, Who contributes); intent/intent-cr-04-ten-year-picture.md open question 4; plan/spikes/ten-year-picture.md S36, S37, S46, S48, L52 (a8a3591, section 8.3); decisions.md D-48, D-52, D-54; CLAUDE.md sections 4 and 8; spec.md 4.1.

## 1. Problem
- **No pack says its model.** intent.md section 2 says each industry's pack names one brand model (a branded house, an endorsed model or a house of brands), with no default (S36). The finance pack, the only pack, names none at v1.2.0, and no file holds a model where a check or an app could read it (L52).
- **Nothing refuses a pack without one.** The token check reads every folder of tokens/ that holds the core's three files as a pack (`readPacks()`, CLAUDE.md section 8) and asks nothing about a model. A second pack could enter with none, against S36 and L52.
- **No approval is recorded.** A pack's model is proposed by its pack owner and approved by the council (S37); until the council first meets, the owner of this repository approves for it, each approval recorded in decisions.md as taken for the council (S48). decisions.md records no model.
- **The MAJOR rule is not where versions are defined.** An industry's change of model is always a MAJOR release (S46). intent.md section 4, Versions, says D-48 and CLAUDE.md section 4 gain this rule in this change request (intent/intent-cr-04-ten-year-picture.md, open question 4); neither holds it yet.

## 2. Outcome
1. **Each pack states its model where the checks can read it**: one of three fixed values, for a branded house, an endorsed model or a house of brands (S36, L52). Where and in what form is for Design (open question 2).
2. **A check refuses a pack without a model**, or with any other value, with a message naming the pack. Its tests show the real files pass and made-up packs (no model, an unknown value) fail with their messages (CLAUDE.md section 8).
3. **The finance pack names its model, endorsed**, approved by the owner for the council and recorded in decisions.md under the next number as taken for the council, to be confirmed or reopened at its first meeting (S37, S48; open question 1).
4. **The MAJOR rule recorded where versions are defined**: decisions.md D-48 and CLAUDE.md section 4 say that an industry's change of model is always a MAJOR release, announced first with a deprecation period (D-54), the council setting the date by which the industry's apps raise their pin to it (S46).
5. **The documents brought level**: spec.md (4.1, and wherever Design places the model) says where a pack states its model and that the check refuses a pack without one; README.md names the finance pack's model; CLAUDE.md section 8 names the new check and gives the new number of checks, and section 3's tokens/finance/ line names the model's file if the model is a file of its own (open question 2); intent.md section 4, Versions, says D-48 and CLAUDE.md section 4 hold the rule, no longer that they will (an edit of intent.md, asked first); plan/open-items.md marks OI-11 done in the merge record.
6. **A release**, made by the owner: MINOR expected (plan/open-items.md OI-11), since a pack gains a statement and no token, icon or font changes; MAJOR only if a token file's format changes (open question 3).

## 3. Users
- **The owner of this repository:** approves each stage and, for the council until it first meets, the finance pack's model (S48); makes the tag.
- **The council:** confirms or reopens the finance pack's model at its first meeting (S48); approves every later pack's model and any change of model, and dates it (S37, S46).
- **Pack owners:** each proposes its pack's model (S37). The finance pack's owner is not named today; the owner proposes and approves it for now.
- **App developers:** an app that raises its pin sees no change in its build or its look, as long as its build skips the new statement (open question 2).
- **The working agent:** writes the files and the check, runs the checks, asks before each look-up.

## 4. Markets
The EU, North America, Singapore and Japan (intent.md section 4). Nothing here is market-specific.

## 5. Constraints
- **Compatible, or it is MAJOR** (CLAUDE.md section 4): no token, icon or font is added, renamed, removed or changes value. The model is stated so that the first app's build, which generates its theme from the token files (CLAUDE.md section 8), still works and gives the same look when it raises its pin. Whether a given form passes is checked against that build before Design closes (open question 2).
- **The check states only that a model is there and valid.** What a brand may define under each model (L24, L43), the locks (OI-12), the endorsement slot (OI-13) and a pack's narrowing (OI-15) are their own items; this check does not judge them.
- **No default model** (S36): a pack with none is refused, never given one.
- **Approvals as S48 sets them:** taken for the council, recorded in decisions.md, open to the council's review.
- **Checks:** Node's built-in modules only; a new check is exported, added to `checkAll()` and tested (CLAUDE.md section 8). Never weaken a check to pass.
- **Public repository; app-neutral** (intent.md section 4).

## 6. Not in scope
- What a brand may define under each model, and the brand layer itself: brands enter by their own change requests, after their pack's model (S36, L30).
- Locks and the core minimum (OI-12); the endorsement slot (OI-13); the spacing scale and density modes (OI-14); a pack's narrowing (OI-15); a house-of-brands brand's icons and charts (OI-16); the set of typefaces (OI-17); the corner styles (OI-18); motion (OI-7); generated outputs (OI-5).
- Any change of model: none exists; this change request only records the rule for one.
- The council's first meeting, and naming the finance pack's owner.

## 7. Open questions
1. **The finance pack's model.** A branded house (one look; brands differ mainly by name, logo and one accent colour; S40), an endorsed model (a visible family, the endorsement mark shown) or a house of brands (each brand stands alone, no mark; S39). The owner approves it for the council (S48). Plan: it names outcome 3's value. Answered 2026-12-12 (the owner's A, for the council, S48): endorsed. The finance pack's brands form a visible family and show the endorsement mark in every place the pack names, the About screen always; the core minimum and the pack's extras are locked once OI-12 and OI-13 build them (S38, S42, S53).
2. **Where a pack states its model.** For example: a small file of its own in the pack's folder (tokens/finance/), or a property in the pack's token files (DTCG's `$extensions`), or another place. Design: every option changes spec.md 4.1. Each must be checked against the first app's generator, which sits outside this repository (reading it is asked first).
3. **The release.** MINOR as OI-11 expects; not PATCH, which CLAUDE.md section 4 keeps for README, spec.md, decisions and catalog only; MAJOR only if open question 2's answer changes a token file's format. Build, once open question 2 is answered.
4. **How D-48 gains the rule.** Its row in decisions.md amended with a dated note, or a new decision that extends D-48, D-48 pointing to it. Build: either leaves spec.md unchanged.
