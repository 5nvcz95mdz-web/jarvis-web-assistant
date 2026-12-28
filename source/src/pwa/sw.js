// Garde toute l'application sur l'appareil. Aucune requête vers un autre site.
const V = 'los-__V__', FILES = __FILES__;
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('los-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
const iso = r => { const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); h.set('Cross-Origin-Resource-Policy', 'same-origin'); return new Response(r.body, { status: r.status, headers: h }); };
addEventListener('fetch', e => { const u = new URL(e.request.url); if (u.origin !== location.origin || e.request.method !== 'GET') return; e.respondWith(caches.open(V).then(async c => iso(await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) || await fetch(e.request)))); });
