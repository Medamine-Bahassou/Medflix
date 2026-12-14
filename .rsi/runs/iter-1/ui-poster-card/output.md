# Medflix poster card — implementation (no app files edited)

## Approach: reuse `.card`, add only what is missing

Medflix already has this component: `card()` in `app.js:724-739` emitting
`.card > .img + .badge + .fav + .meta(.t/.s)`, styled in `style.css:157-181`,
inside the horizontal `.track` (`style.css:150`, flex, `overflow-x:auto`).
So there is **no new `.poster-card` class, file, colour or radius**. What the
existing card lacks for this brief is only:

1. a rating in the meta line (`.s` today holds year / episode),
2. a width for the existing-but-unused `.prog` rule (`style.css:181`),
3. a `NEW` string (the badge rule exists, `style.css:174`),
4. keyboard reveal of the favourite button (`:focus-within`, see below).

Everything else — 2:3 cover, scrim, hover lift, phone sizing, shimmer,
`prefers-reduced-motion` — is inherited unchanged (rules cited inline).

Tokens used are the ones already in `style.css:1-10` (`--bg #000`,
`--red #e50914`, `--red-dark #b20710`, `--card #181818`, `--muted #9a9a9a`,
`--gutter`, `--ease cubic-bezier(.2,.8,.2,1)`), radius `4px` on the card
(`--r-sm`), card title 13px/600 and meta 11px (`style.css:172-173`), and the
one existing star step `#ffc93c` already used for rating stars at
`style.css:216`. No new hex, no new alpha step, no gradient beyond the
existing scrim over the artwork (`.card .meta`, `style.css:171`).

## HTML shape

Arabic first (the app default). `dir="rtl"`/`lang="ar"` come from the page;
the card itself carries no physical direction. English only differs in
`lang`/`dir`, the `t()` strings, and the badge text.

```html
<!-- inside the existing horizontal row: <div class="track"> … </div> -->
<article class="card" style="--i:0">
  <div class="img" data-ph="عنوان المثال">
    <img src="POSTER_URL" loading="lazy" decoding="async" alt="" draggable="false">
  </div>

  <!-- NEW badge: top, inline-start (right in Arabic, left in English) -->
  <span class="badge">جديد</span>

  <!-- favourite: top, inline-end. Existing .fav = My List toggle
       (ICON.plus / ICON.check, app.js:735); .on = favourited.
       Icon-only, so it carries an accessible name + pressed state. -->
  <button type="button" class="fav" aria-pressed="false" aria-label="قائمتي" title="قائمتي">
    <svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z"/></svg>
  </button>

  <!-- title + year/rating line over the cover scrim -->
  <div class="meta">
    <div class="t" dir="auto" title="عنوان المثال">عنوان المثال</div>
    <div class="s">
      <span><bdi>2026</bdi></span>
      <span class="rate">
        <svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M234.29,114.85l-45,38.83L203,211.75a16.4,16.4,0,0,1-24.5,17.82L128,198.49,77.47,229.57A16.4,16.4,0,0,1,53,211.75l13.76-58.07-45-38.83A16.46,16.46,0,0,1,31.08,86l59-4.76,22.76-55.08a16.36,16.36,0,0,1,30.27,0l22.75,55.08,59,4.76a16.46,16.46,0,0,1,9.37,28.86Z"/></svg>
        <bdi>8.7</bdi>
      </span>
    </div>
  </div>

  <!-- progress: anchored to inline-start, so it grows from the right
       in RTL and from the left in LTR with zero direction overrides -->
  <span class="prog" role="progressbar" aria-label="نسبة المشاهدة"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="65" style="--p:65%"></span>
</article>
```

English variant (identical structure; only strings/dir change):

