/* Wishes – Service Worker: App-Grundgerüst offline verfügbar machen.
   Bei Änderungen an Dateien die Versionsnummer erhöhen. */
const CACHE = 'giftmind2-v79';
const ASSETS = ['./', './index.html', './css/app.css', './js/config.js', './js/db.js', './js/db-hobbys.js', './js/engine.js', './js/emoji.js', './js/app.js',
  './fonts/bricolage-grotesque-latin.woff2', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-180.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Netz zuerst (immer aktuell), bei fehlender Verbindung aus dem Cache */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))));
});
