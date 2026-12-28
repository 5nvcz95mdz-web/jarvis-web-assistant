// La porte unique vers les IA. Le prof demande une tâche ; ici on choisit qui répond, on vérifie les limites, on compte, et on dit toujours qui a répondu, d'où et pour combien.
// La page normale interdit toute connexion. Seule la page « connectée », ouverte exprès, peut joindre un serveur.
import * as local from './llm.js'; import * as store from '../core/store.js'; import * as keys from './keys.js';
import { PROVIDERS, provider, enrich, PLACES } from './catalog.js'; import { adapters, events } from './adapters.js'; import { route, others, TASKS } from './router.js';
export { PLACES, PROVIDERS, provider, TASKS, keys };
export const connected = () => !!globalThis.LOS_REMOTE;
const isHome = u => { try { return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(u).hostname); } catch { return false; } };
export const placeOf = url => isHome(url) ? 'ordinateur' : 'internet';
export const isApple = () => /iP(hone|ad|od)/.test(globalThis.navigator?.userAgent || '') || globalThis.navigator?.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const online = () => globalThis.navigator?.onLine !== false;

// Réglages des connexions. Une clé n'y figure jamais : voir keys.js.
export function book() { const a = store.state.ai; if (a?.v === 2) return a; const b = store.state.ai = { v: 2, links: {}, tasks: {}, use: {}, log: [], locks: {}, paid: false };
  if (a?.url && a.model) { const id = PROVIDERS.find(p => p.url && p.url === a.url)?.id || 'autre'; b.links[id] = { url: a.url, model: a.model, name: a.model, vision: a.vision ? true : null, on: !!a.on, cap: a.cap, pin: a.pin ?? null, pout: a.pout ?? null }; if (a.key) keys.hold(id, a.key); if (placeOf(a.url) === 'internet') b.paid = !!a.on; if (a.use) b.use[id] = { ...a.use, cost: null }; }
  return b; }
export const link = id => store.state.ai ? book().links[id] || null : null;
export function save(id, o) { const b = book(); b.links[id] = { ...b.links[id], ...o }; store.changed(); return b.links[id]; }
export function drop(id) { const b = book(); delete b.links[id]; for (const k of Object.keys(b.tasks)) if (b.tasks[k] === id) delete b.tasks[k]; keys.forget(id); delete seen[id]; store.changed(); }
export const placeFor = id => { const p = provider(id), l = link(id); return l?.url ? placeOf(l.url) : p.place; };

// État affiché. « Connecté » exige une preuve obtenue depuis l'ouverture de la page : la clé vérifiée, ou une vraie réponse.
const seen = {}; let checking = null, busy = null, ctl = null; const subs = new Set(); export const onChange = f => { subs.add(f); return () => subs.delete(f); }; const tell = () => subs.forEach(f => f());
export const proof = id => seen[id] || null;
export function stateOf(id) {
  const p = provider(id), l = link(id), S = (s, t, d = '') => ({ s, t, d });
  if (id === 'integre') return S('connecte', 'Toujours prêt'); if (p.off) return S('indisponible', 'Indisponible', p.off);
  if (id === 'local') { const m = local.status; return m.state === 'ready' || m.state === 'busy' ? S('connecte', 'Active', m.name) : m.state === 'loading' ? S('attente', 'Démarrage', m.name) : m.error ? S('erreur', 'Erreur', m.error) : S('vide', 'Pas démarrée'); }
  if (!globalThis.LOS_ASSETS && !connected()) return S('indisponible', 'Indisponible ici', 'Cette version en un seul fichier ne peut joindre personne. Utilise la version web.');
  if (p.place === 'ordinateur' && isApple()) return S('indisponible', 'Indisponible ici', 'Il faut un ordinateur : un iPhone ou un iPad ne peut pas faire tourner ce serveur.');
  if (checking === id) return S('attente', 'Vérification…'); if (!l) return S('vide', 'Non configuré');
  if (!l.model) return S('config', 'Modèle à choisir'); if (l.on === false) return S('vide', 'Arrêté par toi');
  if (!connected()) return S('pause', 'En pause', 'Cette page ne peut rien envoyer. Ouvre l’application avec tes IA pour t’en servir.');
  if (p.key === true && !keys.has(id)) return S('config', keys.locked(id) ? 'Attend ton code' : 'Clé à redonner', keys.locked(id) ? 'Ta clé est gardée chiffrée. Entre ton code pour la rouvrir.' : 'La clé a été oubliée à la fermeture, comme prévu.');
  if (paid(id) && !book().paid) return S('pause', 'Dépenses coupées', 'Tu as coupé les IA payantes.');
  if (placeFor(id) === 'internet' && !online()) return S('indisponible', 'Hors ligne', 'Il faut internet.');
  const w = limit(id); if (w) return S('pause', 'Limite atteinte', w); const v = seen[id]; return v?.error ? S('erreur', 'Erreur', v.error) : v ? S('connecte', 'Connecté') : S('config', 'À vérifier', 'Pas encore vérifié depuis l’ouverture de la page.');
}

