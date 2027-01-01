/**
 * Electron shell for Windows desktop. Loads the built web app from dist/ and starts the
 * same backend in-process (AI proxy + sync) on 127.0.0.1 so the API key stays in the
 * main process environment and never reaches the renderer.
 *
 * Hardening: contextIsolation + sandbox, no Node in the renderer, a one-purpose preload (the API key store), in-app navigation
 * locked to the bundled files, only http(s) links leave the app (in the system browser),
 * all permission requests denied except notifications, single instance, window bounds remembered.
 */
const { app, BrowserWindow, shell, session, ipcMain, safeStorage, clipboard, nativeImage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const APP_ROOT = path.join(__dirname, '..', 'dist');
const INDEX = path.join(APP_ROOT, 'index.html');
// Same shell for both apps; the product name (set by electron-builder) tells which one this is.
let pkgMeta = {};
try { pkgMeta = require('../package.json'); } catch { /* dev */ }
const IS_GAMBLE = pkgMeta.mqlApp === 'gamble' || ['Alea', 'Gambling Math Lab'].includes(app.getName());
// Renamed 1 Jan 2027 (Mnemonic Quant Lab → Synapse, Gambling Math Lab → Alea). Electron names the data folder after
// the product, so keep the old folder: progress, settings and the saved API key stay where they are.
app.setPath('userData', path.join(app.getPath('appData'), IS_GAMBLE ? 'Gambling Math Lab' : 'Mnemonic Quant Lab'));

let serverStarted = false;
async function startBackend() {
  if (serverStarted || !process.env.ANTHROPIC_API_KEY) return;
  const { createServer } = await import(path.join(__dirname, '..', 'server', 'ai-proxy.mjs'));
  createServer().listen(Number(process.env.PORT || 8787), '127.0.0.1');
  serverStarted = true;
}

// ---- the user's API key: encrypted by the OS (DPAPI on Windows), never in page storage ----------
const keyFile = () => path.join(app.getPath('userData'), 'ai-key.bin');
ipcMain.on('mql-secure', (e, op, value) => {
  try {
    const ok = safeStorage.isEncryptionAvailable();
    if (op === 'available') { e.returnValue = ok; return; }
    if (!ok) { e.returnValue = op === 'get' ? '' : false; return; }
    if (op === 'get') { e.returnValue = fs.existsSync(keyFile()) ? safeStorage.decryptString(fs.readFileSync(keyFile())) : ''; return; }
    if (op === 'set') {
      const v = String(value || '').trim();
      if (v) fs.writeFileSync(keyFile(), safeStorage.encryptString(v), { mode: 0o600 }); else if (fs.existsSync(keyFile())) fs.rmSync(keyFile());
      e.returnValue = true; return;
    }
    if (op === 'remove') { if (fs.existsSync(keyFile())) fs.rmSync(keyFile()); e.returnValue = true; return; }
    e.returnValue = null;
  } catch { e.returnValue = op === 'get' ? '' : false; }
});

// ---- window state --------------------------------------------------------------------------
const stateFile = () => path.join(app.getPath('userData'), 'window-state.json');
function loadBounds() {
  try {
    const b = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    if ([b.width, b.height].every((n) => Number.isFinite(n) && n >= 380 && n <= 10000)) return b;
  } catch { /* first run or unreadable: use defaults */ }
  return { width: 1440, height: 920 };
}
function saveBounds(win) {
  try {
    const b = win.getNormalBounds();
    fs.writeFileSync(stateFile(), JSON.stringify({ ...b, maximized: win.isMaximized() }));
  } catch { /* non-fatal */ }
}

const isExternalHttp = (url) => { try { const u = new URL(url); return u.protocol === 'https:' || u.protocol === 'http:'; } catch { return false; } };
const fold = (p) => { const n = path.normalize(p).replace(/^[\\/](?=[A-Za-z]:)/, ''); return process.platform === 'win32' ? n.toLowerCase() : n; };
const isAppFile = (url) => { try { const u = new URL(url); return u.protocol === 'file:' && fold(decodeURIComponent(u.pathname)).startsWith(fold(APP_ROOT)); } catch { return false; } };

function createWindow() {
  const b = loadBounds();
  const win = new BrowserWindow({
    width: b.width,
    height: b.height,
    ...(Number.isFinite(b.x) && Number.isFinite(b.y) ? { x: b.x, y: b.y } : {}),
    minWidth: 380,
    backgroundColor: IS_GAMBLE ? '#131722' : '#121417',
    title: IS_GAMBLE ? 'Alea' : 'Synapse',
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, allowRunningInsecureContent: false, spellcheck: false },
  });
  if (b.maximized) win.maximize();
  win.loadFile(INDEX);
  // New windows: never inside the app. http(s) goes to the system browser; everything else is dropped.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalHttp(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // In-window navigation: only the bundled files (hash routing never triggers this).
  win.webContents.on('will-navigate', (e, url) => {
    if (isAppFile(url)) return;
    e.preventDefault();
    if (isExternalHttp(url)) shell.openExternal(url);
  });
  win.webContents.on('will-attach-webview', (e) => e.preventDefault());
  win.on('close', () => saveBounds(win));
  return win;
}


