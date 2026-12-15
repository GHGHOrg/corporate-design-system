# plan/iterations/12-android-and-icons.md

Stage: Build. Status: the plan approved by the owner 2026-12-15 (CLAUDE.md section 1, rule 4), after a check for completeness, accuracy and sequencing and ten fixes the same day (section 11), and committed as step 1 (0c90bc3); section 10's decisions 1 and 2 asked before step 2, 3 to 6 as they come. Agent: Claude Code.
Source: intent/intent-cr-07-android-and-icons.md (drafted ec0e363, accepted 2026-12-15 in f08a60a; its status line 46d4873); spec.md 4.7, 4.7.1, 4.7.2, 5, 5.1, 6 and 9 as approved by the owner 2026-12-15 at df2b8de; decisions.md D-122 to D-133 (D-113 and D-124 amended); decisions.md D-01 to D-133; plan/open-items.md OI-5 (its remaining part). Branch iter-12-android-and-icons from 0400879.

## 1. Outcome
intent-cr-07's nine outcomes, in one MINOR release (CLAUDE.md section 4: a new output format), expected v1.5.0: generators in Node's built-in modules make, at each v* tag, Android's token resources and the icons' outputs of spec.md 4.7.2 and 5: one stored zip per layer (`corp-core-android.zip`, `corp-finance-android.zip`), each a ready `res/` tree with Lucide's licence at its root; the icons as flat SVGs (`corp-<layer>-icon-<name>.svg`, 21 today: the core's 18 and the finance pack's 3) and as drawables in the zips; `LICENSE-lucide.txt` flat. The drawables come from a Node converter of the SVGs with the lasting guard of D-83. The outputs are built by `attach`, rebuilt by `rebuild` on a fresh runner, and proven before the tag by the owner's Android build (D-133). No token, icon or font file changes; the first app sees nothing when it raises its pin.

## 2. Refs
- intent-cr-07: sections 2 (outcomes 1 to 9), 5 (constraints), 6 (not in scope), 7 (open questions; 6 answered here, section 4).
- spec.md: 4.1 (units); 4.7, 4.7.1, 4.7.2; 5 and 5.1 (the icon outputs, the converter, the guard); section 6 (Android); section 9 point 13.
- decisions.md: D-46, D-47, D-83, D-86, D-91, D-94, D-96, D-97, D-98, D-108, D-111, D-113, D-115, D-122 to D-133.
- plan/iterations/11-generators.md: the release order (section 4), the generators and the release path this iteration extends.
- plan/open-items.md OI-5, OI-9, OI-21, OI-22, OI-23.

## 3. Out of scope
- The first app's switch to the outputs: its own change request, in ATS.
- System names in icons.json, and renaming the first app's drawables: OI-9 (MAJOR; D-94, D-122).
- Android fonts, a style-to-family mapping, and a shadow output for Android (D-126, D-129): later change requests.
- Condensed Tamil (OI-21) and Japanese variation sequences (OI-23) on Android.
- Material Symbols and Fluent: no icon from them exists; the converter refuses what it does not know (spec.md 5).
- An Android minSdk floor (none is named; D-132).
- Outputs for v1.0.0 to v1.4.0: not added after the fact.

## 4. Design decisions and open question 6
- Design (D-122 to D-133), as spec.md now states them at df2b8de.
- **Open question 6 (the workflow), proposed here:** no new job and no new workflow. The new generators join the existing path in .github/workflows/release.yml: `attach` stages them with the web outputs, fonts and licences through `stageAll()`, checks every file and only then uploads; `rebuild` regenerates them on a fresh runner and compares every file byte for byte, the zips included; the rehearsal and its `rehearsal-rebuild` run both on the pull request's throwaway draft, and the fork's `dry-run` stages them without uploading. The job names stay (a renamed required check would block pull requests). The pull request trigger's paths gain `icons/**` (`scripts/**` already covers the new scripts). The release order of plan/iterations/11-generators.md section 4 is unchanged, with the owner's Android build (section 6, step 8) before the tag.
- **The name guard reaches into the zips** (proposed, section 10, decision 2): D-97 freezes the resource names inside a zip, not only the zip's file name, so from the release after the first one that carries the zips, every entry path in each zip and every resource name in its XML files (`name="…"`) must still be there at a non-MAJOR tag, as the JSON keys and CSS names are today.

