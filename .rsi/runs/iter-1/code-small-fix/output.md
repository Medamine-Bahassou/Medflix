# Episode chips cramped on phones — smallest fix

## Proposal (exact change, `style.css` only, phone block only)

Both lines already exist inside the phones block `@media (max-width: 760px)` (`style.css:436`). Change only those two lines (`style.css:485-486`):

```diff
-  .eps { grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 8px; }
-  .ep { min-height: 46px; padding: 8px 4px; gap: 5px; }
+  .eps { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 12px; }
+  .ep { min-height: 52px; padding: 12px 8px; gap: 6px; }
```

Nothing else in the file changes. The base rules at `style.css:238-241` (`minmax(120px, 1fr)`, `gap: 10px`, `.ep { min-height: 48px; padding: 10px 8px; gap: 6px; }`) are untouched, so the desktop look is byte-for-byte the same — the new values apply only at ≤760px.

## Why this is the cramped spot

- **Width:** the phone grid floor is 78px vs 120px on desktop. On a 390px phone (358px content after the 16px gutters, `style.css:437`) that fits 4 chips of ~84px; the 96px floor fits 3 chips of ~111px. On 430px: 4 × ~94px → 3 × ~125px. Padding alone cannot fix this — the grid cell fixes the tap width, so the column floor has to move.
- **Separation:** inter-chip `gap` is 8px (desktop: 10px); 12px gives fat fingers a real dead zone between targets, which is what stops adjacent-episode mistaps.
- **Height:** 46px is below the project's own floor — `.claude/rules/ui.md:67` requires `.ep` ≥48px on phones, and desktop already uses 48px. 52px clears that floor with a small margin while staying denser than Android's ≥56dp rows (`Screens.kt:609`).
- **Interior:** inline padding 4px → 8px (the desktop value) and inner `gap` 5px → 6px (also the desktop value) stop the label crowding the seen-check (`::after`, `style.css:246`) and the download dot.

Every new number is either an existing desktop/grid value or a modest step toward the Android row height — no new colours, radii, tokens, or type sizes, so the UI finish gate (tokens, radius scale) is satisfied by construction.

## What else must change

**Nothing in app code.** Specifically:

- **No JS / strings:** no builder, markup, or `STR` change — the chips are the same `<a class="ep">` elements (e.g. manga chapters, `manga.js:342,350`); this is purely how big their cells are.
- **No Android change, and why:** Android has no chip grid to mirror — `DetailPage` renders episodes/chapters as full-width rows with `heightIn(min = 56.dp)` (`android/app/src/main/java/com/medanime/app/ui/Screens.kt:607-609`), already above this proposal's target. Per `ui.md` gate 6, the reason it doesn't apply is that the equivalent surface there is already comfortable. (Web anime/cinema episodes likewise use `.eps.list` rows, `app.js:2042`, `cinema.js:436`, not these chips.)
- **Generated web copy:** do not hand-edit `www/`. When this is actually landed, `npm run build:web` copies `style.css` into `www/` (`package.json:9`) — that regeneration is the only follow-up artifact.

## Side effects to verify when implementing (not blockers)

- `.eps.list` episode rows: their own rules (`style.css:253-254`, higher specificity) keep the list grid, `min-height: 0`, and 8px padding, so anime/cinema rows are unchanged except inheriting the 12px grid gap instead of 8px — slightly airier, no breakage. The phone thumbnail rule (`style.css:487`) is untouched.
- Novel chapter cards (`.nv-chapters .ep`, `style.css:1097`) keep their 16px padding (higher specificity); they only gain the wider column floor and 48→52px minimum height, both harmless.
- On a 320px phone the grid drops from 3 to 2 columns (~138px chips) — intended, and the manga list already scrolls inside `.ch-scroll` (`style.css:1095`), so no page-length problem.
- States (`.seen`, `.last`, `.dld`, `:active`, selecting) are colour/transform only and unaffected; RTL is unaffected since the grid is symmetric and no physical properties are introduced.

## Not checked

This is a proposal only (no files edited, no device run). Before calling it done, check 320 / 360 / 430px widths and both the manga chip grid and an `.eps.list` page, per `ui.md` gates 4–5.
