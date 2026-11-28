// Offline-first service worker.
//  - App shell & assets: cache-first, refreshed in the background.
//  - Higgsfield portrait images (CDN): cache-first, opaque responses allowed, so Names & Faces works offline after first load.
//  - /api/*: never cached.
const CACHE = 'mql-v3';
const IMG_CACHE = 'mql-portraits-v1';
const FLAG = './__mql_update_ready__';
const PORTRAIT_HOST = 'd8j0ntlcm91z4.cloudfront.net';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== IMG_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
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
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const key = './index.html';
      const hit = await c.match(key);
      const old = hit ? await hit.clone().text() : null; // read now: `hit` is consumed once returned
      // revalidate with the server (conditional request) instead of trusting the HTTP cache
      const net = fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then(async (res) => {
        if (res.ok) {
          const fresh = await res.clone().text();
          await c.put(key, res.clone());
          if (old !== null && old !== fresh) {
            await c.put(FLAG, new Response('1'));
            const cs = await self.clients.matchAll({ type: 'window' });
            cs.forEach((cl) => cl.postMessage({ type: 'mql-update-available' }));
          } else if (old !== null) await c.delete(FLAG);
        }
        return res;
      }).catch(() => hit);
      if (hit) { e.waitUntil(net); return hit; }
      return net;
    }));
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request).then((res) => {
        if (res.ok) caches.open(CACHE).then((c) => c.put(e.request, res.clone()));
        return res;
      }).catch(() => hit || caches.match('./index.html'));
      return hit || net;
    })
  );
});