// ---- one bilingual app: carry progress over from the former TR / EN Windows editions ----------
// The app keeps its state in Chromium storage under userData, which Electron names after the
// product. The old editions were "Mnemonic Quant Lab TR" / "… EN"; on the first start of the
// bilingual app, copy the most recently used edition's storage so no progress is lost.
function migrateEditionData() {
  try {
    const target = app.getPath('userData');
    if (fs.existsSync(path.join(target, 'Local Storage'))) return; // already has data
    const appData = app.getPath('appData');
    const lastUsed = (dir) => {
      try { return fs.statSync(path.join(dir, 'Local Storage', 'leveldb')).mtimeMs; } catch { return -1; }
    };
    // Gambling Math Lab: start from the main app's storage so gambling-book and course progress carry over.
    const src = (IS_GAMBLE ? ['Mnemonic Quant Lab', 'Mnemonic Quant Lab TR', 'Mnemonic Quant Lab EN'] : ['Mnemonic Quant Lab TR', 'Mnemonic Quant Lab EN'])
      .map((n) => path.join(appData, n))
      .filter((d) => lastUsed(d) >= 0)
      .sort((a, b) => lastUsed(b) - lastUsed(a))[0];
    if (!src) return;
    fs.mkdirSync(target, { recursive: true });
    for (const sub of ['Local Storage', 'IndexedDB', 'window-state.json']) {
      const from = path.join(src, sub);
      if (fs.existsSync(from)) fs.cpSync(from, path.join(target, sub), { recursive: true });
    }
  } catch (e) {
    console.error('edition migration skipped:', e.message);
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const w = BrowserWindow.getAllWindows()[0];
    if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
  });
  migrateEditionData();
  // The AI assistant can call api.anthropic.com directly with the user's own key (typed on this device).
// The bundled page has a file:// origin; make sure the browser's CORS check accepts Anthropic's answer.
function allowAnthropicCors() {
  session.defaultSession.webRequest.onHeadersReceived({ urls: ['https://api.anthropic.com/*'] }, (d, cb) => {
    const h = {};
    for (const [k, v] of Object.entries(d.responseHeaders || {})) if (!/^access-control-allow-(origin|headers|methods)$/i.test(k)) h[k] = v;
    h['access-control-allow-origin'] = ['*'];
    h['access-control-allow-headers'] = ['*'];
    h['access-control-allow-methods'] = ['POST, OPTIONS'];
    cb({ responseHeaders: h, statusLine: d.method === 'OPTIONS' ? 'HTTP/1.1 204 No Content' : d.statusLine });
  });
}

app.whenReady().then(async () => {
    session.defaultSession.setPermissionRequestHandler((_wc, permission, cb) => cb(permission === 'notifications'));
    session.defaultSession.setPermissionCheckHandler((_wc, permission) => permission === 'notifications');
    allowAnthropicCors();
    await startBackend().catch((e) => console.error('backend failed', e.message));
    createWindow();
    app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow());
  });
  app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());
}

// ---- clipboard for "Copy for OneNote" (26 Dec 2026): raw HTML with MathML equations + plain text, written by the
// main process so nothing is sanitised away (OneNote / Word turn the MathML into native, editable equations).
async function clipWrite({ text, html, png }) {
  if (typeof clipboard.writeImage !== 'function') { // Electron 45+: async write([ClipboardItem])
    const { ClipboardItem } = require('electron');
    const rec = {};
    if (text != null) rec['text/plain'] = String(text);
    if (html != null) rec['text/html'] = String(html);
    if (png) rec['image/png'] = new Blob([png], { type: 'image/png' });
    await clipboard.write([new ClipboardItem(rec)]);
  } else {
    const data = {};
    if (text != null) data.text = String(text);
    if (html != null) data.html = String(html);
    if (png) data.image = nativeImage.createFromBuffer(png);
    clipboard.write(data);
  }
}
ipcMain.handle('mql-copy-rich', async (_e, html, text) => { await clipWrite({ html, text }); return true; });
ipcMain.handle('mql-copy-text', async (_e, text) => { clipboard.writeText(String(text ?? '')); return true; });
ipcMain.handle('mql-capture-rect', async (e, r) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  if (!win) return '';
  const rect = { x: Math.max(0, Math.round(r.x)), y: Math.max(0, Math.round(r.y)), width: Math.max(1, Math.round(r.width)), height: Math.max(1, Math.round(r.height)) };
  const img = await win.webContents.capturePage(rect);
  return img.toDataURL();
});
ipcMain.handle('mql-copy-image', async (_e, dataURL) => { await clipWrite({ png: nativeImage.createFromDataURL(String(dataURL)).toPNG() }); return true; });
