// Vercel function: the website's stand-in for main.js's fetching. A browser can't read the sites (no CORS) nor set
// their headers (user agent, referer, origin, cookies), so web.js asks here: POST { url, method, headers, body, redirect, stopAt }
// -> { status, url, headers, cookies, data }. Stateless: the session cookies witanime needs travel back to web.js's jar.
// The website sends everything as GET ?url=&h=&m=&b= (no cookies: nothing is the visitor's own), so Vercel's cache shares
// each answer between all visitors for a few minutes; POST stays for a body too long for an address.
const MediaHosts = require('../hosts');
const { fetch: exitFetch, ProxyAgent } = require('undici');

// same sites as main.js's fetch allowlist, plus the download hosts (MediaHosts) and egydead's MegaMax player pages (mirrors)
const SITES = ['novltime.com', 'witanime.site', 'shahiid-anime.net', 'ww3.okanime.xyz', 'animee4up.com', 'appswat.com', 'animeschedule.net', 'cima.my-cima.net', 'olympustaff.com',
  'sparkmanga.net', 'manga-starz.net', 'graphql.anilist.co', 'api.tvmaze.com', 'api.jikan.moe', 'www.wikidata.org', 'kitsu.io', 'v3.sg.media-imdb.com', 'www.imdb.com',
  'caching.graphql.imdb.com', 'api.aniskip.com', 'myanimelist.net', 'www.rottentomatoes.com', 'backend.metacritic.com', 'www.animefillerlist.com', 'api.mymemory.translated.net',
  'vidara.to', 'vidaraa.cc', 'vidara.so', // vidara: a film's embed asked whether it's still queued for encoding (cinema.js seedWatch)
  'ok.ru', 'www.ok.ru', 'morencius.com']; // ok.ru, morencius: their embed page read for a taken-down video's notice (web.js probe)
