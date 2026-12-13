// Website (Vercel) stand-in for the Electron / Android api: the sites are asked through api/proxy.js, user data is kept in
// IndexedDB, and the player is an iframe (as mobile.js). File bytes are fetched directly by the browser in web-downloads.js.
// Anime comes from RistoAnime here (risto.js): Cloudflare refuses witanime to Vercel's servers.
if (!window.api) (() => {
  const SITE = 'https://witanime.site', AR = 'https://jet.animerco.org';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // everything goes as GET (no cookies: no answer is the visitor's own), which Vercel's cache shares between all visitors
  // for a few minutes; a body too long for an address (a big GraphQL query) is POSTed
  const proxyFlights = new Map();
  const viaProxy = async req => {
    const q = new URLSearchParams({ url: req.url, h: JSON.stringify(req.headers || {}), ...(req.method && { m: req.method }), ...(req.body && { b: req.body }) });
    const read = !req.method || req.method === 'GET' || /^(?:graphql\.anilist\.co|caching\.graphql\.imdb\.com)$/.test(new URL(req.url).hostname) && /^[\s]*(?:query\b|\{)/.test(JSON.parse(req.body || '{}').query || '');
    const key = q.toString();
    const request = async () => {
      const r = key.length < 6000 ? await fetch('/api/proxy?' + q)
        : await fetch('/api/proxy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req) });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.error || `proxy HTTP ${r.status}`);
      return r.json();
    };
    if (!read) return request(); // playback tokens and other POSTs must keep their own responses
    if (!proxyFlights.has(key)) proxyFlights.set(key, request().finally(() => proxyFlights.delete(key)));
    return proxyFlights.get(key);
  };
  const http = async (url, opt = {}) => {
    for (let i = 0; ; i++) { // rate-limited bursts (429): wait and retry (see main.js)
      // a site's gateway timing out (502-504, novltime's API now and then) or the proxy failing to reach it: asked again, a plain read only (a POST may have landed)
      // a site that hung past the proxy's timeout hangs again: not asked three times
      const res = await viaProxy({ url, ...opt }).catch(e => { if (opt.method === 'POST' || i === 2 || /timeout/i.test(e.message)) throw e; });
      if (res && ![429, 502, 503, 504].includes(res.status) || i === 3 || res && res.status >= 500 && (opt.method === 'POST' || i === 2)) return res;
      await sleep(res?.status === 429 ? (+res.headers['retry-after'] || 2 ** i) * 1000 : 800 * (i + 1));
    }
  };
  const refusal = res => res.headers['cf-mitigated'] ? ' · Cloudflare check' : '';
  const hostRequest = async (url, form, headers = {}) => {
    const r = await http(url, form ? { method: 'POST', body: new URLSearchParams(form).toString(), headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' } } : { headers });
    if (r.status >= 400) throw new Error(`host HTTP ${r.status}`);
    return r.data;
  };
  // Anime Witcher's backend (Firestore, Algolia) answers browsers itself
  const aw = AnimeWitcher.create(async (url, options) => { const r = await fetch(url, options); if (!r.ok) throw new Error(`AW HTTP ${r.status}`); return r.text(); });

  // the worker caches images only; HTML, scripts, playback and user data keep their existing update paths.
  if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('image-cache-sw.js?v=' + encodeURIComponent(window.BUILD || '1'), { updateViaCache: 'none' }).catch(() => {});
    }, { once: true });
    document.addEventListener('error', e => {
      if (e.target?.tagName === 'IMG') navigator.serviceWorker.controller?.postMessage({ type: 'image-error', url: e.target.currentSrc || e.target.src });
    }, true); // don't keep an opaque response that turned out not to be a usable image
  }
  const clearImages = async () => {
    if (typeof caches !== 'undefined') await Promise.all((await caches.keys()).filter(k => k.startsWith('medflix-images-')).map(k => caches.delete(k)));
  };

  // --- storage: one IndexedDB key/value store (localStorage is too small for the page cache) ---
  const idb = new Promise((ok, fail) => {
    const r = indexedDB.open('medanime', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
  const kv = async (mode, op) => {
    const q = op((await idb).transaction('kv', mode).objectStore('kv'));
    return new Promise((ok, fail) => { q.onsuccess = () => ok(q.result); q.onerror = () => fail(q.error); });
  };

  const frame = () => document.querySelector('.player > iframe.mplayer');
  const box = f => ({ x: parseFloat(f.style.left), y: parseFloat(f.style.top), width: parseFloat(f.style.width), height: parseFloat(f.style.height) }); // where app.js put it
  // Google's Cast sender, loaded the first time it may be wanted. false: this browser can't cast (Firefox, Safari, Brave by default)
  let castSdk, castingAt = '';
  const castReady = () => castSdk ||= new Promise(ok => {
    window.__onGCastApiAvailable = on => {
      if (!on || !window.cast?.framework) return ok(false); // (its framework can fail to load though the browser is able)
      cast.framework.CastContext.getInstance().setOptions({ receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID, autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED });
      ok(true);
    };
    const s = document.createElement('script');
    s.src = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
    s.onerror = () => ok(false);
    document.head.append(s);
    setTimeout(() => ok(false), 8000); // it says nothing at all on some browsers: a tap on Cast must still get an answer
  }).then(on => { if (!on) castSdk = null; return on; }); // a slow connection, maybe: asked again next time
  const PLYR = 'vendor/plyr-3.8.5';
  const playerHead = () => window.CustomPlayer?.headHtml() || `<link rel="stylesheet" href="${PLYR}.css"><script src="${PLYR}.js"></script>`;
  const streamPages = new Map(), deadStreams = new Set(); // a stream's host page, to ask it again; streams that page now plays instead (dressVideo)
  // a host page's HLS stream, for the hosts that give it away. their links expire within hours, and are for the network that asked
  // (the proxy's: vidara takes the visitor's IP from it; vidmoly's may refuse it there, then dressVideo falls back to the page)
  // asked once: a busy host (vidara's API: "Too many requests" to Vercel's few addresses) held http()'s 429 backoff, 15s of nothing
  // on screen, before its page played anyway
  const once = (url, opt) => viaProxy({ url, ...opt });
  const hostStream = async url => {
    const u = new URL(url);
    // voe's, byse's, ok.ru's and vidmoly's links are bound to the requesting socket's IP or ASN (Vercel's, not the visitor's): their own page plays them on Web
    // (vidmoly: its playlist answers anyone, its segments 403 elsewhere)
    if (/^(?:voe\.sx|(?:www\.)?ok\.ru|(?:www\.)?vidmoly\.[a-z]+)$|byse/i.test(u.hostname)) return;
    // myseed: its gateway, asked as from its own site, names the file (its token is for the proxy's user agent; the file plays for anyone)
    if (u.hostname === 'd.myseed.tv' && u.pathname === '/player-gateway.php') return MediaHosts.resolveStream(url, (u2, o) => once(u2, o).then(r => r.data));
    if (/^(?:www\.)?mp4upload\.com$/i.test(u.hostname) && /^\/embed-[\w-]+\.html$/i.test(u.pathname)) {
      const html = (await once(url)).data, text = html + '\n' + (MediaHosts.unpack?.(html) || '');
      return text.match(/<video[^>]+src=["'](https?:\/\/[^"']+\.mp4(?:\?[^"']*)?)["']/i)?.[1]
        || text.match(/src\s*:\s*["'](https?:\/\/[^"']+\.mp4(?:\?[^"']*)?)["']/i)?.[1] || null;
    }
    if (/^(?:www\.)?4shared\.com$/i.test(u.hostname) && /^\/web\/embed\/file\//.test(u.pathname)) {
      const html = (await once(url)).data;
      return html.match(/<(?:source|video)[^>]+src=["'](https?:\/\/[^"']+\.mp4(?:\?[^"']*)?)["']/i)?.[1]
        || html.match(/["'](https?:\/\/[^"']+4shared\.com[^"']+\.mp4(?:\?[^"']*)?)["']/i)?.[1] || null;
    }
    const code = u.pathname.match(/^\/e\/(\w+)/)?.[1];
    if (code && /^(?:www\.)?vidaraa?\.(?:to|cc|so)$/i.test(u.hostname)) // its open API (proxy handles 429 mirror fallback + visitor X-Forwarded-For)
      return JSON.parse((await once('https://vidara.to/api/stream', { method: 'POST', body: JSON.stringify({ filecode: code, device: 'web' }), headers: { 'Content-Type': 'application/json' } })).data).streaming_url;
    return MediaHosts.extractEmbed?.(url, u2 => once(u2).then(r => r.data));
  };
  const HLS = '<script src="vendor/hls-1.5.20.light.min.js"></script>', isHls = url => /\.m3u8(\?|$)/.test(url); // hls.js (vendor/, Apache-2.0): for Firefox and older Chrome, which don't play HLS themselves
  // a host's page is another site's: nothing in it can be read here. it's asked beside the frame instead: through the proxy for the
  // hosts it allows (404/410/5xx: dead), else straight with a 10s timeout (no-cors: catches unreachable or hanging hosts). dead: app.js watchServer moves on
  const PROBE_PROXY = /^((?:www\.)?ok\.ru|voe\.sx|[a-z]*byse[a-z]*\.com|(?:www\.)?vidmoly\.[a-z]+|(?:www\.)?vidaraa?\.(?:to|cc|so)|morencius\.com|(?:[a-z0-9-]+\.)*(?:megamax\.me|share4max\.com))$/i;
  const probe = (f, url) => {
    f.dataset.probe = '';
    if (/^https:\/\/d\.myseed\.tv\//.test(url)) return f.dataset.probe = 'dead'; // myseed's gateway framed here is only its "official site" banner: its file did not play
    const direct = () => fetch(url, { mode: 'no-cors', referrerPolicy: 'no-referrer', ...(typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(10e3) } : {}) }).then(() => false, () => true);
    let canProxy = false, asked = url;
    try {
      const u = new URL(url), code = /byse/i.test(u.hostname) && u.pathname.match(/^\/e\/([\w-]+)/)?.[1];
      canProxy = PROBE_PROXY.test(u.hostname) || !!MediaHosts.host?.(url);
      if (code) asked = `${u.origin}/api/videos/${code}`; // byse's page is a 200 shell even for a deleted file ("404 Not Found" drawn later): its API says 404
    } catch {}
    // ok.ru answers 200 for a video it took down, with its notice in the page ("blocked for copyright"); morencius too ("no longer available ... deleted")
    // Never mark a working embed dead just because Vercel's proxy IP hit a Cloudflare challenge (cf-mitigated)
    (canProxy ? viaProxy({ url: asked }).then(r => r.status === 404 || r.status === 410 || (r.status >= 500 && !r.headers?.['cf-mitigated']) || /vp_video_stub_txt|File is no longer available/.test(r.data || ''), direct) : direct())
      .then(dead => { if (f.dataset.src === url) f.dataset.probe = dead ? 'dead' : 'ok'; }); // another server loaded meanwhile: not its answer
  };
  const frameVideo = () => { const f = frame(); try { return f?.hasAttribute('srcdoc') ? f.contentDocument?.querySelector('video:not(.cp-pv-v)') : null; } catch { return null; } }; // a host's player is another site's page
  // over the video, as on Android: the page's header isn't there in the player's fullscreen. a new server's frame gets it too
  let intro = null;
  const dressIntro = (f, v) => {
    const d = f.contentDocument;
    if (!intro || d.querySelector('.skip-intro')) return;
    const { from, to, label } = intro, b = d.createElement('button');
    b.className = 'skip-intro'; b.type = 'button'; b.textContent = label;
    const tick = () => { b.hidden = !(v.currentTime >= from && v.currentTime < to); };
    b.onclick = () => { v.currentTime = to; b.hidden = true; };
    (d.querySelector('.plyr') || d.body).append(b); // in Plyr's own box: that's what goes fullscreen
    ['timeupdate', 'seeking'].forEach(n => v.addEventListener(n, tick)); // seeking: at once, a slow file takes a while to get there
    tick();
  };
  async function dressVideo(f) {
    const v = f.contentDocument?.querySelector('video'), key = 'video:' + location.hash;
    let hls = null; // hls.js feeding the video now, for the quality menu (its levels)
    if (!v) return;
    if (isHls(f.dataset.src) && !v.src) { // a stream: hls.js feeds the video
      // hls.js wherever it runs: Chrome's own HLS (148+) refuses segments in disguise (vidara's .woff2: error 4), hls.js reads the bytes. the browser's own only without it (older iOS)
      const H = f.contentWindow.Hls, own = !H?.isSupported(), page = streamPages.get(f.dataset.src);
      let h, tries = 0, last = 0;
      v.addEventListener('timeupdate', () => { if (v.currentTime) last = v.currentTime; }); // a failed load may have reset it
      const load = src => {
        if (own) return v.src = src;
        h?.destroy(); // no worker: the page's CSP has no blob: scripts
        hls = h = new H(f.contentWindow.JSON.parse('{"enableWorker":false,"startFragPrefetch":true,"manifestLoadingTimeOut":8000,"levelLoadingTimeOut":8000,"fragLoadingTimeOut":10000}'));
        h.on(H.Events.MANIFEST_PARSED, () => v.play().catch(() => {}));
        h.on(H.Events.ERROR, (_, d) => d.fatal && again());
        h.loadSource(src); h.attachMedia(v);
      };
      // its token plays from one IP only, and some networks hand each new connection another one (a few minutes apart, or mid-film):
      // a new one, from where it was. still refused (voe's and byse's, maybe: the proxy's network): the host's own page plays it instead, ads and all
      const again = async () => {
        const at = v.currentTime || last;
        if (page) { webUnwrapCache.delete(page); webVerifiedCache.delete(page); webVerifiedCache.delete('ra:' + page); }
        const s = tries++ < 2 && page && (await window.api.unwrap(page).catch(() => null))?.url;
        if (!s || !isHls(s)) {
          if (!page) return v.dataset.dead = 1;
          deadStreams.add(f.dataset.src);
          return window.api.player(f.dataset.src, box(f), '', true);
        }
        load(s);
        if (at) v.addEventListener('loadedmetadata', () => { v.currentTime = at; }, { once: true });
      };
      if (own) v.addEventListener('error', again);
      v.dataset.stream = 1;
      load(f.dataset.src);
    }
    if (f.contentWindow.Plyr) new f.contentWindow.Plyr(v, f.contentWindow.JSON.parse(JSON.stringify({ // through the frame's JSON: Plyr ignores an object from another window. absolute: the frame's own address is about:srcdoc. blankVideo: it would ask Plyr's CDN
      iconUrl: new URL(PLYR + '.svg', location.href).href, blankVideo: '', autoplay: true, seekTime: 10, invertTime: false, keyboard: { focused: false, global: false }, tooltips: { controls: false, seek: false }, i18n: t('plyr'),
      controls: ['play-large', 'play', 'rewind', 'fast-forward', 'progress', 'current-time', 'duration', 'mute', 'volume', 'settings', 'pip', 'fullscreen'], settings: ['speed'], speed: { selected: 1, options: [.5, .75, 1, 1.25, 1.5, 2] } })));
    dressIntro(f, v);
    // If a direct MP4 stream refuses playback (including errors that occurred before onload), fall back cleanly to the host's own embed page
    if (!isHls(f.dataset.src)) {
      const fallback = () => {
        const page = streamPages.get(f.dataset.src);
        if (!page) return;
        webUnwrapCache.delete(page); webVerifiedCache.delete(page); webVerifiedCache.delete('ra:' + page);
        deadStreams.add(f.dataset.src);
        window.api.player(f.dataset.src, box(f), '', true);
      };
      if (v.error) fallback();
      else v.addEventListener('error', fallback, { once: true });
    }
    // Modern custom player layer: double-tap skip, hold 2x, Fit/Fill, touch gestures, lock, keyboard, auto-next
    window.CustomPlayer?.enhance(f, v, {
      lang: typeof lang === 'string' ? lang : 'en',
      getSrc: () => f.dataset.src,
      onBack: () => { focus(); back(); },
      hasNext: () => { const b = document.querySelector('.player #next, .player #nxt'); return !!(b && !b.disabled); },
      onNext: () => document.querySelector('.player #next, .player #nxt')?.click(),
      hasPrev: () => { const b = document.querySelector('.player #prev'); return !!(b && !b.disabled); },
      getHls: () => hls, qualities: () => globalThis.playerQualities?.list() || [], onQuality: i => globalThis.playerQualities?.pick(i), // app.js / cinema.js: this host's other qualities
      onPrev: () => document.querySelector('.player #prev')?.click(),
    });
    // where it was left, per episode; finished, from the start again
    const saved = await window.api.get(key).catch(() => null);
    if (saved > 5 && f.isConnected) v.readyState ? v.currentTime = saved : v.addEventListener('loadedmetadata', () => { if (saved < v.duration * .95) v.currentTime = saved; }, { once: true });
    let at = 0;
    const save = () => { at = Date.now(); window.api.set(key, v.ended ? null : v.currentTime).catch(() => {}); };
    v.addEventListener('timeupdate', () => Date.now() - at > 5000 && v.currentTime > 5 && save());
    ['pause', 'ended'].forEach(n => v.addEventListener(n, save));
  }
  const limit = (promise, ms) => Promise.race([promise, sleep(ms).then(() => { throw new Error('timed out'); })]);
  // the popup ads of each host's player, measured in Chrome without an ad blocker: our own native-player hosts (vidara, vidmoly),
  // anime4up1/2/3 and videa play ad-free in HD/FHD first; vk, ok.ru, mp4upload and mega are clean, and voe's and byse's pages play
  // (their streams can't be ours here: hostStream), popups and all; share4max/megamax,
  // dood/playmogo, hgcloud/earnvids, uqload, lulustream, mixdrop and filemoon open popups nothing here can stop: last choice, never default
  const SERVER_RANK = { anime4up1: 0, anime4up2: 0, anime4up3: 0, vidara: 0, vidaraa: 0, vidmoly: 0, videa: 0,
    voe: 1, byse: 1, lulustream: 1, luluvdo: 1, mixdrop: 1, m1xdrop: 1, vk: 1, vkvideo: 1, ok: 1, mp4upload: 1, mega: 1, mediafire: 1, firestream: 1, krakenfiles: 1,
    share4max: 3, megamax: 3, leech: 3, dood: 3, doodstream: 3, d0o0d: 3, playmogo: 3, hgcloud: 3, earnvids: 3, streamhg: 3, uqload: 3, filemoon: 3 }; // share4max/megamax: see spread
  // the ad blocker: a page can't filter another site's frame, but a sandbox without allow-popups/allow-top-navigation stops its
  // popups, pop-unders and redirects. so every host plays in one, except those that refuse to play sandboxed (above; earnvids and
  // streamhg in mobile.js). ponytail: name match on the hostname, a host on a new domain that refuses one needs adding here
  const UNSANDBOXABLE = /dood|d0+d|ds2play|playmogo|share4max|megamax|leech|earnvid|streamhg|hgcloud|lulustream|luluvdo|filemoon|mixdrop|m1xdrop|vidara|voe|byse|vidfast|autoembed|vidrock|vidnest|2embed|vidsrc|morencius/i; // hosts and free players that say "sandbox not allowed"
  // and those the user turned it off for (the player's ⋮): a host that says "sandbox not allowed" can't be told apart from outside
  let adsAllowed = new Set();
  kv('readonly', s => s.get('adsAllowed')).then(l => adsAllowed = new Set(l || [])).catch(() => {});
  const frameHost = () => { const f = frame(); return f && !f.hasAttribute('srcdoc') && f.dataset.src ? new URL(f.dataset.src).hostname : null; };
  const unblocked = host => UNSANDBOXABLE.test(host) || adsAllowed.has(host);
  // a host's stream played in our own player (no host page, so no ads), for those that give it away (hostStream / MediaHosts)
  const webUnwrapCache = new Map(), webVerifiedCache = new Map();
  const ownPlayer = async url => {
    const hit = webUnwrapCache.get(url);
    if (hit && Date.now() - hit.at < 8 * 60e3) {
      const res = await hit.promise;
      if (res && !deadStreams.has(res.url)) return res;
      webUnwrapCache.delete(url);
    }
    const promise = (async () => {
      let s = await hostStream(url).catch(e => console.error(e));
      if (!s && MediaHosts.host?.(url)) s = await MediaHosts.resolve(url, hostRequest).catch(e => console.error(e));
      if (s && !deadStreams.has(s)) { streamPages.set(s, url); return { url: s, referrer: '', native: true }; }
      webUnwrapCache.delete(url);
    })();
    webUnwrapCache.set(url, { at: Date.now(), promise });
    if (webUnwrapCache.size > 60) webUnwrapCache.delete(webUnwrapCache.keys().next().value);
    return promise;
  };
  // Verify HLS playlists directly from the visitor's browser (checks both 200 #EXTM3U and CORS/IP match)
  const verifyWebHls = async (url, signal) => {
    const sig = typeof AbortSignal !== 'undefined' && AbortSignal.any ? AbortSignal.any([AbortSignal.timeout(5500), signal]) : signal;
    const get = async u => { const r = await fetch(u, { referrerPolicy: 'no-referrer', signal: sig }); if (!r.ok) throw 0; return r.text(); };
    const first = (txt, base) => { const l = txt.split('\n').map(x => x.trim()).find(x => x && !x.startsWith('#')); return l && new URL(l, base).href; };
    let at = url, txt = await get(url);
    if (!txt.trimStart().startsWith('#EXTM3U')) return false;
    if (/#EXT-X-STREAM-INF/.test(txt)) { at = first(txt, at); if (!at) return false; txt = await get(at); } // a master playlist: its first variant
    // a playlist can answer anyone while its segments are bound to who asked for it (vidmoly's): one segment's first byte, as hls.js would ask
    const seg = first(txt, at);
    if (!seg) return false;
    const r = await fetch(seg, { referrerPolicy: 'no-referrer', signal: sig, headers: { Range: 'bytes=0-0' } });
    r.body?.cancel();
    return r.ok;
  };
  // Verify direct non-HLS video (MP4/etc.) from the visitor's browser without CORS restrictions using a detached <video preload="metadata">
  const verifyWebVideo = (url, signal) => new Promise(resolve => {
    if (signal?.aborted) return resolve(false);
    const v = typeof document !== 'undefined' && document.createElement?.('video');
    if (!v || typeof v.load !== 'function') return resolve(true); // non-browser unit-test DOM
    let settled = false;
    const done = ok => {
      if (settled) return;
      settled = true;
      clearTimeout(tmr);
      signal?.removeEventListener?.('abort', onAbort);
      v.onloadedmetadata = v.onerror = null;
      try { v.removeAttribute('src'); v.load(); } catch {}
      resolve(ok);
    };
    const onAbort = () => done(false);
    const tmr = setTimeout(() => done(false), 5500);
    signal?.addEventListener?.('abort', onAbort, { once: true });
    v.preload = 'metadata';
    v.muted = true;
    v.onloadedmetadata = () => done(true);
    v.onerror = () => done(false);
    v.src = url;
  });
  // share4max/megamax: a page of other hosts. its ad script holds the video till its popup opens, so no sandbox stops it, and Brave's way
  // (blocking that script) is out of a page's reach: its frame is another site's, with no CORS for a cleaned copy. its hosts go in the menu
  // too, under their own names: those that play ad-free here (our own player, or a sandbox). the page itself stays, last (rank 3)
  const WRAPS = /^https:\/\/(share4max\.com|megamax\.me)\/iframe\/\w+$/, inertia = {}; // inertia: its page's version per site (mirrors)
  const adFree = h => /^(voe\.sx|(?:www\.)?vidaraa?\.(?:to|cc|so)|(?:www\.)?vidmoly\.(?:org|to|net|me)|(?:www\.)?(?:lulustream|luluvdo|luluvid|uqload|mixdrop|m1xdrop)\.[a-z]+)$|byse/i.test(h) || !UNSANDBOXABLE.test(h);
  const spread = async list => (await Promise.all(list.map(async s => {
    const url = s.token?.startsWith('ra:') && s.token.slice(3);
    if (!WRAPS.test(url)) return [s];
    const st = await window.api.mirrors(url).catch(e => console.error(e));
    return [...(st?.data || []).flatMap(q => q.mirrors).map(m => ({ label: m.driver.toLowerCase(), quality: s.quality, token: 'ra:https:' + m.link.replace(/^https?:/, '') }))
      .filter(m => adFree(new URL(m.token.slice(3)).hostname)), s]; // its own names for them: byse's domains change (byseraguci.com...)
  }))).flat();
  // those can still send the tab to an ad: the browser asks before leaving instead
  addEventListener('beforeunload', e => { if (frame()?.dataset.guard) e.preventDefault(); });

  window.api = {
    web: true, // risto.js: anime from RistoAnime
    serverRank: label => SERVER_RANK[String(label).toLowerCase().split(' ')[0]] ?? 2, // 3: opens popups nothing here can stop
    // form: POST these fields (see main.js for each site's quirk)
    async fetch(url, form) {
      const u = new URL(url, SITE);
      if (u.origin === 'https://api.mymemory.translated.net') { const r = await fetch(u.href); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); } // straight from the browser: its free share is a day per address, the proxy's would be everyone's
      const json = ['https://caching.graphql.imdb.com', 'https://graphql.anilist.co'].includes(u.origin);
      const res = await http(u.href, json ? { method: 'POST', body: JSON.stringify(form), headers: { 'Content-Type': 'application/json',
          ...(u.hostname.includes('imdb') && { 'x-imdb-client-name': 'imdb-web-next-localized' }) } }
        : form ? { method: 'POST', body: new URLSearchParams(form).toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest', Origin: u.origin, ...(u.searchParams.has('a4sl_media') && { Accept: 'application/json', Referer: u.origin + u.pathname }) } }
        : /(^|\.)wecima\.[a-z]+$/.test(u.hostname) ? { headers: { Referer: u.origin + '/' } } : {}); // Cloudflare lets WeCima through with itself as the referrer
      if (res.status >= 400) throw new Error(`HTTP ${res.status} ${u.pathname}${refusal(res)}`);
      return res.data;
    },
    get: key => kv('readonly', s => s.get(key)),
    async set(key, value) {
      await kv('readwrite', s => s.put(value, key));
      if (key === 'pages' && value && !Object.keys(value).length) await clearImages().catch(() => {});
    },

    awSources: (title, alt, ep) => aw.sources(title, alt, ep),
    awRecent: () => aw.recent(), // shahiid.js: its latest episodes, read by the browser itself (no proxy: Cloudflare never sees Vercel)
    sources: async epPath => spread(await Risto.sources(epPath)),
    async mirrors(url) { // egydead's MegaMax player: the hosts it wraps (see main.js)
      if (!/^https:\/\/[^/]+\/iframe\/[A-Za-z0-9]+$/.test(url)) throw new Error('bad url');
      // its page is read only for its build's version, the same on every video till it deploys again (then a 409): kept, a request saved per episode
      const origin = new URL(url).origin, ask = page => http(url, { headers: { 'X-Inertia': 'true', 'X-Inertia-Version': page.version, 'X-Inertia-Partial-Component': page.component, 'X-Inertia-Partial-Data': 'streams' } });
      let res = inertia[origin] && await ask(inertia[origin]);
      if (!res || res.status >= 400) res = await ask(inertia[origin] = JSON.parse((await http(url)).data.match(/<script data-page="app" type="application\/json">([\s\S]*?)<\/script>/)[1]));
      if (res.status >= 400) throw new Error(`HTTP ${res.status}`);
      return JSON.parse(res.data).props.streams;
    },
    downloadLinks: epPath => Risto.downloads(epPath),
    async stream(token, opt) {
      if (token.startsWith('ra:')) return (!opt?.skipNative && await ownPlayer(token.slice(3))) || { url: token.slice(3), referrer: '' }; // RistoAnime's and Shahiid's: the host's embed itself
      if (!token.startsWith('aw:')) throw new Error('bad token');
      const page = token.slice(3);
      return { url: MediaHosts.host(page) ? await MediaHosts.resolve(page, hostRequest) : page, referrer: '', native: true };
    },
    // animerco's /player/ pages refuse to be framed by other sites; most just wrap the host's own embed, so use that
    // vidara's, vidmoly's, mp4upload's, 4shared's, uqload's, etc.: the stream itself, played in our own player (no host page, so no ads).
    async unwrap(url, opt) {
      if (!opt?.skipNative) {
        const own = await ownPlayer(url);
        if (own) return own;
      }
      if (!/^https:\/\/([a-z0-9-]+\.)*animerco\.[a-z]+\/player\//.test(url)) return url;
      const inner = (await http(url)).data.match(/<iframe[^>]+src=["']([^"']+)["']/i)?.[1];
      if (!inner) throw new Error('not embeddable');
      return new URL(inner, url).href;
    },
    // Bounded parallel built-in provider racer on Web (mirrors main.js raceBuiltIn): max 3 concurrent, aborts losers immediately
    async raceBuiltIn(candidates = []) {
      if (!Array.isArray(candidates) || !candidates.length) return { winner: null, failedKeys: [] };
      const now = Date.now(), failedKeys = [];
      for (const c of candidates) {
        const ck = c.url || c.direct || c.token;
        const hit = ck && webVerifiedCache.get(ck);
        if (hit && now - hit.at < 5 * 60e3 && !deadStreams.has(hit.stream.url)) return { winner: { key: c.key, stream: hit.stream }, failedKeys };
      }
      const waves = [candidates.slice(0, 3), candidates.slice(3, 6)].filter(w => w.length);
      for (const wave of waves) {
        const ac = new AbortController();
        const winner = await new Promise(resolve => {
          let pending = wave.length, best = null, grace = null, done = false;
          const finish = pick => { if (done) return; done = true; clearTimeout(grace); ac.abort(); resolve(pick); };
          wave.forEach((c, idx) => {
            (async () => {
              const ck = c.url || c.direct || c.token;
              let st = null;
              if (c.direct) st = { url: c.direct, referrer: '', native: true };
              else if (c.url) st = await ownPlayer(c.url);
              else if (typeof c.token === 'string' && c.token.startsWith('ra:')) st = await ownPlayer(c.token.slice(3));
              else if (typeof c.token === 'string' && c.token.startsWith('aw:')) st = await window.api.stream(c.token);
              if (ac.signal.aborted) return;
              if (!st?.url || !st.native || deadStreams.has(st.url)) { failedKeys.push(c.key); return; }
              const ok = isHls(st.url)
                ? await verifyWebHls(st.url, ac.signal).catch(() => false)
                : await verifyWebVideo(st.url, ac.signal).catch(() => false);
              if (ac.signal.aborted) return;
              if (!ok) {
                const pageUrl = c.url || (typeof c.token === 'string' && c.token.startsWith('ra:') ? c.token.slice(3) : null);
                if (pageUrl) webUnwrapCache.delete(pageUrl);
                failedKeys.push(c.key);
                return;
              }
              if (ck) {
                webVerifiedCache.set(ck, { at: Date.now(), stream: st });
                if (webVerifiedCache.size > 60) webVerifiedCache.delete(webVerifiedCache.keys().next().value);
              }
              const hit = { idx, key: c.key, stream: st };
              if (!best || hit.idx < best.idx) best = hit;
              if (best.idx === 0) return finish(best);
              if (!grace) grace = setTimeout(() => finish(best), 250);
            })().catch(() => { if (!ac.signal.aborted) failedKeys.push(c.key); }).finally(() => {
              if (--pending === 0 && !done) finish(best);
            });
          });
        });
        if (winner) return { winner: { key: winner.key, stream: winner.stream }, failedKeys };
      }
      return { winner: null, failedKeys };
    },
    // fallback for host pages that cannot supply a downloadable file here
    async openDownloadPage(token) {
      const url = token.replace(/^aw:/, '');
      if (!/^https:\/\//.test(url)) throw new Error('bad token');
      window.open(url, '_blank', 'noopener');
    },
    async downloadUrl(token) {
      const url=token.replace(/^stream:/,'').replace(/^(aw:|ra:)/,'');
      if(!/^https:\/\//.test(url))throw Error('bad token');
      if(/\.(mp4|mkv|zip)(?:\?|$)/i.test(new URL(url).pathname)||/^download\d*\.mediafire\.com$/.test(new URL(url).hostname))return url;
      return MediaHosts.resolve(url,hostRequest);
    },
    onDownload() {},
    downloadCancel() {},
    downloadDelete: async () => {},
    fileSrc: file => file,

    player(url, b, referrer, native = false) { // an iframe over the stage rect, as on Android (mobile.js)
      let f = frame();
      if (!url) return f?.remove();
      if (castingAt && castingAt === location.hash) return; // the TV has this one: a resize mustn't start it here again
      const host = document.querySelector('.player');
      if (!host) return;
      if (!f) {
        f = document.createElement('iframe');
        f.className = 'mplayer';
        f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
        f.allowFullscreen = true;
        f.referrerPolicy = 'no-referrer';
        host.append(f);
      }
      Object.assign(f.style, { left: b.x + 'px', top: b.y + 'px', width: b.width + 'px', height: b.height + 'px' });
      if (native && deadStreams.has(url)) { url = streamPages.get(url); native = false; } // a resize mustn't bring the refused stream back
      const key = `${native}:${url}`;
      if (f.dataset.playerKey !== key) {
        f.removeAttribute('srcdoc');
        // takes effect on the next load, so before it. No allow-popups: that's the point
        const open = !native && unblocked(new URL(url).hostname);
        if (!native && !open) f.sandbox = 'allow-scripts allow-same-origin allow-forms allow-presentation'; else f.removeAttribute('sandbox');
        f.dataset.guard = open ? '1' : '';
        f.onload = native ? () => dressVideo(f).catch(console.error) : null;
        if (native) f.srcdoc = isHls(url) ? MediaHosts.videoHtml('', playerHead() + HLS).replace(' src=""', '') : MediaHosts.videoHtml(url, playerHead()); else f.src = url; // a stream: no src till hls.js has it (dressVideo), or the video fails at once
        f.dataset.playerKey = key;
        f.dataset.src = url;
        if (native) f.dataset.probe = 'ok'; else probe(f, url);
      }
    },
    playerFull: () => frame()?.requestFullscreen().catch(() => {}),
    // the ad blocker for the host playing now: null with our own video (nothing to block), or a host that never plays sandboxed
    adBlocked: () => { const h = frameHost(); return h && !UNSANDBOXABLE.test(h) ? !adsAllowed.has(h) : null; },
    adBlockToggle() {
      const h = frameHost(), f = frame();
      if (!h) return;
      adsAllowed.has(h) ? adsAllowed.delete(h) : adsAllowed.add(h);
      kv('readwrite', s => s.put([...adsAllowed], 'adsAllowed')).catch(() => {});
      const url = f.dataset.src;
      f.dataset.playerKey = ''; f.removeAttribute('src'); // a sandbox change takes effect on the next load: load it again
      window.api.player(url, box(f), '', false);
    },
    // our own video (app.js watchServer: one that can't play goes on to the next server; skip intro). a host's: only its probe
    // our own player's frame before its video is there: waiting, not working (a stream that never loads went unnoticed, and was never moved on from)
    playerHealth: async () => { const v = frameVideo(), p = frame()?.dataset.probe; return !v ? (p === 'dead' ? 'dead' : p === '' || frame()?.hasAttribute('srcdoc') ? 'waiting' : 'works') : v.dataset.dead || v.error && !v.dataset.stream ? 'dead' : v.readyState >= 2 ? 'works' : 'waiting'; },
    playerTime: () => frameVideo()?.currentTime,
    playerVideo: frameVideo, // the watch party's: our own player only, in its same-site frame
    playerSeek: at => { const v = frameVideo(); if (v) v.currentTime = at; },
    playerIntro(span, label) { intro = span && { from: span[0], to: span[1], label }; const v = frameVideo(); if (v) dressIntro(frame(), v); }, // null: a new episode, none known yet
    // a TV (Chromecast, Android TV). A host's player is another site's page, out of reach, so the TV is handed a file of this episode and
    // fetches it by itself, through Google's Cast sender (Chrome, Edge). No bytes pass through here. Asked for when the ⋮ opens: by the
    // tap on Cast it's ready, and the TV picker only opens straight from a tap
    castReady,
    async cast({ title, poster, links } = {}) {
      const v = document.querySelector('.player video') || frame()?.contentDocument?.querySelector('video');
      if (await castReady().catch(() => false)) {
        const ctx = cast.framework.CastContext.getInstance();
        if (!ctx.getCurrentSession()) await ctx.requestSession().catch(e => { throw new Error(/cancel/i.test(e) ? 'cancelled' : /unavailable/i.test(e) ? 'no tv' : String(e)); });
        toast(t('castLooking'));
        const session = ctx.getCurrentSession();
        const here = v?.currentSrc && !v.currentSrc.startsWith('blob:') ? [{ url: v.currentSrc, at: v.currentTime }] : []; // the file already playing: from this moment
        const rest = MediaHosts.castOrder(await links?.().catch(() => []) || []);
        for (const l of [...here, ...rest]) {
          try {
            const url = l.url || await limit(api.downloadUrl(l.token), 15000);
            if (/\.mkv(\?|$)/i.test(new URL(url).pathname)) continue; // the TV's player reads mp4
            const media = new chrome.cast.media.MediaInfo(url, 'video/mp4');
            media.metadata = Object.assign(new chrome.cast.media.GenericMediaMetadata(), { title, images: poster ? [new chrome.cast.Image(poster)] : [] });
            const request = new chrome.cast.media.LoadRequest(media);
            request.currentTime = l.at || 0;
            await limit(session.loadMedia(request), 30000); // a file that won't play: the next one
            castingAt = location.hash;
            return; // playing there: stopped here (app.js)
          } catch (e) { console.error(e); }
        }
        throw new Error('no file');
      }
      if (!v?.currentSrc) throw new Error('not castable');
      if (!v.remote) { if (!v.webkitShowPlaybackTargetPicker) throw new Error('not castable'); v.webkitShowPlaybackTargetPicker(); return { screen: true }; } // Safari: AirPlay
      try { await v.remote.prompt(); } catch (e) { throw new Error(e.name === 'NotAllowedError' ? 'cancelled' : 'not castable'); } // NotAllowed: the picker closed
      return { screen: true };
    },
    playerVisible() {}, // the iframe sits under the menu, nothing to hide
    playerSnapshot: async () => '',
    onPlayerBack() {}, // the browser's back button walks the hash history
    openExternal: url => /^https:\/\//.test(url) && window.open(url, '_blank', 'noopener'),
    titleBar() {},
    // the feedback form (app.js feedbackSheet): web3forms answers browsers itself
    async feedback({ email = '', message = '' }) {
      const r = await (await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: '197ce167-d8f2-4479-ae56-1ebfcdd5b787', subject: `Medflix feedback (web ${window.BUILD || ''})`, email, message }) })).json();
      if (!r?.success) throw new Error(r?.message || 'feedback failed');
    },
  };
})();
