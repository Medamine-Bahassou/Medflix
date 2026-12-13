const MediaHosts = require('./hosts');
const hostRequest = async (url, form, headers = {}, signal) => {
  const sig = signal ? AbortSignal.any([AbortSignal.timeout(7000), signal]) : AbortSignal.timeout(8000);
  const r = await session.defaultSession.fetch(url, { ...(form ? { method: 'POST', body: new URLSearchParams(form), headers } : { headers }), signal: sig });
  if (!r.ok) throw new Error(`host HTTP ${r.status}`);
  return r.text();
};
const { app, BrowserWindow, Notification, ipcMain, net, protocol, session, shell } = require('electron');
const crypto = require('crypto');
const dns = require('dns');
const fs = require('fs');
const path = require('path');

dns.setDefaultResultOrder('ipv4first');
require('net').setDefaultAutoSelectFamily?.(false);
app.commandLine.appendSwitch('disable-ipv6');

const SITE = 'https://witanime.site';
const AR = 'https://jet.animerco.org'; // backup video servers
const MANGA = 'https://appswat.com'; // the manga section's API (MeshManga)
const AS = 'https://animeschedule.net'; // the schedule's air times
const OLY = 'https://olympustaff.com'; // the manga section's second source (Olympus Staff / Team-X)
const MC = 'https://cima.my-cima.net'; // the movies section's backup servers (MyCima)
// more backup servers, films' and anime's: Cloudflare lets a request through that names the site as its referrer, so its
// pages (pop-up ads and all) are never opened in a window for the check (see refused below)
const WC = 'https://wecima.diy';
const RA = 'https://ristoanime.cc'; // anime backup servers
const A4U = 'https://animee4up.com'; // anime backup servers
const SUGGEST = ['https://graphql.anilist.co', 'https://api.tvmaze.com', 'https://api.jikan.moe', 'https://www.wikidata.org', 'https://kitsu.io', 'https://v3.sg.media-imdb.com', 'https://www.imdb.com', 'https://caching.graphql.imdb.com', 'https://api.aniskip.com', 'https://myanimelist.net', 'https://www.rottentomatoes.com', 'https://backend.metacritic.com', 'https://www.animefillerlist.com', 'https://api.mymemory.translated.net']; // the search's typo-tolerant title suggestions (app.js)
const EGYDEAD = /^https:\/\/([a-z0-9-]+\.)*(egydead|myseed|arabseed)\.[a-z]+$/; // the movies section: the site hops between domains
const HOPPERS = /^https:\/\/([a-z0-9-]+\.)*(egydead|myseed|arabseed|ristoanime|wecima|animerco|animee?4up)\.[a-z]+$/; // sites that hop TLDs or subdomains
// plain Chrome of the version Electron really runs: Cloudflare's check fails a user agent that disagrees with the
// browser's client hints (they name the real version)
const CHROME = process.versions.chrome.split('.')[0];
const UA = `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME}.0.0.0 Safari/537.36`;
const DB_FILE = path.join(app.getPath('userData'), 'medanime-db.json');

// --- persistence: one JSON file, written at most once per second ---
let db = {};
try { db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
let saveTimer = null;
const save = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fs.writeFile(DB_FILE + '.tmp', JSON.stringify(db), e => !e && fs.rename(DB_FILE + '.tmp', DB_FILE, () => {})), 1000);
};

ipcMain.handle('db:get', (_, key) => db[key]);
ipcMain.on('titlebar', (e, color) => BrowserWindow.fromWebContents(e.sender)?.setTitleBarOverlay({ color }));
ipcMain.handle('db:set', (_, key, value) => { db[key] = value; save(); });

// witanime rate-limits bursts with HTTP 429 (its player API allows ~20 calls a minute): wait and retry,
// rather than failing the page or skipping a server that would have worked.
// Refused by Cloudflare's check (egydead puts its whole site behind it): pass it once (passCheck), then ask again.
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function retry429(send, origin = SITE, page = origin + '/') {
  for (let i = 0, checked = false; ; i++) {
    const res = await send();
    if (res.headers.get('cf-mitigated') === 'challenge' && !checked && !refused.has(siteKey(origin))) { checked = true; i--; await passCheck(origin, page).catch(() => {}); continue; }
    if (res.status !== 429 || i === 3) return res;
    await sleep((+res.headers.get('retry-after') || 2 ** i) * 1000);
  }
}
// Cloudflare's check runs only in a page: the site's home opens in a window of the app's own session (same user agent,
// same cookies), shown if the check doesn't clear by itself so its box can be ticked. Its clearance cookie then lets
// the app's requests through. Resolves once the site's own page loads.
// It stays up until passed, closed, or 2 minutes go by, whatever it reloads meanwhile: egydead's re-asks its box every
// ~30s until it's ticked. Not passed: that site isn't checked again this run and its requests just fail.
const siteKey = origin => EGYDEAD.test(origin) ? 'egydead' : /^https:\/\/([a-z0-9-]+\.)*wecima\.[a-z]+$/.test(origin) ? 'wecima' : origin; // egydead and wecima hop domains
const checks = {}, refused = new Set(['wecima']);
// page: the refused page itself (egydead's home isn't behind the check, so passing there clears nothing)
const passCheck = (origin, page) => checks[siteKey(origin)] ||= new Promise((ok, fail) => {
  const key = siteKey(origin);
  const w = new BrowserWindow({ width: 560, height: 680, show: false, title: 'Cloudflare', autoHideMenuBar: true, backgroundColor: '#000000',
    parent: BrowserWindow.getAllWindows().find(b => !b.getParentWindow()) });
  let over = false;
  const done = settle => {
    if (over) return; over = true; delete checks[key]; clearTimeout(reveal); clearTimeout(limit); settle();
    if (w.isDestroyed()) return;
    if (key === 'egydead' && settle === ok) { w.hide(); edWin?.isDestroyed() || edWin?.destroy(); edWin = w; } else w.destroy(); // kept: egydead's requests are made from it
  };
  const give = () => done(() => { refused.add(key); fail(new Error('Cloudflare check not passed')); });
  const reveal = setTimeout(() => !w.isDestroyed() && w.show(), 1500);
  const limit = setTimeout(give, 120e3);
  w.webContents.on('did-navigate', (_, url, code) => code < 400 && done(ok)); // the check reloads the page once passed
  w.on('closed', give);
  w.loadURL(page).catch(() => {});
});

