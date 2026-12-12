const { test } = require('node:test');
const assert = require('node:assert/strict');
const hosts = require('../hosts');
test('host boundaries and labels', () => {
  assert.equal(hosts.host('https://evilmediafire.com/x'), undefined);
  assert.equal(hosts.supports('Streamtape HD'), true);
  assert.equal(hosts.supports('MEGA'), false);
});
test('Pixeldrain file URL and list rejection', async () => {
  assert.equal(await hosts.resolve('https://pixeldrain.com/u/Abc123', () => {throw Error();}), 'https://pixeldrain.com/api/file/Abc123');
  await assert.rejects(hosts.resolve('https://pixeldrain.com/l/Abc123', () => ''));
});
test('MediaFire entities', async () => {
  assert.equal(await hosts.resolve('https://mediafire.com/file/a', async () => '<a href="https://download1.mediafire.com/a?x=1&amp;y=2">'), 'https://download1.mediafire.com/a?x=1&y=2');
});
test('Krakenfiles form exchange', async () => {
  const calls = [];
  const result = await hosts.resolve('https://krakenfiles.com/view/a/file.html', async (url, form) => {
    calls.push([url,form]);
    return form ? JSON.stringify({status:'ok',url:'https://cdn.krakenfiles.com/a.mp4'}) : '<input id="dl-token" value="token"><div data-file-hash="abc">';
  });
  assert.equal(result, 'https://cdn.krakenfiles.com/a.mp4');
  assert.deepEqual(calls[1], ['https://krakenfiles.com/download/abc',{token:'token'}]);
});
test('arabseed form post from its own page', async () => {
  let call;
  const result = await hosts.resolve('https://d.arabseed.top/xmpp4cvly3dc', async (...a) => { call = a; return '<a class="btn" href="https://cdn.cdn.makeup/d/k/[myseed].Show.S02E02.720p.mp4">'; });
  assert.equal(result, 'https://cdn.cdn.makeup/d/k/[myseed].Show.S02E02.720p.mp4');
  assert.deepEqual(call, ['https://d.arabseed.top/xmpp4cvly3dc', {op: 'download2', id: 'xmpp4cvly3dc', method_free: '1'}, {Referer: 'https://d.arabseed.top/xmpp4cvly3dc'}]);
});
test('Streamtape concatenation without script evaluation', async () => {
  const result = await hosts.resolve('https://streamtape.com/v/a', async () => `document.getElementById('robotlink').innerHTML = '//streamtape.com/' + 'xxget_video?id=a&token=b'.substring(2);`);
  assert.equal(result, 'https://streamtape.com/get_video?id=a&token=b');
  await assert.rejects(hosts.resolve('https://streamtape.com/v/a', async () => 'challenge'));
});
test('download menu includes supported playback hosts without duplicate quality rows', () => {
  const downloads = [{label:'mediafire',quality:'HD',token:'a'}];
  const players = [{label:'mediafire',quality:'HD',token:'b'},{label:'streamtape',quality:'HD',token:'c'},{label:'unknown',quality:'HD',token:'d'}];
  assert.deepEqual(hosts.downloadLinks(downloads, players), [...downloads,{label:'streamtape',quality:'HD',token:'stream:c'}]);
});
test('current Streamtape norobotlink with chained substring offsets', async () => {
  const result = await hosts.resolve('https://streamtape.com/v/a', async () => `document.getElementById('norobotlink').innerHTML = '//streamtape.com/get_vid' + ('xcdeo?id=a&token=b').substring(1).substring(2);`);
  assert.equal(result, 'https://streamtape.com/get_video?id=a&token=b');
});
test('Firestream escaped JSON download URL', async () => {
  assert.equal(await hosts.resolve('https://firestream.to/d/a', async () => JSON.stringify({downloadUrl:'https://cdn.example/a.mp4',posterUrl:''})), 'https://cdn.example/a.mp4');
});
test('media validation rejects hotlink JSON, HTML and ZIP payloads', () => {
  for (const [code,type,body] of [[403,'application/json','{"su'],[200,'application/octet-stream','{"su'],[200,'text/html','<htm'],[200,'application/zip','PK\x03\x04']])
    assert.equal(hosts.videoResponse(code,type,Buffer.from(body)),false);
  assert.equal(hosts.videoResponse(206,'video/mp4',Buffer.from([0,0,0,32])),true);
});
test('direct files have video controls and cannot inject player markup', () => {
  const html=hosts.videoHtml('https://example.com/file?x=" onerror="bad');
  assert.ok(html.includes('<video controls autoplay playsinline'));
  assert.ok(html.includes('&quot; onerror=&quot;bad'));
  assert.ok(!html.includes('x=" onerror="bad'));
});
test('casting: files a TV can fetch by itself, best first, and never streamtape', () => {
  const l = (label, quality) => ({ label, quality, token: 'aw:https://x/' + label });
  const order = hosts.castOrder([l('Firestream', 'FHD'), l('Streamtape', 'FHD'), l('Pixeldrain', 'SD'), l('Mediafire', 'FHD'), l('Pixeldrain', 'HD'), l('Krakenfiles', 'FHD'), l('st', 'HD')]);
  assert.deepEqual(order.map(x => x.label + ' ' + x.quality), ['Mediafire FHD', 'Krakenfiles FHD', 'Firestream FHD', 'Pixeldrain HD', 'Pixeldrain SD']);
  assert.equal(hosts.castOrder([{ label: 'x', quality: '', token: 'https://streamtape.com/v/1' }]).length, 0);
});
test('extractEmbed unpacks lulustream, uqload, and mixdrop direct streams', async () => {
  const packed = `eval(function(p,a,c,k,e,d){while(c--)if(k[c])p=p.replace(new RegExp('\\\\b'+c.toString(a)+'\\\\b','g'),k[c]);return p}('0.1="//2.3/4.5?s=6";',7,7,'MDCore|wurl|cdn|mxcontent.net|v2/abc|mp4|tok'.split('|'),0,{}))`;
  assert.equal(await hosts.extractEmbed('https://mixdrop.ag/e/abc', async () => packed), 'https://cdn.mxcontent.net/v2/abc.mp4?s=tok');
  assert.equal(await hosts.extractEmbed('https://lulustream.com/e/abc', async () => 'sources:[{file:"https://s1.example/hls/master.m3u8?t=1"}]'), 'https://s1.example/hls/master.m3u8?t=1');
  assert.equal(await hosts.extractEmbed('https://uqload.vc/embed-abc.html', async () => 'sources: ["https://s2.uqload.vc/hls2/master.m3u8"]'), 'https://s2.uqload.vc/hls2/master.m3u8');
  assert.equal(await hosts.extractEmbed('https://unknown.example/e/abc', async () => 'https://s.example/a.m3u8'), null);
});
test('canPlayNative identifies providers supported by the built-in player per platform', () => {
  // Desktop token/label servers (anime)
  for (const label of ['Mediafire', 'Pixeldrain', 'Firestream', 'Streamtape', 'Vidmoly', 'Vidara', 'Voe', 'Byse', 'Lulustream', 'Uqload', 'Mixdrop', 'Ok', 'Mp4upload', 'Myseed', '4shared'])
    assert.equal(hosts.canPlayNative({ label }), true, label);
  for (const label of ['Mega', 'Yonaplay', 'Videa', 'Videos', 'Hgcloud', 'Streamhg', 'Earnvids', 'Vidhide', 'Filemoon'])
    assert.equal(hosts.canPlayNative({ label }), false, label);
  // Movie/URL servers: Desktop vs Web vs Mobile
  assert.equal(hosts.canPlayNative({ label: 'myseed', url: 'https://d.myseed.tv/player-gateway.php?t=1' }), true);
  assert.equal(hosts.canPlayNative({ label: 'myseed', url: 'https://d.myseed.tv/player-gateway.php?t=1' }, { web: true }), false);
  assert.equal(hosts.canPlayNative({ label: 'ok', url: 'https://ok.ru/videoembed/12345' }), true);
  assert.equal(hosts.canPlayNative({ label: 'ok', url: 'https://ok.ru/videoembed/12345' }, { web: true }), false);
  assert.equal(hosts.canPlayNative({ label: 'mp4upload', url: 'https://mp4upload.com/embed-abc123.html' }), true);
  assert.equal(hosts.canPlayNative({ label: 'mp4upload', url: 'https://mp4upload.com/embed-abc123.html' }, { web: true }), true);
  assert.equal(hosts.canPlayNative({ label: '4shared', url: 'https://www.4shared.com/web/embed/file/abc' }, { web: true }), true);
  assert.equal(hosts.canPlayNative({ label: 'hgcloud', url: 'https://hgcloud.to/e/abc' }), false);
  assert.equal(hosts.canPlayNative({ label: 'vidara', url: 'https://vidara.to/e/abc' }), true);
  assert.equal(hosts.canPlayNative({ label: 'vidmoly', url: 'https://vidmoly.org/embed-abc.html' }), true);
  assert.equal(hosts.canPlayNative({ label: 'voe', url: 'https://voe.sx/e/abc' }), true);
  assert.equal(hosts.canPlayNative({ label: 'voe', url: 'https://voe.sx/e/abc' }, { web: true }), false);
  assert.equal(hosts.canPlayNative({ label: 'byse', url: 'https://bysezejataos.com/e/abc' }), true);
  assert.equal(hosts.canPlayNative({ label: 'byse', url: 'https://bysezejataos.com/e/abc' }, { web: true }), false);
  // AW tokens play natively everywhere; cached st decides truth even when native property is omitted
  assert.equal(hosts.canPlayNative({ label: 'MP4 · AW', token: 'aw:https://example.com/v.mp4' }, { mobile: true }), true);
  assert.equal(hosts.canPlayNative({ label: 'vidara', url: 'https://vidara.to/e/abc' }, { mobile: true }), false);
  assert.equal(hosts.canPlayNative({ label: 'Mega', st: { url: 'https://x/v.mp4', native: true } }), true);
  assert.equal(hosts.canPlayNative({ label: 'Mediafire', st: { url: 'https://x/embed', referrer: '' } }), false);
});
test('resolveStream extracts direct streams from ok.ru, mp4upload, myseed, uqload /e/, and 4shared', async () => {
  // ok.ru picks highest quality video from data-options metadata
  const okMeta = JSON.stringify({ videos: [{ name: 'sd', url: 'https://vd.ok.ru/sd.mp4' }, { name: 'full', url: 'https://vd.ok.ru/full.mp4' }] });
  const okHtml = `<div data-options="${JSON.stringify({ flashvars: { metadata: okMeta } }).replace(/"/g, '&quot;')}"></div>`;
  assert.equal(await hosts.resolveStream('https://ok.ru/videoembed/12345', async () => okHtml), 'https://vd.ok.ru/full.mp4');
  // mp4upload direct <video src="...mp4">
  assert.equal(await hosts.resolveStream('https://mp4upload.com/embed-abc123.html', async () => '<video src="https://a3.mp4upload.com:183/d/tok/video.mp4"></video>'), 'https://a3.mp4upload.com:183/d/tok/video.mp4');
  // myseed player gateway extracts direct mp4 and declares d.myseed.tv referer
  let gotRef = '';
  const myseedUrl = 'https://d.myseed.tv/player-gateway.php?src=myseed&front=myseed.tv&t=abc';
  assert.equal(await hosts.resolveStream(myseedUrl, async (u, opt) => { gotRef = opt?.headers?.Referer || ''; return 'file:"https://cdn.makeup/d/tok/video.mp4"'; }), 'https://cdn.makeup/d/tok/video.mp4');
  assert.equal(gotRef, 'https://myseed.tv/');
  assert.equal(hosts.streamReferer(myseedUrl), 'https://d.myseed.tv/');
  // uqload /e/<id> rewrites to /embed-<id>.html
  let uqFetched = '';
  assert.equal(await hosts.resolveStream('https://uqload.vc/e/xyz99', async u => { uqFetched = u; return 'sources:[{file:"https://strm3.uqload.vc/hls2/master.m3u8"}]'; }), 'https://strm3.uqload.vc/hls2/master.m3u8');
  assert.equal(uqFetched, 'https://uqload.vc/embed-xyz99.html');
  // 4shared embed
  assert.equal(await hosts.resolveStream('https://www.4shared.com/web/embed/file/abc', async () => '<source src="https://dc.4shared.com/v/abc/video.mp4" type="video/mp4">'), 'https://dc.4shared.com/v/abc/video.mp4');
});
