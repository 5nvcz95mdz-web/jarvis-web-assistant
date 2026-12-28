// Petit moteur de gabarits : toute valeur insérée est échappée, sauf ce qui est déjà un gabarit.
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const val = v => v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : v === false || v == null || v === true ? '' : esc(v);
export const html = (s, ...v) => new Raw(s.reduce((a, x, i) => a + x + (i < v.length ? val(v[i]) : ''), ''));
export const raw = s => new Raw(s);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const fmtDate = (t, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(t).toLocaleDateString('fr-FR', o);
export const fmtGap = ms => ms < 36e5 ? `${Math.max(1, Math.round(ms / 6e4))} min` : ms < 864e5 ? `${Math.round(ms / 36e5)} h` : ms < 30 * 864e5 ? `${Math.round(ms / 864e5)} j` : `${Math.round(ms / (30.4 * 864e5))} mois`;
export const plural = (n, s, p = s + 's') => `${n} ${n > 1 ? p : s}`;
export const paras = t => String(t).split('\n').map(l => l.trim() ? html`<p>${l}</p>` : '');
let tt; export function toast(t) { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 3800); }
export function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'cours';
const I = { home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', chat: 'M4 5h16v11H11l-5 4v-4H4z', cards: 'M7 8h13v11H7zM4 16V5h12', exam: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3', ear: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4', video: 'M4 6h12v12H4zM16 10l5-3v10l-5-3z', plan: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', chart: 'M4 5c2 9 6 12 16 13M4 4v16h16', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1', calc: 'M5 3h14v18H5zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2', abc: 'M3 18 8 6l5 12M5 14h6M16 6v12M16 12a3 3 0 1 1 0 5', plus: 'M12 5v14M5 12h14', play: 'M7 4v16l13-8z', pause: 'M8 5v14M16 5v14', prev: 'M18 5 8 12l10 7zM6 5v14', next: 'M6 5l10 7-10 7zM18 5v14', send: 'M4 12 20 4l-5 16-3-7z', back: 'M15 5l-7 7 7 7', x: 'M6 6l12 12M18 6 6 18' };
export const icon = n => raw(`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n]}"/></svg>`);
