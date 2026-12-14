# Medflix poster card — implementation (CSS + HTML shape, no app files changed)

A drop-in extension of the existing `card()` builder in `app.js` and its `.card` rules in
`style.css`. No new classes, colours or dependencies: the card is `.card > .img + .badge +
.fav + .meta(.t + .s) + .prog`, sitting in the existing `.track` horizontal row. The only
additions to today's CSS are the rating span inside `.s`, the keyboard reveal of `.fav`, and
`width` on `.prog` (already positioned/coloured there, but never given a width or a user).

## CSS (in `style.css`, tokens from `:root` as-is)

```css
:root { --red:#e50914; --card:#181818; --muted:#9a9a9a }
.card{position:relative;flex:0 0 auto;width:190px;border-radius:4px;overflow:hidden;background:var(--card);cursor:pointer}
.card .img{position:relative;aspect-ratio:2/3;overflow:hidden;background:linear-gradient(110deg,#1a1a1a 30%,#262626 50%,#1a1a1a 70%) 0 0/300% 100%}
.card img{position:relative;width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .4s}
.card img.ok{opacity:1}
.card:hover{transform:scale(1.08) translateY(-6px);z-index:3;box-shadow:0 12px 32px #000c,0 0 0 1px #ffffff26}
.card .meta{position:absolute;inset:auto 0 0;padding:40px 10px 10px;background:linear-gradient(#0000,#000e 55%)}
.card .t{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[dir=rtl] .card .t{text-align:right} /* dir=auto on a Latin title would otherwise left-align it */
.card .s{font-size:11px;color:#bbb;display:flex;align-items:center;gap:8px}
.card .s .rate{display:inline-flex;align-items:center;gap:3px;color:#fff} /* no new colour: already used on cards */
.card .s .rate svg{width:11px;height:11px;fill:currentColor}
.card .badge{position:absolute;top:8px;inset-inline-start:8px;background:var(--red);font-size:11px;font-weight:700;padding:2px 8px;border-radius:2px}
.card .fav{position:absolute;top:8px;inset-inline-end:8px;width:30px;height:30px;border-radius:50%;background:#000a;border:1px solid #fff6;color:#fff;
  display:grid;place-items:center;opacity:0;transform:scale(.7);transition:opacity .25s var(--ease),transform .25s var(--ease),background .25s,border-color .25s}
.card:hover .fav,.card:focus-within .fav,.card .fav.on{opacity:1;transform:none} /* focus-within: keyboard/tv users get the button too, not just mouse hover */
.card .fav svg{width:15px;height:15px}
.card .fav::after{content:"";position:absolute;inset:-8px} /* bigger tap area than the visible circle */
.card .fav.on{background:var(--red);border-color:var(--red)}
.card .prog{position:absolute;inset-inline-start:0;bottom:0;height:3px;background:var(--red)} /* width comes inline; anchored inline-start, so in RTL it fills from the right */
.track{display:flex;gap:10px;overflow-x:auto;overflow-y:hidden;padding:24px var(--gutter) 28px} /* the row it lives in: scrolls sideways, room above/below for the hover lift */

@media (max-width:760px){ /* phones: smaller cards, no hover, so the favourite is always there to tap */
  .card{width:118px}
  .card:hover{transform:none}
  .card .fav{opacity:1;transform:none;width:28px;height:28px;top:6px;inset-inline-end:6px}
  .card .fav svg{width:14px;height:14px}
  .card .badge{top:6px;inset-inline-start:6px;font-size:10px;padding:1px 6px}
  .card .meta{padding:28px 8px 8px}
  .card .t{font-size:12px}
  .track{gap:8px;padding:10px var(--gutter) 14px}
}
```

## HTML shape

```html
<!-- Arabic (default): dir=rtl on <html> flips badge/fav/progress via inset-inline-start/end alone.
     Numbers and the Latin rating are wrapped in LTR isolates (⁦…⁩) so they never reorder inside RTL text. -->
<section class="row"><div class="track" dir="rtl" lang="ar">
  <div class="card">
    <div class="img" data-ph="اسم العمل"><img src="poster.jpg" loading="lazy" decoding="async" alt="" draggable="false"></div>
    <span class="badge">جديد</span>
    <button type="button" class="fav on" title="قائمتي" aria-label="قائمتي" aria-pressed="true">✓svg</button>
    <div class="meta">
      <div class="t" dir="auto" title="اسم العمل">اسم العمل</div>
      <div class="s"><span>⁦2024⁩</span><span class="rate">★svg ⁦8.7⁩</span></div>
    </div>
    <span class="prog" style="width:62%" role="progressbar" aria-label="تمت المشاهدة" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62"></span>
  </div>
  <!-- more .card… -->
</div></section>

<!-- English -->
<div class="card">
  <div class="img" data-ph="Some Title"><img src="poster.jpg" loading="lazy" decoding="async" alt="" draggable="false"></div>
  <span class="badge">NEW</span>
  <button type="button" class="fav" title="My List" aria-label="My List" aria-pressed="false">+svg</button>
  <div class="meta">
    <div class="t" dir="auto" title="Some Title">Some Title</div>
    <div class="s"><span>2024</span><span class="rate">★svg 8.7</span></div>
  </div>
  <span class="prog" style="width:62%" role="progressbar" aria-label="Watched" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62"></span>
</div>
```

## How it maps onto `card()` in `app.js` (for whoever wires it in later)

```js
const p = Math.round(Math.min(100, Math.max(0, c.progress || 0))); // 0–100, from history
`${c.isNew ? `<span class="badge">${t('newBadge')}</span>` : ''}`   // STR: newBadge = 'جديد' / 'NEW'
`<button class="fav ${inList(show) ? 'on' : ''}" title="${t('myList')}" aria-pressed="${inList(show)}">${inList(show) ? ICON.check : ICON.plus}</button>`
`<div class="s">${c.year ? `<span>⁦${esc(c.year)}⁩</span>` : ''}${c.rating ? `<span class="rate">${ICON.star}⁦${esc(c.rating)}⁩</span>` : ''}</div>`
p ? `<span class="prog" style="width:${p}%"></span>` : ''          // omitted until partly watched; a finished title needs no bar
```

## Notes

- **Favourite = the app's existing `.fav`** (＋/✓ "My List", `ICON.plus`/`ICON.check`): there is no heart icon in `icons.js`, and inventing one would split the metaphor between web and Android. `.on` (red) is the favourited state; the button keeps its enlarged `-8px` tap area.
- **States are conditional, like the rest of `card()`:** badge only when new, rating/year only when known, progress only when `0 < p ≤ 100` — a card with no progress draws no bar rather than a 0% one.
- **RTL needs no `[dir=rtl]` overrides** beyond the title alignment already in `style.css`: `inset-inline-start/end` puts the badge and favourite on opposite (correct) corners and anchors the progress fill to the reading-start edge in both languages; `dir="auto"` keeps a Latin title LTR inside an Arabic row.
- **Row behaviour:** `.track` scrolls horizontally on both form factors; titles ellipsis-truncate so row height (driven by the fixed `2/3` poster) never jumps, and on phones the hover-lift and hover-only favourite are dropped in favour of always-visible controls.
- **Cover:** `data-ph` shows the title over the shimmer if the image is still missing after 4s; `alt=""` matches the app, since the adjacent `.t` already names the card.
