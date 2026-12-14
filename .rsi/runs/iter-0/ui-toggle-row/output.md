# Proposal: "Continue watching row" settings toggle

No app files were edited — this is the implementation that would be added.

## Why one insertion covers both surfaces

Medflix has a single settings builder, `settingsView(root)` in `app.js` (line 332):

- on phones it renders as the `#/settings` page (`settingsView(view)`),
- on desktop it renders inside the gear modal (`openSettings()` calls
  `settingsView(settingsModal())`, line 419).

Both draw the same `secs` array. So adding **one row to the existing Playback
section** (`id: 'play'`, lines 345–346 — home alongside `skipIntroSet` and
`heroTrailerSet`, the app's other default-on display toggles) puts the toggle
on the phone settings list *and* the desktop settings panel, with no
duplicated markup. The switch styling already exists for any checkbox inside
`.set-box .set-row` (`style.css` lines 813–819: 38×22 pill, `--red` when on,
RTL knob flip, `:focus-visible` ring), and the desktop card layout
(`@media (min-width: 761px)`, lines 789–812) and the phone stacked list
(lines 782–786) both style `.set-list`/`.set-row` automatically.

Preference key: `prefs.continueRow`, **default on** for existing users —
every check is `=== false`, exactly like `skipIntro` (line 2380) and
`heroTrailer` (line 1191). Shown/hidden state only; watch history itself is
never touched.

## 1. Strings — `STR` in `app.js`, both languages (next to `skipIntroSet`)

Arabic (line 42 area, `ar: { … }`):

```js
continueRowSet: 'صف تابع المشاهدة', continueRowHint: 'يعرض الحلقات والفصول والروايات التي بدأتها ولم تنهِها في الصفحة الرئيسية.',
```

English (line 80 area, `en: { … }`):

```js
continueRowSet: 'Continue watching row', continueRowHint: "Show episodes, chapters and novels you started but didn't finish on the home page.",
```

## 2. The row — append to the Playback section body (`app.js` line 346)

```js
body: `<div class="set-list"><label class="set-row"><i class="set-tile">${ICON.skipForward}</i><span>${t('skipIntroSet')}</span><input type="checkbox" id="intro-on" ${store.prefs.skipIntro === false ? '' : 'checked'}></label><label class="set-row"><i class="set-tile">${ICON.play}</i><span>${t('heroTrailerSet')}</span><input type="checkbox" id="trailer-on" ${store.prefs.heroTrailer === false ? '' : 'checked'}></label><label class="set-row"><i class="set-tile">${ICON.timer}</i><span class="set-lab">${t('continueRowSet')}<small>${t('continueRowHint')}</small></span><input type="checkbox" id="cont-on" ${store.prefs.continueRow === false ? '' : 'checked'}></label></div>`
```

Notes:

- Same shape as the two rows above it: `<label class="set-row">` (whole row
  toggles), `set-tile` icon (`ICON.timer` already exists in `icons.js`),
  label span, checkbox with the default-on `${… === false ? '' : 'checked'}`
  expression.
- The hint goes **under** the label inside the same span (`<small>`), in the
  muted style the storage row already uses (`.set-stor .set-row small`,
  `style.css` line 936). The label is a plain translated string — `esc()` is
  not needed for `t(...)` values, matching the neighbouring rows.

## 3. CSS — hint under the label (`style.css`, by the storage-row rules at line 934)

```css
/* a settings row's label with its hint under it (the storage row's pattern, generalised) */
.set-row > span.set-lab { display: grid; gap: 2px; min-width: 0; }
.set-lab small { color: var(--muted); font-size: 13px; font-weight: 400; line-height: 1.45; }
```

`var(--muted)`/13px matches `.set-card .hint` (line 841). Grid stacking keeps
the hint under the label in RTL too (logical layout, no physical offsets).

## 4. Persist it — next to the other two handlers (`app.js` lines 378–379)

```js
$('#cont-on').onchange = e => { store.prefs.continueRow = e.target.checked; persist('prefs'); if (settingsModal()) route(); }; // the page behind the desktop modal redraws with/without the row
```

`persist('prefs')` is the app's standard whole-key save; `route()` behind the
modal mirrors the interests handler (line 385). On the phone page no redraw is
needed — the home page re-renders on navigation, where the guard below applies.

## 5. Actually hide the row — gate the two render sites

Home (`app.js` line 1274):

```js
${store.prefs.continueRow === false ? '' : row(t('continueWatching'), continued(['anime', 'cinema', 'manga', 'novel'].filter(k => wants(k === 'novel' ? 'novels' : k))))}
```

Anime home (`app.js` line 1288):

```js
${store.prefs.continueRow === false ? '' : row(t('continueWatching'), continued(['anime']))}
```

`row()` already returns `''` for empty items (line 741), so the guard is a
pure display condition — the per-card × removal and history keeping are
unchanged when the row is shown again.

## 6. Android equivalent (native app, same preference key)

`Str.kt` is generated from `STR`, so the same two keys land in both its
Arabic and English maps (beside `skipIntroSet`, lines 299/734), and the row is
one `Toggle` in `Settings.kt`'s Playback group, after the skip-intro toggle
(line 120) — `Toggle` already renders its third argument as the hint
(`supportingContent`) under the title, the whole row clickable, red switch:

```kotlin
Toggle(Ic.timer, t("continueRowSet"), t("continueRowHint"), Store["prefs"].optBoolean("continueRow", true)) { Store["prefs"].put("continueRow", it); Store.persist("prefs") }
```

(`Ic.timer` already exists in `Icons.kt`.) Then gate the three continue-rows
the same way — wrap each `item { CardRowView(t("continueWatching"), …) }` in
`if (Store["prefs"].optBoolean("continueRow", true))` at `Screens.kt:80`,
`Screens.kt:97` and `CinemaScreens.kt:27`.

## If applied, verification

Toggle off → row gone from Home and Anime after navigating back (and instantly
behind the desktop modal); toggle on / fresh install → row back (default on);
preference survives reload via `prefs`; switch keyboard-focus ring and RTL
knob direction unchanged (existing CSS); Arabic and English labels both render.
