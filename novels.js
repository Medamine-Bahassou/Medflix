// website novels: the same public catalogue as Android; the reader keeps its place in IndexedDB.
const NV_SITE = 'https://novltime.com', NV_API = NV_SITE + '/api/v1';
const nvUrl = (path, q = {}) => NV_API + path + (Object.keys(q).length ? '?' + new URLSearchParams(q) : '');
const nvCover = u => u ? new URL(u, NV_SITE).href : '';
const nvCard = o => ({ path: '/novels/series/' + o.id, type: 'novel', title: o.title, poster: nvCover(o.coverURL) });
parsers.novelJSON = j => { if (!j.success) throw new Error(t('unreachable')); return j; };
// cursors expire: only stable first pages belong in the shared page cache.
const nvLoadOnce = (path, q, force, keep) => q?.cursor ? api.fetch(nvUrl(path, q)).then(r => parsers.novelJSON(JSON.parse(r))) : load('novelJSON', nvUrl(path, q), force, keep);
// novltime's API is quick (0.3s) but now and then a request hangs or answers 502/504, and the page sat on its spinner for all of it.
// so a request still unanswered after 3.5s is asked again beside it (a changed address, so it isn't the same flight): the first answer wins;
// and if both fail, one more try
const nvLoad = (path, q, force = false, keep = false) => {
  let over = false;
  const main = nvLoadOnce(path, q, force, keep).finally(() => over = true);
  const hedge = new Promise(r => setTimeout(r, 3500)).then(() => { if (over) throw 0; return api.fetch(nvUrl(path, { ...q, _: Date.now() })).then(r => parsers.novelJSON(JSON.parse(r))); });
  return Promise.any([main, hedge]).catch(() => nvLoadOnce(path, q, force, keep));
};
const nvReadHash = (id, slug) => '#/novels/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(slug);
const NV_SORT = [['trending','mHot'],['views','mSortViews'],['latest','mSortNew'],['rating','mSortRating']];
const NV_GENRES = [['action','أكشن','Action'],['adventure','مغامرة','Adventure'],['fantasy','خيال','Fantasy'],['romance','رومانسي','Romance'],['drama','دراما','Drama'],['comedy','كوميدي','Comedy'],['mystery','غموض','Mystery'],['horror','رعب','Horror'],['system','نظام','System'],['xianxia','شيانشيا','Xianxia']];
const nvGenre = key => { const g = NV_GENRES.find(x => x[0] === key); return g ? g[lang === 'ar' ? 1 : 2] : key; };
const nvContinued = () => Object.values(store.novels).sort((a,b) => b.at-a.at).map(r => ({ kind: 'novel', at: r.at, path: '/novels/series/' + r.id, type: 'novel', title: r.title, poster: r.poster || store.list?.['/novels/series/' + r.id]?.poster, href: nvReadHash(r.id, r.slug), badge: t('resumeCh', r.n), rm: 'novels:' + r.id }));
const nvKey = (id,slug) => 'novel:' + id + '/' + slug;
const nvPending = new Map();
const nvParagraphs = c => (c.contentJson?.length ? c.contentJson.map(b=>b.text || '') : String(c.content || '').split('\n')).map(p=>p.trim()).filter(Boolean);
const nvChapterLink = (id, c) => {
  const key=nvKey(id,c.slug), read=store.novelSeen[c.id]===2, busy=nvPending.has(key);
  return `<div class="nv-chapter ${picks?.has(String(c.id))?'sel':''}" data-pick="${esc(c.id)}"><a class="ep ${read?'seen':''} ${store.novels[id]?.slug===c.slug?'last':''}" href="${esc(nvReadHash(id,c.slug))}"><b>${t('chapter')} ${esc(c.order)}</b><span dir="auto">${esc(c.title)}</span></a><div class="nv-chapter-actions"><button class="icon-btn ${read?'on':''}" data-nv-act="${read?'unread':'read'}" title="${t(read?'markUnread':'markRead')}" aria-label="${t(read?'markUnread':'markRead')}" aria-pressed="${read}">${ICON.check}</button><button class="icon-btn" data-nv-act="dl" ${busy?'disabled aria-busy="true"':''} title="${t(busy?'dlActive':'downloadShort')}" aria-label="${t(busy?'dlActive':'downloadShort')}">${busy?'<i class="nv-dl-spin"></i>':ICON.download}</button></div></div>`;
};
// reader data uses the normal page cache; file exports are handled separately on the client.
async function nvChapterData(id,slug,novel,keep=false) {
  const [j,details]=await Promise.all([nvLoad(`/novels/${encodeURIComponent(id)}/chapters/by-slug/${encodeURIComponent(slug)}`,undefined,false,keep),novel?{data:{novel}}:nvLoad(`/novels/${encodeURIComponent(id)}/view`,undefined,false,keep)]);
  if(!nvParagraphs(j.data).length)throw Error(t('nvNoText'));
  const x=await nvLoad(`/chapters/${encodeURIComponent(j.data.id)}/context`,undefined,false,keep).catch(()=>null);
  return {c:j.data,n:details.data.novel,x};
}
function nvMark(ids,value) { for(const id of ids)value?store.novelSeen[id]=value:delete store.novelSeen[id];persist('novelSeen'); }
function nvFinish(chapter,progress) { if(progress>=.97 && store.novelSeen[chapter.id]!==2)nvMark([chapter.id],2); }


