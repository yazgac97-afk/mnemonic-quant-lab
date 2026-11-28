# Security review — Mnemonic Quant Lab 2.0

Scope: web/PWA build, Electron (Windows), Capacitor (Android), local backend (`server/ai-proxy.mjs`).

## Secrets
- The Anthropic API key is read only by the backend from its environment (`ANTHROPIC_API_KEY`). The
  frontend never receives it; the AI settings field rejects input that looks like an API key.
  Covered by `tests/server.test.ts` ("never asks the client for a key").
- Sync: the token never leaves the device. The server sees `SHA-256("mql-auth:" + token)` as an
  identifier and an AES-GCM ciphertext (key from PBKDF2, 200 000 iterations). Covered by `tests/sync.test.ts`.

## Code execution
- No `eval`, no `new Function` in the source or the production bundle (checked by grep on `dist`).
  Formulas use a hand-written parser. Imports (backup JSON, palace JSON, Major/PAO CSV) are parsed with
  `JSON.parse` or a small CSV reader followed by explicit shape checks.

## Web / PWA
- Production builds carry a Content-Security-Policy: `script-src 'self'` (no inline script, no eval),
  `object-src 'none'`, `frame-src 'none'`, `form-action 'none'`, `base-uri 'self'`; network limited to the
  app origin, the local backend on 127.0.0.1/localhost, and https backends the user configures.
  `style-src` allows inline styles because React style attributes and KaTeX need them.
- Service worker never caches `/api/*`; it only caches the app shell, its assets and the portrait images.

## Electron
- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, no preload script, `webSecurity` on.
- Navigation inside the window is restricted to the bundled files; only `http(s)` links are handed to
  the system browser; other schemes are dropped; `<webview>` is blocked.
- All permission requests are denied except notifications. Single-instance lock. The backend listens
  on 127.0.0.1 only and CORS reflects only local origins.

## Android
- `usesCleartextTraffic="false"`, `allowMixedContent: false`, `webContentsDebuggingEnabled: false`.
- Only the `INTERNET` permission is requested. The FileProvider is not exported.
- CSP and the Capacitor bridge: Capacitor's `JSInjector` inserts its bridge as an inline `<script>`
  directly after `<head>` when serving `index.html` (checked in
  `node_modules/@capacitor/android/.../JSInjector.java`). The build places the CSP `<meta>` after that point,
  and a meta-delivered CSP only governs content parsed after it, so the bridge is not blocked.
  This was reasoned from the source and the built APK, not observed on a device.

## Known risks (not fixed — decisions for the owner)
1. **Signing key in the private repository.** `android/app/mql-sideload.keystore` with default passwords
   lets anyone with repo access sign updates that install over yours. Before any public or Play Store
   distribution, move to a secret key via the `MQL_*` environment variables (already supported).
2. **Android `allowBackup="true"`.** Progress and the sync token inside WebView storage can be included
   in the user's own Android backup. Kept so progress survives a phone change; set to `false` if that
   trade-off is not wanted.
3. **Windows EXE is unsigned** (no code-signing certificate), so SmartScreen will warn.
4. **Remote portrait images** are loaded from the Higgsfield CDN (allowed by `img-src https:`); they are
   cached offline by the service worker after the first load.
