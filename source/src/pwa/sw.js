// Garde toute l'application sur l'appareil. Aucune requête vers un autre site.
const V = 'los-__V__', FILES = __FILES__;
addEventListener('install', e => e.waitUntil((async () => {
  await caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))));
  // Une nouvelle version attend le feu vert de l'élève. Seule la version 1, qui ne savait pas demander, est remplacée directement.
  const old = (await caches.keys()).filter(k => k.startsWith('los-') && k !== V); let asks = false; for (const k of old) if (await (await caches.open(k)).match('connecte.html')) asks = true; if (!asks) await skipWaiting();
})()));
// Compte les fichiers vraiment présents et, si on le demande, va rechercher ceux qui manquent.
const stock = async repair => { const c = await caches.open(V), miss = []; let size = 0; for (const f of FILES) { let r = await c.match(f); if (!r && repair) try { await c.add(new Request(f, { cache: 'reload' })); r = await c.match(f); } catch {} const n = r ? (await r.blob()).size : 0; if (n) size += n; else miss.push(f); } return { n: FILES.length, miss, size }; };
addEventListener('message', e => { if (e.data === 'activer') skipWaiting(); else if (e.data?.inventaire) e.waitUntil(stock(e.data.repair).then(r => e.ports[0].postMessage(r))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('los-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
const iso = r => { const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); h.set('Cross-Origin-Resource-Policy', 'same-origin'); return new Response(r.body, { status: r.status, headers: h }); };
addEventListener('fetch', e => { const u = new URL(e.request.url); if (u.origin !== location.origin || e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return; const page = e.request.mode === 'navigate'; e.respondWith(caches.open(V).then(async c => iso(await c.match(page ? (u.pathname.endsWith('/connecte.html') ? 'connecte.html' : './') : e.request, { ignoreSearch: true }) || await fetch(e.request)))); });
addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : clients.openWindow('./'))); });
