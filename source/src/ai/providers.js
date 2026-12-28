// Fournisseurs d'IA, tous derrière la même porte. Le prof ne sait pas lequel répond ; l'interface dit toujours lequel, et où il se trouve.
// Place : 'appareil' (rien ne sort), 'ordinateur' (un serveur chez toi, comme Ollama), 'internet' (tes questions partent chez un tiers).
import * as local from './llm.js'; import * as store from '../core/store.js';
export const PLACES = { appareil: 'Sur cet appareil', ordinateur: 'Sur ton ordinateur', internet: 'Par internet' };
export const PRESETS = [
  { id: 'ollama', name: 'Ollama', place: 'ordinateur', url: 'http://localhost:11434/v1', model: 'gemma3:4b', free: true, note: 'Gratuit. Le modèle tourne sur ton ordinateur, dans l’application Ollama.' },
  { id: 'lmstudio', name: 'LM Studio', place: 'ordinateur', url: 'http://localhost:1234/v1', model: '', free: true, note: 'Gratuit. Le modèle tourne sur ton ordinateur.' },
  { id: 'autre', name: 'Autre service compatible OpenAI', place: 'internet', url: 'https://', model: '', key: true, note: 'Avec ta propre clé. Souvent payant : vérifie le tarif et les règles de confidentialité du service.' },
];
// La page normale interdit toute connexion. Seule la page « connectée », ouverte exprès, peut joindre un serveur.
export const connected = () => !!globalThis.LOS_REMOTE;
export const config = () => store.state.ai || null;
const isHome = u => { try { return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(u).hostname); } catch { return false; } };
export const placeOf = url => isHome(url) ? 'ordinateur' : 'internet';
export function configure(o) { store.state.ai = o; store.changed(); }
let state = 'off', ctl = null;
// Un service en ligne peut coûter de l'argent : nombre de réponses limité par jour, et suivi du mois. Les quantités sont estimées (4 signes par unité), la facture du service fait foi.
export const CAP = 30; const size = m => typeof m.content === 'string' ? m.content.length / 4 : m.content.reduce((a, x) => a + (x.type === 'text' ? x.text.length / 4 : 1000), 0);
export function usage(c = config(), now = new Date()) { const d = new Date(now.getTime() - now.getTimezoneOffset() * 6e4).toISOString(), day = d.slice(0, 10), month = d.slice(0, 7), u = c?.use || {}; return { day, month, today: u.day === day ? u.today : 0, n: u.month === month ? u.n : 0, inp: u.month === month ? u.inp : 0, out: u.month === month ? u.out : 0 }; }
export const cost = (c = config(), u = usage(c)) => c?.pin || c?.pout ? (u.inp * (+c.pin || 0) + u.out * (+c.pout || 0)) / 1e6 : null;
export const allowed = (c = config()) => placeOf(c.url) !== 'internet' || usage(c).today < (c.cap || CAP);
function count(c, messages, text) { if (placeOf(c.url) !== 'internet') return; const u = usage(c); c.use = { ...u, today: u.today + 1, n: u.n + 1, inp: Math.round(u.inp + messages.reduce((a, m) => a + size(m), 0)), out: Math.round(u.out + text.length / 4) }; store.changed(); }
export function current() {
  const c = config(); if (connected() && c?.on && c.url && c.model) return { id: 'distant', name: c.model, place: placeOf(c.url), state: state === 'busy' ? 'busy' : 'ready', vision: !!c.vision };
  return { id: 'local', name: local.status.name, place: 'appareil', state: local.status.state, vision: false };
}
export const ready = () => ['ready', 'busy'].includes(current().state);
export const free = () => current().state === 'ready';
export function stop() { ctl?.abort(); local.stop(); }
const say = (s, body) => s === 401 || s === 403 ? 'La clé est refusée par le service.' : s === 404 ? 'Le modèle ou l’adresse est introuvable.' : s === 429 ? 'Trop de demandes, ou quota épuisé.' : `Le service a répondu une erreur (${s}).${body ? ' ' + body.slice(0, 140) : ''}`;
export async function chat(messages, o = {}) {
  const p = current(); if (p.id === 'local') return local.chat(messages.map(m => ({ ...m, content: typeof m.content === 'string' ? m.content : m.content.filter(x => x.type === 'text').map(x => x.text).join('\n') })), o);
  const c = config(); if (!/^https:\/\//.test(c.url) && !isHome(c.url)) throw new Error('Adresse refusée : il faut https, ou un serveur sur cet ordinateur.'); if (!allowed(c)) throw new Error(`Tu as atteint ta limite de ${c.cap || CAP} réponses par internet aujourd’hui. Elle repart demain, ou change-la dans Réglages.`); state = 'busy'; ctl = new AbortController(); let out = '', sent = false;
  try {
    const r = await fetch(c.url.replace(/\/$/, '') + '/chat/completions', { method: 'POST', signal: ctl.signal, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json', ...(c.key ? { Authorization: 'Bearer ' + c.key } : {}) }, body: JSON.stringify({ model: c.model, messages, stream: true, max_tokens: o.max || 900, temperature: o.temperature ?? .4 }) });
    if (!r.ok) throw new Error(say(r.status, await r.text().catch(() => ''))); sent = true; const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '';
    for (;;) { const { value, done } = await rd.read(); if (done) break; buf += value; const l = buf.split('\n'); buf = l.pop(); for (const x of l) { const t = x.replace(/^data:\s*/, '').trim(); if (!t || t === '[DONE]' || !x.startsWith('data:')) continue; try { const d = JSON.parse(t).choices?.[0]?.delta?.content; if (d) { out += d; o.onText?.(clean(out)); } } catch {} } }
  } catch (e) { if (ctl.signal.aborted) return clean(out); throw e instanceof TypeError ? new Error(isHome(c.url) ? 'Impossible de joindre le serveur sur cet ordinateur. Est-il lancé, et autorise-t-il cette page ?' : 'Impossible de joindre le service. Vérifie ta connexion et l’adresse.') : e; } finally { state = 'off'; if (sent) count(c, messages, out); }
  return clean(out);
}
const clean = s => s.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart();
export const test = () => chat([{ role: 'user', content: 'Réponds seulement : prêt' }], { max: 20 });
