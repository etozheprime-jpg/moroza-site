/* MOROZA service worker: precache app shell, network-first HTML, stale-while-revalidate assets, offline fallback. */
const VERSION = 'moroza-v4.0.0';
const SHELL = [
  './', 'index.html', 'offline.html', 'privacy.html', 'manifest.webmanifest',
  'css/styles.css', 'js/theme.js', 'fonts/onest-latin-wght-normal.woff2', 'fonts/onest-latin-ext-wght-normal.woff2', 'fonts/onest-cyrillic-wght-normal.woff2',
  'js/i18n.js', 'js/i18n-content.js', 'js/i18n-extra.js', 'js/data.js', 'js/api.js', 'js/app.js', 'js/pages.js', 'js/game.js', 'js/assistant.js', 'js/cabinet.js', 'js/admin.js', 'media/hero-poster.jpg',
  'icons/favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;           // сторонние запросы не кэшируем
  if (url.pathname.startsWith('/api/')) return;           // API всегда из сети
  if (/\.(mp4|webm)$/.test(url.pathname)) return;          // видео: Range-запросы отдаёт браузер/сервер напрямую

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return res; })
        .catch(async () => (await caches.match('index.html')) || caches.match('offline.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req).then(res => {
        if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./#cabinet');
  }));
});

/* Web Push (продакшен): сервер шлёт напоминания о KASKO / TPVCA / TA */
self.addEventListener('push', e => {
  const data = e.data ? e.data.json() : { title: 'MOROZA', body: '' };
  e.waitUntil(self.registration.showNotification(data.title || 'MOROZA', { body: data.body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data }));
});