// Dépenses. Le prix vient du service ou du registre daté ; les quantités, du service quand il les donne, sinon d'une estimation.
export const CAP = 30, BUDGET = 2;
const size = m => typeof m.content === 'string' ? m.content.length / 4 : m.content.reduce((a, x) => a + (x.type === 'text' ? x.text.length / 4 : 1000), 0);
export function days(now = new Date()) { const d = new Date(now.getTime() - now.getTimezoneOffset() * 6e4).toISOString(); return { day: d.slice(0, 10), month: d.slice(0, 7) }; }
export function usage(id, now = new Date()) { const { day, month } = days(now), u = store.state.ai && book().use[id] || {}; const M = u.month === month; return { day, month, today: u.day === day ? u.today : 0, n: M ? u.n : 0, inp: M ? u.inp : 0, out: M ? u.out : 0, cost: M ? u.cost ?? 0 : 0, blind: M ? u.blind || 0 : 0 }; }
export const price = (l, inp, out) => l?.pin == null || l?.pout == null ? null : (inp * l.pin + out * l.pout) / 1e6;
export const paid = id => { const l = link(id); return placeFor(id) === 'internet' && !(l && l.pin === 0 && l.pout === 0); };
export const spent = () => PROVIDERS.reduce((a, p) => a + usage(p.id).cost, 0);
export function limit(id, next = 0) { if (placeFor(id) !== 'internet') return ''; const l = link(id) || {}, u = usage(id); if (u.today >= (l.cap || CAP)) return `Tu as atteint ta limite de ${l.cap || CAP} réponse${(l.cap || CAP) > 1 ? "s" : ""} par internet aujourd’hui. Elle repart demain.`; const max = l.budget ?? BUDGET; if (paid(id) && l.pin != null && u.cost + next > max) return `Ton budget de ${String(max).replace('.', ',')} $ pour ce mois est atteint.`; return ''; }
function count(id, l, t, r) { const b = book(); if (placeFor(id) === 'internet') { const u = usage(id); b.use[id] = { ...u, today: u.today + 1, n: u.n + 1, inp: u.inp + r.inp, out: u.out + r.out, cost: u.cost + (r.cost || 0), blind: u.blind + (r.cost == null ? 1 : 0) }; } b.log.push({ t: Date.now(), id, m: l.name || l.model, k: t, i: r.inp, o: r.out, c: r.cost, x: r.exact ? 1 : 0, ms: r.ms, e: r.error || '' }); if (b.log.length > 60) b.log.splice(0, b.log.length - 60); store.changed(); }
export const history = () => store.state.ai ? [...book().log].reverse() : [];
export const speed = id => { const l = history().filter(x => x.id === id && !x.e && x.ms).slice(0, 10); return l.length ? l.reduce((a, x) => a + x.ms, 0) / l.length : null; };

