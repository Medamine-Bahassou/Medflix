const { contextBridge, ipcRenderer } = require('electron');

if (location.protocol === 'file:') {
  contextBridge.exposeInMainWorld('medPlayer', {
    back: () => ipcRenderer.send('player:back-req'),
    nav: dir => ipcRenderer.send('player:nav-req', dir),
    fallback: () => ipcRenderer.send('player:fallback'),
  });
}