```html
<article class="card" style="--i:0">
  <div class="img" data-ph="Example Title">
    <img src="POSTER_URL" loading="lazy" decoding="async" alt="" draggable="false">
  </div>
  <span class="badge">NEW</span>
  <button type="button" class="fav" aria-pressed="false" aria-label="My List" title="My List">
    <svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z"/></svg>
  </button>
  <div class="meta">
    <div class="t" dir="auto" title="Example Title">Example Title</div>
    <div class="s">
      <span><bdi>2026</bdi></span>
      <span class="rate">
        <svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M234.29,114.85l-45,38.83L203,211.75a16.4,16.4,0,0,1-24.5,17.82L128,198.49,77.47,229.57A16.4,16.4,0,0,1,53,211.75l13.76-58.07-45-38.83A16.46,16.46,0,0,1,31.08,86l59-4.76,22.76-55.08a16.36,16.36,0,0,1,30.27,0l22.75,55.08,59,4.76a16.46,16.46,0,0,1,9.37,28.86Z"/></svg>
        <bdi>8.7</bdi>
      </span>
    </div>
  </div>
  <span class="prog" role="progressbar" aria-label="Watched"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="65" style="--p:65%"></span>
</article>
```

Notes on the shape:

- **Cover**: `alt=""` (decorative) because the adjacent title already names
  the card; `data-ph` + the shimmering `.img` box (`style.css:161-166`) are
  the loading/missing-poster state, exactly as `card()` emits them.
- **Title**: `dir="auto"` so a Latin title on the Arabic page (or vice
  versa) aligns/truncates correctly; `[dir=rtl] .card .t` already keeps it
  on the start side (`style.css:398`). Numbers wrapped in `<bdi>` (LTR
  isolates) so `2026` / `8.7` never reorder inside RTL text.
- **Favourite**: stock `.fav` (30px circle, `#000a`, 1px `#fff6` border,
  `style.css:175-180`). `.on` paints it `--red` with `ICON.check`. There is
  no heart path in `icons.js`; inventing one would need the
  `icons.js` ↔ `Icons.kt` mirror, so the app's existing plus/check
  "My List" metaphor is kept. The `::after{inset:-8px}` hit area
  (`style.css:179`) makes the effective tap target 44px+ despite the
  30px visual circle.
- **Conditionally rendered** (as `card()` will emit them): badge only when
  new; rating/year spans only when known; `.prog` only when progress > 0,
  clamped to 0–100.

## Strings (`STR` in `app.js`, both languages — the only new strings)

```js
// ar
isNew: 'جديد', watchProgress: 'نسبة المشاهدة',
// en
isNew: 'NEW', watchProgress: 'Watched',
```

Emitted as `t('isNew')` / `t('watchProgress')`; `myList` (`قائمتي` /
`My List`) already exists and is reused for the favourite button's
`title`/`aria-label`. No source/site names anywhere (rule: `noNames()`).

## CSS — additions only (merge into the `.card` block, `style.css:157-181`)

```css
/* meta line: tabular numbers for year/rating (ui rules: counts use them) */
.card .s { align-items: center; font-variant-numeric: tabular-nums; }

/* rating: star icon in the app's existing rating-star colour */
.card .s .rate { display: inline-flex; align-items: center; gap: 3px; color: #fff; }
.card .s .rate svg { width: 11px; height: 11px; color: #ffc93c; flex: none; }

/* progress width: the existing .prog rule already anchors with
   inset-inline-start + bottom:0 in --red; it only lacked a width.
   inline-start = right in RTL, left in LTR, so the bar fills from the
   reading-start side in both languages. */
.card .prog { width: var(--p, 0%); }

/* keyboard/touch parity: the favourite is opacity:0 until hover or .on
   (style.css:177); reveal it while the card holds focus too, so the
   global :focus-visible ring (2px white, offset 2px) is never on an
   invisible button. */
.card:focus-within .fav { opacity: 1; transform: none; }
```

Nothing else changes. Inherited and relied on, verbatim from `style.css`:

- Row: `.track{display:flex; gap:10px; overflow-x:auto; padding:24px var(--gutter) 28px}`
  (`:150`) — cards never shrink (`flex:0 0 auto`, `:158`).
- Card: `width:190px; border-radius:4px; background:var(--card);
  transition:transform .4s var(--ease), box-shadow .4s var(--ease)` (`:158-159`);
  hover `scale(1.08) translateY(-6px)` + ring shadow (`:169-170`), image
  `aspect-ratio:2/3; object-fit:cover` (`:161-168`).
- Badge: `top:8px; inset-inline-start:8px; background:var(--red);
  font-size:11px; font-weight:700; padding:2px 8px; border-radius:2px`
  (`:174`) — flips side automatically.
