// Newest version when online, the saved copy when not. The large files in ai/ never change, so they load once.
const C = 'canon', FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    if (e.request.url.startsWith(self.registration.scope + 'ai/')) { const r = await c.match(e.request); if (r) return r; }
    try { const r = await fetch(e.request); if (r.ok) await c.put(e.request, r.clone()); return r; }
    catch (err) { const r = await c.match(e.request, { ignoreSearch: true }); if (r) return r; throw err; }
  })());
});
