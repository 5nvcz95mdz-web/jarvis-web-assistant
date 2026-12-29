// Sauvegardes dans le navigateur : pile du jeu (.sav) et reprise instantanée.
// Stockage interdit, plein ou muet (aperçu d'une application, navigation privée) : tout reste en mémoire le temps de la séance, et la page le dit.
const secours = new Map(); export const stock = { durable: true, erreur: '' }; let b = null, perdu = false;
const delai = (p, ms, m) => new Promise((ok, non) => { const t = setTimeout(() => non(new Error(m)), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); non(e); }); });
const base = () => b ??= delai(new Promise((ok, non) => { const r = indexedDB.open('pokemon-genesis', 1); r.onupgradeneeded = () => r.result.createObjectStore('parties'); r.onsuccess = () => { const d = r.result; d.onclose = () => { b = null; }; d.onversionchange = () => { d.close(); b = null; }; ok(d); }; r.onerror = () => non(r.error); r.onblocked = () => non(new Error('stockage occupé')); }), 3000, 'le stockage ne répond pas');
const noter = e => { stock.durable = false; stock.erreur = String(e?.message ?? e); if (!perdu) { perdu = true; console.warn('Stockage indisponible :', stock.erreur); } };
async function faire(mode, f) { const d = await base(); return delai(new Promise((ok, non) => { const t = d.transaction('parties', mode), q = f(t.objectStore('parties')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => non(t.error ?? new Error('écriture refusée')); }), 20000, 'le stockage ne répond pas'); }
export async function lire(k) { if (secours.has(k)) return secours.get(k); try { return await faire('readonly', s => s.get(k)); } catch (e) { noter(e); } }
export async function ecrire(k, v) { try { await faire('readwrite', s => s.put(v, k)); secours.delete(k); return true; } catch (e) { noter(e); secours.set(k, v); return false; } }
export async function effacer(k) { secours.delete(k); try { await faire('readwrite', s => s.delete(k)); } catch (e) { noter(e); } }
export async function cles() { try { return [...await faire('readonly', s => s.getAllKeys()), ...secours.keys()].map(String); } catch (e) { noter(e); return [...secours.keys()]; } }
export function garantir() { try { navigator.storage?.persist?.().catch?.(() => { }); } catch { } } // demande au navigateur de ne pas effacer la partie de lui-même
export function empreinte(o) { let h = 2166136261; for (let i = 0; i < o.length; i += 97) h = Math.imul(h ^ o[i], 16777619); return (h >>> 0).toString(16) + '-' + o.length.toString(16); }
let hote = null; export function hoteDePage() { try { globalThis.claude?.use?.('downloads').then(d => { hote = d; }, () => { }); } catch { } } // page hébergée : l'enregistrement d'un fichier passe par l'hôte
export async function exporter(octets) { // → « Pokemon-Genesis.sav », ou un fichier texte équivalent là où l'hôte n'accepte pas les .sav
  if (hote) { let t = ''; for (let i = 0; i < octets.length; i += 32768) t += String.fromCharCode.apply(null, octets.subarray(i, i + 32768)); await hote.save({ filename: 'Pokemon-Genesis-sauvegarde.json', data: JSON.stringify({ jeu: 'Pokemon-Genesis', sauvegarde: btoa(t) }) }); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([octets], { type: 'application/octet-stream' })); a.download = 'Pokemon-Genesis.sav'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function lireExport(o) { // .sav ou fichier texte → 131 072 octets
  if (o[0] === 123) { const b = atob(JSON.parse(new TextDecoder().decode(o)).sauvegarde); o = Uint8Array.from(b, c => c.charCodeAt(0)); } if (o.length < 131072 || o.length > 131328) throw new Error('taille'); return o.slice(0, 131072); }
const somme = s => { let h = 2166136261; for (let i = 0; i < s.length; i += 5) h = Math.imul(h ^ s[i], 16777619); return h; };
const vierge = s => { for (let i = 0; i < s.length; i += 64) if (s[i] !== 255) return false; return true; };
// La pile suit le joueur d'une version du jeu à l'autre : une seule clé pour toutes les versions de Genesis.
export async function lirePile(genesis, cle) { const k = genesis ? 'pile-genesis' : 'pile-' + cle; let p = await lire(k); if (!p && genesis) for (const a of await cles()) if (/^pile-/.test(a) && a !== k) { const v = await lire(a); if (v && !vierge(v)) { p = v; await ecrire(k, v); break; } } return { k, p }; }
export class Pile { // surveille la pile du jeu et la recopie quand il a fini de l'écrire (le jeu met quelques secondes à tout enregistrer)
  constructor(jeu, k) { this.j = jeu; this.k = k; this.n = 0; this.vu = this.ecrit = somme(jeu.sauvegarde()); }
  get calme() { return somme(this.j.sauvegarde()) === this.ecrit; }
  veiller(images) { if ((this.n += images) < 75) return false; this.n = 0; const s = this.j.sauvegarde(), h = somme(s), fini = h === this.vu; this.vu = h; if (!fini || h === this.ecrit) return false; this.ecrit = h; ecrire(this.k, s); garantir(); return true; }
}
