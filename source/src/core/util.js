export const uid = (p = 'x') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const DAY = 864e5;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
export const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
export const daysUntil = (s, now = Date.now()) => s ? Math.round((parseDay(s) - startOfDay(now)) / DAY) : null;
export const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
// Générateur pseudo-aléatoire à graine : les tests sont reproductibles.
export function rng(seed = Date.now()) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
