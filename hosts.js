/* Public host pages only; no Anime Witcher backend credentials or remote rules. */
(function(root) {
  const supports = label => /^(mediafire|pixeldrain|krakenfiles|streamtape|firestream|mf|pd|kf|st)(?:\s|$)/i.test(label);
  const host = url => {
    const h = new URL(url).hostname;
    return ['mediafire.com','pixeldrain.com','krakenfiles.com','streamtape.com','streamtape.cc','arabseed.top','firestream.to'].find(d => h === d || h.endsWith('.' + d));
  };
  const clean = s => s.replace(/&amp;/g, '&');
  async function resolve(url, request) {
    const kind = host(url); if (!kind) throw new Error('unsupported host');
    const u = new URL(url);
    if (kind === 'pixeldrain.com') {
      const id = u.pathname.match(/^\/(?:u|api\/file)\/([\w-]+)\/?$/)?.[1];
      if (!id) throw new Error('unsupported Pixeldrain link');
      return u.origin + '/api/file/' + id;
    }
    // arabseed's file host (the movie section's downloads): its free-download form, posted from its page, answers with the file
    if (kind === 'arabseed.top') {
      const id = u.pathname.match(/^\/(\w+)\/?$/)?.[1];
      if (!id) throw new Error('unsupported arabseed link');
      const direct = (await request(url, {op: 'download2', id, method_free: '1'}, {Referer: url})).match(/href=["'](https?:\/\/[^"']+\.(?:mp4|mkv))["']/i)?.[1];
      if (!direct) throw new Error('host did not provide a download link');
      return new URL(clean(direct), url).href;
    }
    const html = await request(url);
    let direct;
    if (kind === 'mediafire.com') direct = html.match(/href=["'](https:\/\/download\d*\.mediafire\.com\/[^"']+)["']/i)?.[1];
    else if (kind === 'krakenfiles.com') {
      const token = html.match(/id=["']dl-token["'][^>]*value=["']([^"']+)/)?.[1];
      const hash = html.match(/data-file-hash=["']([^"']+)/)?.[1];
      if (token && hash) {
        const result = JSON.parse(await request(u.origin + '/download/' + encodeURIComponent(hash), {token}));
        if (result.status === 'ok') direct = result.url;
      }
    } else if (kind === 'firestream.to') {
      const value = html.match(/"downloadUrl":"((?:\\.|[^"\\])*)"/)?.[1];
      if (value) direct = JSON.parse('"' + value + '"');
    } else {
      // Evaluate only quoted strings and substring offsets, never host JavaScript.
      const expr = html.match(/getElementById\(['"](?:no)?robotlink['"]\)\.innerHTML\s*=\s*([^;]+);/)?.[1];
      if (expr) {
        const parts = [...expr.matchAll(/['"]([^'"]*)['"]\)?((?:\.substring\(\d+\))*)/g)];
        direct = parts.map(m => [...m[2].matchAll(/substring\((\d+)\)/g)].reduce((s, n) => s.substring(Number(n[1])), m[1])).join('');
      }
    }
    if (!direct) throw new Error('host did not provide a download link');
    const result = new URL(clean(direct), url);
    if (!['https:', 'http:'].includes(result.protocol)) throw new Error('invalid media URL');
    return result.href;
  }
  function downloadLinks(downloads, players) {
    const seen = new Set(downloads.map(s => s.label.toLowerCase() + ':' + s.quality));
    return [...downloads, ...players.filter(s => supports(s.label) && !seen.has(s.label.toLowerCase() + ':' + s.quality)).map(s => ({...s, token: 'stream:' + s.token}))];
  }
  const videoResponse = (status, type, first) => {
    if (status < 200 || status >= 300 || !first.length || /json|^text\/|zip/i.test(type)) return false;
    const prefix = String.fromCharCode(...first.slice(0, 4)).trimStart();
    return !/^[{[<]/.test(prefix) && prefix !== 'PK\x03\x04';
  };
  // no-referrer: a srcdoc frame sends the site's address, and mp4upload's files answer 400 to any referrer
  const videoHtml = (url, head = '') => '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><style>html,body{height:100%;margin:0;overflow:hidden;background:#000}video{display:block;width:100%;height:100%}</style>' + head + '<video controls autoplay playsinline src="' + url.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"></video>';
  // what a TV can fetch by itself, best first. tried as a Chromecast's player asks (no cookies, no referrer): mediafire answered with the mp4
  // every time, firestream about half the time, streamtape never (its page needs a session: the TV would get html). pixeldrain refuses
  // video players on purpose (403 hotlink_detected to Sec-Fetch-Dest: video), so it's the last hope
  const castOrder = links => {
    const name = l => `${l.label} ${l.token}`.toLowerCase();
    const reliable = l => /mediafire/.test(name(l)) ? 0 : /pixeldrain/.test(name(l)) ? 3 : /firestream/.test(name(l)) ? 2 : 1;
    const quality = l => { const q = String(l.quality).toUpperCase(); return /4K|2160/.test(q) ? 0 : /FHD|1080/.test(q) ? 1 : /HD|720/.test(q) ? 2 : /SD|480|360/.test(q) ? 3 : 4; };
    return links.filter(l => !/^st(\s|$)|streamtape|streamta\.pe/.test(name(l))).sort((a, b) => reliable(a) - reliable(b) || quality(a) - quality(b));
  };
  // Safe Dean Edwards p,a,c,k,e,d unpacker (regex substitution only, zero eval)
  function unpack(html) {
    let out = '';
    for (const m of html.matchAll(/eval\(function\(p,a,c,k,e,[dr]\)\{[\s\S]*?return p\}\('((?:\\.|[^'\\])*)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'((?:\\.|[^'\\])*)'\.split\('\|'\)/g)) {
      let [, p, a, c, k] = m; a = +a; c = +c; k = k.split('|');
      p = p.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
      const enc = n => (n < a ? '' : enc(Math.floor(n / a))) + ((n %= a) > 35 ? String.fromCharCode(n + 29) : n.toString(36));
      while (c--) if (k[c]) p = p.replace(new RegExp('\\b' + enc(c) + '\\b', 'g'), k[c]);
      out += '\n' + p;
    }
    return out;
  }
  const STREAM_HOSTS = /^(?:www\.)?(?:lulustream|luluvdo|luluvid|uqload|mixdrop|m1xdrop)\.[a-z]+$/i;
  // Extract direct .m3u8 / .mp4 from embed pages (for hosts that serve CORS-open HLS or direct MP4)
  async function extractEmbed(url, request) {
    const u = new URL(url);
    if (!STREAM_HOSTS.test(u.hostname)) return null;
    // uqload /e/<id> returns a 2KB wrapper; /embed-<id>.html has the actual HLS/MP4 source
    let fetchUrl = url;
    const uqId = /^(?:www\.)?uqload\.[a-z]+$/i.test(u.hostname) && u.pathname.match(/^\/e\/([\w-]+)/)?.[1];
    if (uqId) fetchUrl = `${u.origin}/embed-${uqId}.html`;
    const html = await request(fetchUrl);
    const text = html + '\n' + unpack(html);
    if (/^(?:www\.)?(?:mixdrop|m1xdrop)\./i.test(u.hostname)) {
      const w = text.match(/MDCore\.wurl\s*=\s*["'](\/\/[^"']+|https?:\/\/[^"']+)/)?.[1];
      return w ? (w.startsWith('//') ? 'https:' + w : w) : null;
    }
    return text.match(/https?:\/\/[^"'\\\s<>]+\.m3u8(?:\?[^"'\\\s<>]*)?/i)?.[0]
      || text.match(/sources\s*:\s*\[\s*["'](https?:\/\/[^"']+\.mp4(?:\?[^"']*)?)["']/i)?.[1]
      || null;
  }
  const b64Bytes = s => {
    const b = s.replace(/-/g, '+').replace(/_/g, '/');
    return typeof Buffer !== 'undefined' ? new Uint8Array(Buffer.from(b, 'base64')) : Uint8Array.from(atob(b), c => c.charCodeAt(0));
  };
  const OK_QUAL = ['full', 'hd', 'sd', 'low', 'lowest', 'mobile'];
  // Referer required when playing a host's extracted direct stream (empty if none needed)
  function streamReferer(pageUrl) {
    try {
      const u = new URL(pageUrl);
      if (u.hostname === 'd.myseed.tv' && u.pathname === '/player-gateway.php') return 'https://d.myseed.tv/';
    } catch {}
    return '';
  }
  // Shared direct-stream extractor for Electron + Web: vidmoly, vidara, voe, byse, ok.ru, mp4upload, myseed, 4shared, lulustream, uqload, mixdrop, MediaHosts.
  // fetchText(url, opt?) returns text body.
  async function resolveStream(url, fetchText, hostReq) {
    const u = new URL(url);
    if (/^(?:www\.)?vidmoly\.[a-z]+$/i.test(u.hostname) && /^\/embed-[\w-]+\.html$/i.test(u.pathname))
      return (await fetchText(url)).match(/https?:\/\/[^"'\\\s]+\.m3u8[^"'\\\s]*/)?.[0] || null;
    // ok.ru: public data-options JSON carries direct MP4 qualities (full/hd/sd) and/or hlsManifestUrl
    if (/^(?:www\.)?ok\.ru$/i.test(u.hostname) && /^\/videoembed\/\d+/.test(u.pathname)) {
      const opt = (await fetchText(url)).match(/data-options="([^"]+)"/)?.[1];
      if (!opt) return null;
      const parsed = JSON.parse(opt.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'"));
      const rawMeta = parsed.flashvars?.metadata;
      const meta = typeof rawMeta === 'string' ? JSON.parse(rawMeta) : rawMeta;
      const vids = [...(meta?.videos || [])].filter(v => v?.url?.startsWith('http'))
        .sort((a, b) => (OK_QUAL.indexOf(a.name) + 1 || 99) - (OK_QUAL.indexOf(b.name) + 1 || 99));
      return vids[0]?.url || meta?.hlsManifestUrl || null;
    }
    // mp4upload: embed page carries direct <video src="https://.../video.mp4"> (or player.src)
    if (/^(?:www\.)?mp4upload\.com$/i.test(u.hostname) && /^\/embed-[\w-]+\.html$/i.test(u.pathname)) {
      const html = await fetchText(url);
      const text = html + '\n' + unpack(html);
      return text.match(/<video[^>]+src=["'](https?:\/\/[^"']+\.mp4(?:\?[^"']*)?)["']/i)?.[1]
        || text.match(/src\s*:\s*["'](https?:\/\/[^"']+\.mp4(?:\?[^"']*)?)["']/i)?.[1]
        || null;
    }
    // myseed player gateway: returns direct video.mp4 (played with Referer: https://d.myseed.tv/)
    if (u.hostname === 'd.myseed.tv' && u.pathname === '/player-gateway.php') {
      const front = u.searchParams.get('front') || 'myseed.tv';
      const html = await fetchText(url, { headers: { Referer: `https://${front}/` } });
      return html.match(/https?:\/\/[^"'\\\s<>]+\.mp4(?:\?[^"'\\\s<>]*)?/i)?.[0] || null;
    }
    // 4shared embed: direct <source|video src="https://...mp4">
    if (/^(?:www\.)?4shared\.com$/i.test(u.hostname) && /^\/web\/embed\/file\//.test(u.pathname)) {
      const html = await fetchText(url);
      return html.match(/<(?:source|video)[^>]+src=["'](https?:\/\/[^"']+\.mp4(?:\?[^"']*)?)["']/i)?.[1]
        || html.match(/["'](https?:\/\/[^"']+4shared\.com[^"']+\.mp4(?:\?[^"']*)?)["']/i)?.[1]
        || null;
    }
    const code = u.pathname.match(/^\/e\/(\w+)/)?.[1];
    if (code && /^(?:www\.)?vidaraa?\.(?:to|cc|so)$/i.test(u.hostname)) {
      const ask = async origin => JSON.parse(await fetchText(`${origin}/api/stream`, { method: 'POST', body: JSON.stringify({ filecode: code, device: 'web' }), headers: { 'Content-Type': 'application/json' } })).streaming_url || null;
      // vidara.to and vidaraa.cc share one rate limit, which can refuse an address for minutes ("Too many requests"); its own page then
      // spins forever, calling the same API. that page names a mirror domain of its own (pioqthn.com...), with its own limit: asked there
      return await ask('https://vidara.to').catch(async e => {
        const mirror = (await fetchText(`https://vidara.to/e/${code}`)).match(/MIRROR_ORIGIN = '(https:\/\/[a-z0-9.-]+)'/)?.[1];
        if (!mirror) throw e;
        return ask(mirror);
      });
    }
    if (code && u.hostname === 'voe.sx') {
      let html = await fetchText(url);
      const hop = html.match(/window\.location\.href = '(https:\/\/[^/']+\/e\/(\w+))'/);
      if (hop && hop[2] === code) html = await fetchText(hop[1]);
      let t = JSON.parse(html.match(/<script type="application\/json">([\s\S]*?)<\/script>/)[1])[0];
      t = t.replace(/[a-zA-Z]/g, c => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c = c.charCodeAt(0) + 13) ? c : c - 26));
      for (const junk of ['@$', '^^', '~@', '%?', '*~', '!!', '#&']) t = t.split(junk).join('');
      const b64 = typeof Buffer !== 'undefined' ? Buffer.from(t, 'base64').toString('latin1') : atob(t);
      t = [...b64].map(c => String.fromCharCode(c.charCodeAt(0) - 3)).reverse().join('');
      return JSON.parse(new TextDecoder().decode(b64Bytes(t))).source || null;
    }
    if (code && /byse/.test(u.hostname)) {
      const p = JSON.parse(await fetchText(`${u.origin}/api/videos/${code}`)).playback, parts = p.key_parts.map(b64Bytes).filter(k => k.length === 16);
      const subtle = globalThis.crypto?.subtle;
      if (subtle) for (const order of [parts, [...parts].reverse()]) try {
        const key = await subtle.importKey('raw', new Uint8Array([...order[0], ...order[1]]), 'AES-GCM', false, ['decrypt']);
        const out = JSON.parse(new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv: b64Bytes(p.iv) }, key, b64Bytes(p.payload))));
        return out.sources.sort((a, b) => b.height - a.height)[0]?.url || null;
      } catch {}
    }
    const emb = await extractEmbed(url, fetchText);
    if (emb) return emb;
    if (host(url) && hostReq) return resolve(url, hostReq);
    return null;
  }
  const NATIVE_LABEL = /^(?:vidaraa?|myseed|mp4upload|4shared|lulustream|luluvdo|luluvid|uqload|mixdrop|m1xdrop|mediafire|pixeldrain|krakenfiles|streamtape|firestream|mf|pd|kf|st)(?:\s|$)/i;
  const DESKTOP_ONLY_LABEL = /^(?:vidmoly|voe|byse\w*|ok)(?:\s|$)/i;
  function canPlayNative(s, { web = false, mobile = false } = {}) {
    if (!s) return false;
    if (s.st) return !!s.st.native;
    if (typeof s.token === 'string' && s.token.startsWith('aw:')) return true;
    if (mobile) return false;
    const url = s.url || (typeof s.token === 'string' && s.token.startsWith('ra:') ? s.token.slice(3) : '');
    if (url) {
      try {
        const u = new URL(url), h = u.hostname, p = u.pathname;
        if (!web && /^(?:www\.)?vidmoly\.[a-z]+$/i.test(h) && /^\/embed-[\w-]+\.html$/i.test(p)) return true; // its segments are bound to the asker's ASN (asn=): Vercel's, never the visitor's
        const code = /^\/e\/[\w-]+/.test(p);
        if (code && /^(?:www\.)?vidaraa?\.(?:to|cc|so)$/i.test(h)) return true;
        if (!web && code && (h === 'voe.sx' || /byse/i.test(h))) return true;
        if (!web && /^(?:www\.)?ok\.ru$/i.test(h) && /^\/videoembed\/\d+/.test(p)) return true;
        if (/^(?:www\.)?mp4upload\.com$/i.test(h) && /^\/embed-[\w-]+\.html$/i.test(p)) return true;
        if (h === 'd.myseed.tv' && p === '/player-gateway.php') return true; // its file isn't bound to who asked (CORS *): the website too
        if (/^(?:www\.)?4shared\.com$/i.test(h) && /^\/web\/embed\/file\//.test(p)) return true;
        if (STREAM_HOSTS.test(h) && (!web || code || /^\/embed-[\w-]+\.html$/i.test(p))) return true;
        if (host(url)) return true;
      } catch {}
      return false;
    }
    const label = String(s.label || '');
    return NATIVE_LABEL.test(label) || (!web && DESKTOP_ONLY_LABEL.test(label));
  }
  const api = {supports, host, resolve, unpack, extractEmbed, resolveStream, streamReferer, canPlayNative, downloadLinks, videoResponse, videoHtml, castOrder};
  if (typeof module !== 'undefined') module.exports = api; else root.MediaHosts = api;
})(globalThis);
