const CACHE_NAME = 'scrapyard-pro-cockpit-v6';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/app-icon.svg',
  './css/styles.css',
  './css/midnight.css',
  './css/print.css',
  './js/icons.js',
  './js/config.js',
  './js/i18n.js',
  './js/utils.js',
  './js/store.js',
  './js/auth.js',
  './js/dashboard.js',
  './js/bikri.js',
  './js/kharch.js',
  './js/cash.js',
  './js/settings.js',
  './js/app.js'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request)));
});
