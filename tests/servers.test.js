const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('proxy allowlist accepts migrated domains, anime4up, vidmoly, and vidaraa.cc, and blocks arbitrary hosts', async () => {
  const proxy = require('../api/proxy');
  const ask = async url => {
    let status = 200, body;
    const req = { method: 'GET', headers: { 'sec-fetch-site': 'same-origin', host: 'medflix.test' }, query: { url } };
    const res = {
      setHeader() {},
      status(s) { status = s; return res; },
      json(j) { body = j; return res; },
      end() { return res; },
    };
    const origFetch = global.fetch;
    global.fetch = async () => ({
      status: 200, url,
      headers: { get: () => '', getSetCookie: () => [] },
      text: async () => 'ok',
    });
    try { await proxy(req, res); } finally { global.fetch = origFetch; }
    return { status, body };
  };

  for (const good of [
    'https://ristoanime.cc/watch/',
    'https://wecima.diy/?s=test',
    'https://jet.animerco.org/?s=test',
    'https://animee4up.com/episode/test/?a4sl_media=1',
    'https://vidmoly.org/embed-ufk5x6lmiiq6.html',
    'https://vidaraa.cc/api/stream',
    'https://byseraguci.com/api/videos/abc123',
    'https://voe.sx/e/abc123',
    'https://mp4upload.com/embed-abc123.html',
    'https://mp4upload.com/embed-abc123-1280x720.html',
    'https://www.4shared.com/web/embed/file/abc123',
    'https://uqload.vc/embed-abc123.html',
  ]) {
    const r = await ask(good);
    assert.equal(r.status, 200, `expected allowed: ${good}, got ${JSON.stringify(r)}`);
  }
  for (const bad of [
    'https://evil.example.com/e/abc',
    'https://vidmoly.org/not-an-embed',
    'http://ristoanime.cc/',
  ]) {
    const r = await ask(bad);
    assert.equal(r.status, 403, `expected blocked: ${bad}`);
  }
});

test('proxy retries Vidara 429 on MIRROR_ORIGIN with visitor X-Forwarded-For and caches mirror', async () => {
  delete require.cache[require.resolve('../api/proxy')];
  const proxy = require('../api/proxy');
  const calls = [];
  const origFetch = global.fetch;
  global.fetch = async (target, opts) => {
    const href = String(target);
    calls.push({ href, xff: opts?.headers?.['X-Forwarded-For'] });
    if (href === 'https://vidara.to/api/stream') {
      return { status: 429, url: href, body: { cancel() {} }, headers: { get: () => '', getSetCookie: () => [] }, text: async () => 'Too many requests' };
    }
    if (href === 'https://vidara.to/e/abc123') {
      return { status: 200, url: href, headers: { get: () => 'text/html', getSetCookie: () => [] }, text: async () => "var MIRROR_ORIGIN = 'https://pioqthn.com';" };
    }
    if (href === 'https://pioqthn.com/api/stream') {
      return { status: 200, url: href, headers: { get: () => 'application/json', getSetCookie: () => [] }, text: async () => '{"streaming_url":"https://cdn.example/master.m3u8"}' };
    }
    throw new Error('unexpected fetch: ' + href);
  };
  const run = async () => {
    let status = 200, body;
    const req = {
      method: 'GET',
      headers: { 'sec-fetch-site': 'same-origin', host: 'medflix.test', 'x-real-ip': '203.0.113.5' },
      query: { url: 'https://vidara.to/api/stream', m: 'POST', b: JSON.stringify({ filecode: 'abc123', device: 'web' }), h: '{"Content-Type":"application/json"}' },
    };
    const res = { setHeader() {}, status(s) { status = s; return res; }, json(j) { body = j; return res; }, end() { return res; } };
    await proxy(req, res);
    return { status, body };
  };
  try {
    const r1 = await run();
    assert.equal(r1.status, 200);
    assert.equal(JSON.parse(r1.body.data).streaming_url, 'https://cdn.example/master.m3u8');
    assert.equal(calls.length, 3);
    assert.equal(calls[2].href, 'https://pioqthn.com/api/stream');
    assert.equal(calls[2].xff, '203.0.113.5');

    // Second request uses cached mirror directly without hitting vidara.to 429 again
    const r2 = await run();
    assert.equal(r2.status, 200);
    assert.equal(calls.length, 4);
    assert.equal(calls[3].href, 'https://pioqthn.com/api/stream');
  } finally {
    global.fetch = origFetch;
  }
});

