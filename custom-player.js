/* Modern custom player enhancement layer for native <video> + Plyr frames (Web & Desktop).
   Adds double-tap cumulative ±10s skip, press-and-hold 2x speed, touch brightness/volume swipe,
   screen lock, Fit/Fill aspect-ratio toggle, full keyboard shortcuts, Skip Intro pill, and Auto-Next countdown. */
(function(root) {
  const PLYR = 'vendor/plyr-3.8.5';
  const headHtml = () => `<link rel="stylesheet" href="${PLYR}.css"><script src="${PLYR}.js"></script><style>
    :root{--plyr-color-main:#e50914;--plyr-font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",system-ui,sans-serif;--plyr-control-radius:8px;--plyr-menu-background:rgba(28,28,32,.95);--plyr-menu-color:#e5e5ea;--plyr-menu-radius:12px;--plyr-menu-shadow:0 16px 40px rgba(0,0,0,.8)}
    html,body{height:100%;margin:0;overflow:hidden;background:#000;user-select:none;-webkit-user-select:none;touch-action:manipulation}
    .plyr{height:100%;background:#000}
    .plyr video{object-fit:contain;transition:object-fit .15s}
    .plyr.cp-fill video{object-fit:cover}
    .plyr--video .plyr__controls{padding:36px 18px 14px;background:linear-gradient(180deg,transparent 0%,rgba(0,0,0,.55) 48%,rgba(0,0,0,.9) 100%);gap:6px}
    .plyr--video .plyr__control{border-radius:999px;transition:background-color .15s,transform .12s}
    .plyr--video .plyr__control:hover{background:rgba(255,255,255,.16)}
    .plyr--video .plyr__control--overlaid{background:rgba(24,24,28,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);padding:18px;box-shadow:0 10px 30px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.16)}
    .plyr--video .plyr__control--overlaid:hover{background:#fff;color:#000}
    .plyr__progress input[type=range]{cursor:pointer}
    .plyr__time{font-variant-numeric:tabular-nums;font-size:12.5px;font-weight:500}
    .plyr__menu__container{backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,.09)}
    .plyr--loading::after{content:"";position:absolute;z-index:2;top:50%;left:50%;width:44px;height:44px;margin:-22px;border:3px solid #fff3;border-top-color:#e50914;border-radius:50%;animation:cp-s .7s linear infinite;pointer-events:none}
    @keyframes cp-s{to{transform:rotate(360deg)}}
    .plyr--loading .plyr__control--overlaid{display:none}
    /* Brightness dim layer */
    .cp-dim{position:absolute;inset:0;z-index:2;background:#000;opacity:0;pointer-events:none;transition:opacity .08s}
    /* Top-right quick tools (Fit/Fill + Lock) */
    .cp-top{position:absolute;z-index:5;top:14px;right:14px;display:flex;gap:8px;opacity:1;transition:opacity .2s}
    .plyr--hide-controls .cp-top{opacity:0;pointer-events:none}
    .cp-btn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border:0;border-radius:999px;background:rgba(22,22,26,.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 4px 14px rgba(0,0,0,.45);color:#f5f5f5;font:600 12px/1 var(--plyr-font-family);cursor:pointer;transition:background-color .15s,transform .12s}
    .cp-btn:hover{background:rgba(42,42,48,.92)}
    .cp-btn:active{transform:scale(.96)}
    .cp-btn svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    /* Locked screen state */
    .cp-locked .plyr__controls,.cp-locked .cp-top,.cp-locked .plyr__control--overlaid{opacity:0!important;pointer-events:none!important}
    .cp-unlock{position:absolute;z-index:8;top:16px;right:16px;display:none}
    .cp-locked .cp-unlock{display:inline-flex}
    /* Double-tap skip zones & ripple feedback */
    .cp-seek{position:absolute;z-index:4;top:0;bottom:64px;width:36%;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;transition:opacity .22s}
    .cp-seek.l{left:0;border-radius:0 50% 50% 0;background:radial-gradient(circle at 20% 50%,rgba(255,255,255,.18),transparent 72%)}
    .cp-seek.r{right:0;border-radius:50% 0 0 50%;background:radial-gradient(circle at 80% 50%,rgba(255,255,255,.18),transparent 72%)}
    .cp-seek.on{opacity:1}
    .cp-seek span{padding:8px 16px;border-radius:999px;background:rgba(16,16,20,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;font:700 15px/1 var(--plyr-font-family);font-variant-numeric:tabular-nums;box-shadow:0 6px 20px rgba(0,0,0,.5)}
    /* Top-center transient HUD pill (2x speed, volume, brightness, aspect, keyboard seek) */
    .cp-hud{position:absolute;z-index:6;top:18px;left:50%;transform:translate(-50%,-6px);padding:7px 14px;border-radius:999px;background:rgba(22,22,26,.88);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 8px 24px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.14);color:#fff;font:600 13px/1.1 var(--plyr-font-family);font-variant-numeric:tabular-nums;pointer-events:none;opacity:0;transition:opacity .16s,transform .16s}
    .cp-hud.on{opacity:1;transform:translate(-50%,0)}
    /* Skip intro tactile white pill */
    .skip-intro{position:absolute;z-index:5;right:18px;bottom:76px;padding:10px 20px;border:0;border-radius:999px;background:#fff;color:#000;font:700 13.5px/1 var(--plyr-font-family);cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.6);transition:transform .14s,background-color .14s}
    .skip-intro:hover{background:#e5e5e5}
    .skip-intro:active{transform:scale(.96)}
    .skip-intro[hidden]{display:none}
    /* Auto-next episode floating card */
    .cp-next{position:absolute;z-index:6;right:18px;bottom:76px;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;border-radius:14px;background:rgba(24,24,28,.92);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:0 16px 40px rgba(0,0,0,.78),inset 0 1px 0 rgba(255,255,255,.12),0 0 0 1px rgba(255,255,255,.07);color:#fff;font:500 13px/1.3 var(--plyr-font-family)}
    .cp-next[hidden]{display:none}
    .cp-next b{display:block;font-size:13.5px;font-weight:700}
    .cp-next small{color:#a1a1aa;font-size:11.5px;font-variant-numeric:tabular-nums}
    .cp-next .go{height:34px;padding:0 16px;border:0;border-radius:999px;background:#fff;color:#000;font:700 12.5px/1 var(--plyr-font-family);cursor:pointer}
    .cp-next .go:hover{background:#e5e5e5}
    .cp-next .no{width:30px;height:30px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#d4d4d8;font-size:15px;cursor:pointer;display:grid;place-items:center}
    .cp-next .no:hover{background:rgba(255,255,255,.18);color:#fff}
    /* Timeline hover thumbnail preview (YouTube-style) */
    .plyr__progress .plyr__tooltip{display:none!important}
    .cp-preview{position:absolute;z-index:7;left:0;bottom:58px;display:flex;flex-direction:column;align-items:center;pointer-events:none;opacity:0;transform:translateY(4px) scale(.97);transition:opacity .12s,transform .12s}
    .cp-preview.on{opacity:1;transform:none}
    .cp-pv-frame{position:relative;width:168px;height:95px;margin-bottom:6px;border-radius:10px;overflow:hidden;background:#111;border:1px solid rgba(255,255,255,.18);box-shadow:0 12px 32px rgba(0,0,0,.78)}
    .cp-pv-frame[hidden]{display:none}
    .cp-pv-frame::before{content:"";position:absolute;inset:0;background:linear-gradient(110deg,#18181c 25%,#26262c 50%,#18181c 75%);background-size:200% 100%;animation:cp-sh 1.1s linear infinite;transition:opacity .15s}
    .cp-preview.has-frame .cp-pv-frame::before{opacity:0;animation:none}
    @keyframes cp-sh{to{background-position:-200% 0}}
    .cp-pv-v,.cp-pv-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .12s}
    .cp-preview.has-frame .cp-pv-v{opacity:1}
    .cp-preview.from-cache .cp-pv-v{opacity:0}
    .cp-preview.from-cache .cp-pv-img{opacity:1}
    .cp-pv-time{padding:3px 9px;border-radius:999px;background:rgba(16,16,20,.88);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.1);box-shadow:0 4px 14px rgba(0,0,0,.55);color:#fff;font:700 12px/1.2 var(--plyr-font-family);font-variant-numeric:tabular-nums;white-space:nowrap}
    .cp-locked .cp-preview{opacity:0!important}
    @media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
  </style>`;

  const L = ar => ar
    ? { speed2x: 'سرعة ×2', fit: 'ملائم', fill: 'ملء الشاشة', lock: 'قفل', unlock: 'إلغاء القفل', vol: 'الصوت', bright: 'السطوع', next: 'الحلقة التالية', playNow: 'تشغيل', inSec: n => `خلال ${n} ث` }
    : { speed2x: '2× Speed', fit: 'Fit', fill: 'Fill', lock: 'Lock', unlock: 'Unlock', vol: 'Volume', bright: 'Brightness', next: 'Next episode', playNow: 'Play now', inSec: n => `in ${n}s` };

  function enhance(f, v, opts = {}) {
    const d = f?.contentDocument || f?.document || document, w = f?.contentWindow || f || window;
    if (!d || !v || d.querySelector('.cp-hud')) return;
    const host = d.querySelector('.plyr') || d.body;
    const tx = L(opts.lang === 'ar');

    const mk = (tag, cls, html = '') => { const el = d.createElement(tag); el.className = cls; el.innerHTML = html; return el; };
    const dim = mk('div', 'cp-dim');
    const seekL = mk('div', 'cp-seek l', '<span>« 10s</span>');
    const seekR = mk('div', 'cp-seek r', '<span>10s »</span>');
    const hud = mk('div', 'cp-hud');
    const top = mk('div', 'cp-top');
    const fitBtn = mk('button', 'cp-btn', `<svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg><span>${tx.fill}</span>`);
    fitBtn.type = 'button';
    const lockBtn = mk('button', 'cp-btn', `<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>${tx.lock}</span>`);
    lockBtn.type = 'button';
    const unlockBtn = mk('button', 'cp-btn cp-unlock', `<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/></svg><span>${tx.unlock}</span>`);
    unlockBtn.type = 'button';
    top.append(fitBtn, lockBtn);
    host.append(dim, seekL, seekR, hud, top, unlockBtn);

    let hudT;
    const showHud = (msg, sticky = false) => {
      hud.textContent = msg;
      hud.classList.add('on');
      clearTimeout(hudT);
      if (!sticky) hudT = setTimeout(() => hud.classList.remove('on'), 950);
    };
    const hideHud = () => { clearTimeout(hudT); hud.classList.remove('on'); };

    // Fit / Fill aspect ratio toggle
    let filled = false;
    const toggleFit = () => {
      filled = !filled;
      host.classList.toggle('cp-fill', filled);
      fitBtn.querySelector('span').textContent = filled ? tx.fit : tx.fill;
      showHud(filled ? tx.fill : tx.fit);
    };
    fitBtn.onclick = e => { e.stopPropagation(); toggleFit(); };

    // Screen lock toggle
    let locked = false;
    const setLock = on => {
      locked = on;
      host.classList.toggle('cp-locked', on);
      showHud(on ? tx.lock : tx.unlock);
    };
    lockBtn.onclick = e => { e.stopPropagation(); setLock(true); };
    unlockBtn.onclick = e => { e.stopPropagation(); setLock(false); };

    // Cumulative seek helper (double-tap or J/L)
    let acc = 0, accDir = 0, accT;
    const seekBy = (sec, visual = true) => {
      if (!isFinite(v.duration) && sec > 0) return;
      const to = Math.max(0, Math.min(isFinite(v.duration) ? v.duration : Infinity, v.currentTime + sec));
      v.currentTime = to;
      if (!visual) return;
      const dir = sec < 0 ? -1 : 1;
      acc = accDir === dir ? acc + Math.abs(sec) : Math.abs(sec);
      accDir = dir;
      const el = dir < 0 ? seekL : seekR, other = dir < 0 ? seekR : seekL;
      other.classList.remove('on');
      el.firstChild.textContent = dir < 0 ? `« ${acc}s` : `${acc}s »`;
      el.classList.add('on');
      clearTimeout(accT);
      accT = setTimeout(() => { el.classList.remove('on'); acc = 0; accDir = 0; }, 750);
    };

    // Double-tap / double-click seek + press-and-hold 2x speed + touch brightness/volume swipe
    const surface = d.querySelector('.plyr__video-wrapper') || host;
    let holdT = null, holding = false, prevRate = 1;
    let lastTap = 0, lastSide = 0, singleT = null;
    let swipe = null, brightness = 1;
    const inControls = t => !!t?.closest?.('.plyr__controls, .cp-top, .cp-unlock, .skip-intro, .cp-next, button, input');

    const startHold = () => {
      clearTimeout(holdT);
      holdT = setTimeout(() => {
        if (locked || v.paused) return;
        holding = true;
        prevRate = v.playbackRate || 1;
        v.playbackRate = 2;
        showHud(tx.speed2x, true);
      }, 360);
    };
    const endHold = () => {
      clearTimeout(holdT); holdT = null;
      if (!holding) return false;
      holding = false;
      v.playbackRate = prevRate;
      hideHud();
      return true;
    };

    surface.addEventListener('pointerdown', e => {
      if (inControls(e.target) || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (locked) { showHud(tx.lock); return; }
      startHold();
      if (e.pointerType === 'touch') {
        const rect = host.getBoundingClientRect();
        swipe = { x: e.clientX, y: e.clientY, side: (e.clientX - rect.left) / rect.width < .5 ? 'left' : 'right', moved: false, startVol: v.volume, startBright: brightness };
      }
    });
    surface.addEventListener('pointermove', e => {
      if (!swipe || locked) return;
      const dx = e.clientX - swipe.x, dy = swipe.y - e.clientY;
      if (!swipe.moved && Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        swipe.moved = true;
        clearTimeout(holdT);
      }
      if (!swipe.moved) return;
      const delta = dy / Math.max(180, host.clientHeight * .55);
      if (swipe.side === 'left') {
        brightness = Math.max(.15, Math.min(1, swipe.startBright + delta));
        dim.style.opacity = String((1 - brightness).toFixed(2));
        showHud(`${tx.bright} ${Math.round(brightness * 100)}%`);
      } else {
        v.muted = false;
        v.volume = Math.max(0, Math.min(1, swipe.startVol + delta));
        showHud(`${tx.vol} ${Math.round(v.volume * 100)}%`);
      }
    });
    const cancelGesture = () => { swipe = null; endHold(); };
    surface.addEventListener('pointercancel', cancelGesture);
    surface.addEventListener('pointerleave', () => { if (holding) endHold(); else clearTimeout(holdT); });
    surface.addEventListener('pointerup', e => {
      if (inControls(e.target) || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const wasSwipe = swipe?.moved;
      swipe = null;
      if (endHold() || wasSwipe || locked) { e.stopPropagation(); e.preventDefault(); return; }
      // Detect double-tap / double-click on left or right 36% zone
      const rect = host.getBoundingClientRect();
      const rel = (e.clientX - rect.left) / Math.max(1, rect.width);
      const side = rel < .36 ? -1 : rel > .64 ? 1 : 0;
      const now = Date.now();
      if (side && side === lastSide && now - lastTap < 330) {
        clearTimeout(singleT);
        lastTap = now;
        e.stopPropagation(); e.preventDefault();
        seekBy(side * 10);
      } else {
        lastTap = now; lastSide = side;
      }
    }, true);
    // Prevent native double-click fullscreen when double-clicking side seek zones
    surface.addEventListener('dblclick', e => {
      if (inControls(e.target) || locked) return;
      const rect = host.getBoundingClientRect(), rel = (e.clientX - rect.left) / Math.max(1, rect.width);
      if (rel < .36 || rel > .64) { e.stopPropagation(); e.preventDefault(); }
    }, true);

    // Keyboard shortcuts (Netflix / YouTube standard)
    const SPEEDS = [.5, .75, 1, 1.25, 1.5, 2];
    d.addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (['Escape', 'GoBack', 'BrowserBack'].includes(e.key) && !d.fullscreenElement) { opts.onBack?.(); return; }
      if (locked) return;
      const k = e.key.toLowerCase();
      if (k === 'j') { e.preventDefault(); seekBy(-10); }
      else if (k === 'l') { e.preventDefault(); seekBy(10); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); seekBy(-5); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); seekBy(5); }
      else if (k === 'k') { e.preventDefault(); v.paused ? v.play().catch(() => {}) : v.pause(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); v.muted = false; v.volume = Math.min(1, +(v.volume + .1).toFixed(2)); showHud(`${tx.vol} ${Math.round(v.volume * 100)}%`); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); v.volume = Math.max(0, +(v.volume - .1).toFixed(2)); showHud(`${tx.vol} ${Math.round(v.volume * 100)}%`); }
      else if (k === '>' || e.key === ']') {
        e.preventDefault();
        const i = Math.min(SPEEDS.length - 1, SPEEDS.findIndex(s => s > v.playbackRate + .01));
        v.playbackRate = i < 0 ? SPEEDS[SPEEDS.length - 1] : SPEEDS[i];
        showHud(`${v.playbackRate}×`);
      } else if (k === '<' || e.key === '[') {
        e.preventDefault();
        const prev = [...SPEEDS].reverse().find(s => s < v.playbackRate - .01) || SPEEDS[0];
        v.playbackRate = prev;
        showHud(`${v.playbackRate}×`);
      } else if (k === 'z') { e.preventDefault(); toggleFit(); }
      else if (k === 's') { const sb = d.querySelector('.skip-intro:not([hidden])'); if (sb) { e.preventDefault(); sb.click(); } }
      else if (k === 'n' && opts.hasNext?.()) { e.preventDefault(); opts.onNext?.(); }
      else if (k === 'p' && opts.hasPrev?.()) { e.preventDefault(); opts.onPrev?.(); }
      else if (/^[0-9]$/.test(e.key) && isFinite(v.duration)) {
        e.preventDefault();
        v.currentTime = v.duration * (Number(e.key) / 10);
        showHud(`${Number(e.key) * 10}%`);
      }
    });

    // Timeline hover thumbnail preview (YouTube-style synced frame scrub)
    const prog = host.querySelector('.plyr__progress');
    if (prog) {
      const pvBox = mk('div', 'cp-preview', '<div class="cp-pv-frame"><video class="cp-pv-v" muted playsinline preload="auto"></video><img class="cp-pv-img" alt=""></div><span class="cp-pv-time">00:00</span>');
      const pvFrame = pvBox.querySelector('.cp-pv-frame'), pvVid = pvBox.querySelector('.cp-pv-v'), pvImg = pvBox.querySelector('.cp-pv-img'), pvTime = pvBox.querySelector('.cp-pv-time');
      host.append(pvBox);
      const fmt = s => {
        s = Math.max(0, Math.floor(s || 0));
        const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
        const pad = n => String(n).padStart(2, '0');
        return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
      };
      const cache = new Map(), MAX_CACHE = 80;
      const cv = d.createElement('canvas'); cv.width = 168; cv.height = 95;
      const ctx = cv.getContext('2d');
      let pvSrc = '', pvHls = null, pvReady = false, pvFailed = false, canCache = true, pvStopped = false;
      let seeking = false, wantSec = null, wantBucket = -1, seekBucket = -1, seekTimer = null, hoverOn = false;

      const getSrc = () => opts.getSrc?.() || opts.src || v.currentSrc || v.src || '';
      const destroyPreview = () => {
        clearTimeout(seekTimer); seekTimer = null;
        try { pvHls?.destroy(); } catch {}
        pvHls = null;
        pvVid.removeAttribute('src');
        try { pvVid.load(); } catch {}
        pvSrc = ''; pvReady = false; pvStopped = false; seeking = false; wantSec = null; wantBucket = -1; seekBucket = -1;
        cache.clear();
      };
      const finishFrame = () => {
        seeking = false;
        if (pvFailed) return;
        pvBox.classList.add('has-frame');
        if (canCache && ctx && pvVid.videoWidth > 0 && seekBucket >= 0) {
          try {
            ctx.drawImage(pvVid, 0, 0, cv.width, cv.height);
            const url = cv.toDataURL('image/jpeg', .65);
            if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
            cache.set(seekBucket, url);
          } catch { canCache = false; }
        }
        if (hoverOn && wantSec != null && Math.abs(pvVid.currentTime - wantSec) > .5) {
          const next = wantSec, b = wantBucket; wantSec = null;
          doSeek(next, b);
        }
      };
      const initPreview = src => {
        if (!src || src === pvSrc) return;
        destroyPreview();
        pvSrc = src; pvFailed = false; canCache = true;
        pvFrame.hidden = false;
        pvBox.classList.remove('has-frame', 'from-cache');
        const isHls = /\.m3u8(\?|$)/i.test(src);
        if (isHls && w.Hls?.isSupported?.()) {
          pvHls = new w.Hls(w.JSON.parse(JSON.stringify({
            enableWorker: false, startLevel: 0,
            maxBufferLength: 1, maxMaxBufferLength: 2, maxBufferSize: 2 * 1000 * 1000,
          })));
          pvHls.on(w.Hls.Events.MANIFEST_PARSED, () => {
            pvHls.nextLevel = 0; pvHls.loadLevel = 0;
          });
          pvHls.on(w.Hls.Events.ERROR, (_, data) => {
            if (data?.fatal) { pvFailed = true; pvFrame.hidden = true; seeking = false; }
          });
          pvHls.loadSource(src);
          pvHls.attachMedia(pvVid);
        } else {
          pvVid.src = src;
        }
      };
      pvVid.addEventListener('loadedmetadata', () => {
        pvReady = true;
        if (hoverOn && wantSec != null) { const s = wantSec, b = wantBucket; wantSec = null; doSeek(s, b); }
        else if (!hoverOn && pvHls) { pvStopped = true; try { pvHls.stopLoad(); } catch {} }
      });
      pvVid.addEventListener('error', () => {
        if (!pvSrc) return;
        pvFailed = true; pvFrame.hidden = true; seeking = false;
      });
      const doSeek = (sec, bucket) => {
        if (!pvReady || pvFailed) return;
        const target = Math.max(.1, Math.min(Math.max(.1, v.duration - .2), sec));
        if (Math.abs(pvVid.currentTime - target) < .05 && pvVid.readyState >= 2) {
          pvBox.classList.remove('from-cache');
          pvBox.classList.add('has-frame');
          return;
        }
        seeking = true;
        seekBucket = bucket;
        pvBox.classList.remove('from-cache');
        if (pvHls && pvStopped) { pvStopped = false; try { pvHls.startLoad(target); } catch {} }
        try { pvVid.currentTime = target; } catch { seeking = false; }
      };
      pvVid.addEventListener('seeked', finishFrame);

      const showAt = clientX => {
        if (locked || !isFinite(v.duration) || v.duration <= 0) return;
        const hr = host.getBoundingClientRect(), pr = prog.getBoundingClientRect();
        if (!pr.width) return;
        const frac = Math.max(0, Math.min(1, (clientX - pr.left) / pr.width));
        const sec = frac * v.duration;
        hoverOn = true;
        pvTime.textContent = fmt(sec);
        const bw = pvFrame.hidden ? Math.max(56, pvBox.offsetWidth || 56) : 168;
        const x = Math.max(12, Math.min(hr.width - bw - 12, (clientX - hr.left) - bw / 2));
        pvBox.style.left = `${Math.round(x)}px`;
        pvBox.style.bottom = `${Math.max(46, Math.round(hr.bottom - pr.top + 12))}px`;
        pvBox.classList.add('on');

        const src = getSrc();
        if (!src) { pvFrame.hidden = true; return; }
        if (src !== pvSrc) initPreview(src);
        if (pvFailed) return;

        const step = v.duration > 3600 ? 5 : v.duration > 1200 ? 3 : 2;
        const bucket = Math.round(sec / step) * step;
        const cached = cache.get(bucket);
        if (cached) {
          pvImg.src = cached;
          pvBox.classList.add('has-frame', 'from-cache');
          clearTimeout(seekTimer);
          wantSec = null;
          return;
        }
        wantSec = bucket;
        wantBucket = bucket;
        if (seeking || !pvReady) return;
        clearTimeout(seekTimer);
        seekTimer = setTimeout(() => {
          if (!hoverOn || wantSec == null || seeking || !pvReady) return;
          const target = wantSec, b = wantBucket; wantSec = null;
          doSeek(target, b);
        }, 70);
      };
      const hidePreview = () => {
        hoverOn = false;
        wantSec = null;
        clearTimeout(seekTimer);
        pvBox.classList.remove('on');
        if (pvHls && pvReady) { pvStopped = true; try { pvHls.stopLoad(); } catch {} }
      };
      prog.addEventListener('pointermove', e => showAt(e.clientX));
      prog.addEventListener('pointerdown', e => showAt(e.clientX));
      prog.addEventListener('pointerleave', hidePreview);
      prog.addEventListener('pointercancel', hidePreview);
      prog.addEventListener('touchmove', e => { if (e.touches[0]) showAt(e.touches[0].clientX); }, { passive: true });
      prog.addEventListener('touchend', hidePreview, { passive: true });
      w.addEventListener('pagehide', destroyPreview);
    }

    // Auto-next episode countdown card
    if (opts.hasNext?.()) {
      const card = mk('div', 'cp-next', `<div><b>${tx.next}</b><small></small></div><button type="button" class="go">${tx.playNow}</button><button type="button" class="no" aria-label="Cancel">×</button>`);
      card.hidden = true;
      host.append(card);
      const sub = card.querySelector('small');
      let dismissed = false, endTimer = null;
      card.querySelector('.go').onclick = e => { e.stopPropagation(); clearInterval(endTimer); opts.onNext?.(); };
      card.querySelector('.no').onclick = e => { e.stopPropagation(); dismissed = true; clearInterval(endTimer); card.hidden = true; };
      v.addEventListener('timeupdate', () => {
        if (dismissed || !isFinite(v.duration) || v.duration < 60) return;
        const left = Math.ceil(v.duration - v.currentTime);
        if (left <= 12 && left > 0) { card.hidden = false; sub.textContent = tx.inSec(left); }
        else if (left > 14 && !card.hidden) card.hidden = true;
      });
      v.addEventListener('ended', () => {
        if (dismissed || !opts.hasNext?.()) return;
        let left = 5;
        card.hidden = false;
        sub.textContent = tx.inSec(left);
        clearInterval(endTimer);
        endTimer = setInterval(() => {
          if (--left <= 0) { clearInterval(endTimer); opts.onNext?.(); }
          else sub.textContent = tx.inSec(left);
        }, 1000);
      });
    }
  }

  root.CustomPlayer = { headHtml, enhance };
})(globalThis);
