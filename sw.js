// Hors ligne : tout est mis en cache (utile en mer sans réseau). Changer V à chaque mise à jour.
importScripts('audio/liste.js');
const V = 'belajar-v6';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'engine.js', 'data.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'audio/liste.js', ...self.AUDIO, ...['bravo', 'prof', 'bof', 'presque', 'langue', 'fier'].map((n) => `img/${n}.webp`)];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// réseau d'abord (mises à jour), cache si hors ligne
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { if (r.status !== 200) return r; const c = r.clone(); caches.open(V).then((ca) => ca.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
