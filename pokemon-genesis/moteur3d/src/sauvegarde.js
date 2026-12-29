// Sauvegardes dans le navigateur : pile du jeu (.sav) et reprise instantanée, rangées par jeu.
const base = () => new Promise((ok, non) => { const r = indexedDB.open('pokemon-genesis', 1); r.onupgradeneeded = () => r.result.createObjectStore('parties'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const faire = async (mode, f) => { try { const b = await base(); return await new Promise((ok, non) => { const t = b.transaction('parties', mode), q = f(t.objectStore('parties')); t.oncomplete = () => { ok(q?.result); b.close(); }; t.onerror = () => non(t.error); }); } catch (e) { console.warn('Sauvegarde indisponible', e); } };
export const lire = k => faire('readonly', s => s.get(k)), ecrire = (k, v) => faire('readwrite', s => s.put(v, k)), effacer = k => faire('readwrite', s => s.delete(k));
export function empreinte(o) { let h = 2166136261; for (let i = 0; i < o.length; i += 97) h = Math.imul(h ^ o[i], 16777619); return (h >>> 0).toString(16) + '-' + o.length.toString(16); }
export function telecharger(nom, octets) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([octets], { type: 'application/octet-stream' })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const somme = s => { let h = 2166136261; for (let i = 0; i < s.length; i += 5) h = Math.imul(h ^ s[i], 16777619); return h; };
export class Pile { // surveille la pile du jeu et la recopie quand il a fini de l'écrire (le jeu met quelques secondes à tout enregistrer)
  constructor(jeu, cle) { this.j = jeu; this.cle = cle; this.n = 0; this.vu = this.ecrit = somme(jeu.sauvegarde()); }
  get calme() { return somme(this.j.sauvegarde()) === this.ecrit; }
  veiller(images) { if ((this.n += images) < 75) return false; this.n = 0; const s = this.j.sauvegarde(), h = somme(s), fini = h === this.vu; this.vu = h; if (!fini || h === this.ecrit) return false; this.ecrit = h; ecrire('pile-' + this.cle, s); return true; }
}
