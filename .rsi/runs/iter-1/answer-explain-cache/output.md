# Page cache (`scraper.js`, `load()`)

Medflix caches **parsed page data** (not raw HTML) keyed by URL as `{ at, data }`, persisted via `api.set('pages', cache)` (JSON file on desktop, IndexedDB on Android/web). Entries older than **90 days** are dropped on load.

It is stale-while-revalidate:

- Cache hit (and not forced): return the saved copy immediately. If it was last checked more than **5 minutes** ago, re-fetch in the background; if the new data differs and the current view used that URL, `onChange` redraws the view. A failed background recheck is swallowed and the saved copy is kept.
- Cache miss or forced: wait for the live fetch; if it fails and a saved copy exists, serve that instead ("offline / site down: serve the saved copy"). If there is no saved copy, the error is thrown.
- Concurrent requests for the same URL are deduplicated (`inflight`), and a generation counter stops loads from a page the user already left from drawing over the new one.

**Safe to rely on when the site is down?** For browsing, yes — with limits. Any page visited in the last 90 days will open from cache, but it may be stale (up to 90 days stale if rechecks keep failing). Pages never visited will fail. And the cache only covers catalog data (lists, details, episode lists): playback still needs live server links, which are fetched on demand and only kept briefly in memory (signed links expire), so a cached episode page does not guarantee it will play while hosts are down.
