const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const tick=()=>new Promise(r=>setImmediate(r));
function sectionContext(){
 const c={location:{hash:'#/'},lang:'en',setTimeout,scraper:{changed:()=>c.changes++},changes:0};vm.createContext(c);
 vm.runInContext(fs.readFileSync('manga.js','utf8').split('// Optional provider')[0],c);return c;
}
test('navigation renders a ready source without waiting for a stalled source and adds changed rows once',async()=>{
 const c=sectionContext(),slow=deferred();c.tasks=[async()=>({items:['ready']}),()=>slow.promise];
 const result=await c.firstSections(c.tasks);assert.equal(result[0].items[0],'ready');assert.equal(result[1],null);
 slow.resolve({items:['late']});await tick();assert.equal(c.changes,1);
 await c.firstSections(c.tasks);await tick();assert.equal(c.changes,1,'identical cached rows must not cause a redraw loop');
});
test('revisiting a section displays the previous rows even while all source requests are pending',async()=>{
 const c=sectionContext();await c.firstSections([async()=>({items:['cached']})]);
 const slow=deferred();const result=await c.firstSections([()=>slow.promise]);
 assert.equal(result[0].items[0],'cached');c.location.hash='#/manga';slow.resolve({items:['new']});await tick();assert.equal(c.changes,0);
});
test('one failed source leaves the other rows usable; failure of every source still reports an error',async()=>{
 const c=sectionContext();const result=await c.firstSections([async()=>{throw Error('down');},async()=>({items:['ok']})]);
 assert.equal(result[1].items[0],'ok');c.location.hash='#/another';
 await assert.rejects(c.firstSections([async()=>{throw Error('down');}]),e=>e.name==='AggregateError');
});
test('simultaneous page requests hydrate the disk cache once and preserve both fetched pages',async()=>{
 const hydration=deferred();let reads=0;
 const c={window:{},URL,DOMParser:function(){},setTimeout:()=>0,clearTimeout:()=>{},api:{get:()=>{reads++;return hydration.promise;},fetch:async url=>JSON.stringify({url})}};
 vm.createContext(c);vm.runInContext(fs.readFileSync('scraper.js','utf8'),c);
 vm.runInContext('parsers.novelJSON = j=>j',c);
 const a=vm.runInContext('load("novelJSON","https://novltime.com/a")',c),b=vm.runInContext('load("novelJSON","https://novltime.com/b")',c);
 assert.equal(reads,1);hydration.resolve({});await Promise.all([a,b]);
 assert.equal(vm.runInContext('Object.keys(cache).length',c),2);
});
test('anime enrichment reuses cached extras and does not keep redrawing unchanged data',async()=>{
 const src=fs.readFileSync('risto.js','utf8'),start=src.indexOf('      const soon = (name,p) =>'),end=src.indexOf('      const tastes =',start);
 const c={homeExtras:new Map(),extraKey:'',ready:Promise.resolve(),location:{hash:'#/anime'},hash:'#/anime',redraw:()=>c.redraws++,redraws:0};vm.createContext(c);vm.runInContext(src.slice(start,end)+'\nglobalThis.soon=soon;',c);
 let slow=deferred();assert.equal(await c.soon('art',slow.promise),null);slow.resolve(['cover']);await tick();assert.equal(c.redraws,1);
 slow=deferred();assert.deepEqual(await c.soon('art',slow.promise),['cover']);slow.resolve(['cover']);await tick();assert.equal(c.redraws,1);
});
function playbackRoute(){
 const app=fs.readFileSync('app.js','utf8'),sources=deferred(),details=deferred(),timers=new Map(),errors=[],players=[];let html='',nodes=new Map(),timerId=0;
 const node=()=>({style:{},classList:{contains:()=>false,toggle(){}},querySelector(){return node();},addEventListener(){},getBoundingClientRect:()=>({x:0,y:0,width:800,height:450})});
 const view={style:{},classList:{toggle(){}},querySelectorAll:()=>[],firstElementChild:null,get innerHTML(){return html;},set innerHTML(s){html=s;this.firstElementChild={};nodes=new Map([...s.matchAll(/id="([^"]+)"/g)].map(m=>['#'+m[1],node()]));if(s.includes('class="stage"'))nodes.set('.stage',node());}};
 view.innerHTML='<div class="previous">Previous page</div>';
 const nav=node(),c={view,location:{hash:'#/play/show/1',replace(){}},history:{length:1},document:{body:{classList:{remove(){}}}},api:{web:true,player:(...args)=>players.push(args),sources:()=>sources.promise,awSources:async()=>[],stream:async()=>({url:'https://example.invalid/player',native:true})},
  scraper:{newView(){},details:()=>details.promise,animerco:async()=>[],wecima:async()=>[],ristoanime:async()=>[]},
  store:{downloads:{},history:{},seen:{},streams:{},prefs:{}},$:sel=>sel==='#nav'?nav:nodes.get(sel)||null,console:{error:e=>errors.push(e)},failed:e=>errors.push(e),spinner:()=>view.innerHTML='<div class="center"><div class="spin"></div></div>',
  setTimeout:f=>{timers.set(++timerId,f);return timerId;},clearTimeout:id=>timers.delete(id),clearInterval(){},scrollTo(){},heroTimer:null,cardData:new Map(),pageRefresh:null,pagePress:null,picks:null,playerObs:null,
  closeContextMenu(){},CastInfo:{dispose(){}},closeSearch(){},closeDrawer(){},markActive(){},syncBar(){},immersed:false,
  showOf:()=>'/anime/show',playHash:p=>'#/play/'+p.replace(/^\/watch\//,''),persist(){},lang:'en',esc:String,t:k=>k,ICON:{},skipBtn:'',playBar:()=>'',playerMore:()=>'<i id="dlm"></i><i id="ext"></i>',skipIntro(){},markFiller(){},showPlayBar(){},bestPerHost:l=>l,serverRank:()=>0,QUALITY:['4K','FHD','HD','SD'],CHECK:'',ddSkel:()=>'',watchServer(){},noNames:String,
  ResizeObserver:class{observe(){}disconnect(){}},openMenu(){},closeMenu(){}};
 vm.createContext(c);
 vm.runInContext(app.slice(app.indexOf('async function play(epPath)'),app.indexOf('\nlet playerObs;',app.indexOf('async function play(epPath)'))),c);
 vm.runInContext(app.slice(app.indexOf('let routeVersion = 0;'),app.indexOf('\nlet redrawTimer;')),c);
 return {c,sources,details,timers,errors,players,flushSpinner(){for(const [id,f] of timers){timers.delete(id);f();}}};
}
test('delayed route spinner cannot erase the anime player while servers are loading',async()=>{
 const s=playbackRoute(),pending=s.c.route();
 s.details.resolve({title:'Show',episodes:[{path:'/watch/show/1',ep:'1'}]});await tick();
 assert.match(s.c.view.innerHTML,/id="srv"/);
 s.flushSpinner();
 s.sources.resolve([{label:'Host',quality:'HD',token:'ra:host'}]);await pending;await tick();
 assert.deepEqual(s.errors.map(e=>e.message),[]);assert.match(s.c.view.innerHTML,/id="srv"/);
 assert.ok(s.players.some(([url])=>url==='https://example.invalid/player'));
});
test('delayed route spinner still appears while the next page has not rendered',async()=>{
 const s=playbackRoute(),pending=s.c.route();s.flushSpinner();assert.match(s.c.view.innerHTML,/class="spin"/);
 s.details.resolve({title:'Show',episodes:[{path:'/watch/show/1',ep:'1'}]});s.sources.resolve([]);await pending;
 assert.deepEqual(s.errors.map(e=>e.message),[]);assert.match(s.c.view.innerHTML,/id="srv"/);
});
test('show page head: names escaped, play in the row and floating, its menu holds what it is given',()=>{
 const app=fs.readFileSync('app.js','utf8'),c={t:(k,v)=>v===undefined?k:k+':'+v,esc:s=>String(s??'').replaceAll('<','&lt;').replaceAll('"','&quot;'),ICON:new Proxy({},{get:(_,k)=>'['+String(k)+']'})};
 vm.createContext(c);vm.runInContext(app.slice(app.indexOf('const detTabs ='),app.indexOf('// the ⋮ menu: any tap'))+'\nglobalThis.detHead=detHead;',c);
 const page=c.detHead({list:['chapters',951],banner:"it's.jpg",poster:'p.jpg',title:'<Demon>',alt:'Other',kinds:['Manhua','Ongoing'],views:'249,053',chips:['Action'],desc:'Story',rating:'<i class="r"></i>',play:{href:'#/read/1',label:'Read'},actions:'<button id="fav"></button>',more:'<button id="grf"></button>',refresh:true});
 assert.doesNotMatch(page,/<Demon>/);
 assert.match(page,/data-banner="it's\.jpg"/);assert.doesNotMatch(page,/background-image/); // the source cover stays hidden until one wide image is chosen
 assert.equal(page.match(/href="#\/read\/1"/g).length,2);assert.match(page,/class="btn play det-fab" data-pane="eps"/); // the list tab keeps its play button
 assert.match(page,/class="det-tabs"/);assert.match(page,/class="det-kinds"><span>Manhua<\/span><span>Ongoing<\/span>/);assert.match(page,/class="det-stat"/);
 assert.match(page,/class="det-more"><button id="grf"><\/button><\/div>/);assert.doesNotMatch(page,/id="rf"|det-rf/);
 // a film: no tabs, no poster, no play, no refresh
 const bare=c.detHead({title:'Film'});
 assert.doesNotMatch(bare,/det-tabs|det-fab|class="poster"|id="rf"|det-stat|det-kinds/);assert.match(bare,/class="det bare"/);
});

test('episode background completion updates the live show without disposing or rebuilding the page',async()=>{
 const s=playbackRoute();s.c.location.hash='#/title/anime/show';let updates=0,newViews=0;
 s.c.live={hash:s.c.location.hash,root:{isConnected:true},refresh:async()=>{updates++;return true;}};
 s.c.scraper.newView=()=>newViews++;
 vm.runInContext('titleLive=live;',s.c);
 await s.c.route(true);
 assert.equal(updates,1);assert.equal(newViews,0);assert.equal(s.players.length,0);assert.match(s.c.view.innerHTML,/Previous page/);
});

test('cinemaPlay hands resolved movie servers to api.player without throwing on missing prev',async()=>{
 const hosts=require('../hosts.js');
 const src=fs.readFileSync('cinema.js','utf8'),players=[];let html='',nodes=new Map(),playBarShown=false,watched=false,menuHtml='';
 const node=()=>({style:{},className:'',classList:{contains:()=>false,toggle(){}},querySelector(sel){if(sel==='.dd-menu')return {set innerHTML(v){menuHtml=v;},get innerHTML(){return menuHtml;}};return node();},addEventListener(){},getBoundingClientRect:()=>({x:10,y:20,width:1280,height:720})});
 const view={style:{},get innerHTML(){return html;},set innerHTML(s){html=s;nodes=new Map([...s.matchAll(/id="([^"]+)"/g)].map(m=>['#'+m[1],node()]));if(s.includes('class="stage"'))nodes.set('.stage',node());}};
 const cinemaNative=s=>hosts.canPlayNative(s,{web:false,mobile:false});
 const cinemaRank=s=>(s.label==='vidara'?0:s.label==='myseed'?5:99);
 const c={
  view,location:{hash:'#/cinema/john-doe-2026/watch',replace(){}},lang:'en',store:{downloads:{},history:{},seen:{},prefs:{}},
  $:sel=>nodes.get(sel)||null,api:{player:(...a)=>players.push(a),unwrap:async u=>u.includes('vidara')?{url:'https://cdn.example/master.m3u8',referrer:'',native:true}:u,openExternal(){}},
  load:async()=>({title:'John Doe',year:'2026',origin:'https://myseed.tv',poster:'',banner:'',episodes:[]}),
  edUrl:slug=>`https://m.myseed.tv/${slug}/`,edHref:slug=>`#/cinema/${slug}`,
  edWatchSoon:async()=>({servers:[{label:'myseed',quality:'1080',url:'https://d.myseed.tv/player-gateway.php?t=old'},{label:'vidara',quality:'1080',url:'https://vidara.to/e/abc'}],downloads:[]}),
  myseedNow:async()=>'https://d.myseed.tv/player-gateway.php?src=myseed&front=myseed.tv&t=fresh',
  edDownloads:async()=>[],watches:new Map(),LAST_HOSTS:new Set(),normHost:s=>s,cinemaNative,cinemaRank,
  persist(){},esc:String,t:k=>k,ICON:{},playBar:()=>'',playerMore:()=>'<i id="dlm"></i><i id="ext"></i>',showPlayBar:on=>{playBarShown=on;},
  watchServer:()=>{watched=true;},leavePlayer(){},openMenu(){},closeMenu(){},CHECK:'',ddSkel:()=>'',noNames:String,route(){},toast(){},offlineHash:s=>s,
  ResizeObserver:class{observe(){}disconnect(){}},console,castInfo:null,panelNames:null,playerObs:null,
 };
 vm.createContext(c);
 vm.runInContext(src.slice(src.indexOf('async function cinemaPlay(slug)')),c);
 await c.cinemaPlay('john-doe-2026');
 await tick();
 const active=players.filter(([u])=>u);
 assert.equal(active.length,1);
 assert.equal(active[0][0],'https://cdn.example/master.m3u8');
 assert.equal(active[0][2],'https://myseed.tv/');
 assert.equal(active[0][3],true);
 assert.deepEqual(JSON.parse(JSON.stringify(active[0][4])),{lang:'en',next:false,prev:false,patient:false,qs:[{label:'1080',on:true}]}); // qs: the player's quality menu
 assert.ok(menuHtml.indexOf('>vidara<') < menuHtml.indexOf('>myseed<'), 'built-in vidara should render before embed-only myseed');
 assert.equal(playBarShown,true);
 assert.equal(watched,true);
});

test('anime play prioritizes built-in player providers over embed-only hosts',async()=>{
 const hosts=require('../hosts.js');
 const s=playbackRoute();
 s.c.MediaHosts=hosts;
 s.c.api.web=false;
 s.c.store.prefs.server='Mega';
 const picked=[];
 s.c.api.stream=async tok=>{picked.push(tok);return {url:'https://example.invalid/'+tok,native:tok==='mf'};};
 const pending=s.c.route();
 s.details.resolve({title:'Show',episodes:[{path:'/watch/show/1',ep:'1'}]});await tick();
 s.sources.resolve([
  {label:'Mega',quality:'FHD',token:'mega'},
  {label:'Yonaplay',quality:'FHD',token:'yp'},
  {label:'Mediafire',quality:'FHD',token:'mf'},
  {label:'Hgcloud',quality:'HD',token:'hg'},
 ]);
 await pending;await tick();
 assert.deepEqual(picked,['mf']);
});

test('anime auto-switch exhausts all built-in providers (main then backup) before embed-only hosts',async()=>{
 const hosts=require('../hosts.js');
 const s=playbackRoute();
 s.c.MediaHosts=hosts;
 s.c.api.web=false;
 s.c.scraper.animerco=async()=>[
  {label:'Dood',quality:'FHD',url:'https://dood.to/e/1'},
  {label:'Vidmoly',quality:'FHD',url:'https://vidmoly.org/embed-1234.html'},
 ];
 s.c.api.unwrap=async u=>u.includes('vidmoly')?{url:'https://cdn.example/v.m3u8',referrer:'',native:true}:u;
 const tried=[];
 s.c.api.stream=async tok=>{tried.push(tok);return {url:'https://example.invalid/'+tok,native:tok!=='mega'};};
 s.c.watchServer=(still,patient,works,dead)=>{
  // Mediafire and Firestream fail; Vidmoly (built-in backup) succeeds!
  const lastUrl=s.players.at(-1)?.[0]||'';
  if(lastUrl.includes('cdn.example')) return works();
  setImmediate(()=>still() && dead());
 };
 const pending=s.c.route();
 s.details.resolve({title:'Show',episodes:[{path:'/watch/show/1',ep:'1'}]});await tick();
 s.sources.resolve([
  {label:'Mega',quality:'FHD',token:'mega'},
  {label:'Mediafire',quality:'FHD',token:'mf'},
  {label:'Firestream',quality:'FHD',token:'fs'},
 ]);
 await pending;
 for(let k=0;k<8;k++) await tick();
 assert.deepEqual(tried,['mf','fs']);
 assert.ok(s.players.some(([u])=>u==='https://cdn.example/v.m3u8'), 'should auto-switch to built-in backup Vidmoly before embed-only Mega');
 assert.ok(!tried.includes('mega'), 'must not fall back to embed-only Mega while a built-in backup works');
});

test('anime play awaits fresh built-in servers even when non-native known streams exist and merges backups into one list',async()=>{
 const hosts=require('../hosts.js');
 const s=playbackRoute();
 s.c.MediaHosts=hosts;
 s.c.api.web=false;
 s.c.store.streams['/watch/show/1']={at:Date.now(),list:{'Yonaplay|FHD':{url:'https://yonaplay.example/1',referrer:''}}};
 s.c.store.prefs.showServer={'/anime/show':'Yonaplay'};
 s.c.scraper.animerco=async()=>[
  {label:'Dood',quality:'FHD',url:'https://dood.to/e/1'},
  {label:'Vidmoly',quality:'FHD',url:'https://vidmoly.org/embed-1234.html'},
 ];
 let menuHtml='';
 const origDollar=s.c.$;
 s.c.$=sel=>{
  const n=origDollar(sel);
  if(sel==='#srv'&&n) n.querySelector=q=>q==='.dd-menu'?{set innerHTML(v){menuHtml=v;},get innerHTML(){return menuHtml;}}:{innerHTML:'',onclick:null};
  return n;
 };
 const picked=[];
 s.c.api.stream=async tok=>{picked.push(tok);return {url:'https://example.invalid/'+tok,native:true};};
 const pending=s.c.route();
 s.details.resolve({title:'Show',episodes:[{path:'/watch/show/1',ep:'1'}]});await tick();
 s.sources.resolve([
  {label:'Yonaplay',quality:'FHD',token:'yp'},
  {label:'Mediafire',quality:'FHD',token:'mf'},
 ]);
 await pending;await tick();
 assert.deepEqual(picked,['mf'], 'must start on built-in Mediafire rather than cached embed Yonaplay');
 assert.doesNotMatch(menuHtml,/backupServers/, 'must not render a separate backupServers category');
 assert.ok(menuHtml.indexOf('>Mediafire<') < menuHtml.indexOf('>Yonaplay<'));
 assert.ok(menuHtml.indexOf('>Vidmoly<') < menuHtml.indexOf('>Yonaplay<'), 'built-in backup Vidmoly should sort above embed-only Yonaplay');
});

test('anime play drops stale non-native cache for built-in hosts and upgrades to arriving built-in backups',async()=>{
 const hosts=require('../hosts.js');
 // 1. Stale non-native Mediafire in store.streams is refreshed instead of blocking built-in playback
 {
  const s=playbackRoute();
  s.c.MediaHosts=hosts;
  s.c.api.web=false;
  s.c.store.streams['/watch/show/1']={at:Date.now(),list:{'Mediafire|FHD':{url:'https://old.example/embed',referrer:''}}};
  const called=[];
  s.c.api.stream=async tok=>{called.push(tok);return {url:'https://download.mediafire.com/file.mp4',referrer:'',native:true};};
  const pending=s.c.route();
  s.details.resolve({title:'Show',episodes:[{path:'/watch/show/1',ep:'1'}]});await tick();
  s.sources.resolve([{label:'Mediafire',quality:'FHD',token:'mf-fresh'}]);
  await pending;await tick();
  assert.deepEqual(called,['mf-fresh']);
  assert.equal(s.players.at(-1)[3],true);
 }
 // 2. Main servers only have embed-only Ok; built-in backup Vidmoly arrives before Ok plays -> upgrades to Vidmoly
 {
  const s=playbackRoute(),b=deferred();
  s.c.MediaHosts=hosts;
  s.c.api.web=false;
  s.c.scraper.animerco=()=>b.promise;
  s.c.api.stream=async tok=>({url:'https://ok.ru/videoembed/1',referrer:''});
  s.c.api.unwrap=async u=>u.includes('vidmoly')?{url:'https://cdn.example/v.m3u8',referrer:'',native:true}:u;
  s.c.watchServer=()=>{}; // Ok hasn't started playing yet
  const pending=s.c.route();
  s.details.resolve({title:'Show',episodes:[{path:'/watch/show/1',ep:'1'}]});await tick();
  s.sources.resolve([{label:'Mega',quality:'FHD',token:'mega'}]);await tick();
  b.resolve([{label:'Vidmoly',quality:'FHD',url:'https://vidmoly.org/embed-1234.html'}]);
  await pending;await tick();
  assert.equal(s.players.at(-1)[0],'https://cdn.example/v.m3u8');
  assert.equal(s.players.at(-1)[3],true);
 }
});

test('anime play uses parallel raceBuiltIn to skip dead built-ins and immediately play verified winner',async()=>{
 const hosts=require('../hosts.js');
 const s=playbackRoute();
 s.c.MediaHosts=hosts;
 s.c.api.web=false;
 let streamCalls=0;
 s.c.api.stream=async()=>{streamCalls++;return {url:'https://should-not-be-called',native:false};};
 s.c.api.raceBuiltIn=async cands=>{
  assert.equal(cands.length,2); // Mediafire + Firestream (not Mega)
  return {
   winner:{key:'1',stream:{url:'https://cdn.firestream.to/verified.mp4',referrer:'',native:true}},
   failedKeys:['0'],
  };
 };
 const pending=s.c.route();
 s.details.resolve({title:'Show',episodes:[{path:'/watch/show/1',ep:'1'}]});await tick();
 s.sources.resolve([
  {label:'Mega',quality:'FHD',token:'mega'},
  {label:'Mediafire',quality:'FHD',token:'mf'},
  {label:'Firestream',quality:'FHD',token:'fs'},
 ]);
 await pending;await tick();
 assert.equal(streamCalls,0, 'verified race winner must play directly without re-calling api.stream');
 assert.equal(s.players.at(-1)[0],'https://cdn.firestream.to/verified.mp4');
 assert.equal(s.players.at(-1)[3],true);
});

test('anime play falls back to clean embed page (with skipNative) when raceBuiltIn native extraction fails on Web',async()=>{
 const hosts=require('../hosts.js');
 const s=playbackRoute();
 s.c.MediaHosts=hosts;
 s.c.api.web=true;
 s.c.serverRank=x=>({vidara:0,uqload:3}[String(x.label).toLowerCase()]??2);
 const streamArgs=[];
 s.c.api.stream=async (tok,opt)=>{streamArgs.push({tok,opt});return {url:tok.slice(3),referrer:''};};
 s.c.api.raceBuiltIn=async cands=>({winner:null,failedKeys:cands.map(c=>c.key)});
 const pending=s.c.route();
 s.details.resolve({title:'Show',episodes:[{path:'/watch/show/1',ep:'1'}]});await tick();
 s.sources.resolve([
  {label:'uqload',quality:'FHD',token:'ra:https://uqload.vc/embed-123.html'},
  {label:'vidara',quality:'FHD',token:'ra:https://vidara.to/e/abc456'},
 ]);
 await pending;await tick();
 assert.equal(streamArgs.length,1);
 assert.equal(streamArgs[0].tok,'ra:https://vidara.to/e/abc456','clean Vidara embed must play before popup-heavy uqload');
 assert.equal(streamArgs[0].opt?.skipNative,true,'embed fallback must pass skipNative to avoid re-running failed extraction');
 assert.equal(s.players.at(-1)[0],'https://vidara.to/e/abc456');
 assert.ok(!s.players.at(-1)[3]);
});
