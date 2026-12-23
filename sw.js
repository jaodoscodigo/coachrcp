// Ao publicar uma versão nova, o app a baixa em segundo plano e usa na próxima abertura.
const CACHE = 'coachrcp-v1';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
    e.respondWith(caches.open(CACHE).then(async cache => {
        const saved = await cache.match(e.request, { ignoreSearch: true });
        const fresh = fetch(e.request, { cache: 'no-cache' }).then(async r => {
            if (r.ok) await cache.put(e.request, r.clone());
            return r;
        });
        if (!saved) return fresh;
        e.waitUntil(fresh.catch(() => {}));
        return saved;
    }));
});
