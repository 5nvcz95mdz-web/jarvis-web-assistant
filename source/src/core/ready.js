// Contrôle réel de ce qui est sur l'appareil, morceau par morceau. Rien n'est supposé : chaque ligne vient d'une lecture.
import * as db from './db.js'; import * as store from './store.js'; import * as notes from '../notebook/pages.js'; import * as nat from '../voice/natural.js'; import * as ear from '../voice/ear.js';
const web = () => !!globalThis.LOS_ASSETS && 'serviceWorker' in navigator, KEY = 'los-verifie';
export const last = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
export const size = b => b >= 1e9 ? `${(b / 1e9).toFixed(1).replace('.', ',')} Go` : b >= 1e6 ? `${Math.round(b / 1e6)} Mo` : b > 0 ? 'moins de 1 Mo' : '0 Mo';
// Le relais hors ligne connaît la liste exacte de ses fichiers : c'est lui qui compte, et qui répare s'il y a internet.
export async function program(repair = false) {
  if (!web()) return { ok: true, one: true, n: 1, miss: [], size: 0 };
  const r = await navigator.serviceWorker.getRegistration(), w = r?.active; if (w?.state !== 'activated') return { ok: false, wait: true, n: 0, miss: [], size: 0 };
  return new Promise(ok => { const c = new MessageChannel(), t = setTimeout(() => ok({ ok: false, mute: true, n: 0, miss: [], size: 0 }), 6e4); c.port1.onmessage = e => { clearTimeout(t); ok({ ok: !e.data.miss.length, ...e.data }); }; w.postMessage({ inventaire: true, repair }, [c.port2]); });
}
async function memory() { const k = 'essai-' + Date.now(), v = Math.random(); try { await db.set(k, v); const same = await db.get(k) === v; await db.del(k); return same && db.persistent; } catch { return false; } }
// Tout ce que les cours et les cahiers citent, comparé à ce que la base contient vraiment.
export async function documents() {
  await store.flush(); await notes.flushAll(); const S = store.state, have = new Map(), keys = await db.keys('blobs'); let bytes = 0, model = 0;
  for (let i = 0; i < keys.length; i += 40) { const part = keys.slice(i, i + 40); (await db.getMany(part, 'blobs')).forEach((x, k) => { const id = String(part[k]), n = x?.blob?.size || 0; have.set(id, n); if (id === 'model') model = n; else if (!/^(voix|oreille):/.test(id)) bytes += n; }); }
  const lost = new Map(), miss = (who, what) => lost.set(who, [...(lost.get(who) || []), what]); let pages = 0, files = 0; const file = (id, who, what) => { files++; if (!have.has(id)) miss(who, what); };
  for (const nb of Object.values(S.notebooks)) if (!nb.deletedAt) { const ids = nb.pages.map(p => p.id); pages += ids.length; (await db.getMany(ids)).forEach((p, i) => { if (!p) miss(nb.title, `la page ${i + 1}`); else for (const f of notes.filesOf(p)) file(f, nb.title, `un fichier de la page ${i + 1}`); }); for (const r of nb.recs || []) if (r.file) file(r.file, nb.title, 'un enregistrement'); }
  for (const c of Object.values(S.cards)) if (c.image) file(c.image, S.courses[c.courseId]?.title || 'Cartes', 'l’image d’une carte'); for (const p of Object.values(S.plates)) file(p.image, p.title || 'Schéma', 'l’image du schéma'); for (const e of Object.values(S.episodes)) if (e.audio) file(e.audio, e.title || 'Podcast', 'le son');
  return { courses: Object.keys(S.courses).length, books: Object.values(S.notebooks).filter(n => !n.deletedAt).length, pages, files, lost: [...lost].map(([who, what]) => ({ who, what: [...new Set(what)] })), bytes, model };
}
const many = (n, s, p = s + 's') => `${n} ${n > 1 ? p : s}`;
export async function inspect(tell = () => {}) {
  const rows = [], add = r => { rows.push(r); tell(rows); return r; };
  const p = await program(); add({ id: 'programme', t: 'L’application', s: p.ok ? 'ok' : 'non', size: p.size, d: p.one ? 'Elle tient dans un seul fichier, déjà ouvert.' : p.ok ? `${p.n} fichiers sur ${p.n} sont sur cet appareil.` : p.wait ? 'Elle n’a pas fini de se copier. Garde internet quelques secondes.' : p.mute ? 'L’appareil n’a pas répondu au contrôle. Ferme et rouvre l’application.' : `Il manque ${many(p.miss.length, 'fichier')} sur ${p.n}.`, fix: p.miss.length ? 'programme' : '' });
  const m = await memory(); add({ id: 'memoire', t: 'L’enregistrement', s: m ? 'ok' : 'non', d: m ? 'Un essai d’écriture vient de réussir.' : 'Cette fenêtre ne garde rien. Est-ce une navigation privée ?' });
  const d = await documents(); add({ id: 'documents', t: 'Tes cours et tes cahiers', s: d.lost.length ? 'non' : 'ok', size: d.bytes, d: d.lost.length ? `Il manque : ${d.lost.slice(0, 3).map(l => `${l.what.slice(0, 2).join(', ')} dans « ${l.who} »`).join(' ; ')}${d.lost.length > 3 ? '…' : ''}.` : d.courses + d.books ? `${many(d.courses, 'cours', 'cours')}, ${many(d.books, 'cahier')}, ${many(d.pages, 'page')}${d.files ? `, ${many(d.files, 'image ou son', 'images et sons')}` : ''} : tout est là.` : 'Rien pour le moment.', fix: d.lost.length ? 'sauvegarde' : '' });
  for (const [id, D, t, none] of [['voix', nat, 'La voix naturelle', 'Pas installée. La voix intégrée marche quand même.'], ['oreille', ear, 'L’écoute', 'Pas installée. Tu peux répondre en écrivant.']]) { if (!D.here()) { add({ id, t, s: 'option', d: none }); continue; } const bad = await D.check(); add({ id, t, s: bad ? 'non' : 'ok', size: D.SIZE, d: bad ? 'Un morceau est abîmé ou manquant.' : 'Tous ses morceaux sont là et intacts.', fix: bad ? id : '' }); }
  add({ id: 'ia', t: 'La petite IA', s: d.model ? 'ok' : 'option', size: d.model, d: d.model ? 'Son fichier est sur cet appareil.' : 'Pas installée. Le professeur intégré répond quand même.' });
  const ok = rows.every(r => r.s !== 'non'); try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), ok })); } catch {} return { rows, ok };
}
