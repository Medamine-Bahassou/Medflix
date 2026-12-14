# Medflix

A Netflix-style client for Arabic anime, manga, and movies & series. It scrapes the sites and shows them in its own UI.
Two apps share the same sites and the same user data format:
- **Desktop**: one web front end (`index.html`, `app.js`, `style.css`) in Electron (`main.js` + `preload.js`), run with `npm start`
- **Android**: a native app (Kotlin + Jetpack Compose) in `android/app/src/main/java/com/medanime/app/ui/`, built with `npm run apk`.
  It ports the web app section by section; a scraper or behaviour change usually belongs in both (`scraper.js` ↔ `Witanime.kt`,
  `manga.js` ↔ `Manga.kt`, `cinema.js` ↔ `Cinema.kt`, `STR` ↔ `Str.kt`, `icons.js` ↔ `Icons.kt`; the last two are generated from the JS)

Web: plain JS with no framework, no bundler. Android: Compose, Coil (images), Jsoup (HTML), OkHttp; nothing more without need.

## How this user works (read first — unstated expectations live here)

- **Pull first.** `git fetch`/`pull` and check branch state before starting: this checkout has been 20 commits behind `origin/main`, and building on the stale design cost a rebase. Never assume the local tree is current.
- **Verify as a user.** Code inspection is not verification: render the result (Electron at phone width, and RTL when language/logical layout is involved), look at the screenshot, and say plainly what you could not check.
- **Fix the whole named area in one pass.** Sweep the neighbouring rules/states in the same area instead of one fix per round-trip; when asked to keep sweeping, audit against the rules file gate by gate.
- **Scope boundaries are literal.** "Web app only" means no Android files that pass; "smallest change" means existing builders and patterns. Confirm direction once when scope is big, then execute end to end.
- **Answer first, short.** Lead with the result, then detail; proposals are verdict + diff first, detail after (cap ~120 lines unless a full review was asked). At most one question, with a recommendation. Do cheap safe steps unasked (fetch/pull, audits, renders); flag big or risky ones in one line instead of doing them.
- **Finish means shipped when asked.** Commit in this repo's style (short imperative subject + bullets), rebase onto the remote if push is rejected, then push. Otherwise ask before committing/pushing (Workflow below).

## Architecture: one `window.api`, two implementations

The UI only talks to `window.api`. It never calls the network or storage directly.
- `preload.js` exposes `api` over IPC to `main.js` (Electron).
- `mobile.js` builds the same `api` on Capacitor: `CapacitorHttp`, IndexedDB, and the custom `Downloader` plugin (`DownloaderPlugin.java`).
- `web.js` builds it for the website (Vercel: `vercel.json` serves `www/`): sites asked through `api/proxy.js`, IndexedDB, iframe player, no downloads.
  Cloudflare refuses witanime (and egydead, animerco, olympustaff, cima.my-cima.net) to Vercel's servers, so the website's anime comes from Shahiid Anime
  (`shahiid.js`, web only: lists, show pages, its own servers), with RistoAnime (`risto.js`: same shapes and paths as `scraper.js`) filling
  what it lacks and adding servers with OKAnime. One card per show across them (`showKey`). Plain page reads are GETs that Vercel's cache shares for 5 minutes;
  `EXIT_PROXY` (env, optional) sends challenged requests through a residential proxy. Casting: Google's Cast sender (loaded from gstatic when the player's ⋮ opens) hands the TV a direct file of the episode (`MediaHosts.castOrder`); only on https, and only in Chrome or Edge.

**Rule:** a new `api` call goes in both `preload.js`/`main.js` and `mobile.js`. A phone-only feature is called with
`api.x?.()` so the desktop skips it (examples: `storage`, `cast`, `checkUpdate`, `installUpdate`).

| File | Role |
|------|------|
| `app.js` | UI: strings (`STR`), nav/dock/drawer, router (`route()`), every page, player, downloads, settings, sheets, toasts, pull-to-refresh |
| `scraper.js` | witanime HTML → plain objects, plus the page cache (`load()`) |
| `manga.js` | Manga section: MeshManga JSON API (`appswat.com`) merged with Olympus Staff |
| `cinema.js` | Movies & series: ArabSeed/MySeed/EgyDead (WordPress) |
| `filter.js` | witanime browse filters page |
| `vendor/` | Plyr (MIT): the website's controls for a file it plays itself; hosts' players are other sites' pages. Pixeldrain refuses video players (403 hotlink_detected), so downloads only |
| `tv.js` | TV remote and game controller: arrows move focus to the nearest item, OK clicks, held OK opens the long-press menu, back steps out |
| `icons.js` | Inline SVG icons (`ICON.x`), filled into `data-icon` elements |
| `main.js` | Electron: fetching, Cloudflare check windows, 429 retry, downloads, `medimg://` image cache, player view, JSON DB |
| `mobile.js` | The same on Android, plus the in-app update check and install |
| `DownloaderPlugin.java` | Native side: download queue, in-page site fetches (Cloudflare), MEDFLIX folder data, open URL, install update |
| `DownloadService.java` | Foreground service and download notification |
| `ImageCache.java` | Native poster cache (host allowlist `HOSTS`) |
| `Cast.java` | Chromecast / Android TV: sniffs the video URL, serves it from a small local server, MEGA decryption |
| `MainActivity.java` | WebView setup; blocks popups, navigation away, and players' alert dialogs |
| `selftest.js` | Live scraper check against the real sites: `npx electron selftest.js` |

