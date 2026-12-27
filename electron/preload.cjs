/**
 * The only bridge the page gets: store / read / remove the user's Anthropic key through the main process,
 * which encrypts it with the operating system (Electron safeStorage → Windows DPAPI).
 * Since 26 Dec 2026 also: write HTML + text to the system clipboard ("Copy for OneNote"), because the page's own
 * clipboard API cleans HTML and drops the MathML equations OneNote needs.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mqlSecure', {
  available: () => ipcRenderer.sendSync('mql-secure', 'available') === true,
  get: () => String(ipcRenderer.sendSync('mql-secure', 'get') || ''),
  set: (v) => ipcRenderer.sendSync('mql-secure', 'set', String(v ?? '')) === true,
  remove: () => { ipcRenderer.sendSync('mql-secure', 'remove'); },
});

contextBridge.exposeInMainWorld('mqlClip', {
  copyRich: (html, text) => ipcRenderer.invoke('mql-copy-rich', String(html ?? ''), String(text ?? '')),
  copyText: (text) => ipcRenderer.invoke('mql-copy-text', String(text ?? '')),
  copyImage: (dataURL) => ipcRenderer.invoke('mql-copy-image', String(dataURL ?? '')),
});
