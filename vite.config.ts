import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/**
 * Content-Security-Policy for production builds (web/PWA, Electron, Android WebView). Scripts only from
 * the app itself; no eval. Inline *style attributes* are needed by React/KaTeX. Network: same origin,
 * the local backend on 127.0.0.1/localhost, and https backends the user configures (AI proxy / sync).
 */
export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' http://127.0.0.1:* http://localhost:* https:",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-src 'none'",
].join('; ');
const cspPlugin = () => ({
  name: 'mql-csp',
  apply: 'build' as const,
  transformIndexHtml: (html: string) => html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
});

/** Gambling Math Lab build (--mode gamble): its own title, description, icons and manifest. */
const gambleHtml = () => ({
  name: 'mql-gamble-html',
  transformIndexHtml: (html: string) => html
    .replace('<title>Mnemonic Quant Lab</title>', '<title>Gambling Math Lab</title>')
    .replace(/<meta name="description" content="[^"]*" \/>/, '<meta name="description" content="Casino and poker mathematics from Bollman and Dittmar, with a probability course from scratch." />')
    .replace('./manifest.webmanifest', './gamble/manifest.webmanifest')
    .replace('./icon.svg', './gamble/icon.svg')
    .replace('./favicon.ico', './gamble/favicon.ico')
    .replace('./brand/icon-192.png', './gamble/icon-192.png')
    .replaceAll('#080A0D', '#131722'),
});

export default defineConfig(({ mode }) => ({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: mode === 'single' ? [react(), viteSingleFile()] : mode === 'gamble' ? [react(), cspPlugin(), gambleHtml()] : [react(), cspPlugin()],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', chunkSizeWarningLimit: 900 },
  server: { proxy: { '/api': 'http://localhost:8787' } },
  test: { globals: true, environment: 'node', include: ['tests/**/*.test.ts'] },
}));