## 5. Files
New:
- scripts/token-layers.mjs: the platform-neutral parts both generators use, moved from scripts/web-tokens.mjs unchanged (`readLayers()`, `resolveValue()`, `numberText()`; iteration 11, section 10, decision 1). web-tokens.mjs imports them, and its outputs stay byte for byte the same (section 10, decision 1).
- scripts/android-tokens.mjs: the values resources per layer, `values/` (light colours, dimens, floats, integers) and `values-night/` (dark colours); for the core also `values-ja/`, `values-b+zh+Hans/` and `values-ta/` with the script line heights (D-108's shape, D-132); names by D-127; colours by D-131 (halves up), dp and sp by role, `<integer>` for `fontWeight` (refusing one outside 1 to 1000, naming it), the float item for `number` (D-128, D-133); `type.*` one resource per part (D-130); deprecated tokens left out by `$deprecated`, family tokens and `shadow.card` left out (D-125, D-126, D-129). Output bytes fixed: UTF-8, LF, resources in token-file order.
- scripts/vector-drawable.mjs: the converter (spec.md 5): reads an SVG's header (viewBox 24, stroke 2, round caps and joins, no fill) and its `path`, `circle`, `rect` (with `rx`, `ry`) and `line` elements, and writes a vector drawable with the stroke solid black and `android:autoMirrored="true"` when asked; refuses any other element or attribute, naming the file and the element. A circle and a rounded rect become arcs in path data. Numbers written by one function.
- scripts/icon-outputs.mjs: the icon outputs per layer: reads icons.json, meanings.json and each pack's meanings.json; leaves out an icon by its `leaving` field (D-123); names by D-122 (system name from `meaning`; SVG `corp-<layer>-icon-<name>.svg`; drawable `corp_ic_<name>`, `corp_<layer>_ic_<name>`); the SVG output is the file's git blob content (LF), byte for byte; the drawable from the converter, mirrored by the record's `mirror`; and the D-83 guard (`checkDrawable()`), run on every drawable.
- scripts/android-outputs.mjs: assembles each layer's `res/` tree from android-tokens and icon-outputs, adds `LICENSE-lucide.txt` at the root, and writes `corp-<layer>-android.zip` with the zip writer.
- Tests, one file each: scripts/token-layers.test.mjs (or the moved cases in web-tokens.test.mjs), android-tokens.test.mjs, vector-drawable.test.mjs, icon-outputs.test.mjs, android-outputs.test.mjs, zip.test.mjs.

Changed:
- scripts/zip.mjs: gains `writeZip(entries)`, by D-124's rules: stored (method 0), 1980-01-01 00:00, entries sorted by path in byte order, version, flags and attributes fixed, no extra fields, data descriptors, comment or ZIP64 (a zip that would need it refused), a CRC-32 per entry from `node:zlib`'s `crc32()` if Node 26 has it (checked at step 3, after asking), else a table-driven one tested against known values. `readZip()` unchanged.
- scripts/web-tokens.mjs: imports the moved functions; nothing else.
- scripts/token-check.mjs and its test: `RESERVED_NAMES` gains `android` and `icon` (D-113 as amended, D-124), test first: a pack of either name fails with its message.
- scripts/release-files.mjs and its test: `stageAll()` already refuses an output whose name another output, a font or a licence holds; it gains `LICENSE-lucide.txt` (staged as stored, LF, and checked by blob against icons/LICENSE-lucide at HEAD, as the font licences are), its comments and the spec's count name every asset (D-124), and tests show a zip or an SVG sharing a name with another asset failing. Outputs may be bytes (the zips) as well as text: `stageAll()` writes a Buffer as it is and a string as UTF-8, shown by a test.
- scripts/attach-release.mjs and its test: `outputsOf()` and the staging include the new outputs.
- scripts/rebuild-check.mjs and its test: the rebuild runs the new generators; the comparison covers the zips byte for byte; the name guard reads each zip's entry paths and the `name` attributes of its XML (section 4, section 10 decision 2).
- .github/workflows/release.yml: the pull request trigger's paths gain `icons/**`; no new job, no new action (section 4).
- scripts/contrast-check.mjs and its test: the rounded-colour test of D-131: every colour a pair names, rounded to Android's 8-bit alpha, still clears its pair; it covers none today (no pair names a translucent colour), so a made-up translucent pair shows it working, test first.
- CLAUDE.md: section 3 (the Android and icon outputs on each release), section 8 (the new scripts and tests, the guard), each wording shown first.
- README.md, spec.md: level since Design; at step 9 their "from the release that first carries them" becomes the tag's version (v1.5.0 expected), as iteration 11 matched README.md's v1.4.0 to its tag (its finding 5), the spec.md edit asked first. Any other Build finding that changes spec.md is asked first.
- proof/web-outputs.html: rerun at this MINOR (CLAUDE.md section 3), its run recorded in section 11; the page itself unchanged unless the owner wants the SVGs shown.
- decisions.md: none expected; a Build choice that turns out to be a decision takes D-134.
- This file.
- After the merge, in the merge record: plan/open-items.md OI-5 done; this file's status.

## 6. Order of work
Each step: git status first, the checks and the report after, then a stop; one signed commit per step with the owner's yes. Every new check is written test first (CLAUDE.md section 1, rule 5), its failing run shown.
1. This file.
2. The shared module and the reserved words: scripts/token-layers.mjs moved out of web-tokens.mjs, its web outputs shown byte for byte equal before and after (generated into the scratchpad and compared); then check 9's `android` and `icon`, test first.
3. The zip writer, test first: the look-up of `node:zlib`'s `crc32()` on this machine's Node (a `node -e` run, asked first); each rule of D-124 read back from the bytes; two runs identical; `readZip()` returns each entry unchanged; each CRC-32 matches its data; a zip needing ZIP64 refused.
4. scripts/android-tokens.mjs and its tests: the real files generate; made-up inputs show a reference, alpha 0.5 → `80`, 0.05 → `0D`, 0.06 → `0F`, dp and sp by role, 0.38 and 0.05 written exactly as floats, a weight as `<integer>` and one outside 1 to 1000 refused, a deprecated token, a family token and `shadow.card` left out, `values-night/` holding colours only, the three script folders holding line heights only; names by D-127, and no two resources of one name in one R class across every layer (a made-up pair failing); two runs identical. With it, contrast-check's rounded-colour test (D-131), test first.
5. The icons: scripts/vector-drawable.mjs and scripts/icon-outputs.mjs with their tests: each element converted on made-up input, a `rect` with `rx` and one with `rx` and `ry`, a refused element and a refused attribute failing with their messages; all 27 source files converting; the guard failing a made-up drawable with stroke 1.5, a 20 viewport, butt caps, miter joins or a fill, each named; a made-up leaving icon left out; the SVG outputs equal to their blobs; `autoMirrored` on exactly chevron-left and chevron-right; no two outputs of one name across every layer.
6. The release path: scripts/android-outputs.mjs and its tests (each zip's tree, the licence at the root, two runs identical); release-files' uniqueness over every asset, test first; attach-release's staging; rebuild-check's comparison and the name guard into the zips (a MINOR tag whose zip drops an entry or a resource name fails naming it; a MAJOR tag skips it); release.yml. The owner pushes the branch and opens the iteration's pull request as a draft at this step, so the rehearsal runs (CLAUDE.md section 7); its run, the staged list, the release's added size and the zips' sizes are recorded in section 11, and the staged files kept as the run's artifact (`release-files`, kept 7 days: a later proof reruns the rehearsal). Once that artifact exists, the owner may run step 8's Android build early, so a refused form sends the work back to step 4 or 5 before the documents; it is still recorded as step 8's proof.
7. Documents: CLAUDE.md sections 3 and 8, each wording shown first; README.md and spec.md read against the built outputs, any change asked first.
8. Test: the checks and the proof of section 9, with the real output. **The Android proof (D-133), the owner's task:** the owner takes `corp-core-android.zip` and `corp-finance-android.zip` from the rehearsal's artifact (`gh run download <run id>`) and builds them in a real Android project, the first app (ATS) or a throwaway, the owner's choice (section 10, decision 4); working in ATS from here needs the owner's yes. The build proves every form of spec.md 4.7.2 together: the float item (read with `ResourcesCompat.getFloat()`), the colours with alpha, dp and sp, the integers, the drawables (rendered at 24 and 16), `values-night/`, `values-b+zh+Hans/` (a zh-CN locale), and no name clash in the merged resources. The result, the project, its Android Gradle Plugin and compile SDK versions, and anything that failed are recorded in section 11. A failure is fixed and the rehearsal rerun before any tag. The browser proof (proof/web-outputs.html, served by scripts/serve-proof.mjs) is rerun at this MINOR against the same artifact, in Chrome and Firefox, and recorded (CLAUDE.md section 3).
9. Deploy: review against intent-cr-07, spec.md and this file, findings by severity; README.md's and spec.md's "from the release that first carries them" matched to the tag (spec.md asked first); the pull request marked ready and v1.5.0's release notes drafted (the new files, how to take them, the unverified readings of spec.md 4.7.2, what is left out). The owner merges and tags; `attach` and `rebuild` run; the owner publishes; the immutable check is run and recorded. After the merge: the merge record in a second small pull request.

## 7. Stubs
None.

## 8. Risks
1. **A resource form Android refuses** (the float item's syntax is undocumented; D-133). Mitigation: the owner's Android build at step 8, before any tag; nothing is published until it passes.
2. **The converter draws a shape wrongly** (an arc's flags, a rounded corner, a line's ends). Mitigation: made-up tests per element with exact expected path data; the owner's render at 24 and 16 at step 8, compared with the SVG.
3. **A zip that differs between runs or Node versions.** Mitigation: stored entries only, fixed dates, order and attributes; the two-run test; `rebuild` on a fresh runner.
4. **The CRC-32 source.** If `node:zlib` has no `crc32()` on Node 26, the table-driven one is used, tested against known values.
5. **The shared module changes a web output.** Mitigation: step 2 compares every web output byte for byte before and after; `rebuild` would catch it at the tag too.
6. **A name clash in an app's merged resources.** Mitigation: the `corp_` prefix (D-122, D-127); the uniqueness test; the owner's build.
7. **The name guard's first release.** v1.5.0 is the first with zips, so their contents are guarded only from the release after it; the file names are guarded from v1.5.0 against v1.4.0's set (which they only add to).
8. **The first app.** It compares fonts/fonts.json and icons/icons.json exactly; neither changes. Release files are added only.

## 9. Proof
- `node --test "scripts/*.test.mjs"` green after every step (173 tests today; each new test listed at its step); each new check's failing run shown first.
- Each command prints its "ok".
- Step 2: every web output byte for byte equal before and after the shared module.
- The guard: a made-up drawable failing for each of its five rules, named.
- The rehearsal's run (section 11): every file staged and checked before the upload; `rebuild` passes against the throwaway draft; the draft deleted; the staged files kept as the run's artifact.
- The owner's Android build (step 8, section 11).
- The browser proof rerun at this MINOR (step 8, section 11).
- The rounded-colour test (D-131) and the resource-name uniqueness test, each with a made-up failing case.
- `git diff 0400879 --stat -- tokens/ icons/ fonts/` shows nothing: no token, icon or font file changed.
- Every link and anchor in changed documents resolves; tables of contents unaffected or updated.
- `git diff --check` clean; CR and LF counts equal in every changed file; no whole-file change except the new ones.
- After the release: the immutable check's output (section 11).

## 10. Decisions needed from you
0. This file.
1. **The shared module** (Build): move `readLayers()`, `resolveValue()` and `numberText()` from web-tokens.mjs into scripts/token-layers.mjs (leaning, as iteration 11 decision 1 said; the web outputs proven unchanged at step 2), or import them from web-tokens.mjs as they are. Maintainability: one module both generators read, against Android's generator depending on the web's file. The checks' run time: no real difference (one more small module). Cost to an app raising its pin: none, since no output changes.
2. **The name guard into the zips** (Build): extend it to each zip's entry paths and resource names (leaning; D-97 freezes them), or guard only the zip's file name, leaving its contents to review. Maintainability: one more reader in rebuild-check.mjs, using `readZip()`. The checks' run time: a few small tests, expected well under a second. Cost to an app: none; it protects apps from a silent rename.
3. **The CRC-32 look-up** at step 3: one `node -e` run on this machine, asked first.
4. **The Android project** for step 8's proof: the first app (ATS) or a throwaway; the owner's choice at step 8.
5. **The release**: v1.5.0, MINOR (a new output format; no source file changes).
6. At step 7: the wording of CLAUDE.md sections 3 and 8, each shown before it is written.

## 11. Status and notes
- 2026-12-15: drafted after Design closed (spec.md approved at df2b8de). Checked the same day for completeness, accuracy and sequencing, at the owner's request; ten fixes made before approval: the intent's commits named rightly; release.yml's paths (only `icons/**` is new); `stageAll()` already holding the uniqueness check and taking byte outputs; `LICENSE-lucide.txt` staged and checked like the font licences; D-131's rounded-colour test and D-127's name uniqueness added to step 4; the browser proof's rerun at this MINOR (CLAUDE.md section 3); "the release that first carries them" matched to the tag at step 9; the rehearsal artifact's 7 days; the Android build allowed early, after step 6.
- 2026-12-15: approved by the owner and committed as step 1 (0c90bc3). Three notes of the owner's with the approval: (1) `stageAll()`'s clash message (scripts/release-files.mjs, "an output with a font's or a licence's name") is said for any clash, an output's included; at step 6 it names the asset it really clashes with, shown by step 6's tests; (2) step 2 holds two concerns, the shared module and check 9's reserved words, and may be split into 2a and 2b, each its own commit, if the owner wishes; (3) the owner pushes the branch before step 2.

## 12. Findings
None yet.