// Only ever fetch pages of the scraped site (renderer is not trusted to hit arbitrary URLs).
// form: POSTs these fields instead of a GET (egydead's watch page, MyCima's search)
ipcMain.handle('fetch', async (_, url, form, background = false) => {
  const u = new URL(url, SITE);
  if (![SITE, AR, RA, A4U, MANGA, AS, MC, WC, OLY, 'https://sparkmanga.net', 'https://manga-starz.net', ...SUGGEST].includes(u.origin) && !HOPPERS.test(u.origin)) throw new Error('blocked: ' + u.origin);
  const headers = { 'User-Agent': UA, 'Accept-Language': 'ar,en;q=0.8', ...(/(^|\.)wecima\.[a-z]+$/.test(u.hostname) && { Referer: u.origin + '/' }) };
  if (u.pathname === '/new-episodes') return pagerFetch(u.href, headers);
  if (/(^|\.)egydead\./.test(u.hostname)) return edFetch(u);
  // a form is the site's own XHR (myseed answers its server calls only to one): sent as its page sends it
  // imdb's graphql (the cast lists): json only, and answered only to a client naming itself as imdb's site
  const opts = u.origin === 'https://caching.graphql.imdb.com' ? { method: 'POST', body: JSON.stringify(form), headers: { ...headers, 'Content-Type': 'application/json', 'x-imdb-client-name': 'imdb-web-next-localized' } }
    : u.origin === 'https://graphql.anilist.co' ? { method: 'POST', body: JSON.stringify(form), headers: { ...headers, 'Content-Type': 'application/json' } } // json only too (scraper.js intro)
    : form ? { method: 'POST', body: new URLSearchParams(form).toString(), headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest', Origin: u.origin, ...(u.searchParams.has('a4sl_media') && { Accept: 'application/json', Referer: u.origin + u.pathname }) } } : { headers };
  const res = background ? await session.defaultSession.fetch(u.href, opts) : await retry429(() => session.defaultSession.fetch(u.href, opts), u.origin, form ? u.origin + '/' : u.href); // a form's page can't be opened: its site's home
  if (!res.ok) throw new Error(`HTTP ${res.status} ${u.pathname}${res.headers.get('cf-mitigated') ? ' · Cloudflare check' : ''}`);
  return res.text();
});
// egydead refuses the app's own requests even once its check is passed (with its cookie, same user agent): only its
// page's go through. So they're made from inside its page, the check's window kept hidden on the site (as on Android).
// It hops domains: asked on the domain that window landed on
let edWin = null;
async function edFetch(u) {
  for (let checked = false; ; checked = true) {
    if (!edWin || edWin.isDestroyed()) {
      if (refused.has('egydead')) throw new Error(`HTTP 403 ${u.pathname} · Cloudflare check`);
      await passCheck(u.origin, u.href).catch(() => {});
      continue;
    }
    const at = new URL(edWin.webContents.getURL()).origin + u.pathname + u.search;
    const [status, cf, text] = await edWin.webContents.executeJavaScript(`fetch(${JSON.stringify(at)}).then(async r => [r.status, r.headers.get('cf-mitigated'), await r.text()])`);
    if (cf === 'challenge' && !checked) { edWin.destroy(); continue; } // its clearance ran out: the check again, shown
    if (status >= 400) throw new Error(`HTTP ${status} ${u.pathname}${cf ? ' · Cloudflare check' : ''}`);
    return text;
  }
}
// egydead's MegaMax player only wraps other hosts. Its page lists their embeds when asked the way its own script
// asks on play (an Inertia partial reload, which needs the page's version): { status, data: [{ label, mirrors: [{ driver, link }] }] }
ipcMain.handle('mirrors', async (_, url) => {
  if (!/^https:\/\/[^/]+\/iframe\/[A-Za-z0-9]+$/.test(url)) throw new Error('bad url');
  const get = async (headers = {}) => {
    const res = await session.defaultSession.fetch(url, { headers: { 'User-Agent': UA, ...headers } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.text();
  };
  const page = JSON.parse((await get()).match(/<script data-page="app" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  const part = await get({ 'X-Inertia': 'true', 'X-Inertia-Version': page.version, 'X-Inertia-Partial-Component': page.component, 'X-Inertia-Partial-Data': 'streams' });
  return JSON.parse(part).props.streams;
});
// The home page's "latest episodes" pager is a JSON call that 404s unless it looks like the page's own
// same-origin request (referer + Sec-Fetch-Site). session.fetch ignores `origin`, net.request honours it.
const pagerFetch = (url, headers) => new Promise((ok, fail) => {
  const req = net.request({ url, origin: SITE, headers: { ...headers, Accept: 'application/json', Referer: SITE + '/' } });
  req.on('response', res => {
    let body = '';
    res.on('data', c => body += c);
    res.on('end', () => res.statusCode < 400 ? ok(body) : fail(new Error(`HTTP ${res.statusCode} /new-episodes`)));
  });
  req.on('error', fail);
  req.end();
});

// --- image cache ---
// Posters/banners from the scraped sites load through medimg://i/?u=<url> and are kept on disk for good.
// A saved image shows at once and is re-downloaded from the site once per app run.
const IMG_DIR = path.join(app.getPath('userData'), 'images');
// manga: only appswat's (or its meshmanga.com mirror's) sized posters/covers and olympus's covers; chapter pages are read once and would just fill the disk
const IMG_HOSTS = /^https:\/\/(s4\.anilist\.co|static\.tvmaze\.com|cdn\.myanimelist\.net|m\.media-amazon\.com\/images|upload\.wikimedia\.org|commons\.wikimedia\.org|images\.witanime\.site|([a-z0-9-]+\.)*animerco\.[a-z]+\/wp-content\/uploads|(appswat|meshmanga)\.com\/v2\/media\/__sized__|cdn\.olympustaff\.com\/images\/manga|([a-z0-9-]+\.)*(sparkmanga|manga-starz|lek-manga|like-manga|link-manga)\.net\/wp-content\/uploads|img\.animeschedule\.net\/production|media\.kitsu\.app\/episodes|([a-z0-9-]+\.)*(egydead|myseed|arabseed)\.[a-z]+\/wp-content\/uploads)\//;
const imgChecked = new Set();
protocol.registerSchemesAsPrivileged([{ scheme: 'medimg', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

async function downloadImage(src, file) {
  const res = await session.defaultSession.fetch(src, { headers: { 'User-Agent': UA } }); // no referer: witanime blocks hotlinks
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  // a page sent in place of the image (a block, an error page, as 200) would replace the good copy for good
  if (/^text\//.test(res.headers.get('content-type') || '')) throw new Error('not an image');
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.promises.writeFile(file + '.tmp', buf);
  await fs.promises.rename(file + '.tmp', file);
  return buf;
}
async function serveImage(req) {
  const src = new URL(req.url).searchParams.get('u') || '';
  if (!IMG_HOSTS.test(src)) return new Response(null, { status: 403 });
  const file = path.join(IMG_DIR, crypto.createHash('sha1').update(src).digest('hex'));
  const saved = await fs.promises.readFile(file).catch(() => null);
  if (saved) {
    if (!imgChecked.has(src)) { imgChecked.add(src); downloadImage(src, file).catch(() => {}); }
    return new Response(saved);
  }
  try { return new Response(await downloadImage(src, file)); }
  catch { return new Response(null, { status: 502 }); }
}

// No popups/pop-unders from the site or its ad scripts; attach player handlers to the embedded <webview>.
app.on('web-contents-created', (_, wc) => {
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  if (wc.getType() !== 'webview') return;
  playerWc = wc;
  playerReady = false;
  wc.on('destroyed', () => { if (playerWc === wc) { playerWc = null; playerReady = false; playerNativeSrc = ''; playerFull = false; } });
  // the embed may navigate itself or hop to a mirror domain keeping the same embed path (e.g. hgcloud.to/e/id -> mirror/e/id), but not off to ad landing pages
  wc.on('will-navigate', (ev, to) => {
    try {
      const cur = wc.getURL();
      if (!cur || cur === 'about:blank') return;
      const a = new URL(cur), b = new URL(to);
      if (b.origin !== a.origin && !(a.pathname.length > 1 && b.pathname === a.pathname)) ev.preventDefault();
    } catch {}
  });
  wc.on('before-input-event', (ev, i) => { if (i.type === 'keyDown' && i.key === 'Escape' && !playerFull) playerOwner?.send('player:back'); });
  // the host's page refused (not Cloudflare's check or a burst limit: those can pass), or can't be reached (-3: only replaced by another load)
  wc.on('did-navigate', (ev, to, code) => { if (code >= 400 && ![403, 429, 503].includes(code)) playerFailed = true; });
  wc.on('did-fail-load', (ev, code, why, to, main) => { if (main && code !== -3) playerFailed = true; });
  wc.on('input-event', (ev, i) => { if (i.type === 'mouseDown') playerClicked = true; }); // it may be waiting for that (app.js watchServer)
  wc.on('enter-html-full-screen', () => { playerFull = true; });
  wc.on('leave-html-full-screen', () => { playerFull = false; });
  wc.once('did-finish-load', () => {
    if (playerWc !== wc) return;
    playerReady = true;
    if (pendingPlayer) loadPending(wc);
  });
});

// --- player ---
// The site resolves a server token to the video host's embed URL in three hops; we replay them
// here and load the host's player straight into our view, so the witanime page never shows.
// The API 404s unless it sees a client-hint header (its version the user agent's), and since 2026-12 on any browser request
// metadata too: Sec-Fetch-*, Referer, X-Requested-With. Chromium's stack (session.fetch, net.request) always adds Sec-Fetch-*, so
// these go through node's own https, carrying the session's cookies by hand: its Cloudflare clearance and the site's session stay
// the ones the check window and the rest of the app use
const CH = { 'sec-ch-ua': `"Chromium";v="${CHROME}"` };
const https = require('https');
const witAgent = new https.Agent({ keepAlive: true, maxSockets: 8 });
async function wit(url, { method = 'GET', headers = {}, stopAt, noBody = false } = {}) {
  const jar = session.defaultSession.cookies, cookie = (await jar.get({ url })).map(c => `${c.name}=${c.value}`).join('; ');
  const res = await new Promise((ok, fail) => {
    const req = https.request(url, { method, agent: witAgent, timeout: 12e3, headers: { 'User-Agent': UA, ...CH, ...headers, ...(cookie && { Cookie: cookie }), ...(method === 'POST' && { 'Content-Length': 0 }) } }, ok);
    req.on('error', fail).on('timeout', () => req.destroy(new Error('timed out'))).end();
  });
  await Promise.all([res.headers['set-cookie'] || []].flat().map(line => {
    const [pair, ...attrs] = line.split(';'), i = pair.indexOf('='), a = Object.fromEntries(attrs.map(x => { const [k, ...v] = x.trim().split('='); return [k.toLowerCase(), v.join('=')]; }));
    const expires = 'max-age' in a ? Date.now() / 1000 + +a['max-age'] : a.expires && Date.parse(a.expires) / 1000;
    return jar.set({ url: SITE, name: pair.slice(0, i).trim(), value: pair.slice(i + 1).trim(), path: a.path || '/', secure: 'secure' in a, httpOnly: 'httponly' in a,
      ...(a.domain && { domain: a.domain }), ...(expires && { expirationDate: expires }) }).catch(() => {});
  }));
  let body = '';
  if (noBody && res.statusCode >= 300 && res.headers.location) {
    res.resume();
  } else {
    res.setEncoding('utf8');
    for await (const chunk of res) { body += chunk; if (stopAt?.test(body)) { res.destroy(); break; } } // the episode page's token is in its <head>
  }
  return { status: res.statusCode, ok: res.statusCode < 300, headers: { get: k => [res.headers[k.toLowerCase()]].flat()[0] ?? null }, text: async () => body, json: async () => JSON.parse(body) };
}
let csrf = '';
const post = url => retry429(() => wit(SITE + url, { method: 'POST', headers: { Accept: 'application/json', 'X-CSRF-TOKEN': csrf } }));

// an episode's server list: { players: {FHD: [...]}, downloads: {FHD: [...]} }.
// The site only answers for the episode whose page the session just loaded, and it rate-limits each session,
// so the player and the download menu share one lookup of the episode being watched.
// two lookups at once (the player and a download of another episode, or a quick next) loaded each other's page in between, and the
// first one's call got a 404: one at a time, and a 404 asked again once (its page loaded afresh)
let lastManifest = null, manifestQueue = Promise.resolve(); // { epPath, at, promise }
function manifest(epPath) {
  if (lastManifest?.epPath === epPath && Date.now() - lastManifest.at < 5 * 60e3) return lastManifest.promise;
  const once = () => loadManifest(epPath).catch(e => /HTTP 404/.test(e.message) ? loadManifest(epPath) : Promise.reject(e));
  const m = lastManifest = { epPath, at: Date.now(), promise: manifestQueue = manifestQueue.catch(() => {}).then(once) };
  m.promise.catch(() => lastManifest === m && (lastManifest = null));
  return m.promise;
}
async function loadManifest(epPath) {
  if (!/^\/watch\/[^?#]+$/.test(epPath)) throw new Error('bad path');
  const TOKEN = /name="csrf-token" content="([^"]+)"/, page = await retry429(() => wit(SITE + epPath, { stopAt: TOKEN })); // read up to it, not the whole page
  if (page.status === 429) throw new Error('rate-limited');
  csrf = (await page.text()).match(TOKEN)?.[1] || csrf;
  const res = await post(epPath + '/sources');
  if (res.status === 429) throw new Error('rate-limited');
  if (!res.ok) throw new Error(`sources HTTP ${res.status}`);
  return res.json();
}
const flat = (byQuality = {}) => Object.entries(byQuality).flatMap(([quality, list]) => list.map(s => ({ ...s, quality })));
const aw = require('./animewitcher').create(async (url, options) => { const r = await session.defaultSession.fetch(url, options); if (!r.ok) throw new Error(`AW HTTP ${r.status}`); return r.text(); });
ipcMain.handle('aw-sources', (_, title, alt, ep) => aw.sources(title, alt, ep));
ipcMain.handle('sources', async (_, epPath) => flat((await manifest(epPath)).players));
ipcMain.handle('download-links', async (_, epPath) => { const m = await manifest(epPath); return MediaHosts.downloadLinks(flat(m.downloads), flat(m.players)); });

// token -> the host's URL: the gate redirects there (wit: node's https never follows it)
const gate = async (kind, token) => {
  const res = await retry429(() => wit(`${SITE}/watch/${kind}-gate/${token}`, { noBody: true })), to = res.status >= 300 && res.headers.get('location');
  if (!to) throw new Error(`gate HTTP ${res.status}`);
  return new URL(to, SITE).href;
};

async function probeVideo(url) {
  const r = await session.defaultSession.fetch(url, { headers: { Range: 'bytes=0-3' }, signal: AbortSignal.timeout(8000) });
  const reader = r.body?.getReader();
  try {
    const first = reader ? (await reader.read()).value || new Uint8Array() : new Uint8Array();
    if (!MediaHosts.videoResponse(r.status, r.headers.get('content-type') || '', first)) throw new Error(`video host refused playback (HTTP ${r.status})`);
    return url;
  } finally { await reader?.cancel(); }
}
const streamPages = new Map(), streamReferrers = new Map(), unwrapCache = new Map(), verifiedCache = new Map(); // 8-min unwrap cache + 5-min verified-playable cache
const fetchText = async (url, opt = {}, signal) => {
  const sig = signal ? AbortSignal.any([AbortSignal.timeout(6500), signal]) : AbortSignal.timeout(8000);
  const r = await session.defaultSession.fetch(url, { ...opt, headers: { 'User-Agent': UA, ...(opt.headers || {}) }, signal: sig });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
};
const resolveCached = (url, signal) => {
  const hit = unwrapCache.get(url);
  if (hit && Date.now() - hit.at < 8 * 60e3) return hit.promise;
  const ft = signal ? (u, o) => fetchText(u, o, signal) : fetchText;
  const hr = signal ? (u, f, h) => hostRequest(u, f, h, signal) : hostRequest;
  const ref = MediaHosts.streamReferer?.(url) || '';
  const promise = MediaHosts.resolveStream(url, ft, hr).then(direct => {
    if (direct) {
      streamPages.set(direct, url);
      if (ref) streamReferrers.set(direct, ref);
      return { url: direct, referrer: ref, native: true };
    }
    unwrapCache.delete(url);
    return null;
  }, () => { unwrapCache.delete(url); return null; });
  unwrapCache.set(url, { at: Date.now(), promise });
  if (unwrapCache.size > 80) unwrapCache.delete(unwrapCache.keys().next().value);
  return promise;
};
// Lightweight 100%-playable check (zero video decoding / ~0% CPU):
// HLS: reads only the first chunk and checks for #EXTM3U. Direct video: reads only bytes 0-3 and validates video magic bytes.
async function verifyPlayable(url, signal, referer = '') {
  const isHls = /\.m3u8(\?|$)/i.test(url);
  const sig = signal ? AbortSignal.any([AbortSignal.timeout(5500), signal]) : AbortSignal.timeout(6000);
  const headers = {
    'User-Agent': UA,
    ...(referer && { Referer: referer }),
    ...(!isHls && { Range: 'bytes=0-3', 'Sec-Fetch-Dest': 'video' }),
  };
  const r = await session.defaultSession.fetch(url, { headers, signal: sig });
  const reader = r.body?.getReader();
  try {
    const first = reader ? (await reader.read()).value || new Uint8Array() : new Uint8Array();
    if (isHls) return r.ok && Buffer.from(first.slice(0, 32)).toString('utf8').trimStart().startsWith('#EXTM3U');
    return MediaHosts.videoResponse(r.status, r.headers.get('content-type') || '', first);
  } finally { await reader?.cancel().catch(() => {}); }
}
async function resolveTokenToNative(token, signal) {
  if (token.startsWith('aw:')) {
    const page = token.slice(3);
    const direct = MediaHosts.host(page) ? await MediaHosts.resolve(page, (u, f, h) => hostRequest(u, f, h, signal)) : page;
    return { url: direct, referrer: '', native: true };
  }
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const res = await post('/watch/stream-source/' + token);
  if (!res.ok) return null;
  await res.json().catch(() => ({}));
  if (signal?.aborted) return null;
  const page = await gate('stream', token);
  if (signal?.aborted) return null;
  return resolveCached(page, signal);
}
// Intelligent parallel racer for built-in player providers:
// - Zero-network fast path if a candidate was already verified recently
// - Bounded waves (max 3 concurrent, max 2 witanime tokens per wave to stay well under rate limits & ~0% CPU)
// - 120ms priority grace window so #1 still wins if nearly tied, otherwise picks the first 100%-verified stream immediately
// - Aborts all remaining in-flight probes the instant a winner is chosen
ipcMain.handle('race-built-in', async (_, candidates = []) => {
  if (!Array.isArray(candidates) || !candidates.length) return { winner: null, failedKeys: [] };
  const now = Date.now(), failedKeys = [];
  // Step 0: instant verified-cache fast path
  for (const c of candidates) {
    const ck = c.url || c.direct || c.token;
    const hit = ck && verifiedCache.get(ck);
    if (hit && now - hit.at < 5 * 60e3) return { winner: { key: c.key, stream: hit.stream }, failedKeys };
  }
  // Build up to 2 bounded waves (max 3 per wave, max 2 witanime hex tokens per wave)
  const waves = [], rem = candidates.slice(0, 6);
  while (rem.length && waves.length < 2) {
    const wave = [];
    let witCount = 0;
    for (let i = 0; i < rem.length && wave.length < 3; ) {
      const isWit = typeof rem[i].token === 'string' && /^[a-f0-9]{64}$/.test(rem[i].token);
      if (isWit && witCount >= 2) { i++; continue; }
      if (isWit) witCount++;
      wave.push(rem.splice(i, 1)[0]);
    }
    if (!wave.length) break;
    waves.push(wave);
  }
  for (const wave of waves) {
    const ac = new AbortController();
    const winner = await new Promise(resolve => {
      let pending = wave.length, best = null, grace = null, done = false;
      const finish = pick => {
        if (done) return;
        done = true;
        clearTimeout(grace);
        ac.abort();
        resolve(pick);
      };
      wave.forEach((c, idx) => {
        (async () => {
          const ck = c.url || c.direct || c.token;
          let st = null;
          if (c.direct) st = { url: c.direct, referrer: '', native: true };
          else if (c.url) st = await resolveCached(c.url, ac.signal);
          else if (c.token) st = await resolveTokenToNative(c.token, ac.signal);
          if (ac.signal.aborted) return;
          if (!st?.url || !st.native) { failedKeys.push(c.key); return; }
          const ok = await verifyPlayable(st.url, ac.signal, st.referrer || streamReferrers.get(st.url) || '').catch(() => false);
          if (ac.signal.aborted) return;
          if (!ok) {
            if (c.url) unwrapCache.delete(c.url);
            failedKeys.push(c.key);
            return;
          }
          if (ck) {
            verifiedCache.set(ck, { at: Date.now(), stream: st });
            if (verifiedCache.size > 80) verifiedCache.delete(verifiedCache.keys().next().value);
          }
          const hit = { idx, key: c.key, stream: st };
          if (!best || hit.idx < best.idx) best = hit;
          if (best.idx === 0) return finish(best); // top-priority provider verified: pick immediately!
          if (!grace) grace = setTimeout(() => finish(best), 120); // brief 120ms grace for #0
        })().catch(() => { if (!ac.signal.aborted) failedKeys.push(c.key); }).finally(() => {
          if (--pending === 0 && !done) finish(best);
        });
      });
    });
    if (winner) return { winner: { key: winner.key, stream: winner.stream }, failedKeys };
  }
  return { winner: null, failedKeys };
});
ipcMain.handle('unwrap', async (_, url, opt) => {
  if (!/^https:\/\//.test(url)) return url;
  if (opt?.skipNative) return url;
  return (await resolveCached(url)) || url;
});
ipcMain.handle('stream', async (_, token) => {
  if (token.startsWith('aw:')) { const page = token.slice(3); return {url: await probeVideo(MediaHosts.host(page) ? await MediaHosts.resolve(page, hostRequest) : page), referrer: '', native: true}; }
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error('bad token');
  const res = await post('/watch/stream-source/' + token);
  if (!res.ok) throw new Error(`server HTTP ${res.status}`);
  const { referrerPolicy } = await res.json();
  const page = await gate('stream', token);
  const direct = await resolveCached(page);
  if (direct) return direct;
  return { url: page, referrer: referrerPolicy === 'origin' ? SITE + '/' : '' };
});

// --- downloads ---
// Only MediaFire is automated: its page carries the direct file link (Workupload has a captcha, MEGA decrypts
// in the browser, Google Drive links are often dead). Its files are a zip around one .mp4, unpacked as it arrives.
const zlib = require('zlib');
const { pipeline, Readable, Transform } = require('stream');
const DL_DIR = path.join(app.getPath('videos'), 'MedAnime');
const downloads = new Map(); // id -> { ac: AbortController, received, total }

// desktop has no progress notification: overall progress goes on the taskbar icon, and each finished episode
// gets a system notification
const taskbar = win => {
  let r = 0, t = 0;
  for (const d of downloads.values()) { r += d.received; t += d.total; }
  win?.setProgressBar(downloads.size ? (t ? r / t : 2) : -1); // 2 = indeterminate, -1 = hidden
};

// drops the zip's local file header; what follows is the raw deflate stream of the first file
const zipEntryBody = () => {
  let head = Buffer.alloc(0), passing = false;
  return new Transform({ transform(chunk, _, cb) {
    if (passing) return cb(null, chunk);
    head = Buffer.concat([head, chunk]);
    if (head.length < 30) return cb();
    if (head.readUInt32LE(0) !== 0x04034b50 || head.readUInt16LE(8) !== 8) return cb(new Error('not a deflated zip'));
    const start = 30 + head.readUInt16LE(26) + head.readUInt16LE(28);
    if (head.length < start) return cb();
    passing = true;
    cb(null, head.subarray(start));
  } });
};

function notifyFinished(win, state, labelDone, labelFailed, body) {
  if (state === 'cancelled' || !Notification.isSupported()) return;
  const n = new Notification({ title: state === 'done' ? labelDone : labelFailed, body, icon: path.join(__dirname, 'assets/icon.png') });
  n.on('click', () => { win?.show(); win?.focus(); });
  n.show();
}

// Sniff the bytes: hosts often serve ZIPs as application/octet-stream.
async function* unpackMedia(source) {
  const iterator = source[Symbol.asyncIterator]();
  let head = Buffer.alloc(0);
  while (head.length < 4) {
    const next = await iterator.next();
    if (next.done) break;
    head = Buffer.concat([head, next.value]);
  }
  async function* chunks() {
    yield head;
    for (;;) { const next = await iterator.next(); if (next.done) break; yield next.value; }
  }
  if (head.length >= 4 && head.readUInt32LE(0) === 0x04034b50) {
    const output = zlib.createInflateRaw();
    pipeline(Readable.from(chunks()), zipEntryBody(), output, () => {});
    yield* output;
  } else { yield* chunks(); }
}

ipcMain.handle('download', async (e, id, token, name, labels = {}) => {
  token = token.replace(/^aw:/, '');
  let page = token; // the movie section's links are the host's page itself; witanime's are tokens its gate turns into one
  if (!(/^https:\/\//.test(token) && MediaHosts.host(token))) {
    const kind = token.startsWith('stream:') ? 'stream' : 'download';
    token = token.replace(/^stream:/, '');
    if (!/^[a-f0-9]{64}$/.test(token)) throw new Error('bad token');
    const res = await post('/watch/' + kind + '-source/' + token);
    if (!res.ok) throw new Error(`server HTTP ${res.status}`);
    page = await gate(kind, token);
  }
  const direct = await MediaHosts.resolve(page, hostRequest);

  fs.mkdirSync(DL_DIR, { recursive: true });
  const file = path.join(DL_DIR, name.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.mp4');
  const ac = new AbortController();
  const body = await session.defaultSession.fetch(direct, { signal: ac.signal, headers: { Referer: new URL(page).origin + '/' } }); // as from the host's page (arabseed's files refuse anything else)
  if (!body.ok) throw new Error(`file HTTP ${body.status}`);
  const total = +body.headers.get('content-length') || 0;
  const dl = { ac, received: 0, total };
  downloads.set(id, dl);
  const win = BrowserWindow.fromWebContents(e.sender);
  let sent = 0;
  const send = state => !e.sender.isDestroyed() && e.sender.send('download:progress', { id, state, received: dl.received, total, file });
  const progress = new Transform({ transform(chunk, _, cb) {
    dl.received += chunk.length;
    if (Date.now() - sent > 500) { sent = Date.now(); send('active'); taskbar(win); }
    cb(null, chunk);
  } });
  pipeline(Readable.fromWeb(body.body), progress, unpackMedia, fs.createWriteStream(file), err => {
    downloads.delete(id);
    taskbar(win);
    if (err) fs.rm(file, { force: true }, () => {});
    const state = !err ? 'done' : ac.signal.aborted ? 'cancelled' : 'error';
    send(state);
    notifyFinished(win, state, labels.labelDone, labels.labelFailed, labels.title || name);
  });
  send('active');
  return file;
});
ipcMain.handle('download-open', async (_, token) => {
  if (token.startsWith('aw:https://')) return shell.openExternal(token.slice(3));
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error('bad token');
  const res = await post('/watch/download-source/' + token);
  if (!res.ok) throw new Error(`server HTTP ${res.status}`);
  const url = await gate('download', token);
  if (!url.startsWith('https://')) throw new Error('bad url');
  await shell.openExternal(url);
});
ipcMain.on('download:cancel', (_, id) => downloads.get(id)?.ac.abort());
// a manga chapter: its page images, one file each, in Videos/MedAnime/Manga/<series>/<chapter>/
ipcMain.handle('download-pages', async (e, id, urls, folder, labels = {}) => {
  if (!Array.isArray(urls) || !urls.length || !urls.every(u => /^https:\/\/((appswat|meshmanga)\.com\/v2\/media|cdn\.olympustaff\.com\/uploads|([a-z0-9-]+\.)*(sparkmanga|manga-starz|lek-manga|like-manga|link-manga)\.net\/(wp-content\/uploads|manga))\//.test(u))) throw new Error('bad urls');
  const clean = s => String(s).replace(/[\\/:*?"<>|]+/g, ' ').trim() || '_';
  const dir = path.join(DL_DIR, 'Manga', ...folder.map(clean));
  await fs.promises.mkdir(dir, { recursive: true });
  const ac = new AbortController(), dl = { ac, received: 0, total: urls.length }, files = [];
  downloads.set(id, dl);
  const win = BrowserWindow.fromWebContents(e.sender);
  const send = state => !e.sender.isDestroyed() && e.sender.send('download:progress', { id, state, received: dl.received, total: dl.total, file: dir, files });
  (async () => {
    let state = 'done';
    try {
      for (const [i, u] of urls.entries()) {
        const res = await session.defaultSession.fetch(u, { signal: ac.signal, headers: { 'User-Agent': UA } });
        dl.received = i + 1;
        if (res.status === 404) continue; // the site lists some pages that don't exist: skip them, like its reader does
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const f = path.join(dir, String(i + 1).padStart(4, '0') + (path.extname(new URL(u).pathname) || '.jpg'));
        await fs.promises.writeFile(f, Buffer.from(await res.arrayBuffer()));
        files.push(f);
        send('active'); taskbar(win);
      }
    } catch {
      state = ac.signal.aborted ? 'cancelled' : 'error';
      await fs.promises.rm(dir, { recursive: true, force: true });
    }
    downloads.delete(id);
    taskbar(win);
    send(state);
    notifyFinished(win, state, labels.labelDone, labels.labelFailed, labels.title);
  })();
  return dir;
});
// a downloaded episode file or chapter folder; never anything outside the downloads folder
ipcMain.handle('download:delete', (_, file) => file?.startsWith(DL_DIR + path.sep) && fs.promises.rm(file, { force: true, recursive: true }));

// the host's video is in some frame of the player view, of any site: only from here can they be reached (app.js skipIntro)
const inPlayer = async js => (await Promise.allSettled((playerWc && !playerWc.isDestroyed() ? playerWc.mainFrame.framesInSubtree : []).map(async f => f.executeJavaScript(js)))).map(r => r.value);
ipcMain.handle('player:time', async () => (await inPlayer(`[...document.querySelectorAll('video:not(.cp-pv-v)')].find(v => v.duration > 0)?.currentTime`)).find(Number.isFinite));
ipcMain.on('player:seek', (_, at) => Number.isFinite(at) && inPlayer(`document.querySelectorAll('video:not(.cp-pv-v)').forEach(v => { if (v.duration > ${at}) v.currentTime = ${at}; })`)); // not a shorter ad's or hover preview
// how the server's video is doing (app.js watchServer). Dead: the view's page refused, the video's own error, or the host's "file deleted"
// page, which most answer with a plain 200: short, with no video, in a frame as big as a player (not an ad's 404). Same words as PlaybackSession's frame script
const DEAD_PAGE = /no longer available|(has been|been|was|got) (deleted|removed)|deleted by|expired|not found|не найден|غير موجود|تم حذف/i;
ipcMain.handle('player:health', async () => {
  const frames = (await inPlayer(`(() => { const v = [...document.querySelectorAll('video:not(.cp-pv-v)')], text = document.body?.innerText || ''; return { works: v.some(x => x.duration > 0), dead: v.some(x => x.error) || (!v.length && innerWidth > 300 && innerHeight > 150 && text.length < 600 && ${DEAD_PAGE}.test(text)) }; })()`)).filter(Boolean);
  return frames.some(f => f.works) ? 'works' : playerFailed || frames.some(f => f.dead) ? 'dead' : playerClicked ? 'clicked' : '';
});
// the feedback form (app.js feedbackSheet), emailed on by web3forms. its access key is public by design
ipcMain.handle('feedback', async (_, { email = '', message = '' }) => {
  const res = await session.defaultSession.fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: '197ce167-d8f2-4479-ae56-1ebfcdd5b787', subject: 'Medflix feedback (desktop)', email: String(email), message: String(message) }) });
  const data = await res.json().catch(() => ({}));
  if (!data.success) throw new Error(data.message || 'HTTP ' + res.status);
});
ipcMain.on('open-external', (_, url) => /^https:\/\//.test(url) && shell.openExternal(url)); // site pages, and egydead's download hosts

let playerWc = null, playerReady = false, pendingPlayer = null, playerFull = false, playerFailed = false, playerClicked = false, playerPatient = false, playerOwner = null, playerNativeSrc = '', playerReferrer = '';
const PLAYER_CDNS = /(^|\.)(jsdelivr\.net|cdnjs\.cloudflare\.com|jwpcdn\.com|jwplayer\.com|jquery\.com|googleapis\.com|gstatic\.com|unpkg\.com|bootstrapcdn\.com|fluidplayer\.com|videojs\.com|cloudflare\.com|cdn-vk\.ru|okcdn\.ru|mycdn\.me|vk-cdn\.net|userapi\.com)$/;
const loadPending = wc => {
  const p = pendingPlayer;
  if (!p || wc.isDestroyed()) return;
  pendingPlayer = null;
  playerFailed = playerClicked = false;
  playerPatient = !!p.meta?.patient;
  playerNativeSrc = p.native ? p.url : '';
  playerReferrer = p.referrer || '';
  let shown = false;
  const reveal = () => { if (shown || playerWc !== wc || p.owner.isDestroyed()) return; shown = true; p.owner.send('player:show'); if (p.native) wc.focus(); }; // our player's keyboard shortcuts work without a click first
  // Native player.html is local file:// — reveal immediately on dom-ready instead of waiting for external HLS/MP4 XHRs to settle did-stop-loading
  wc.once(p.native ? 'dom-ready' : 'did-stop-loading', reveal);
  setTimeout(reveal, p.native ? 1500 : 5000);
  if (p.native) wc.loadFile(path.join(__dirname, 'player.html'), { query: { src: p.url, lang: p.meta?.lang || 'en', next: p.meta?.next ? '1' : '0', prev: p.meta?.prev ? '1' : '0', qs: JSON.stringify(p.meta?.qs || []) } });
  else wc.loadURL(p.url, { httpReferrer: p.referrer || undefined });
};
ipcMain.on('player:back-req', () => { if (!playerFull) playerOwner?.send('player:back'); });
ipcMain.on('player:nav-req', (_, dir) => playerOwner?.send('player:nav', dir));
ipcMain.on('player:fallback', () => {
  // Evict failed stream from unwrapCache & verifiedCache so retries resolve fresh.
  const page = playerNativeSrc && streamPages.get(playerNativeSrc);
  if (page) { unwrapCache.delete(page); verifiedCache.delete(page); }
  if (playerNativeSrc) {
    for (const [k, v] of verifiedCache) if (v.stream?.url === playerNativeSrc) verifiedCache.delete(k);
  }
  // When auto-switching, mark dead immediately so watchServer tries the next built-in provider instead of falling back to an embed page.
  // When the user manually picked this server (patient), fall back to its own embed page.
  const orig = playerPatient && page;
  if (orig && playerWc && !playerWc.isDestroyed()) { playerNativeSrc = ''; playerWc.loadURL(orig, { httpReferrer: playerReferrer || undefined }); }
  else playerFailed = true;
});
ipcMain.on('player', (e, url, referrer, native = false, meta = {}) => {
  playerOwner = e.sender;
  if (!url) { pendingPlayer = null; playerReady = false; playerNativeSrc = ''; playerReferrer = ''; playerFull = false; return; }
  if (!url.startsWith('https://')) return;
  pendingPlayer = { url, referrer, native, meta, owner: e.sender };
  if (playerReady && playerWc && !playerWc.isDestroyed()) loadPending(playerWc);
});

app.whenReady().then(() => {
  session.defaultSession.setUserAgent(UA);
  fs.mkdirSync(IMG_DIR, { recursive: true });
  protocol.handle('medimg', serveImage);
  // ponytail: crude ad blocker, drops third-party scripts injected into witanime pages.
  // Video hosts load inside their own iframes (different referrer) so they pass. Add a real filter list if ads slip through.
  const allowed = /(^|\.)(witanime\.site|cloudflare\.com|cloudflareinsights\.com)$/;
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['*://*/*'] }, (d, cb) => {
    let cancel = false;
    try {
      const host = new URL(d.url).hostname;
      const ref = d.referrer ? new URL(d.referrer).hostname : '';
      cancel = d.resourceType === 'script' && ref.endsWith('witanime.site') && !allowed.test(host);
      // the video host's own page (uqload & co.) pulls its ads from ad networks: inside the player, only scripts of the
      // host itself, of the frame asking (some hosts' player is a frame on another domain of theirs) and of the usual player
      // CDNs run. The others get an empty script instead of an error: hosts that check whether their ad script failed to
      // load (to say "disable your ad blocker") see it load. Frames and video segments (media/xhr) come from any domain.
      // ponytail: name-based first-party test, add a filter list if a host's ads come from its own domain
      if (playerWc && !playerWc.isDestroyed() && d.webContentsId === playerWc.id && d.resourceType === 'script') {
        if (d.url.startsWith('file:')) return cb({ cancel: false });
        const site = h => h.split('.').slice(-2)[0], frame = d.frame?.url || d.referrer;
        const own = [playerWc.getURL(), frame].some(u => { try { return site(new URL(u).hostname) === site(host); } catch { return false; } });
        if (!own && !PLAYER_CDNS.test(host)) return cb({ redirectURL: 'data:text/javascript,' });
      }
    } catch {}
    cb({ cancel });
  });

  // Single onBeforeSendHeaders handler: YouTube trailer Referer + stripping file:// Origin + stream Referer (e.g. myseed) for native player
  session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://*/*'] }, (d, cb) => {
    if (playerWc && !playerWc.isDestroyed() && d.webContentsId === playerWc.id && playerNativeSrc) {
      const o = d.requestHeaders.Origin || d.requestHeaders.origin;
      if (o === 'null' || o?.startsWith('file:')) { delete d.requestHeaders.Origin; delete d.requestHeaders.origin; }
      const nativeRef = streamReferrers.get(playerNativeSrc);
      if (nativeRef && !d.requestHeaders.Referer) d.requestHeaders.Referer = nativeRef;
    }
    if (/^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\//.test(d.url) && !d.requestHeaders.Referer) {
      d.requestHeaders.Referer = 'https://witanime.site/';
    }
    cb({ requestHeaders: d.requestHeaders });
  });

  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 960, minHeight: 600,
    backgroundColor: '#000000', title: 'Medflix', autoHideMenuBar: true, icon: path.join(__dirname, 'assets/icon.png'),
    // No title bar; the OS-native min/max/close buttons are drawn over our nav.
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#000000', symbolColor: '#ffffff', height: 44 }, // Linux ignores alpha, so the renderer keeps this in sync with the nav
    webPreferences: { preload: path.join(__dirname, 'preload.js'), webviewTag: true },
  });
  win.webContents.on('will-attach-webview', (ev, wp, params) => {
    delete wp.preloadURL;
    wp.preload = path.join(__dirname, 'player-preload.js');
    wp.nodeIntegration = false;
    wp.contextIsolation = true;
    if (params.src !== 'about:blank') ev.preventDefault();
  });
  win.loadFile(path.join(__dirname, 'index.html'));
});

app.on('window-all-closed', () => app.quit());
