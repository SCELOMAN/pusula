// Çevrimdışı kullanım. Sayfa: internet 2,5 sn içinde yanıt verirse yenisi, vermezse önbellekteki açılır.
const C = 'lcd-pusula-v2';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('lcd-pusula-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), page = e.request.mode === 'navigate';
  const font = u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com';
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !font)) return;
  const key = page ? './' : e.request;
  const net = caches.open(C).then(async c => { const r = await fetch(e.request); if (r.ok) await c.put(key, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const hit = await caches.match(key);
    if (!hit) return net;
    if (!page) return hit;
    const slow = new Promise(r => setTimeout(r, 2500));
    return (await Promise.race([net.catch(() => null), slow])) || hit;
  })());
});
