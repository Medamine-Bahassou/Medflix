# UI rules — Medflix

Read before any visual change, web (`style.css`/`app.js`) or Android (`ui/*.kt`).
One source of truth: this file. `CLAUDE.md` and `AGENTS.md` only point here.

## Style (the look)

Netflix dark, AMOLED black. Flat surfaces, `#f5f5f5` text, one red accent.
No gradients except scrims over artwork, the loading shimmer, and progress tracks.
No purple/blue accent gradients, no glow, no emoji-as-icons (use `ICON.*` SVGs).

Tokens — use these, never invent a colour. Same meaning in both spellings, keep in sync (`Soft`/`--soft` differ by one step today, `#ccc` vs `#ddd`):

| Meaning | web (`style.css` `:root`) | Android (`NativeActivity.kt`) |
|---|---|---|
| background | `--bg #000` | `Bg` |
| accent | `--red #e50914`, `--red-dark #b20710` | `Red` |
| card surface | `--card #141416`, `--surface #18181b`, `--surface-hi #26262a` | `CardC` (still `#181818` — Android lags the redesign) |
| muted text | `--muted #8e8e93`; secondary `--text2 #e5e5e5`, primary `--paper #f5f5f5` | `Muted` (still `#9A9A9A`) |
| soft text/icons | `--soft #ddd` | `Soft` |
| success / error / queued / star | `--ok #46d369` / `--bad #ff6b73` / `--warn #ffc93c` / `--gold #f5c518` | `Gold` (star) |
| raised / panel surface | `--raise #1c1c1c`, `--panel #161616` | — |
| page gutter | `--gutter: 4%` (phones: `16px`) | screen padding |
| motion | `--ease cubic-bezier(.2,.8,.2,1)` | — |

Alpha whites and black scrims are a ramp, not free choice: reuse the exact step
already used for that job (the `--w12…--w55` ramp and `--glass` in `:root`,
`#000a/#000c/#000e` scrims, `--red-ghost`/`--red-33`). A new step needs a new
named token in `:root` (and the Kotlin mirror), never a one-off hex in a component.
Legacy tail: a few 1–3-use grey shades from before the token pass — converge on
the nearest token when you touch them; don't add new ones.

Documented exceptions (leave them): the episode-rating scale colours (`.eg-t0…t6`),
novel-reader paper themes (`.nv-reader[data-paper=…]`), the drawn logo art, and
the TV/onboarding mock drawings (`.tv-*`, `.ob-*`) — they're pictures of UI, not UI.

Radius scale (redesign): `--r-10 10px` cards/episode chips · `--r-sm 4px` badges/small
controls · `--r-xs 6px` small thumbs · `--r-md 8px` posters/thumbs · `--r-lg 12px`
lists/menus · `--r-modal 16px` modals · `--r-pill 999px` buttons and pills · `50%`
circles · micro `2–3px` for bars/dots only. Don't invent a new radius; the sheet
family (`18/20/22px`, per surface) is grandfathered — converge strays on a token
when you touch them.

Type: `-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "Noto Sans Arabic",
"Noto Kufi Arabic", system-ui` at `15px/1.5`, antialiased. Page `h1` 28px/700,
`letter-spacing: -.025em` (22px phone) with the red bar; row titles
`clamp(18px, 1.35vw, 21px)`; card title 13.5px/600, meta 11.5px in `--muted`;
hero/detail titles 800 weight, `letter-spacing: -.03em`, clamped lines.
Numbers, counts and episode numbers: `font-variant-numeric: tabular-nums`.

## Build with what exists

Reuse before writing: `card()`, `row()`, `grid()`, `skel()`, `emptyState()`,
sheets (`.sheet-wrap`/`.sheet`, `confirmSheet`, `storageSheet`/`updateSheet`),
`toast(msg, bad)`, `.btn` (pill; tonal by default, `.red` main action, `.play` white
hero action, `.small`), cards wide (260px) by default or tall (176px, `body.tall-cards`
setting) — don't add a third card width,
`.icon-btn`, `.chip`, `.dd` menus, `.set-row`/`.set-list` settings rows.
A change is an addition to these, not a restyled copy: show the diff/addition,
don't restate a whole component's CSS. New class only when no builder fits,
named like its neighbours.

## Arabic first, RTL (default language is `ar`)

- Every user-visible string in `STR` in **both** `ar` and `en`, read via `t('key')`.
  Android `Str.kt`/`Icons.kt` are generated from the JS — mirror there, don't hand-drift.
