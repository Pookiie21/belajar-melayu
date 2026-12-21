// Hors ligne : tout est mis en cache (utile en mer sans réseau). Changer V à chaque mise à jour.
importScripts('audio/liste.js');
const V = 'belajar-v10';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'engine.js', 'data.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'audio/liste.js', ...self.AUDIO, ...['bravo', 'prof', 'bof', 'presque', 'langue', 'fier'].map((n) => `img/${n}.webp`)];
const urls = new Set(FILES.map((f) => new URL(f, self.location).href));
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const responses = await Promise.all(FILES.map(async (f) => {
    const r = await fetch(new Request(f, { cache: 'reload' }));
    if (r.status !== 200) throw new Error(`Préchargement impossible : ${f}`);
    return r;
  }));
  const cache = await caches.open(V);
  await Promise.all(FILES.map((f, i) => cache.put(f, responses[i])));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('belajar-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// Le précache reste un instantané de cette version.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  url.search = '';
  e.respondWith((async () => {
    const cache = await caches.open(V);
    const cached = await cache.match(e.request, { ignoreSearch: true });
    if (urls.has(url.href) && cached) return cached;
    try {
      const r = await fetch(e.request);
      return r.status >= 500 && cached ? cached : r;
    } catch {
      return cached || new Response('Indisponible hors ligne', { status: 503 });
    }
  })());
});
