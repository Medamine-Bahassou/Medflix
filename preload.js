const { contextBridge, ipcRenderer } = require('electron');

let playerKey = '';
const playerView = () => document.querySelector('.player > webview.mplayer');
ipcRenderer.on('player:show', () => {
  const wv = playerView();
  if (wv) { wv.style.opacity = ''; wv.style.pointerEvents = ''; }
});

contextBridge.exposeInMainWorld('api', {
  fetch: (url, form, asPlayer, background = false) => ipcRenderer.invoke('fetch', url, form, background),
  get: key => ipcRenderer.invoke('db:get', key),
  awSources: (title, alt, ep) => ipcRenderer.invoke('aw-sources', title, alt, ep),
  sources: epPath => ipcRenderer.invoke('sources', epPath),
  mirrors: url => ipcRenderer.invoke('mirrors', url),
  downloadLinks: epPath => ipcRenderer.invoke('download-links', epPath),
  download: (id, token, name, labels) => ipcRenderer.invoke('download', id, token, name, labels),
  downloadPages: (id, urls, folder, labels) => ipcRenderer.invoke('download-pages', id, urls, folder, labels),
  openDownloadPage: token => ipcRenderer.invoke('download-open', token),
  downloadCancel: id => ipcRenderer.send('download:cancel', id),
  downloadDelete: file => ipcRenderer.invoke('download:delete', file),
  onDownload: fn => ipcRenderer.on('download:progress', (_, p) => fn(p)),
  imgSrc: url => 'medimg://i/?u=' + encodeURIComponent(url), // disk-cached copy (main.js)
  fileSrc: file => 'file://' + file.split('/').map(encodeURIComponent).join('/'),
  stream: token => ipcRenderer.invoke('stream', token),
  unwrap: (url, opt) => ipcRenderer.invoke('unwrap', url, opt),
  raceBuiltIn: candidates => ipcRenderer.invoke('race-built-in', candidates),
  player: (url, b, referrer, native = false, meta = {}) => {
    let wv = playerView();
    if (!url) { playerKey = ''; wv?.remove(); ipcRenderer.send('player', null); return; }
    if (!url.startsWith('https://')) return;
    const host = document.querySelector('.player');
    if (!host) return;
    const key = `${!!native}:${url}`;
    if (!wv) {
      wv = document.createElement('webview');
      wv.className = 'mplayer';
      wv.style.opacity = '0';
      wv.style.pointerEvents = 'none';
      host.append(wv);
      wv.setAttribute('src', 'about:blank');
    }
    Object.assign(wv.style, { left: b.x + 'px', top: b.y + 'px', width: b.width + 'px', height: b.height + 'px' });
    if (playerKey !== key) {
      playerKey = key;
      wv.style.opacity = '0';
      wv.style.pointerEvents = 'none';
      ipcRenderer.send('player', url, referrer, !!native, meta);
    }
  },
  playerVisible: () => {}, // the <webview> sits under the menus in the DOM, so video stays live while menus are open
  playerSnapshot: async () => '',
  playerTime: () => ipcRenderer.invoke('player:time'),
  playerHealth: () => ipcRenderer.invoke('player:health'),
  playerSeek: at => ipcRenderer.send('player:seek', at),
  onPlayerBack: fn => ipcRenderer.on('player:back', fn),
  onPlayerNav: fn => ipcRenderer.on('player:nav', (_, dir) => fn(dir)),
  openExternal: url => ipcRenderer.send('open-external', url),
  titleBar: color => ipcRenderer.send('titlebar', color),
  set: (key, value) => ipcRenderer.invoke('db:set', key, value),
  feedback: fields => ipcRenderer.invoke('feedback', fields),
});