- Favourite: `top:8px; inset-inline-end:8px; … opacity:0` → visible on
  hover/`.on` (`:175-177`); `.on` is `--red` (`:180`).
- Reduced motion: global kill-switch (`:351`) already covers the card;
  no new animation is introduced (progress width is set, not animated).

## Phones (`@media (max-width: 760px)` — existing rules, no change needed)

```css
/* style.css:467-476, already in place */
.card { width: 118px; }                                   /* was 190px */
.track .card { contain-intrinsic-size: 118px 177px; }
.card:hover { transform: none; }                         /* no hover lift */
.card:hover img { transform: none; }
.card .fav { opacity: 1; transform: none; width: 28px; height: 28px;
             top: 6px; inset-inline-end: 6px; }          /* always visible: no hover on touch */
.card .badge { top: 6px; inset-inline-start: 6px; font-size: 10px; padding: 1px 6px; }
.card .meta { padding: 28px 8px 8px; }
.card .t { font-size: 12px; }
```

So on a phone the favourite is permanently visible (28px visual + the
`::after` −8px ring = ≥44px target), the badge/progress still flip with
`inset-inline-*`, the row scrolls the same `.track`, and the swipe/track
gestures are untouched. The 118px width keeps badge + favourite on one
top line without overlap.

## RTL checklist (both directions verified by construction)

- All asymmetric placement uses logical properties already in the base
  rules: `inset-inline-start` (badge, progress), `inset-inline-end`
  (favourite), `padding-inline` on the track. The additions use none of
  `left/right`. No `[dir=rtl]` overrides added.
- Progress fills from the inline-start edge: right→left in Arabic,
  left→right in English.
- Title `dir="auto"`; year and rating in `<bdi>` isolates with
  `tabular-nums`; the separator is the existing `.s` flex `gap:8px`.
- Star/plus/check icons are symmetric — nothing to mirror (no `.ph-dir`).

## States covered

| State | How |
|---|---|
| Loading poster | shimmer in `.img` (`.skel`/shimmer, `:162`), `data-ph` title fallback after 4s (`:165-166`) |
| Missing/broken poster | same `data-ph` fallback; title/meta still legible |
| Favourite off / on | `.fav` outline (plus) / `.fav.on` red (check), `aria-pressed` mirrors it |
| Keyboard focus | `.card:focus-within .fav` reveals the button; global `:focus-visible` 2px white ring (`:28`) |
| Hover (desktop) | card lifts/scales, favourite appears (`:169-177`) |
| No progress / complete | omit `.prog` at 0; `--p:100%` fills the bottom edge |
| No year / no rating | those spans omitted (conditional emit); meta collapses to title |
| Reduced motion | inherited global rule (`:351`) |

## Finish gate (`.claude/rules/ui.md`)

1. **Tokens only** — yes: `--red/--card/--muted/--ease`, 4px radius, 13/11px
   type, and `#ffc93c` (existing step) only; no new hex/alpha.
2. **Strings** — `isNew`/`watchProgress` in `STR` ar **and** en; `myList`
   reused; no site names, no emoji icons (Phosphor `ICON.star/plus/check`).
3. **RTL** — logical properties throughout, `<bdi>` on numbers, `dir="auto"`
   on title; checked for both `dir=rtl` and `dir=ltr` above.
4. **Phone + desktop** — existing `≤760px` block gives 118px cards and an
   always-visible favourite; desktop keeps 190px + hover lift.
5. **States** — loading, missing poster, on/off, focus, disabled-by-omission
   (no progress/rating), reduced-motion: table above.
6. **Android parity** — *not made, by scope*: the brief asked for CSS+HTML
   shape only and no app edits. Landing this for real also needs the Compose
   card in `NativeActivity.kt`/`Screens.kt` to mirror `isNew`/`watchProgress`
   in `Str.kt`, the star rating, and start-anchored progress.
7. **Smallest diff** — no new class/file/component; four additive rules and
   two strings on top of the existing `.card` builder.

Honest caveat: not rendered on a device/browser in this run — the check is
by construction against `style.css`/`app.js` as cited, not a screenshot.