const HOPPERS = /(^|\.)(egydead|myseed|arabseed|ristoanime|wecima|animerco|animee?4up)\.[a-z]+$/; // sites that hop TLDs or subdomains
const STREAMS = /^(voe\.sx|[a-z]*byse[a-z]*\.com|(?:www\.)?vidmoly\.[a-z]+|(?:www\.)?mp4upload\.com|(?:www\.)?(?:lulustream|luluvdo|luluvid)\.[a-z]+|(?:www\.)?uqload\.[a-z]+|(?:www\.)?(?:mixdrop|m1xdrop)\.[a-z]+|(?:www\.)?(?:filemoon|streamhg|hgcloud|earnvids|vidhide)\.[a-z]+)$/; // direct-stream hosts for our custom player (web.js hostStream)
const allowed = u => u.protocol === 'https:' && (SITES.includes(u.hostname) || HOPPERS.test(u.hostname)
  || MediaHosts.host(u.href) || (/(^|\.)(megamax\.me|share4max\.com)$/.test(u.hostname) && /^\/iframe\/[A-Za-z0-9]+$/.test(u.pathname))
  || (/^(?:www\.)?4shared\.com$/.test(u.hostname) && /^\/web\/embed\/file\//.test(u.pathname))
  || STREAMS.test(u.hostname) && /^\/(e\/[\w-]+|api\/videos\/[\w-]+|embed-[\w-]+\.html)$/.test(u.pathname)); // a host's video read for the website's own player (web.js hostStream)
// desktop Chrome, as on desktop and Android: the sites serve the markup the scraper expects
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36';
const KEEP = ['location', 'retry-after', 'cf-mitigated', 'content-type'];
// Cloudflare challenges every request from Vercel's servers on most of the sites (witanime, egydead...), whatever the
// headers, and lets home connections through. Those go out through EXIT_PROXY (env): a residential proxy, or a scraping
// service's proxy port, http://user:pass@host:port. Those ports re-sign the sites' certificates, so they aren't checked there
const exit = process.env.EXIT_PROXY && new ProxyAgent({ uri: process.env.EXIT_PROXY, requestTls: { rejectUnauthorized: false } });
const viaExit = new Set(); // hosts that were challenged: straight to the exit while this instance is warm (it's paid per use)
let vidaraMirror = null; // cached Vidara MIRROR_ORIGIN when vidara.to/api/stream 429s on Vercel's shared IPs

module.exports = async (req, res) => {
  const shared = req.method === 'GET';
  if (!shared && req.method !== 'POST') return res.status(405).end();
  // the website's own pages only: another site's scripts (the browser sets Sec-Fetch-Site, they can't) or a copy of the site
  // pointed here would spend this function's time and the paid EXIT_PROXY. Browsers without the header (Safari < 16.4) send a Referer
  const site = req.headers['sec-fetch-site'], ref = req.headers.referer;
  let ours = site === 'same-origin';
  try { ours ||= !site && new URL(ref).host === req.headers.host; } catch {}
  if (!ours) return res.status(403).json({ error: 'forbidden' });
  let q;
  try { q = shared ? { url: req.query.url, headers: JSON.parse(req.query.h || '{}'), method: req.query.m, body: req.query.b } : req.body || {}; } catch { return res.status(400).json({ error: 'bad headers' }); }
  const { url, method = 'GET', headers = {}, body, redirect = 'follow', stopAt } = q;
  let u;
  try { u = new URL(url); } catch { return res.status(400).json({ error: 'bad url' }); }
  if (!allowed(u)) return res.status(403).json({ error: 'blocked: ' + u.origin });
  // vidara's stream token only plays from the IP that asked for it: asked for the visitor's (it trusts X-Forwarded-For), and never shared
  const own = /^vidaraa?\.(to|cc|so)$/.test(u.hostname) && u.pathname === '/api/stream';
  const ip = (own || /^(?:www\.)?mp4upload\.com$/.test(u.hostname)) && (req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim());
  const live = own || STREAMS.test(u.hostname) || /^(?:www\.)?4shared\.com$/.test(u.hostname) || u.searchParams.has('a4sl_media'); // their stream links expire within hours: never kept for other visitors
  const reqHeaders = { 'User-Agent': UA, 'Accept-Language': 'ar,en;q=0.8', 'Sec-Fetch-Site': 'same-origin', 'Sec-Fetch-Dest': 'empty', ...headers, ...(ip && { 'X-Forwarded-For': ip }) };
  const send = (out, target = u) => (out ? exitFetch : fetch)(target, { method, body, redirect, signal: AbortSignal.timeout(u.hostname === 'novltime.com' ? 10e3 : 25e3), ...(out && { dispatcher: exit }), // a site answers in 1-3s, or hangs: no visitor waits a minute for it
    // node's fetch adds sec-fetch-mode: cors, and witanime's sources call 404s on that without the rest a browser sends with it
    headers: reqHeaders });
  try {
    const useMirror = own && vidaraMirror && Date.now() - vidaraMirror.at < 30 * 60e3;
    let r = await send(exit && viaExit.has(u.hostname), useMirror ? new URL(`${vidaraMirror.origin}/api/stream`) : u);
    // wecima's own server (nginx, not Cloudflare) answers Vercel's addresses with a bare 403: the exit too
    if (exit && (r.headers.get('cf-mitigated') || r.status === 403 && /(^|\.)wecima\./.test(u.hostname)) && !viaExit.has(u.hostname)) { viaExit.add(u.hostname); r.body?.cancel(); r = await send(true); }
    // vidara.to/api/stream rate-limits or blocks Vercel's shared IPs (429/403/5xx): ask its own embed page for MIRROR_ORIGIN and retry there with the visitor's IP
    if (own && (r.status === 429 || r.status === 403 || r.status >= 500 || useMirror && r.status >= 400)) {
      try {
        const fc = JSON.parse(body || '{}').filecode;
        if (/^[\w-]+$/.test(fc || '')) {
          let mirror = null;
          for (const host of ['https://vidara.to', 'https://vidaraa.cc']) {
            try {
              const html = await (await fetch(`${host}/e/${fc}`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8e3) })).text();
              mirror = html.match(/MIRROR_ORIGIN = '(https:\/\/[a-z0-9.-]+)'/)?.[1];
              if (mirror) break;
            } catch {}
          }
          if (mirror) { vidaraMirror = { origin: mirror, at: Date.now() }; r.body?.cancel(); r = await send(false, new URL(`${mirror}/api/stream`)); }
        }
      } catch {}
    }
    let data = '';
    if (stopAt) { // witanime's episode page (~3MB): only its <head> is needed, read up to the token and stop
      const reader = r.body.getReader(), dec = new TextDecoder(), re = new RegExp(stopAt);
      for (;;) { const { done, value } = await reader.read(); if (done) break; data += dec.decode(value, { stream: true }); if (re.test(data)) { reader.cancel(); break; } }
    } else data = await r.text();
    // voe's embed sends the browser on by script to one of its ever-changing domains: followed here, for the same video only
    const hop = u.hostname === 'voe.sx' && data.match(/window\.location\.href = '(https:\/\/[^/']+\/e\/(\w+))'/);
    if (hop && '/e/' + hop[2] === u.pathname) data = await (await fetch(hop[1], { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30e3) })).text();
    // RistoAnime's pages (~350KB), Shahiid's (~150KB) and animeschedule's (~7MB) are mostly inline scripts, styles, <noscript> image copies and
    // indentation nothing reads: dropped before they're sent on and parsed. RistoAnime's season list's call needs the page's post id,
    // which only a script has: that one line is kept
    if (/^((?:[a-z0-9-]+\.)*ristoanime\.[a-z]+|shahiid-anime\.net|animeschedule\.net)$/.test(u.hostname) && /html/.test(r.headers.get('content-type') || '')) {
      const id = data.match(/post_id:\s*'\d+'/)?.[0];
      data = data.replace(/<(script|style|svg|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/ data-srcset="[^"]*"/g, '')
        .replace(/\s{2,}/g, ' ') + (id ? `<script>${id}</script>` : ''); // its indentation alone is ~4.5MB of animeschedule's; text is read whitespace-collapsed anyway
    }
    // shared: no visitor's cookies in it, and only real answers kept (5 min, then served stale for a week while it refreshes: a show
    // page nobody opened for days still comes at once). A page that isn't there is an answer too: asked again by every visitor, it
    // cost each of them the site's seconds. A refusal or a failing site isn't
    // Vary: Vercel's cache would otherwise hand a copy to any caller without running the check above. A copy made for a
    // browser without the header (the Referer path) would sit under "no header" too, where any script could read it: never kept
    if (shared) res.setHeader('Vary', 'Sec-Fetch-Site');
    if (shared) res.setHeader('Cache-Control', site && (!live && r.status < 400 || [404, 410].includes(r.status)) ? 'public, s-maxage=300, stale-while-revalidate=604800' : 'no-store');
    res.json({ status: r.status, url: r.url, headers: Object.fromEntries(KEEP.map(k => [k, r.headers.get(k)]).filter(([, v]) => v)), cookies: shared ? [] : r.headers.getSetCookie(), data });
  } catch (e) { res.status(502).json({ error: String(e.message || e) }); }
};