- Logical CSS only: `inset-inline-start/end`, `padding-inline`, `margin-inline`,
  `text-align: start`. Physical `left/right` only for things that must not flip
  (`.arrow` is `direction: ltr`; the reader's zoom math).
- Wrap numbers and Latin text in LTR isolates (`⁦…⁩`); titles get `dir="auto"`.
- Directional icons use `svg.ph-dir` (mirrored in RTL). No `[dir=rtl]` overrides
  beyond flips like these and the hero/detail scrims.

## Phones (`@media (max-width: 760px)`)

- Bottom dock of ≤5 sections + the ☰ drawer; respect `env(safe-area-inset-*)`.
- Touch targets ≥44px on phones (`.btn` 44, `.ep` ≥48, `.icon-btn` 44, chips/tabs 44).
  Desktop pointer density may go to 36px in menus/toolbars — never on a touch surface.
  Deliberate compact clusters (reader speed/seek buttons) stay small; they're secondary.
  Anything hover-only on desktop needs a phone equivalent (e.g. `.card .fav`
  is always visible on phones).
- Inputs ≥16px font (no focus zoom). Pull-to-refresh and swipes must not fight
  `.track`, `.fchips`, `.hero` horizontal scrolling.
- Hero, rows and grids reflow at this breakpoint — check both widths, always.
  The one `≤480px` block is the novel reader's header compaction — not a general breakpoint.

## Every state, every time

Loading (`skel()`/`.spin`), empty (`emptyState()`), error (`toast(msg, bad)` +
`noNames()` — never a source/site name in the UI), disabled (dimmed + no pointer),
selected/on, seen/watched, keyboard focus. A component without its states is unfinished.

## Motion and focus

Animate `transform`/`opacity` only, with `--ease`; `.15–.3s` for states,
`.4–.6s` for page/hero entrances. Nothing animated outside the existing
`prefers-reduced-motion` behaviour. `:focus-visible` is a 2px white outline,
offset 2px — don't remove it (range inputs ring the thumb instead).
Icon-only buttons need `aria-label`/`aria-pressed`; decorative posters `alt=""`
when the title beside them already names the card.

## Management & content logic

How stateful actions behave — the logic behind the pixels. Shared fixes go in the
shared function (`toggleList`, `epActions`, `settingsView`), never forked per call site.

- **Destructive actions are recoverable.** Removing one item (My List, hidden, seen):
  instant + Undo toast holding an exact snapshot (including the sort key `at`, so the
  item returns to its old place, not the top); fast successive removals coalesce into
  one batch. Bulk/clear-all: `confirmSheet` stating the count first, then the same
  Undo. Files-on-disk deletes (downloads) keep their confirm sheet — undo can't undelete files.
- **Settings have one source and take effect live.** One builder serves phone page and
  desktop modal; persist the whole key (`persist('prefs')`); default-on prefs read as
  `=== false` so existing users see no change. A display pref that must flip everywhere
  at once — behind the open modal, on already-rendered rows, on async-inserted badges —
  uses a `body` class (`applyCards`/`tall-cards` precedent), not a render-time gate.
- **Seen ≠ opened.** Marking an episode seen happens when playback actually starts,
  not when its row is tapped (a dead host must not consume the episode). Manual
  mark/unmark repairs the carry-on pointer in the same helper: watching through the
  pointed episode advances to the next unwatched, unmarking it retreats to the
  previous unwatched; all seen = caught up, no Resume offered. One shared helper
  (`markSeen`-style) for episode list, downloads list, player and cinema — no hand-rolled copies.
- **Long lists stay navigable.** Batch/paginate rendering (24 at a time), seed the first
  window so the carry-on marker is in the DOM, and show progress (`watched/total`).
  "Select all" must say its scope (rendered slice vs filtered catalog) in its label —
  never silently mean 24 of 1,200. Catch-up needs range operations over catalog order
  (mark previous watched, select from/to here), not just per-row ticks; large ranges
  confirm with a count. Ranges ignore view filters (reverse, hide-filler) and say so.
- **Bulk downloads are batched and guarded.** Queue once, persist once, pump once
  (the `queueChapters` pattern), one toast; confirm past a small threshold naming the
  count and how many are skipped (already saved/downloading). On the website, never
  collect an unbounded multi-file batch in memory: chunk it, and save partial results
  when one host fails (the manga `gather()` behaviour), instead of all-or-nothing.

## Android parity

Web and Android are one app in two shells. A UI change lands in both:
tokens above, `STR` ↔ `Str.kt`, `icons.js` ↔ `Icons.kt`, builders ↔ the Compose
shared builders in `NativeActivity.kt`/`Screens.kt`. If a change spans one
platform only, say why in the answer.

## Finish gate — run before calling UI work done

1. Colours/radii/type come from the tokens above (no new hex, no new alpha step)?
2. Strings in `STR` `ar` **and** `en`? No site names, no emoji icons?
3. RTL checked: logical properties, isolates on numbers/Latin, icons flip?
4. Phone (≤760px + safe areas, ≥44px targets) and desktop both checked?
5. Loading / empty / error / disabled / selected / focus states present?
6. Android equivalent made, or the reason it doesn't apply stated?
7. Smallest diff on existing builders — no restated component, no new file/class without need?

If any answer is no, it's not done. Say which gate you couldn't check (e.g. no device)
instead of claiming it passes.
