# RSI changelog

One entry per iteration: hypothesis (one human sentence), evidence (case ids +
failure tags), files changed, score delta, verdict KEEP/REVERTED, human spot-check.

## iter-0 — baseline
- Hypothesis: n/a (baseline)
- Evidence: composite 4.12 (correct 4.50, readable 3.50, interact 4.25, adhere 4.25, ui 4.00). UI cases score readability 3: long dense dumps, verdict buried, whole components restated instead of the small addition.
- Verdict: BASELINE

## iter-1 — UI rules file + diff-only presentation
- Hypothesis: If UI work must reuse the existing builders/tokens and show only the addition (not a restated component), with a finish checklist for RTL/phone/states/Android, then readability and adherence on UI cases rise without correctness falling.
- Evidence: ui-toggle-row + ui-poster-card readability 3 (INSTRUCTION_BLOAT + INSTRUCTION_GAP: CLAUDE.md Style is 5 buried lines, no states/reuse/presentation rule anywhere).
- Files: .claude/rules/ui.md (new), AGENTS.md (new, pointer), CLAUDE.md (Style shrunk to a pointer — one source of truth).
- Verdict: KEEP — composite 4.12 → 4.32 (+0.20 ≥ 0.15), no correctness drop. Readability 3.50→4.00, adherence 4.25→4.75, correctness/UI unchanged. Residual: ui-poster-card readability still 3 (233-line answer; next hypothesis: cap proposals at diff + one language's markup, note the other's deltas).

## app style fix (after KEEP, mechanical, not scored)
- style.css: 201 exact-value substitutions into new :root tokens (--soft/--ok/--bad/--warn/--raise/--panel/--w12…--w40/--red-ghost/--gold/--r-sm/--r-md/--r-lg). Verified reversible: undoing every substitution reproduces the pre-edit file byte-for-byte (modulo LF), so zero visual change. Braces balanced; every new var() defined.
- NativeActivity.kt: new Soft/Gold tokens beside Bg/Red/CardC/Muted; the 3× #CCCCCC and 2× #F5C518 literals now use them (hex remains only in the definitions). No other Soft/Gold in the ui package.
- Not verified: `./gradlew :app:compileDebugKotlin` fails in this checkout before Kotlin evaluates (missing generated capacitor-cordova-android-plugins/cordova.variables.gradle) — pre-existing environment gap, unrelated to this change. Run `npm run apk` / gradle test on a set-up checkout to confirm.
- Not done: alpha ramp not merged (12/14/1a… kept as distinct exact tokens); judgement call for a future session if you want the visible-consolidation version.
- Rebased onto origin/main 3bbf40f (UI redesign: --card #141416, --surface/--surface-hi, --muted #8e8e93): style.css conflict resolved by taking the redesigned file and re-applying the same exact-value pass (143 substitutions, verified reversible); ui.md token table updated to the new values. CLAUDE.md/Kotlin merged clean.
- Post-push audit vs the redesign (user: fix based on the new style): ui.md type/radius/button/phone facts corrected (pill .btn, 260px wide / 176px tall cards, h1 28px, card 13.5/11.5px, -apple-system stack, sole ≤480px novel-reader block); new exact tokens --r-xs/--r-10/--r-pill tokenised (36 substitutions, reversible). Android CardC/Muted values left as-is (documented lag), not silently recoloured.
- Conformance pass (user: make sure the web app follows the rules): inputs .ep-tools/.fsearch to 16px (no focus zoom), phone touch targets to 44px (.btn.small, .fchip, .det-tabs, player .dd-btn, main .icon-btn sizes), .arrow visible on :focus-within, app.js hero-chips padding inline style -> var(--gutter); frequent redesign hexes/rgba whites tokenised (--paper/--text2/--w17…--w55/--thumb/--glass/--red-33, rgba converged to nearest ramp step ≤0.5% alpha), stray radii converged (99px->pill, 14->r-lg, 9/11->r-10, 7->r-md, 5->r-sm, 16->r-modal). Verified by re-audit + Electron screenshots (onboarding, home error state, phone dock). Legacy 1-3-use shades and sheet-family radii documented as converge-when-touched, not silently recoloured.
- Mobile pass (user: misleading styles in responsive web, web only): every phone-reachable target under 44px raised (sheet/drawer/nav/reader/novel-reader icon buttons, drawer language, context-menu items, #rsel/#nxt, range inputs via height:44 tested in-browser, cast/row-title links), .search-clr given a 44px tap area via ::after. False alarms checked in-browser: drawer language row is not clipped (rects measured), dock clearance 82px > 66px occupancy. Re-audit leaves only SVG children, desktop-only controls, and deliberate compact reader clusters. Verified with Electron screenshots at 390px (settings, filter, search panel, drawer) before/after.
- Deep audit (user: find more style issues): contrast computed for token pairs — .ep.seen #ffffff70 was 4.35:1, raised to #ffffff85; added explicit ::placeholder colour (was UA-dependent); .sync-in had no visible focus (global input rule removes the ring) — ring restored; TVmaze attribution (.cast-source) was unstyled bright text — now muted/underlined via .cast-source, class added in cast-info.js attribution(); dead .wb-toolbar rule removed. Checked clean: no transition:all, !important all documented, overflow clip is progressive enhancement, RTL screenshot (settings+drawer at 390px) flips correctly, toast/dock rects measured correct in RTL.
