/**
 * Electron shell for Windows desktop. Loads the built web app from dist/ and starts the
 * same backend in-process (AI proxy + sync) on 127.0.0.1 so the API key stays in the
 * main process environment and never reaches the renderer.
 */
const { app, BrowserWindow, shell } = require('electron');
const path = require('node:path');

let serverStarted = false;
async function startBackend() {
  if (serverStarted || !process.env.ANTHROPIC_API_KEY) return;
  const { createServer } = await import(path.join(__dirname, '..', 'server', 'ai-proxy.mjs'));
  createServer().listen(Number(process.env.PORT || 8787), '127.0.0.1');
  serverStarted = true;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 380,
    backgroundColor: '#121417',
    title: 'Mnemonic Quant Lab',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(async () => {
  await startBackend().catch((e) => console.error('backend failed', e.message));
  createWindow();
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow());
});
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());
