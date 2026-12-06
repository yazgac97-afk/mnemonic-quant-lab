// Offline-first service worker.
//  - App shell & assets: cache-first, refreshed in the background.
//  - Higgsfield portrait images (CDN): cache-first, opaque responses allowed, so Names & Faces works offline after first load.
//  - /api/*: never cached.
const CACHE = 'mql-v4';
const IMG_CACHE = 'mql-portraits-v1';
const FLAG = './__mql_update_ready__';
const PORTRAIT_HOST = 'd8j0ntlcm91z4.cloudfront.net';
// Inside the Android app (Capacitor serves the bundled files from https://localhost) a service worker only
// gets in the way: after an APK update it served the previous build's index.html, whose scripts no longer
// exist, so the app opened to a blank screen. In that environment this worker removes itself, deletes every
// cache it ever made and reloads the open page so it comes straight from the installed APK.
const NATIVE_APP = self.location.protocol === 'https:' && self.location.hostname === 'localhost';
if (NATIVE_APP) {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', (e) => e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.registration.unregister();
    const cs = await self.clients.matchAll({ type: 'window' });
    cs.forEach((c) => c.navigate(c.url).catch(() => {}));
  })()));
} else {
self.addEventListener('install', () => self.skipWaiting());
// On activation drop old caches; pages that were controlled by the previous worker are reloaded so they
// pick up the new release instead of a page whose scripts no longer exist. A first install reloads nothing.
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const ks = await caches.keys();
  await Promise.all(ks.filter((k) => k !== CACHE && k !== IMG_CACHE).map((k) => caches.delete(k)));
  const controlled = await self.clients.matchAll({ type: 'window' });
  await self.clients.claim();
  controlled.forEach((c) => c.navigate(c.url).catch(() => {}));
})()));
// A page that mounted after the broadcast asks whether a downloaded update is waiting.
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'mql-update-query') return;
  e.waitUntil(caches.open(CACHE).then((c) => c.match(FLAG)).then((hit) => { if (hit && e.source) e.source.postMessage({ type: 'mql-update-available' }); }));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname === PORTRAIT_HOST) {
    e.respondWith(caches.open(IMG_CACHE).then(async (c) => {
      const hit = await c.match(e.request, { ignoreVary: true });
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
      return res;
    }));
    return;
  }
  if (url.pathname.startsWith('/api/') || url.origin !== location.origin) return;
  // App shell: serve the cached page instantly, refresh it in the background, and tell open pages when
  // the refreshed shell differs (a new release) so they can offer a reload. Nothing reloads on its own.
  // Pages: network first (so a new release is used immediately and its scripts always match), cached copy
  // only when offline or the network is slower than 4 seconds.
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const key = './index.html';
      const net = fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then(async (res) => {
        if (res.ok) await c.put(key, res.clone());
        return res;
      });
      const timeout = new Promise((r) => setTimeout(() => r(null), 4000));
      try {
        const first = await Promise.race([net, timeout]);
        if (first) return first;
      } catch { /* offline */ }
      const hit = await c.match(key);
      return hit || net;
    }));
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request).then((res) => {
        if (res.ok) caches.open(CACHE).then((c) => c.put(e.request, res.clone()));
        return res;
      }).catch(() => hit || Response.error());
      return hit || net;
    })
  );
});
}