`www/` is generated (`npm run build:web`: the page's scripts joined into one `bundle.js`, in index.html's order). Never edit it. On Android, `ui/` is the app: `NativeActivity` (shell, drawer, dock, shared
builders), `Net.kt` (requests, Cloudflare through a hidden WebView, the page cache `Pages`), `Store.kt` (user data), `Player.kt`,
`Screens.kt` / `MangaScreens.kt` / `CinemaScreens.kt`, `Novels.kt` + `NovelSites.kt` + `NovelScreens.kt` + `NovelReader.kt` + `ReadAloud.kt` (the novels section, Android only so far), `Settings.kt`, `Updater.kt`. `mobile.js`, `MainActivity` and the Capacitor plugin
Java no longer ship, except `DownloadService` (the download notification), which `Downloads.kt` drives; casting is still to be ported from `Cast`. Live check: `./gradlew testDebugUnitTest`.

## Data

- **Sources**: witanime.site (anime, the main source; on the website shahiid-anime.net, then ristoanime.me and ww3.okanime.xyz, whose robots.txt rules out /search; AnimeWitcher's `recent` index (read by the browser, `api.awRecent`) and okanime's home page add newer episodes to the latest list), eva.animerco.org (backup servers), appswat.com + olympustaff.com (manga), novltime.com (novels: its open JSON API), seanovel.org + sunovels.com + kolnovel.com (novels: plain pages, `NovelSites.kt`; seanovel's robots.txt rules out its `/api/`; sunovels' locked chapters are left out),
  myseed/arabseed/egydead (movies, which hop between domains), cima.my-cima.net and wecima.singles (backup servers),
  animeschedule.net (air times), api.aniskip.com + AniList (skip intro), animefillerlist.com (filler episodes), api.mymemory.translated.net (a description in English when IMDb and AniList have none; Chrome's built-in translator first), kitsu.io + IMDb suggest (search suggestions), IMDb GraphQL + rottentomatoes.com + backend.metacritic.com + AniList + myanimelist.net (ratings; the search's rating filter is Android only so far), IMDb GraphQL + api.tvmaze.com + myanimelist.net's episode polls (the show page's episode rating grid; TVmaze needs its CC BY-SA link shown), AniList + myanimelist.net's stats (votes by score, the only rating graph a manga has: neither rates chapters).
- **Adding a host**: update the allowlist in `main.js`, `SITES` in `api/proxy.js`, the `fetch` allowlist in `mobile.js` (and its constants at the top),
  `ImageCache.HOSTS` if it serves images, and the CSP in `index.html` if needed.
- **Page cache** (`scraper.js` `load()`): stale-while-revalidate. Scraped pages are kept 90 days and shown from the cache
  instantly. The site is asked again at most once every five minutes per page, and if the result changed the view redraws (`route(true)`).
  Website images are cached by `image-cache-sw.js` across reloads (up to 128 images, renewed weekly); clearing cached pages clears images too. Concurrent lookups and proxy reads share their requests.
  Offline, the saved copy is served. `newView()` drops loads from a page the user already left.
- **User state**: the `store` in `app.js` (`list, history, seen, prefs, downloads, manga, mangaSeen, hidden, streams`).
  Each key is saved whole with `persist(key)`, which calls `api.set`.
  - Desktop: one JSON file in userData.
  - Android: IndexedDB, plus a copy in the phone's `MEDFLIX` folder once all-files access is granted, so data survives a reinstall.
    `pages` (the cache) is the one key kept only in IndexedDB.
- **Network behaviour that must stay**: the desktop Chrome UA; retry and backoff on witanime's 429; witanime sometimes
  needs a client-hint header; Cloudflare checks are passed in a real page (a window on desktop, `siteFetch`/`siteVisit` on Android).

## Style

The UI rules live in `.claude/rules/ui.md` — read it before any visual change (tokens, radius/type scale, builders, RTL, phone, states, Android parity, finish gate). Short version: Netflix dark on the `:root` tokens (`--bg #000` AMOLED, `--red #e50914`, `--card #141416`, `--surface`, `--muted`, `--ease`), Arabic-first RTL with every string in `STR` (`ar` + `en`), phones at `@media (max-width: 760px)`.

## Code style

- Dense, modern JS: arrow functions, template-literal HTML, `esc()` on every interpolated string, `$()` for querySelector.
- Comments explain **why** (a site quirk, an Android limitation), written short and in lowercase, next to the line they're about.
  Match the density of the surrounding code: most non-obvious lines carry one.
- Smallest change that works. No new dependencies, abstractions, or files unless needed. Shared fixes go in the shared function.
- Java follows the same rule: comment the reason, and keep each feature in one `@PluginMethod`.

## Workflow

- `npm start`: desktop dev run.
- `npx electron selftest.js`: run after any scraper change, since the sites change their markup.
- `npm run apk` builds `MEDFLIX.apk` (debug build, signed with `~/.android/debug.keystore`). **That keystore must not change**,
  or installed apps refuse the update. `versionCode` is minutes since 1970, so every build installs as an update.
- `npm run release`: builds the APK and publishes a GitHub release tagged `b<yyyymmddhhmm>` (the build's stamp, `BuildConfig.BUILD`).
  Commit and push first. The repo (`Medamine-Bahassou/Medflix`) is public, so releases are public.
- **Update system**: on launch the app checks GitHub's latest release (`api.checkUpdate`) and compares its tag with `BUILD`.
  If it's newer, `updateSheet` offers it; `installUpdate` downloads the APK in the app and opens Android's installer.
  The first time, Android asks to allow installs from the app. If the in-app download fails, it falls back to the browser.
- Commits: short imperative subject plus bullet details. Ask before committing or pushing.
