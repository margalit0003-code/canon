// Newest version when online, the saved copy when not. The large files in ai/ never change, so they load once.
const C = 'canon', FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const saved = () => caches.open(C).then(c => c.match(q, { ignoreSearch: true })).catch(() => undefined);
    if (q.url.startsWith(self.registration.scope + 'ai/')) { const hit = await saved(); if (hit) return hit; }
    const net = fetch(q, { cache: 'no-cache' }).then(r => {
      // A full disk may refuse the copy. That must not stop the page itself.
      if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(q, copy)).catch(() => {})); }
      return r;
    });
    // Wi-Fi that is connected but dead would hang for minutes, so after 3 seconds use the saved copy
    const first = await Promise.race([net.catch(() => null), new Promise(r => setTimeout(r, 3000, null))]);
    if (first && first.ok) return first;
    return (await saved()) || net;
  })());
});
