// Newest version when online, saved version when offline.
const C = 'planner-2',
  F = [
    './',
    'app.js',
    'scenes.js',
    'config.js',
    'cloud.js',
    'gcal.js',
    'manifest.webmanifest',
    'icon-192.png',
    'fonts/figtree.woff2',
    'fonts/pixelify.woff2',
  ];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(C)
      .then((c) => Promise.allSettled(F.map((f) => c.add(f))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((n) => n != C).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method != 'GET' || u.origin != location.origin || u.pathname.startsWith('/__/')) return;
  const key = e.request.mode == 'navigate' ? './' : e.request,
    net = fetch(e.request).then((r) => {
      if (r.ok) {
        const k = r.clone();
        e.waitUntil(caches.open(C).then((c) => c.put(key, k)));
      }
      return r;
    });
  e.respondWith(
    caches
      .match(key)
      .then((hit) =>
        hit ? Promise.race([net.catch(() => hit), new Promise((r) => setTimeout(() => r(hit), 3000))]) : net,
      ),
  );
  net.catch(() => {});
});
