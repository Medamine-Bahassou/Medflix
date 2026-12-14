# Episode chips (.ep) on phones — smallest comfortable-tap fix

## What is cramped today

Phones do not inherit the desktop sizing; the existing `@media (max-width: 760px)` block in `style.css` (lines 485–486) actively shrinks the chips below desktop size:

```css
/* desktop base, lines 238–239 — do not touch */
.eps { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 10px; }
.ep  { … min-height: 48px; padding: 10px 8px; gap: 6px; … }

/* phones today, lines 485–486 — smaller in every dimension */
.eps { grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 8px; }
.ep  { min-height: 46px; padding: 8px 4px; gap: 5px; }
```

So on a phone each chip can be as narrow as 78px, sits only 8px from its neighbours (easy to mistap), is under the usual 48px minimum tap height, and has just 4px of side padding — tight once the "seen" check (12px + gap) or a three/four-digit episode number is inside.

## The exact change

Two lines, only inside the existing phone media query in `style.css`. Nothing else in the file changes:

```diff
-  .eps { grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 8px; }
-  .ep { min-height: 46px; padding: 8px 4px; gap: 5px; }
+  .eps { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 10px; }
+  .ep { min-height: 56px; padding: 12px 8px; gap: 6px; }
```

Why these numbers:

- **96px minimum + 10px gap** (the desktop gap): on a typical 360px phone the content width is 328px (16px gutters), so 4 columns would need 414px — it stays at 3 comfortable columns of ~103px. On a 430px phone it is still 3 columns of ~126px instead of 4 squeezed ones. The trade-off is slightly more vertical scrolling on long episode lists; that is the point of the complaint.
- **56px minimum height**: above the 48px tap-target minimum, and matches the 56dp row height the native Android app already uses (see below).
- **12px/8px padding** (the desktop inline padding, a bit more vertical): long numbers and the seen check stop touching the chip edges.

Because both lines sit inside `@media (max-width: 760px)`, the desktop look above 760px is byte-for-byte unchanged, including the base `.ep` rule.

## What else must change

**Nothing in `app.js`, HTML, strings, or colours.** No new tokens, builders, or files. Three knock-on effects were checked and need no compensating edit:

1. **List view (`.eps.list`) is unaffected where it matters.** Its rules (lines 253–254) have higher specificity (`0,2,0`) than the phone `.ep` rule (`0,1,0`), so its padding, `min-height: 0`, gap, and thumbnail width win exactly as today. Only the grid gap between list rows goes 8px → 10px, which is consistent with the fix.
2. **Manga/novel chapters reuse `.ep` harmlessly.** `.nv-chapters` overrides the grid template (line 1096) and `.nv-chapters .ep` overrides padding to 16px (line 1097), so those layouts keep their shape; the taller `min-height` is a no-op there because their content plus padding already exceeds 56px. Plain chapter grids that use `.eps`/`.ep` directly simply get the same roomier tap targets, which is desirable.
3. **Android needs no parity change.** The native app does not use this CSS; its episode/chapter rows in `Screens.kt` (`DetailPage`, ~line 604) are full-width rows with `heightIn(min = 56.dp)` — already the size proposed here.

One consequence, not an edit: `www/` is generated, so never hand-edit it — when this change is actually applied, `npm run build:web` copies the new `style.css` across (per `package.json`).

## How to confirm (when applied)

- At desktop width (>760px): chips pixel-identical to before.
- At 360px and 430px widths: 3 columns, 56px tall, no label wrapping for episodes like 1000+, seen check and download dot still clear of the text.
- List view on a phone: still thumbnail rows, unchanged.
- RTL/Arabic: no logical-property changes involved, so nothing to flip.