test('cinema host normalization, ranking, and free servers drop dead vidsrc.cc and add reliable embeds', () => {
  const ctx = {
    parsers: {}, lang: 'en', api: { web: true }, store: { streams: {}, history: {}, seen: {}, prefs: {}, downloads: {} },
    URL, URLSearchParams, atob, console, Set, Map,
    txt: el => el?.textContent || '',
    pathOf: u => new URL(u, 'https://m.myseed.tv').pathname,
    norm: s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(),
    AR_NTH: ['الاول', 'الثاني', 'الثالث'],
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync('cinema.js', 'utf8'), ctx);
  assert.equal(vm.runInContext('hostName("https://bysezejataos.com/e/123")', ctx), 'byse');
  assert.equal(vm.runInContext('hostName("https://vidaraa.cc/e/123")', ctx), 'vidara');
  assert.equal(vm.runInContext('hostName("https://playmogo.com/e/123")', ctx), 'dood');
  assert.equal(vm.runInContext('hostName("https://vkvideo.ru/video_ext.php")', ctx), 'vk');
  assert.ok(vm.runInContext('hostRank("vidara") < hostRank("byse") && hostRank("byse") < hostRank("dood") && hostRank("dood") === 100', ctx));
  assert.ok(vm.runInContext('hostRank("vidara") < hostRank("myseed") && hostRank("byse") < hostRank("myseed")', ctx));
  const freeLabels = vm.runInContext('FREE.map(f => f[0])', ctx);
  assert.ok(!freeLabels.includes('vidsrc'), 'dead vidsrc.cc should be removed');
  for (const name of ['vidfast', 'videm', 'vidzee', 'anyembed', 'autoembed', 'vidrock', '2embed', 'vidsrcsu', 'vidnest']) {
    assert.ok(freeLabels.includes(name), `expected ${name} in FREE`);
  }
  assert.ok(!freeLabels.includes('vidsrcme'), 'vidsrc.me played nothing');
  // checked in a browser 12/2026: vidsrc.sh came up blank, bingeapi.st bounced to google.com, vidlink stalled at readyState 0
  for (const name of ['vidsrcsh', 'bingeapi', 'vidlink']) assert.ok(!freeLabels.includes(name), `${name} did not play in a browser`);
});

test('cinema episodes find their wecima copy and free players by show, season and number', async () => {
  const ctx = {
    parsers: {}, lang: 'en', api: { web: true }, store: { streams: {}, history: {}, seen: {}, prefs: {}, downloads: {} },
    URL, URLSearchParams, atob, console, Set, Map, Promise, JSON,
    txt: el => el?.textContent || '', pathOf: u => new URL(u, 'https://m.myseed.tv').pathname,
    norm: s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(),
    AR_NTH: ['الاول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'],
  };
  const asked = [];
  ctx.wcSearch = async q => (asked.push(q), [
    { url: 'https://wecima.diy/s6e1/', title: 'مسلسل The Sopranos الموسم السادس الحلقة 1 مترجمة' },
    { url: 'https://wecima.diy/s1e10/', title: 'مسلسل The Sopranos الموسم الاول الحلقة 10 مترجمة' },
    { url: 'https://wecima.diy/s1e1/', title: 'مسلسل The Sopranos الموسم الأول الحلقة 1 مترجمة' },
  ]);
  ctx.wcLinks = async url => ({ servers: url.endsWith('/s1e1/') ? ['https://ok.ru/videoembed/1', 'https://d0o0d.com/e/x'] : ['https://wrong.example/e/1'], downloads: [] });
  ctx.api.fetch = async () => JSON.stringify({ d: [{ id: 'tt0141842', l: 'The Sopranos', qid: 'tvSeries', y: 1999 }, { id: 'tt13833958', l: 'Talking Sopranos', qid: 'tvSeries' }] });
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync('cinema.js', 'utf8'), ctx);
  const m = { title: 'The Sopranos الموسم الاول الحلقة 1 الاولى', year: '', dub: false, origin: 'https://m.myseed.tv' };
  ctx.m = m;
  assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(epOf(m.title))', ctx)), { name: 'the sopranos', s: 1, e: '1' });
  const wc = await vm.runInContext('wcWatch(m, "episode/x")', ctx);
  assert.equal(asked[0], 'The Sopranos الموسم الاول الحلقة 1');
  assert.deepEqual(wc.servers.map(s => s.label), ['ok', 'dood']); // dood: popup ads, last
  const free = await vm.runInContext('freeWatch(m, "episode/x")', ctx);
  assert.equal(free.servers[0].url, 'https://vidfast.pro/tv/tt0141842/1/1');
  assert.equal(free.servers.find(s => s.label === 'videm')?.url, 'https://videm.cc/embed/tv/tt0141842/1/1');
  assert.equal(free.servers.find(s => s.label === 'vidzee')?.url, 'https://player.vidzee.wtf/embed/tv/tt0141842/1/1');
  // no unique imdb match, no servers: never the wrong title
  ctx.api.fetch = async () => JSON.stringify({ d: [{ id: 'tt1', l: 'The Sopranos', qid: 'tvSeries' }, { id: 'tt2', l: 'The Sopranos', qid: 'tvSeries' }] });
  assert.equal((await vm.runInContext('freeWatch(m, "episode/x")', ctx)).servers.length, 0);
  // a season's page (no episode number in its title) finds nothing rather than the wrong episode
  ctx.s = { ...m, title: 'The Sopranos الموسم الاول' };
  assert.equal((await vm.runInContext('wcWatch(s, "episode/x")', ctx)).servers.length, 0);
});

