const cacheName = 'sky-symphony-1';
const assets = ['./', 'index.html', 'app.js', 'style.css', 'sample.json', 'london.webp'];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.addAll(assets))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('sky-symphony-') && key !== cacheName) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  if (!e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(cacheName)
      .then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)),
  );
});
