# Medflix page cache

`scraper.js` `load()` uses stale-while-revalidate. Parsed pages are stored under the `pages` key via `api.get`/`api.set` (saved debounced, 1s after a fetch) and pruned after 90 days (`KEEP = 90 * 24 * HOUR`).

On a load with a cache hit, the saved copy is returned immediately. At most once every five minutes per page (`RECHECK = 5 * 60e3`, tracked by `hit.checked || hit.at`), a background `fetchPage()` re-asks the site — concurrent requests are deduplicated via `inflight`/`checking`. If the fresh data differs, `onChange` redraws the current view (`route(true)`); if it does not, the cached copy stands.

**When the site is down: yes, for previously visited pages.** A missed/background recheck is swallowed and the saved copy is kept, and even a forced load (`force=true`, which otherwise waits for the site) falls back to `hit.data` on error. The limits: the copy can be stale (it is whatever was last fetched successfully), entries older than 90 days since their last successful fetch are deleted, and a page never cached still throws the fetch error — there is nothing saved to serve.
