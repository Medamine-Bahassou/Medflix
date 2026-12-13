const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function setup(fetchImpl = async () => ({ ok: true, json: async () => ({ status: 200, headers: {}, data: '' }) })) {
  const f={style:{},dataset:{},attrs:{},removeAttribute(k){delete this.attrs[k];delete this[k];},set sandbox(v){this.attrs.sandbox=v;}};
  const host={append(){host.frame=f;}};
  const ctx={window:{},URL,URLSearchParams,AbortController,AbortSignal,setTimeout,clearTimeout,AnimeWitcher:{create:()=>({})},MediaHosts:{videoHtml:()=>'',host:()=>undefined},indexedDB:{open:()=>({})},
    addEventListener(){},fetch:fetchImpl,
    document:{querySelector:s=>s==='.player'?host:host.frame||null,createElement:()=>f}};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync('web.js','utf8'),ctx);
  return {api:ctx.window.api,f,ctx};
}
test('only hosts that play on in a sandbox get one, and it goes before the next load',()=>{
  const {api,f}=setup(),b={x:0,y:0,width:1,height:1};
  api.player('https://videa.hu/player?v=1',b);assert.match(f.attrs.sandbox,/allow-scripts/);assert.doesNotMatch(f.attrs.sandbox,/allow-popups/);
  api.player('https://www.mp4upload.com/embed-1.html',b);assert.ok(f.attrs.sandbox);
  api.player('https://4m.rvi65xb.shop/Anime4up-S1/mal/1/1/sub/',b);assert.ok(f.attrs.sandbox);
  api.player('https://share4max.com/iframe/abc',b);assert.equal(f.attrs.sandbox,undefined);
  api.player('https://dood.to/e/abc',b);assert.equal(f.attrs.sandbox,undefined);
  api.player('https://playmogo.com/e/abc',b);assert.equal(f.attrs.sandbox,undefined);
  api.player('https://hgcloud.to/e/abc',b);assert.equal(f.attrs.sandbox,undefined);
  api.player('https://autoembed.me/movie/imdb/tt0111161',b);assert.equal(f.attrs.sandbox,undefined);
});
test('hosts without popups come first, hosts whose popups cannot be stopped last',()=>{
  const {api}=setup(),rank=api.serverRank;
  assert.ok(rank('anime4up1')<rank('ok')&&rank('vidmoly')<rank('ok')&&rank('videa FHD')<rank('ok'));
  assert.ok(rank('ok')<rank('unknownhost')&&rank('unknownhost')<rank('uqload'));
  assert.equal(rank('Dood'),3);
  assert.equal(rank('playmogo'),3);
  assert.equal(rank('hgcloud'),3);
  assert.equal(rank('share4max'),3);
});
test('vidmoly plays its own page on the website (segments bound to the asker), vidaraa.cc unwraps to a native stream',async()=>{
  const calls=[];
  const {api}=setup(async url=>{
    const u=new URL(url,'https://medflix.test');
    const target=u.searchParams.get('url')||'';
    calls.push(target);
    if(target.includes('vidara.to/api/stream'))return {ok:true,json:async()=>({status:200,headers:{},data:JSON.stringify({streaming_url:'https://cdn.example/hls/master.m3u8'})})};
    return {ok:true,json:async()=>({status:200,headers:{},data:''})};
  });
  assert.equal(await api.unwrap('https://vidmoly.org/embed-abc123.html'),'https://vidmoly.org/embed-abc123.html');
  assert.ok(!calls.some(c=>c.includes('vidmoly')),'vidmoly is not asked through the proxy');
  const vdStream=await api.unwrap('https://vidaraa.cc/e/doUaBFAycZNJf');
  assert.equal(vdStream.native,true);
  assert.equal(vdStream.url,'https://cdn.example/hls/master.m3u8');
});
// vidara's API keyed by the filecode in the proxied POST body: dead (429), ok (plays), bound (playlist answers, segments 403: vidmoly's way)
const vidaraApi=u=>{
  const code=JSON.parse(u.searchParams.get('b')||'{}').filecode;
  if(code==='dead')return {ok:true,json:async()=>({status:429,headers:{},data:'Too many requests'})};
  return {ok:true,json:async()=>({status:200,headers:{},data:JSON.stringify({streaming_url:`https://cdn.${code}.test/master.m3u8`})})};
};
const hlsFiles=url=>{
  if(/^https:\/\/cdn\.\w+\.test\/master\.m3u8$/.test(url))return {ok:true,text:async()=>'#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\nv/index.m3u8'};
  if(/^https:\/\/cdn\.\w+\.test\/v\/index\.m3u8$/.test(url))return {ok:true,text:async()=>'#EXTM3U\n#EXTINF:10,\nseg-1.ts'};
  if(/^https:\/\/cdn\.ok\w*\.test\/v\/seg-1\.ts$/.test(url))return {ok:true,status:206};
  if(/^https:\/\/cdn\.\w+\.test\/v\/seg-1\.ts$/.test(url))return {ok:false,status:403};
};
test('web unwrap resolves mp4upload and 4shared and raceBuiltIn verifies HLS down to a segment',async()=>{
  const {api}=setup(async url=>{
    const u=new URL(url,'https://medflix.test');
    if(u.pathname==='/api/proxy'){
      const target=u.searchParams.get('url')||'';
      if(target.includes('mp4upload.com'))return {ok:true,json:async()=>({status:200,headers:{},data:'<video src="https://a3.mp4upload.com:183/d/tok/video.mp4"></video>'})};
      if(target.includes('4shared.com'))return {ok:true,json:async()=>({status:200,headers:{},data:'<source src="https://dc.4shared.com/v/1/video.mp4">'})};
      if(target.includes('vidara.to/api/stream'))return vidaraApi(u);
    }
    return hlsFiles(url)||{ok:false,status:404,text:async()=>'',json:async()=>({status:404,headers:{},data:''})};
  });
  const mp=await api.unwrap('https://mp4upload.com/embed-abc123.html');
  assert.equal(mp.native,true);
  assert.equal(mp.url,'https://a3.mp4upload.com:183/d/tok/video.mp4');
  const fs4=await api.unwrap('https://www.4shared.com/web/embed/file/abc');
  assert.equal(fs4.native,true);
  assert.equal(fs4.url,'https://dc.4shared.com/v/1/video.mp4');
  const raced=await api.raceBuiltIn([
    {key:'vd',url:'https://vidara.to/e/dead'},
    {key:'bound',url:'https://vidara.to/e/bound'},
    {key:'ok',url:'https://vidara.to/e/ok'},
  ]);
  assert.equal(raced.winner?.key,'ok');
  assert.equal(raced.winner?.stream?.native,true);
  assert.ok(raced.failedKeys.includes('vd'));
  assert.ok(raced.failedKeys.includes('bound'),'a playlist whose segments refuse the visitor must not win');
});
test('probe skips proxy for non-proxyable hosts and marks 5xx/unreachable dead',async()=>{
  const calls=[];
  const {api,f}=setup(async (url,opts)=>{
    calls.push({url,mode:opts?.mode});
    if(String(url).startsWith('/api/proxy'))return {ok:true,json:async()=>({status:502,headers:{},data:''})};
    throw new Error('network down');
  });
  const b={x:0,y:0,width:1,height:1};
  api.player('https://videa.hu/player?v=1',b);
  await new Promise(r=>setTimeout(r,10));
  assert.equal(calls.some(c=>String(c.url).startsWith('/api/proxy')),false);
  assert.equal(f.dataset.probe,'dead');
  api.player('https://voe.sx/e/abc123',b);
  await new Promise(r=>setTimeout(r,10));
  assert.equal(calls.some(c=>String(c.url).startsWith('/api/proxy')),true);
  assert.equal(f.dataset.probe,'dead');
});
test('probe keeps Cloudflare-challenged embeds alive, skipNative returns embed, and raceBuiltIn rejects dead MP4 via video metadata check',async()=>{
  let proxyCalls=0;
  const {api,f,ctx}=setup(async url=>{
    const s=String(url);
    if(s.startsWith('/api/proxy')){
      proxyCalls++;
      const t=new URL(s,'https://medflix.test').searchParams.get('url');
      if(t.includes('voe.sx'))return {ok:true,json:async()=>({status:503,headers:{'cf-mitigated':'challenge'},data:'cf'})};
      if(t.includes('mp4upload.com'))return {ok:true,json:async()=>({status:200,headers:{},data:'<video src="https://dead.mp4upload.com:183/d/x/video.mp4"></video>'})};
      if(t.includes('vidara.to/api/stream'))return vidaraApi(new URL(s,'https://medflix.test'));
    }
    const h=hlsFiles(s);if(h)return h;
    throw new Error('unexpected '+s);
  });
  // Simulate browser <video> metadata probe: dead.mp4upload triggers onerror
  const origCreate=ctx.document.createElement;
  ctx.document.createElement=tag=>{
    if(tag==='video'){
      const v={preload:'',muted:false,onloadedmetadata:null,onerror:null,removeAttribute(){},load(){}};
      Object.defineProperty(v,'src',{set(u){setTimeout(()=>u.includes('dead.mp4upload')?v.onerror?.():v.onloadedmetadata?.(),5);}});
      return v;
    }
    return origCreate(tag);
  };
  const b={x:0,y:0,width:1,height:1};
  api.player('https://voe.sx/e/cf123',b);
  await new Promise(r=>setTimeout(r,15));
  assert.equal(f.dataset.probe,'ok','Cloudflare 503 on Vercel proxy must not kill working visitor embed');

  // skipNative skips proxy extraction and opens embed immediately
  const before=proxyCalls;
  const skipped=await api.stream('ra:https://vidara.to/e/abc123',{skipNative:true});
  assert.equal(skipped.url,'https://vidara.to/e/abc123');
  assert.equal(skipped.native,undefined);
  assert.equal(proxyCalls,before);

  // raceBuiltIn rejects dead MP4 and picks verified HLS winner
  const raced=await api.raceBuiltIn([
    {key:'mp4',url:'https://mp4upload.com/embed-dead123.html'},
    {key:'vm',url:'https://vidara.to/e/ok'},
  ]);
  assert.equal(raced.winner?.key,'vm');
  assert.equal(raced.winner?.stream?.url,'https://cdn.ok.test/master.m3u8');
  assert.ok(raced.failedKeys.includes('mp4'));
});
test('a deleted byse file is dead though its page answers 200 (probe asks its API)',async()=>{
  const asked=[];
  const {api,f}=setup(async url=>{
    const t=new URL(String(url),'https://medflix.test').searchParams.get('url');asked.push(t);
    return {ok:true,json:async()=>(/\/api\/videos\//.test(t)?{status:404,headers:{},data:'{"error":"video record missing"}'}:{status:200,headers:{},data:'<div id="app">'})};
  });
  api.player('https://bysezejataos.com/e/gone123',{x:0,y:0,width:1,height:1});
  await new Promise(r=>setTimeout(r,10));
  assert.deepEqual(asked,['https://bysezejataos.com/api/videos/gone123']);
  assert.equal(f.dataset.probe,'dead');
});
