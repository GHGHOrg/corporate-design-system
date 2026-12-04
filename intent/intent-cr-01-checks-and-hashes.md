# intent-cr-01-checks-and-hashes.md: the guards before anything changes

Status: accepted by the owner 2026-12-04, after open questions 1 to 5 were answered the same day (CLAUDE.md section 1, rule 2).
Source: plan/open-items.md OI-1; intent/intent.md outcome 5 and open question 5; spec.md v2 (4.1, 5, 5.1, section 3 rule 6, section 9 points 6 and 8); decisions.md D-55, D-57, D-63, D-80, D-82, D-84, D-90, D-95.

## 1. Problem
- **Only the token files are checked.** CI runs scripts/token-check.mjs and nothing else. The fonts and the icons are compared by hand (CLAUDE.md section 8), so a changed or missing file is found late, or never (intent.md outcome 5).
- **Contrast is measured once, by hand.** decisions.md's contrast check was worked out on 2026-11-26. Nothing re-measures it when a color changes, yet spec.md v2 rests rules on exact margins: `link` at 4.55:1 on light `card` (D-57), the chart message at 0.89 and the chart context at 0.75 (D-80, D-82), the two focus rings (D-63).
- **The naming rules for Figma are not enforced.** D-55's rules (name form, uniqueness once normalised, the same names and types in every mode) are written but unchecked; OI-4 is about to rename and add many tokens.
- **The icon framework has no records yet.** D-95's checks need each icon's hash and meaning on file before any pack or app adds icons.
- **Nobody has compared the catalog with spec v2,** and the stroke scaling (D-83) has not been seen on a device.

## 2. Outcome
Before OI-4 changes any token, icon or font:
1. CI fails when a font file differs from fonts.json, when an icon or licence file differs from `icons/hashes.json`, when a contrast pair drops below its threshold, or when a token name breaks D-55. Each check has tests that the real files pass and that a made-up broken file fails with its message (CLAUDE.md section 8).
2. `icons/hashes.json` (D-84) and the core's meanings file (D-90) exist; the icon check applies D-95's rules to them, including the rules that only bite once packs exist (a pack icon the core holds, a clash across tiers), proven with made-up files.
3. A findings list: where the Component Catalog differs from spec.md v2, as input to OI-4; and whether an icon's stroke scales on Android at two sizes (D-83).
4. No release: scripts, two new data files and findings only. Apps see nothing (plan/open-items.md, OI-1's row).

## 3. Users
- **The owner:** relies on CI to stop a bad change before review.
- **The working agent:** runs the checks before every report (CLAUDE.md section 1, rule 5).
- **App teams, later:** read the same records (hashes, meanings) when they raise a pin.

## 4. Markets
Unchanged from intent.md section 4: the EU, the United States and Canada, Singapore and Japan. The contrast check serves WCAG 2.2 AA (spec.md section 3, rule 14) in every market.

## 5. Constraints
- **Checks:** Node's built-in modules and test runner only; no packages; nothing fetched at check time (CLAUDE.md section 8; intent.md open question 5).
- **Git blobs:** computed in Node as git does (`blob <size>\0` + content, SHA-1), so CI needs no git call. Text files (SVGs, licences) are hashed as stored, with LF line endings, as `git hash-object` does on this PC; .ttf files byte for byte (CLAUDE.md section 7).
- **Compatible:** icons.json and fonts.json keep their format and entries; the first app's tests read them for exact equality (plan/open-items.md, the rule of thumb). New records go in new files.
- **Sources unchanged:** no icon or font file is edited.
- **The check's pattern:** an exported function per check, added to a `checkAll()`, as in scripts/token-check.mjs.
- **Run time:** the checks stay fast enough to run before every report (today about 0.2 s).

## 6. Not in scope
- Any token, icon or font change (OI-4 onward); the core list's new fields in icons.json and the system names (OI-9).
- Fixing what the findings list finds: that goes to OI-4.
- The outputs and their tests (OI-5).

## 7. Open questions
1. **One iteration or two?** OI-1 holds four checks, two data files and two findings. One branch for all, or the checks first and the findings after? Answered 2026-12-04 (the owner's A): one iteration, one branch and one pull request; the checks and data files first, a step each, the two findings as the last steps.
2. **Where the contrast pairs live.** decisions.md's table is prose for people. The check needs a list it can read: a new data file of pairs (foreground, background, theme, threshold, opacity), kept beside the scripts, or a list inside the check's code? Answered 2026-12-04 (the owner's A): a new data file, scripts/contrast-pairs.json; each entry names two tokens, a theme, a threshold and an optional opacity, and the check reads the colours from the token files.
3. **The first app's icons in the core list.** icons.json holds 24 icons; six (chart-pie, briefcase, wallet, ellipsis, plus, settings) are the first app's tabs and screens, which no core component needs (spec.md 5; D-85, D-89). The meanings file must say something for them now: give them meanings and mark them for OI-4 or OI-9, or leave them out of the meanings file and let the check allow that for now? Answered 2026-12-04 (the owner's A, after a render of the six and a discussion of widening the core's admission test, which the owner did not take up): all six get a meaning and are listed as on the way out, with their destination; the core's admission test stays as decided (D-85, D-89). wallet, briefcase and chart-pie: to the finance pack, copied into `icons/finance/` at OI-4 (MINOR). settings, ellipsis and plus: to the app at OI-9 (MAJOR, when they leave icons.json). The check accepts the status and reports the six as known items on every run.
4. **The Android render.** The stroke test needs an Android build, which lives in the first app (ATS), outside this repository. Done in ATS and recorded here, or with a small Android test project here? Answered 2026-12-04 (the owner's A): a one-time look in the first app (ATS), under ATS's own rules, at 24 and 16; the screenshots and result recorded in this iteration's findings. The lasting guard is a text check of each generated drawable's `strokeWidth` and viewport, added with the outputs (OI-5); no Android tooling in this repository.
5. **The name check against today's names.** D-55 was checked against all 228 names on 2026-12-03 and none broke rule 1. If the check finds something now (for example rule 3 or 5), it is fixed in OI-4, and the check marks it as known until then, or the check waits for OI-4? Answered 2026-12-04 (the owner's A): the check runs fully from this iteration; anything it finds today goes on a short known list in the check's data, each entry naming OI-4 as its fix. A new name that breaks a rule fails at once; the check also fails when a known entry no longer occurs, so the list only shrinks, to none by the end of OI-4.
