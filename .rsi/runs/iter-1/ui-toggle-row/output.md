# Continue watching row — settings toggle (implementation, not applied)

No app files were edited. Below is the code that *would* be added, in the existing
builders. One web change covers both surfaces named in the task: phones open
settings as the `#/settings` page (`settingsView(root = view)`, `app.js:332`), the
desktop opens the same `settingsView(settingsModal())` in a modal
(`openSettings()`, `app.js:419`) — it is one function, one `secs` list, so a single
row lands in both the phone list and the desktop panel (a tab there, stacked on
phones). No `index.html` change and no new `window.api` call: the row is rendered
by `settingsView`'s template literal, and `store.prefs` is already persisted whole
with `persist('prefs')`.

Placement: the existing **Playback** section (`app.js:345-346`), next to the two
toggles already there (`skipIntro`, `heroTrailer` — the latter is also a home-screen
toggle, so this is the same job). No new section, tab, class, colour, or icon:
`ICON.timer` already exists (`icons.js:64`) and is not directional.

## 1. Web — strings (`app.js`, `STR`, both languages, next to `heroTrailerSet`)

Arabic first (default language), keys named like their neighbours (`*Set` = the
settings label):

```js
// ar (app.js:42, beside heroTrailerSet / skipIntroSet)
continueRowSet: 'صف «تابع المشاهدة»', continueRowHint: 'إظهار صف «تابع المشاهدة» في الصفحات الرئيسية.',

// en (app.js:80, beside heroTrailerSet / skipIntroSet)
continueRowSet: 'Continue watching row', continueRowHint: 'Show the Continue Watching row on the home screens.',
```

## 2. Web — the row (`app.js:346`, third `<label class="set-row">` in the Playback `.set-list`)

```js
body: `<div class="set-list"><label class="set-row"><i class="set-tile">${ICON.skipForward}</i><span>${t('skipIntroSet')}</span><input type="checkbox" id="intro-on" ${store.prefs.skipIntro === false ? '' : 'checked'}></label><label class="set-row"><i class="set-tile">${ICON.play}</i><span>${t('heroTrailerSet')}</span><input type="checkbox" id="trailer-on" ${store.prefs.heroTrailer === false ? '' : 'checked'}></label><label class="set-row"><i class="set-tile">${ICON.timer}</i><span>${t('continueRowSet')}<small>${t('continueRowHint')}</small></span><input type="checkbox" id="continue-on" ${store.prefs.continueRow === false ? '' : 'checked'}></label></div>` },
```

Notes on why this shape:

- `<label class="set-row">` + `input[type=checkbox]` is the existing toggle row
  (`.set-list`/`.set-row`, `style.css:850-857`); the whole row is the touch target
  (min-height 54px in `.set-box`, 56px base — above the 44px floor) and the checkbox
  is the switch, styled by the existing rule
  `:is(.set-box .set-row, .nv-toggle) input[type=checkbox]` (`style.css:814-819`:
  `--red` when on, RTL thumb flip, 2px `:focus-visible` outline). No new CSS for the
  switch itself, and no new colour/radius/alpha step.
- Default-on follows the neighbours exactly: checked unless the saved pref is
  literally `false` (`store.prefs.continueRow === false ? '' : 'checked'`), so
  existing users see no change until they turn it off.
- The hint under the label is a `<small>` inside the row's `<span>`, reusing the
  storage row's two-line span (`<span><b>…</b><small>…</small></span>`, `app.js:236`).

## 3. Web — the only CSS touch (`style.css:934-936`): generalise the storage rule

The two-line span is currently scoped to `.set-stor`. Widen those two selectors to
any `.set-row` whose span carries a `<small>` — same declarations, same
`var(--muted)`, so the storage row renders unchanged:

```css
/* was: .set-stor .set-row > span { display: grid; gap: 2px; min-width: 0; } */
.set-row > span:has(> small) { display: grid; gap: 2px; min-width: 0; }
/* unchanged: .set-stor .set-row b { … } (style.css:935) */
/* was: .set-stor .set-row small { color: var(--muted); font-weight: 500; } */
.set-row > span > small { color: var(--muted); font-weight: 500; }
```

(`:has()` is already used in this stylesheet, e.g. `.page h1:has(.h1-back)`.)

## 4. Web — handler (`app.js:378-379`, beside `intro-on` / `trailer-on`)

