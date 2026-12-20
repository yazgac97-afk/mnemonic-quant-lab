/**
 * The only bridge the page gets: store / read / remove the user's Anthropic key through the main process,
 * which encrypts it with the operating system (Electron safeStorage → Windows DPAPI). Nothing else is exposed.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mqlSecure', {
  available: () => ipcRenderer.sendSync('mql-secure', 'available') === true,
  get: () => String(ipcRenderer.sendSync('mql-secure', 'get') || ''),
  set: (v) => ipcRenderer.sendSync('mql-secure', 'set', String(v ?? '')) === true,
  remove: () => { ipcRenderer.sendSync('mql-secure', 'remove'); },
});
