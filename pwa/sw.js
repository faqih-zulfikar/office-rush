// Dibuat oleh scripts/pwa.mjs. Jangan diedit langsung.
const CACHE = 'office-rush-3ac7d5b763';
const INTI = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(INTI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('office-rush-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.includes('/dasbor')) return; // dasbor analitik selalu dari jaringan, tidak disimpan
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => { const k = r.clone(); caches.open(CACHE).then((c) => c.put('index.html', k)); return r; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  if (url.origin !== location.origin && !font) return;
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(CACHE).then((c) => c.put(req, k)); }
      return r;
    }))
  );
});