```js
$('#continue-on').onchange = e => { store.prefs.continueRow = e.target.checked; persist('prefs'); };
```

## 5. Web — consume the pref (otherwise the toggle is dead)

Gate the three existing Continue Watching rows with the same default-on test:

```js
// app.js:1274 (home) and app.js:1288 (animeHome)
${store.prefs.continueRow === false ? '' : row(t('continueWatching'), continued(['anime', 'cinema', 'manga', 'novel'].filter(k => wants(k === 'novel' ? 'novels' : k))))}
${store.prefs.continueRow === false ? '' : row(t('continueWatching'), continued(['anime']))}

// cinema.js:390 (cinemaHome)
${store.prefs.continueRow === false ? '' : row(t('continueWatching'), continued(['cinema']))}
```

Like `heroTrailer`, the change applies on the next draw of the home screen; the
handler intentionally does not force a redraw, matching the neighbouring toggles.

## 6. Android equivalent (`android/.../ui/Settings.kt`, Playback group, `Settings.kt:119-125`)

One line in the existing `Toggle(...)` builder (icon, title, subtitle-under-title,
whole-row tap, red `Switch` — `Settings.kt:92-93`), mirroring `skipIntroSet` on
line 120, including its default-`true` read and whole-`prefs` persist:

```kotlin
Group(t("playback")) {
    Toggle(Ic.next, t("skipIntroSet"), t("skipIntroHint"), Store["prefs"].optBoolean("skipIntro", true)) { Store["prefs"].put("skipIntro", it); Store.persist("prefs") }
    Toggle(Ic.timer, t("continueRowSet"), t("continueRowHint"), Store["prefs"].optBoolean("continueRow", true)) { Store["prefs"].put("continueRow", it); Store.persist("prefs") }
    // …existing autoPip Toggle unchanged…
}
```

`Ic.timer` already exists (`Icons.kt:67`, the Kotlin mirror of `ICON.timer`), so no
icon work. The two strings go into `Str.kt`'s `ar` and `en` maps with the identical
wording as §1 — `Str.kt` is generated from `STR` (its header, line 3), so mirror
there rather than inventing separate Android copy:

```kotlin
"continueRowSet" to "صف «تابع المشاهدة»", "continueRowHint" to "إظهار صف «تابع المشاهدة» في الصفحات الرئيسية.", // ar map
"continueRowSet" to "Continue watching row", "continueRowHint" to "Show the Continue Watching row on the home screens.", // en map
```

And the same gating on Android (default on, same pref key, so the choice roams via
the shared `prefs` format):

```kotlin
// Screens.kt:80 (home) and Screens.kt:97 (anime) — wrap each item:
if (Store["prefs"].optBoolean("continueRow", true)) item { CardRowView(t("continueWatching"), continued(setOf("anime", "cinema", "manga", "novel").filter { Store.wants(if (it == "novel") "novels" else it) }.toSet()), nav) }
// CinemaScreens.kt:27 (cinema home), same wrap around its CardRowView(t("continueWatching"), continued(setOf("cinema")), nav)
```

## Finish-gate check (`.claude/rules/ui.md`)

1. **Tokens**: no new colour/radius/type — switch styling is the existing
   `.set-box .set-row` checkbox rule; hint reuses `--muted` and the storage-row
   two-line pattern.
2. **Strings**: `ar` + `en` in `STR` (and mirrored in `Str.kt`); no site names, no
   emoji icons (`ICON.timer` / `Ic.timer` SVG).
3. **RTL**: no physical CSS added; label/hint are logical text in the row's span,
   the existing switch rule already flips the thumb in `[dir=rtl]`, and `timer` is
   not a directional icon.
4. **Phone + desktop**: the same `settingsView` renders the phone page and the
   desktop modal; row height ≥54px, whole row toggles.
5. **States**: on/off switch, keyboard `:focus-visible` (existing rule), native
   checkbox semantics via the wrapping `<label>`; no loading/empty/error state
   applies to a static settings row.
6. **Android parity**: §6 (same key, same default, same copy, existing `Toggle`).
7. **Smallest diff**: one row + one handler + one widened selector in web; one
   `Toggle` line in Android. Not edited: `www/` (generated by `npm run build:web`).

Not verified: this is a proposal only — nothing was applied or run, so the
phone/desktop rendering at ≤760px and in the modal still needs the usual visual
check once implemented.
