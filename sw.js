/* Painter Pro — çevrimdışı çalışma.
   İnternet varsa en güncel sürümü alır; yoksa (ya da 3 sn içinde cevap gelmezse) kayıtlı kopyayı açar. */
const CACHE = 'painter-pro-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const cached = () => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('./index.html'));
  const fresh = fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  const timeout = new Promise(resolve => setTimeout(resolve, 3000)).then(cached);
  e.respondWith(Promise.race([fresh.catch(cached), timeout]).then(r => r || fresh));
});
