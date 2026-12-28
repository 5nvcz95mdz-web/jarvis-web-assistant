// Voix naturelle : installation facultative (une seule fois, depuis l'adresse de l'application), puis lecture sans internet.
// Les fichiers restent dans la base de l'appareil, hors des sauvegardes. Rien de ce qui est lu ne sort de l'appareil.
import { assetUrl, assetBytes } from '../core/assets.js'; import { depot, motor, abort } from './depot.js'; import M from './voix.json' with { type: 'json' }; import { dire } from './dire.js';
// Hauteur, débit et variations mesurés sur trois phrases (docs/TECHNOLOGY_REVIEW.md) : les descriptions disent seulement cela.
export const VOICES = [{ n: 'Alba', hz: 198, d: 'claire et posée' }, { n: 'Lina', hz: 210, d: 'la plus claire' }, { n: 'Sofia', hz: 171, d: 'moyenne et expressive' }, { n: 'Emma', hz: 204, d: 'claire et rapide' }, { n: 'Nora', hz: 173, d: 'moyenne et posée' }, { n: 'Hugo', hz: 138, d: 'moyenne et très expressive' }, { n: 'Marc', hz: 87, d: 'très grave et régulière' }, { n: 'Yanis', hz: 101, d: 'grave et rapide' }, { n: 'Théo', hz: 118, d: 'grave' }, { n: 'Victor', hz: 89, d: 'très grave et posée' }];
const D = depot(M, { kind: 'voix', flag: 'voix-naturelle', name: 'La voix', file: 'voix-naturelle' }); export const SIZE = M.size, { status, onChange, here, can, init, install, check } = D;
const E = motor(D, { name: 'La voix', url: () => assetUrl('naturelle'), load: async (ask, threads) => {
  const wasm = await assetBytes('handwasm'); await ask({ boot: { engine: await assetUrl('hand'), wasm, threads } }, [wasm.buffer]);
  for (const k of ['duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder']) { const data = await D.raw(k); await ask({ net: k, data }, [data.buffer]); }
  await ask({ tables: { voice: await D.raw('voice'), unicode_indexer: await D.raw('unicode_indexer') } });
} }); let idle = 0;
export const ready = E.ready, sleep = () => { clearTimeout(idle); E.sleep(); }, remove = () => { sleep(); return D.remove(); };
// Une réplique longue est lue phrase par phrase : le modèle perd le fil au-delà d'environ 300 signes.
export function pieces(t, max = 220) {
  const out = []; let l = ''; const add = s => { if (l && (l + ' ' + s).length > max) { out.push(l); l = s; } else l = l ? l + ' ' + s : s; };
  for (const s of t.match(/[^.!?…]+(?:[.!?…]+["»)]*|$)/g) || [t]) { const x = s.trim(); if (!x) continue; if (x.length <= max) { add(x); continue; } let q = ''; for (const c of x.split(/(?<=[,;:])\s/)) { if (q && (q + ' ' + c).length > max) { add(q); q = c; } else q = q ? q + ' ' + c : c; while (q.length > max * 1.4) { const k = q.lastIndexOf(' ', max); add(q.slice(0, k > 0 ? k : max)); q = q.slice(k > 0 ? k + 1 : max); } } if (q) add(q); }
  if (l) out.push(l); return out;
}
// Silence de bord coupé et volume égalisé : deux voix qui se répondent doivent s'entendre pareil.
export function tidy(d, rate) { const th = .008, pad = Math.round(rate * .05); let a = 0, b = d.length; while (a < b && Math.abs(d[a]) < th) a++; while (b > a && Math.abs(d[b - 1]) < th) b--; const o = d.slice(Math.max(0, a - pad), Math.min(d.length, b + pad)); let s = 0, m = 0, n = 0; for (const x of o) { const v = Math.abs(x); if (v > m) m = v; if (v > .02) { s += x * x; n++; } } const g = n ? Math.min(.11 / Math.sqrt(s / n), .95 / m) : 1; for (let i = 0; i < o.length; i++) o[i] *= g; return o; }
const cache = new Map(), RATE = 44100;
export function say(text, { voice = 0, signal, fine = false } = {}) {
  const k = voice + '|' + fine + '|' + text, hit = cache.get(k); if (hit) { cache.delete(k); cache.set(k, hit); return hit; }
  const job = (async () => {
    const out = []; await ready(); clearTimeout(idle);
    for (const t of pieces(dire(text))) { abort(signal); const id = E.next(), off = () => E.post({ stop: [id] }), t0 = performance.now(), steps = fine || status.rtf && status.rtf < .45 ? 8 : 5; signal?.addEventListener('abort', off, { once: true }); const r = await E.ask({ text: /[.!?…]$/.test(t) ? t : t + '.', lang: 'fr', voice, steps, speed: 1.02 }, [], id).finally(() => signal?.removeEventListener('abort', off)); abort(signal); if (!r.data) throw new DOMException('Annulé', 'AbortError'); const s = (performance.now() - t0) / 1000 / (r.data.length / r.rate) * 5 / steps; status.rtf = status.rtf ? status.rtf * .7 + s * .3 : s; if (out.length) out.push(new Float32Array(Math.round(RATE * .22))); out.push(tidy(r.data, RATE)); }
    idle = setTimeout(sleep, 180000); const all = new Float32Array(out.reduce((a, x) => a + x.length, 0)); let o = 0; for (const x of out) { all.set(x, o); o += x.length; } return { rate: RATE, data: all };
  })();
  cache.set(k, job); job.catch(() => cache.delete(k)); if (cache.size > 14) cache.delete(cache.keys().next().value); return job;
}
