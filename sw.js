// ETS CS 트래커 - Service Worker
// 전략: network-first (항상 서버 최신 우선, 오프라인일 때만 캐시 폴백)
const CACHE_NAME = 'ets-cs-v1';

self.addEventListener('install', (e) => { self.skipWaiting(); });

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const fresh = await fetch(req, { cache: 'no-store' });
      try { const cache = await caches.open(CACHE_NAME); cache.put(req, fresh.clone()); } catch (_) {}
      return fresh;
    } catch (err) {
      const cached = await caches.match(req);
      if (cached) return cached;
      const fallback = await caches.match('index.html');
      if (fallback) return fallback;
      throw err;
    }
  })());
});