async function novelsRoute(rest) {
  if (!api.web) return location.replace('#/');
  if (rest[0] === 'series') return novelDetails(rest[1]);
  if (rest[0] === 'read') return novelRead(rest[1], rest.slice(2).join('/'));
  return rest[0] === 'browse' || location.hash.includes('?') ? novelsBrowse() : novelsHome();
}
async function novelsHome(force = false) {
  const hash = location.hash;
  const sections = [['views','homeTopNovels'],['trending','mHot'],['latest','mNew']];
  const results = await firstSections(sections.map(([sort]) => () => nvLoad('/novels', {language:'ar',limit:24,sort},force)));
  if (location.hash !== hash) return;
  const good = results.find(Boolean);
  const lists = results.map(r => r?.data || []);
  const slides = (lists[1].length ? lists[1] : good.data).filter(n => n.coverURL).slice(0,5).map(n => ({ banner:nvCover(n.coverURL), title:n.title, desc:n.descriptionShort || '', info:'#' + nvCard(n).path }));
  heroPage(slides, `${chips([[t('browseAll'),'#/novels/browse'], ...NV_GENRES.slice(0,5).map(([g]) => [nvGenre(g),'#/novels/browse?genre='+g])])}
    ${row('continueReading',nvContinued())}
    ${sections.map(([sort,label],i) => row(label,lists[i].map(nvCard),'#/novels/browse?sort='+sort,sort === 'views')).join('')}`, () => novelsHome(true));
}
async function novelsBrowse(force = false) {
  const hash = location.hash, q = new URLSearchParams(hash.split('?')[1] || '');
  const params = { language: 'ar', limit: 30, sort: q.get('sort') || 'trending', ...(q.get('search') && { search: q.get('search') }), ...(q.get('genre') && { genre: q.get('genre') }) };
  const j = await nvLoad('/novels', params, force);
  if (location.hash !== hash) return;
  const go = (key,value) => { const p = new URLSearchParams(q); value ? p.set(key,value) : p.delete(key); location.hash = '#/novels/browse' + (p.size ? '?' + p : ''); };
  const filters = [['sort',t('f_sort'),NV_SORT.map(([v,k])=>[v,t(k)])],['genre',t('nvGenre'),NV_GENRES.map(([g])=>[g,nvGenre(g)])]];
  view.innerHTML = `<div class="page flt-page nv-page"><h1>${t('novels')}</h1>
    <form class="fsearch" id="nv-search">${ICON.search}<input name="search" type="search" enterkeyhint="search" autocomplete="off" placeholder="${t('nvSearchPh')}" aria-label="${t('nvSearchPh')}" value="${esc(q.get('search') || '')}"></form>
    <div class="fchips">${q.size ? `<a class="fchip clear" href="#/novels/browse">${ICON.x} ${t('reset')}</a>` : ''}${filters.map(([k,name,opts])=>{const cur=opts.find(([v])=>v===q.get(k));return `<button class="fchip ${cur?'on':''}" data-k="${k}">${esc(cur?.[1] || name)}${CHEVRON}</button>`;}).join('')}</div>
    <div id="nv-results">${grid(j.data.map(nvCard))}</div>
    <button class="btn ghost nv-more" id="nv-more" ${j.meta?.hasMore?'':'hidden'}>${t('more')}</button></div>`;
  $('#nv-search').onsubmit = e => { e.preventDefault(); go('search',e.target.search.value.trim()); };
  $('.nv-page .fchips').onclick = e => { const chip=e.target.closest('[data-k]'), k=chip?.dataset.k; if(!k)return;const [,name,opts]=filters.find(f=>f[0]===k);pickSheet(name,k==='genre'?[['',t('all')],...opts]:opts,q.get(k)|| (k==='sort'?'trending':''),v=>go(k,v),chip); };
  pageRefresh = () => novelsBrowse(true);
  let cursor = j.meta?.nextCursor;
  const seen = new Set(j.data.map(o => o.id));
  const g = $('#nv-results .grid');
  $('#nv-more').onclick = async e => {
    const b = e.currentTarget, at = g?.children.length; b.disabled = true;
    g?.insertAdjacentHTML('beforeend', skel(12)); // the next page's place, shimmering while it comes (as lazyGrid's)
    try {
      const next = await nvLoad('/novels', { ...params, cursor });
      if (location.hash !== hash || !b.isConnected) return;
      const items = next.data.filter(o => !seen.has(o.id) && seen.add(o.id));
      [...g.children].slice(at).forEach(c => c.remove());
      g.insertAdjacentHTML('beforeend', items.map(nvCard).map(card).join(''));
      cursor = next.meta?.nextCursor; b.hidden = !next.meta?.hasMore || !cursor;
      io.unobserve(b); io.observe(b); // observed again: still in sight, it loads on (not after a failure: the button's for that)
    } catch { toast(t('unreachable'), true); } finally { b.disabled = false; if (g) [...g.children].slice(at).filter(c => c.matches('.skel')).forEach(c => c.remove()); }
  };
  // the next page comes on its own near the end, as the other grids' (lazyGrid); the button stays for a failed one
  const io = new IntersectionObserver(([e]) => e.isIntersecting && !e.target.disabled && !e.target.hidden && e.target.click(), { rootMargin: '600px' });
  io.observe($('#nv-more'));
}
async function novelDetails(id) {
  const hash = location.hash;
  const [j, chapters] = await Promise.all([nvLoad(`/novels/${encodeURIComponent(id)}/view`), nvLoad(`/novels/${encodeURIComponent(id)}/chapters/published`, { limit: 30, sort: 'asc' }).catch(() => ({ data: [], meta: { hasMore: true } }))]); // 30: fewer to fetch is faster. a chapter list that fails leaves the page up, and the list asks again
  if (location.hash !== hash) return;
  const d = j.data, n = d.novel, c = nvCard(n), saved = store.novels[id], first = chapters.data[0];
  const start = saved?.slug ? nvReadHash(id, saved.slug) : first ? nvReadHash(id, first.slug) : '';
  const count = n.stats?.chapterCount || chapters.data.length;
  view.innerHTML = `<div class="det-page">${detHead({ list: [t('chapters'), esc(count)], banner: c.poster, blur: true, poster: c.poster, title: n.title, alt: (n.alternativeTitles || []).join(' · '),
      kinds: [t(n.completionStatus==='COMPLETED'?'nvDone':'nvOngoing')], desc: n.descriptionLong || n.descriptionShort || '',
      chips: [...(n.genres || []).map(nvGenre), ...(d.author ? [`${t('nvAuthor')}: ${d.author.displayName || d.author.username || ''}`] : [])],
      play: start && { href: start, label: t(saved?.slug?'resumeCh':'read',saved?.n), icon: ICON.novel },
      actions: `<button class="btn ghost" id="nv-list" data-listbtn="${esc(c.path)}" aria-pressed="${inList(c.path)}">${inList(c.path)?ICON.check:ICON.plus} ${t(inList(c.path)?'inList':'myList')}</button>` })}
    <div class="section" data-pane="eps"><h2>${t('chapters')} <small>${esc(count)}</small><div class="ep-tools"><input id="nv-jump" placeholder="${t('jumpCh')}" aria-label="${t('jumpCh')}" type="number"><button class="btn ghost small" id="nv-reverse" aria-label="${t('reverse')}" title="${t('reverse')}">${ICON.sort}</button>${selBtn('btn ghost small')}</div></h2>${selBar()}<div class="eps nv-chapters ch-scroll"></div></div>
    <div class="rows">${row('nvSimilar',(d.similar || []).map(nvCard))}</div></div>`;
  wireDetTabs();
  let reversed = false, hasMore = !!chapters.meta?.hasMore; // every loaded chapter, in a box that scrolls on its own; its end asks for the next 100
  const allChapters = [...chapters.data];
  const filtered = () => { const filter=$('#nv-jump').value;return (reversed?[...allChapters].reverse():allChapters).filter(c=>!filter || +c.order===+filter); };
  const shown = filtered, list = $('.nv-chapters');
  const nearEnd = () => list.clientHeight && list.scrollHeight - list.scrollTop - list.clientHeight < 200; // 0 high: its tab is hidden, nothing to load for
  const drawChapters = () => { if(location.hash!==hash)return;list.innerHTML=shown().map(c=>nvChapterLink(id,c)).join('') || `<p class="hint">${t('nothing')}</p>`; if(nearEnd())loadMore(); }; // too few to scroll (or a jump to one not loaded yet): the next ones now
  $('#nv-jump').oninput = drawChapters;
  $('#nv-reverse').onclick = () => { reversed=!reversed;drawChapters(); };
  $('#nv-list').onclick = e => { const on=toggleList(c); e.currentTarget.innerHTML=(on?ICON.check:ICON.plus)+' '+t(on?'inList':'myList'); };
  const picked = ids => allChapters.filter(c=>ids.includes(String(c.id)));
  const acts = (ids,one) => { const xs=picked(ids);return [['read',t('markRead')],['unread',t('markUnread')],one && ['prev',t('markPrevRead')],['dl',t('downloadShort')],one && ['select',t('select')]].filter(Boolean); };
  const run = async (act,ids) => {
    const xs=picked(ids);
    if(act==='select')return selectFrom(ids[0]);
    if(act==='read'||act==='unread')nvMark(ids,act==='read'?2:0);
    if(act==='prev'&&xs[0])nvMark(allChapters.filter(c=>+c.order<+xs[0].order).map(c=>c.id),2);
    if(act==='dl'||act==='zip') {
      const task=WebDownloads.downloadNovels(id,xs,n,act==='zip');
      for(const c of xs)nvPending.set(nvKey(id,c.slug),task);drawChapters();
      try{await task;}finally{for(const c of xs)nvPending.delete(nvKey(id,c.slug));drawChapters();}return;
    }
    drawChapters();
  };
  const selectFrom=selectable($('.nv-chapters'),()=>shown().map(c=>String(c.id)),acts,run);
  $('.nv-chapters').onclick=e=>{const btn=e.target.closest('[data-nv-act]');if(!btn)return;const cid=btn.closest('[data-pick]')?.dataset.pick;if(cid)run(btn.dataset.nvAct,[cid]);};
  pagePress=['.nv-chapter',el=>pickSheet(t('chapter')+' '+picked([el.dataset.pick])[0]?.order,acts([el.dataset.pick],true),'',v=>run(v,[el.dataset.pick]))];
  let cursor = chapters.meta?.nextCursor;
  const seen = new Set(chapters.data.map(x=>x.id));
  let loading = false, wait = 0;
  async function loadMore() {
    if(loading||!hasMore||Date.now()<wait)return;
    loading=true;
    try {
      const next=await nvLoad(`/novels/${encodeURIComponent(id)}/chapters/published`,{limit:100,sort:'asc',cursor});
      if(location.hash!==hash || !list.isConnected)return;
      allChapters.push(...next.data.filter(x=>!seen.has(x.id)&&seen.add(x.id)));cursor=next.meta?.nextCursor;hasMore=!!next.meta?.hasMore&&!!cursor;
    } catch { wait=Date.now()+5e3;return toast(t('unreachable'),true); } finally { loading=false; } // a failure waits a little: scrolling would ask again at once
    drawChapters();
  }
  list.onscroll = () => nearEnd() && loadMore();
  drawChapters();
}
async function novelRead(id, slug) {
  const hash=location.hash;
  const data=await nvChapterData(id,slug);
  if(location.hash!==hash)return;
  renderNovelRead(id,slug,data);
}
function renderNovelRead(id, slug, {c,n,x:context}) {
  const hash=location.hash;
  const paragraphs=nvParagraphs(c);
  if(!store.novelSeen[c.id])nvMark([c.id],1);
  const old=store.novels[id], progress=old?.slug===slug ? Math.max(0,Math.min(1,+old.progress||0)) : 0;
  store.novels[id]={id,slug,title:n.title,poster:nvCover(n.coverURL),n:c.order,progress,at:Date.now()};persist('novels');
  const size=Math.max(16,Math.min(36,+store.prefs.nvSize||22)), paper=['black','dim','sepia','light'].includes(store.prefs.nvPaper)?store.prefs.nvPaper:'black';
  const near=k=>context?.data?.[k]?.slug;
  view.innerHTML=`<div class="nv-reader" data-paper="${paper}" style="--nv-size:${size}px"><header class="rd-head"><a class="icon-btn" href="#/novels/series/${encodeURIComponent(id)}" title="${t('rdIndex')}" aria-label="${t('rdIndex')}">${ICON.back}</a><div class="ttl"><a href="#/novels/series/${encodeURIComponent(id)}" dir="auto">${esc(n.title)}</a><small>${t('chapter')} ${esc(c.order)}</small></div><span class="sp"></span><div class="dd nv-paper" id="nv-paper"><button class="dd-btn" aria-label="${t('rdDisplay')}"><span class="lbl">${t('paper_'+paper)}</span>${ICON.caretDown}</button><div class="dd-menu" id="nv-paper-menu"></div></div></header>
    <article class="nv-text" lang="ar" dir="auto"><h1>${t('chapter')} ${esc(c.order)} — ${esc(c.title)}</h1>${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</article><footer class="rd-bar nv-reader-foot"><label class="nv-size-label" for="nv-size">${t('rdSize')}<input id="nv-size" type="range" min="16" max="36" value="${size}"></label><span class="rd-sep"></span>${near('prev')?`<a class="btn ghost small" href="${esc(nvReadHash(id,near('prev')))}">${t('prevCh')}</a>`:''}${near('next')?`<a class="btn red small" href="${esc(nvReadHash(id,near('next')))}">${t('nextCh')}</a>`:context ? `<span>${t('nvFinished')}</span>` : ''}</footer></div>`;
  $('#nv-size').oninput=e=>{ $('.nv-reader').style.setProperty('--nv-size',e.target.value+'px');store.prefs.nvSize=+e.target.value;persist('prefs'); };
  const drawPaper = () => { $('#nv-paper .lbl').textContent=t('paper_'+$('.nv-reader').dataset.paper); $('#nv-paper-menu').innerHTML=['black','dim','sepia','light'].map(k=>`<button class="dd-item ${$('.nv-reader').dataset.paper===k?'on':''}" data-paper="${k}" aria-pressed="${$('.nv-reader').dataset.paper===k}"><span class="ck">${ICON.check}</span>${t('paper_'+k)}</button>`).join(''); };
  drawPaper();
  $('#nv-paper .dd-btn').onclick=()=>{ const dd=$('#nv-paper'); dd.classList.contains('open') ? closeMenu(dd) : openMenu(dd); };
  $('#nv-paper-menu').onclick=e=>{ const v=e.target.closest('.dd-item')?.dataset.paper; if(!['black','dim','sepia','light'].includes(v))return; $('.nv-reader').dataset.paper=v;store.prefs.nvPaper=v;persist('prefs');drawPaper();closeMenu($('#nv-paper')); };

  let timer,controls;
  requestAnimationFrame(()=>{if(location.hash===hash){if(controls)controls.restore(progress);else scrollTo(0,progress*Math.max(0,document.documentElement.scrollHeight-innerHeight));}});
  const position=()=>controls?controls.progress():scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const save=()=>{if(location.hash!==hash)return;store.novels[id].progress=position();store.novels[id].at=Date.now();nvFinish(c,store.novels[id].progress);persist('novels');};
  const onScroll=()=>{if(location.hash!==hash)return;store.novels[id].progress=position();nvFinish(c,store.novels[id].progress);clearTimeout(timer);timer=setTimeout(save,250);};
  nvFinish(c,progress);addEventListener('scroll',onScroll,{passive:true});addEventListener('pagehide',save);
  addEventListener('hashchange',()=>{persist('novels');clearTimeout(timer);controls?.dispose();removeEventListener('scroll',onScroll);removeEventListener('pagehide',save);},{once:true});
  controls=NovelReader.mount({id,slug,c,n,context,hash,progress});
}
