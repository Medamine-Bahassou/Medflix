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
  return {api:ctx.window.api,f};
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
test('vidmoly and vidaraa.cc unwrap to native ad-free streams',async()=>{
  const calls=[];
  const {api}=setup(async url=>{
    calls.push(url);
    const u=new URL(url,'https://medflix.test');
    const target=u.searchParams.get('url')||'';
    if(target.includes('vidmoly.org'))return {ok:true,json:async()=>({status:200,headers:{},data:'sources:[{file:"https://cdn.vmptp.online/hls2/master.m3u8?t=1"}]'})};
    if(target.includes('vidara.to/api/stream'))return {ok:true,json:async()=>({status:200,headers:{},data:JSON.stringify({streaming_url:'https://cdn.example/hls/master.m3u8'})})};
    return {ok:true,json:async()=>({status:200,headers:{},data:''})};
  });
  const vmStream=await api.unwrap('https://vidmoly.org/embed-abc123.html');
  assert.equal(vmStream.native,true);
  assert.equal(vmStream.url,'https://cdn.vmptp.online/hls2/master.m3u8?t=1');
  const vdStream=await api.unwrap('https://vidaraa.cc/e/doUaBFAycZNJf');
  assert.equal(vdStream.native,true);
  assert.equal(vdStream.url,'https://cdn.example/hls/master.m3u8');
});
test('web unwrap resolves mp4upload and 4shared and raceBuiltIn verifies HLS in parallel',async()=>{
  const {api}=setup(async url=>{
    const u=new URL(url,'https://medflix.test');
    if(u.pathname==='/api/proxy'){
      const target=u.searchParams.get('url')||'';
      if(target.includes('mp4upload.com'))return {ok:true,json:async()=>({status:200,headers:{},data:'<video src="https://a3.mp4upload.com:183/d/tok/video.mp4"></video>'})};
      if(target.includes('4shared.com'))return {ok:true,json:async()=>({status:200,headers:{},data:'<source src="https://dc.4shared.com/v/1/video.mp4">'})};
      if(target.includes('vidmoly.org'))return {ok:true,json:async()=>({status:200,headers:{},data:'sources:[{file:"https://cdn.vmptp.online/master.m3u8"}]'})};
      if(target.includes('vidara.to/api/stream'))return {ok:true,json:async()=>({status:429,headers:{},data:'Too many requests'})};
    }
    if(url==='https://cdn.vmptp.online/master.m3u8')return {ok:true,text:async()=>'#EXTM3U\n#EXT-X-VERSION:3'};
    return {ok:false,status:404,text:async()=>'',json:async()=>({status:404,headers:{},data:''})};
  });
  const mp=await api.unwrap('https://mp4upload.com/embed-abc123.html');
  assert.equal(mp.native,true);
  assert.equal(mp.url,'https://a3.mp4upload.com:183/d/tok/video.mp4');
  const fs4=await api.unwrap('https://www.4shared.com/web/embed/file/abc');
  assert.equal(fs4.native,true);
  assert.equal(fs4.url,'https://dc.4shared.com/v/1/video.mp4');
  const raced=await api.raceBuiltIn([
    {key:'vd',url:'https://vidara.to/e/dead'},
    {key:'vm',url:'https://vidmoly.org/embed-ok123.html'},
  ]);
  assert.equal(raced.winner?.key,'vm');
  assert.equal(raced.winner?.stream?.native,true);
  assert.ok(raced.failedKeys.includes('vd'));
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