test('anime4up scraper searches, matches the right season, and resolves servers', async () => {
  const posts = [];
  const makeEl = ({ attrs = {}, text = '', q = {}, closest = null } = {}) => ({
    textContent: text,
    dataset: attrs.dataset || {},
    getAttribute: k => attrs[k] ?? null,
    querySelector: s => q[s] ?? null,
    closest: () => closest,
  });
  const ctx = {
    window: {}, URL, URLSearchParams, console, Set, Map, Date, setTimeout, clearTimeout,
    hostName: u => new URL(u).hostname.replace(/^www\./, '').split('.')[0],
    DOMParser: class {
      parseFromString(html) {
        if (html === 'SEARCH') return {
          querySelectorAll: () => [
            makeEl({ attrs: { href: 'https://animee4up.com/anime/black-clover/', 'aria-label': 'Black Clover' } }),
            makeEl({ attrs: { href: 'https://animee4up.com/anime/black-clover-2nd-season/', 'aria-label': 'Black Clover 2nd Season' } }),
          ],
        };
        if (html === 'SHOW') return {
          querySelectorAll: () => [
            makeEl({ attrs: { href: 'https://animee4up.com/episode/bc-ep-10/' }, text: 'الحلقة 10' }),
          ],
        };
        return {
          querySelectorAll: () => [
            makeEl({ attrs: { dataset: { watch: 'a'.repeat(64) } }, q: { '.watch-server-name': { textContent: 'anime4up1' }, '.quality': { textContent: 'متعدد الجودات' } } }),
            makeEl({ attrs: { dataset: { watch: 'b'.repeat(64) } }, q: { '.watch-server-name': { textContent: 'vk' }, '.quality': { textContent: 'FHD' } } }),
          ],
        };
      }
    },
    api: {
      get: async () => ({}),
      set: async () => {},
      fetch: async (url, form) => {
        if (url.includes('search_param=animes')) return 'SEARCH';
        if (url.includes('/anime/black-clover-2nd-season/')) return 'SHOW';
        if (url.includes('a4sl_media=1')) {
          posts.push(form);
          return JSON.stringify({ play: form.id.startsWith('a') ? 'https://4m.rvi65xb.shop/Anime4up-S1/mal/61967/10/sub/' : 'https://vkvideo.ru/video_ext.php?id=1' });
        }
        return '<script>const episodeId = 159498;</script>';
      },
    },
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync('scraper.js', 'utf8'), ctx);
  const res = await ctx.window.scraper.anime4up('Black Clover 2nd Season', '', '10', false);
  assert.equal(res.length, 2);
  assert.equal(res[0].label, 'anime4up1');
  assert.equal(res[0].url, 'https://4m.rvi65xb.shop/Anime4up-S1/mal/61967/10/sub/');
  assert.equal(res[1].label, 'vkvideo');
  assert.equal(res[1].quality, 'FHD');
  assert.equal(posts.length, 2);
});

