/* ابن الأزهر — Service Worker (v45: Zero-Downtime + Instant Assets) */
const CACHE_NAME = 'sarh-alarabiya-v80-final';
const STATIC_ASSETS = [
  './',
  './index.html',
  './supabase-bridge.js',
  './resilience.js',
  './features-v48.js',
  './site-config.js',
  './focus-lock.js',
  './college-books.js',
  './study-tools.js',
  './student-folders.js',
  './admin-pro.js',
  './admin-dashboard.js',
  './admin-studio.js',
  './campus-hub.js',
  './platform-v36.js',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './bg-azhar.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* Never cache live cloud API requests in SW (handled by resilience.js) */
  if (url.hostname.includes('restful-api.dev') || url.hostname.includes('supabase.co')) return;

  /* Same-origin HTML: Network-First with Cache fallback */
  if (url.origin === self.location.origin && (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.js') || url.pathname === '/')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
    return;
  }

  /* Static assets (JS/CSS/Images): Cache-First with background refresh */
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const net = fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
  }
});