// Qui est prêt, et qui répond à cette tâche.
const usable = id => { const l = link(id); return connected() && l?.model && l.on !== false && !provider(id).off && (provider(id).key !== true || keys.has(id)) && (!paid(id) || book().paid) && !(placeFor(id) === 'internet' && !online()); };
const card = id => { const l = link(id); return { id, name: l.name || l.model, place: placeFor(id), paid: paid(id), vision: l.vision === true, pout: l.pout }; };
export function readyList() { const out = local.ready() ? [{ id: 'local', name: local.status.name, place: 'appareil', paid: false, vision: false }] : []; if (store.state.ai && connected()) for (const p of PROVIDERS) if (p.api && usable(p.id)) out.push(card(p.id)); return out; }
export const choice = t => store.state.ai && book().tasks[t] || 'auto';
export function choose(t, id) { const b = book(); if (id === 'auto') delete b.tasks[t]; else b.tasks[t] = id; store.changed(); }
export const plan = t => route(t, readyList(), choice(t), PROVIDERS.map(p => ({ id: p.id, name: link(p.id)?.name || p.name })));
export function current(t = 'principale', via) {
  const l = readyList(), r = via ? { id: via, why: 'Tu l’as demandé pour cette question.' } : plan(t), c = l.find(x => x.id === r.id);
  if (c?.id === 'local') return { ...c, state: local.status.state, why: r.why }; if (c) return { ...c, state: busy ? 'busy' : 'ready', why: r.why };
  return { id: 'local', name: local.status.name, place: 'appareil', state: r.id === 'integre' && local.ready() ? 'off' : local.status.state, vision: false, why: r.why };
}
export const ready = t => ['ready', 'busy'].includes(current(t).state);
export const free = (t, via) => current(t, via).state === 'ready';
export const alternatives = (t, not) => others(t, readyList(), not).map(c => ({ id: c.id, name: c.name, place: c.place, paid: c.paid }));
export function stop() { ctl?.abort(); local.stop(); }

