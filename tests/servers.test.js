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
  const freeLabels = vm.runInContext('FREE.map(f => f[0])', ctx);
  assert.ok(!freeLabels.includes('vidsrc'), 'dead vidsrc.cc should be removed');
  for (const name of ['vidfast', 'autoembed', 'vidsrcme', 'vidrock', 'vidnest', '2embed']) {
    assert.ok(freeLabels.includes(name), `expected ${name} in FREE`);
  }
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