const fail = (text, o = {}) => Object.assign(new Error(text), o);
const host = l => { if (!/^https:\/\//.test(l.url) && !isHome(l.url)) throw fail('Adresse refusée : il faut https, ou un serveur sur cet ordinateur.'); if (/(^|\.)googleapis\.com$/.test(new URL(l.url).hostname)) throw fail(provider('gemini').off); };
const unreachable = l => isHome(l.url) ? 'Impossible de joindre le serveur sur cet ordinateur. Est-il lancé, et autorise-t-il cette page ?' : !online() ? 'Tu es hors ligne. Le professeur intégré, lui, marche toujours.' : 'Impossible de joindre le service. Vérifie ta connexion ; il est aussi possible que ce service refuse les demandes venant d’une page web.';
async function call(id, l, url, { body, signal, wait = 45e3 } = {}) {
  host(l); const A = adapters[provider(id).api], k = new AbortController(), t = setTimeout(() => k.abort('lent'), wait), off = () => k.abort('stop'); signal?.addEventListener('abort', off);
  try { const r = await fetch(url, { method: body ? 'POST' : 'GET', signal: k.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error', headers: A.headers(l, keys.get(id)), ...(body ? { body: JSON.stringify(body) } : {}) }); if (!r.ok) { const j = await r.json().catch(() => null), p = A.problem(r.status, j); throw fail(p.text, { ...p, status: r.status }); } return { r, k }; }
  catch (e) { if (signal?.aborted) throw fail('Arrêté', { stopped: true }); if (k.signal.aborted) throw fail(isHome(l.url) ? 'Le serveur sur ton ordinateur met trop de temps à répondre.' : 'Le service met trop de temps à répondre.'); throw e instanceof TypeError ? fail(unreachable(l)) : e; } finally { clearTimeout(t); }
}
// Vérifie une connexion sans rien faire payer : la liste des modèles est gratuite. Renvoie les modèles, avec ce que le service en dit.
export async function verify(id, o = {}) {
  const l = { id, url: provider(id).url, ...link(id), ...o }, A = adapters[provider(id).api]; if (!connected()) throw fail('Ouvre d’abord l’application avec tes IA.'); checking = id; tell();
  try { const c = A.check(l); let info = null; if (c) info = (await (await call(id, l, c)).r.json()).data; let list = null, err; for (const u of A.list(l)) { try { list = A.models(await (await call(id, l, u)).r.json()); break; } catch (e) { err = e; } } if (!list) throw err; seen[id] = { t: Date.now() }; return { info, models: list.map(m => enrich(id, m)) }; }
  catch (e) { seen[id] = { error: e.message, detail: e.detail }; throw e; } finally { checking = null; tell(); }
}
export async function inspect(id, model, o = {}) { const l = { id, url: provider(id).url, ...link(id), ...o }, d = adapters[provider(id).api].detail(l); if (!d) return {}; try { return d.read(await (await call(id, l, d.url, { body: d.body(model) })).r.json()); } catch { return {}; } }

export const last = { id: '', cost: null };
export async function chat(messages, o = {}) {
  const t = o.task || 'principale', p = current(t, o.via); if (p.id === 'local') { const s = performance.now(), out = await local.chat(messages.map(m => ({ ...m, content: typeof m.content === 'string' ? m.content : m.content.filter(x => x.type === 'text').map(x => x.text).join('\n') })), o); Object.assign(last, { id: 'local', cost: 0, ms: performance.now() - s }); return out; }
  if (busy) throw fail('Une réponse est déjà en cours.'); const id = p.id, l = { id, ...link(id) }, A = adapters[provider(id).api], guess = messages.reduce((a, m) => a + size(m), 0), w = limit(id, price(l, guess, o.max || 900) || 0); if (w) throw fail(w + ' Change-la dans Connexions IA, si tu veux.', { capped: true });
  busy = id; const mine = ctl = new AbortController(), a = { text: '', stop: '', inp: null, out: null }, t0 = performance.now(); let sent = false, first = 0, idle, err = ''; tell();
  try {
    const q = A.request(l, guard(messages), o), { r, k } = await call(id, l, q.url, { body: q.body, signal: mine.signal, wait: isHome(l.url) ? 18e4 : 6e4 }); sent = true; const quiet = () => { clearTimeout(idle); idle = setTimeout(() => k.abort('lent'), 6e4); }; quiet();
    try { for await (const d of events(r.body)) { quiet(); const n = a.text.length; A.read(d, a); if (a.text.length > n) { first ||= performance.now() - t0; o.onText?.(clean(a.text)); } } }
    catch (e) { if (mine.signal.aborted) {} else if (e.body) { const x = A.problem(e.status, e.body); throw fail(x.text, x); } else throw fail(a.text ? 'La réponse s’est coupée en route.' : unreachable(l)); }
    if (a.stop === 'refus' && !a.text) throw fail('Cette IA a refusé de répondre à cette demande.', { refused: true }); if (!a.text && !mine.signal.aborted) throw fail('Cette IA n’a rien répondu.'); seen[id] = { t: Date.now() }; return clean(a.text) + (a.stop === 'coupe' ? '…' : '');
  } catch (e) { if (mine.signal.aborted && !sent) return ''; err = e.message; if (!e.capped && !e.refused && !e.stopped) seen[id] = { error: e.message, detail: e.detail }; throw e; }
  finally { clearTimeout(idle); busy = null; if (sent) { const inp = Math.round(a.inp ?? guess), out = Math.round(a.out ?? a.text.length / 4), c = placeFor(id) === 'internet' ? price(l, inp, out) : 0; Object.assign(last, { id, cost: c, ms: first }); count(id, l, t, { inp, out, cost: c, exact: a.inp != null && a.out != null, ms: Math.round(first), error: err }); } tell(); }
}
// Consigne ajoutée à toute demande qui quitte l'appareil : l'élève peut être mineur.
const SAFE = 'L’élève est peut-être mineur : reste dans le cadre scolaire et adapté à son âge, refuse les contenus violents, sexuels ou dangereux, ne demande aucune information personnelle. S’il parle d’un danger ou d’une grande souffrance, dis-lui d’en parler tout de suite à un adulte de confiance ou aux secours.';
const guard = l => l[0]?.role === 'system' ? [{ ...l[0], content: `${l[0].content}\n\n${SAFE}` }, ...l.slice(1)] : [{ role: 'system', content: SAFE }, ...l];
const clean = s => s.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart();
// Une vraie petite question : elle compte dans la dépense, l'écran le dit avant.
export const test = id => chat([{ role: 'user', content: 'Réponds seulement par ces mots : je suis prêt.' }], { max: 60, via: id, task: 'explications' });
