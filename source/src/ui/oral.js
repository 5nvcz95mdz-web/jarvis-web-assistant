// Parler avec le prof : il parle, il écoute, il répond. Un toucher l'interrompt. Tout se passe sur l'appareil.
// C'est la même conversation que sur l'écran Prof : on peut passer de l'écrit à l'oral sans rien perdre.
import { html, raw, $, icon, toast } from './dom.js'; import { actions, leave } from './registry.js'; import * as store from '../core/store.js'; import * as ear from '../voice/ear.js'; import * as nat from '../voice/natural.js'; import { Player, element, engine } from '../learning/voice.js'; import { hello } from '../ai/roles.js'; import * as ai from '../ai/providers.js';
import { strip } from '../core/text.js'; import { spoken, choice } from '../voice/parole.js'; import { earOffer, voiceOffer } from './voice.js'; import { talk } from './teacher.js'; import { go, render } from './app.js';
let O = null;
const can = () => ear.here(), WORDS = { parle: 'Le prof parle. Touche pour l’interrompre.', ecoute: 'Je t’écoute. Touche quand tu as fini.', cherche: 'Je réfléchis…', attend: 'Touche pour parler.', ecrit: 'Écris ta réponse, ou utilise le micro du clavier.', demarre: 'J’allume le micro…' };
// Les installations facultatives restent pliées : la conversation garde la place, surtout sur téléphone.
const more = () => { const v = nat.here() || engine(store.state.profile).kind === 'appareil' ? '' : voiceOffer(), e = earOffer(); return String(v) || String(e) ? html`<details class="or-more"><summary>${String(v) && String(e) ? 'Une meilleure voix, et te parler sans wifi' : String(v) ? 'Une voix plus naturelle' : 'Te comprendre sans wifi'}</summary>${v}${e}</details>` : ''; };
function state(k, note) { if (!O) return; O.state = k; const d = $('#oral'); if (!d) return; d.dataset.state = k; $('#or-state').textContent = note || WORDS[k]; const b = $('#or-main'); b.innerHTML = String(icon({ parle: 'pause', ecoute: 'check', cherche: 'bulb', demarre: 'mic' }[k] || 'mic', 34)); b.setAttribute('aria-label', { parle: 'Interrompre et répondre', ecoute: 'J’ai fini de parler' }[k] || 'Parler'); b.disabled = k === 'cherche' || k === 'demarre' || k === 'ecrit' && !can(); }
const caption = t => { const e = $('#or-say'); if (e) e.innerHTML = String(html`${t}`); }, mine = t => { const e = $('#or-me'); if (e) { e.textContent = t; e.hidden = !t; } };
const extras = () => { const m = O.last, c = $('#or-picks'), h = $('#or-chips'); if (c) c.innerHTML = String(m?.choices ? html`${m.choices.map((x, i) => html`<button class="btn" data-act="or-pick" data-q="${x}"><b>${'ABCDEF'[i]}</b> ${x}</button>`)}` : ''); if (h) h.innerHTML = String(html`${talk.chips().map(([t, q]) => html`<button class="chip" data-act="or-pick" data-q="${q || t}">${t}</button>`)}`); };
function hush() { if (!O) return; O.turn++; O.play?.stop(); O.play = null; O.ctl?.abort(); O.ctl = null; }
async function speak(m) {
  hush(); O.last = m; extras(); const turn = O.turn, l = spoken(m), p = store.state.profile; if (!l.length) return listen(); state('parle'); caption(l[0].text);
  const done = await new Promise(ok => { O.play = new Player(l, { profile: p, rate: p.rate || 1, onLine: i => { if (O?.turn === turn) caption(l[i].text); }, onWait: w => { if (O?.turn === turn) $('#oral')?.toggleAttribute('data-wait', w); }, onEnd: () => ok(true) }); O.play.play().catch(e => { console.warn(e.message); ok(e); }); });
  if (O?.turn !== turn) return; if (done !== true && done?.name === 'NotAllowedError') return state('attend', 'Touche pour entendre le prof.'); caption(m.q?.split('\n').at(-1) || l.at(-1).text); listen();
}
async function listen() {
  if (!O) return; if (!can()) return state('ecrit'); hush(); const turn = O.turn, ctl = O.ctl = new AbortController(); mine(''); state(ear.status.state === 'prete' && O.mic ? 'ecoute' : 'demarre');
  try {
    O.mic ??= await ear.mic(); if (O?.turn !== turn) return; ear.ready().then(() => { if (O?.turn === turn && O.state === 'demarre') state('ecoute'); }, () => {}); // le son est gardé dès l'ouverture du micro : ce qui est dit pendant le démarrage n'est pas perdu
    const job = O.ear = ear.listen({ micro: O.mic, signal: ctl.signal, onText: t => { if (O?.turn === turn) mine(t); }, onLevel: v => { const o = $('#oral'); if (o) o.style.setProperty('--v', v.toFixed(2)); } }), text = await job.text; if (O?.turn !== turn) return; O.ear = null;
    if (!strip(text).replace(/[^a-z0-9]/g, '')) return state('attend', 'Je n’ai rien entendu. Touche quand tu veux parler.'); answer(text);
  } catch (e) { if (e.name === 'AbortError' || O?.turn !== turn) return; state('ecrit', e.message); }
}
async function answer(text) {
  if (!O) return; hush(); const turn = O.turn, m = O.last, t = m?.choices ? choice(text, m.choices) : text; mine(t); state('cherche'); const r = await talk.send(t); if (O?.turn !== turn) return; if (!r) return state('attend'); speak(r);
}
function finish() { if (!O) return; hush(); O.mic?.stop(); const d = $('#oral'); O = null; d?.close(); d?.remove(); render(true); }
export function openOral() {
  if (O) return; element(); const r = talk.role(), c = talk.course(), h = talk.chat(), last = h.messages.at(-1), d = document.createElement('dialog'); d.id = 'oral'; d.setAttribute('aria-label', 'Parler avec le prof'); O = { turn: 0, last: null };
  d.innerHTML = html`<header><div><b>${r.name}</b><small>${c.title}</small></div><button class="ib" data-act="or-end" aria-label="Terminer">${icon('x')}</button></header>
    <div class="or-mid"><p id="or-say" aria-live="polite"></p><div id="or-picks"></div><p id="or-me" hidden></p></div>
    <div class="or-low">${more()}<div class="chips" id="or-chips"></div><p id="or-state" role="status"></p><div class="or-bar"><button class="btn round" data-act="or-again" aria-label="Répéter">${icon('undo')}</button><button class="or-main" id="or-main" data-act="or-main"></button><button class="btn round" data-act="or-write" aria-label="Écrire au lieu de parler">${icon('edit')}</button></div><form class="row" data-submit="or-send" id="or-form" ${raw(can() ? 'hidden' : '')}><label class="sr" for="or-text">Ta réponse</label><input id="or-text" autocomplete="off" enterkeyhint="send" placeholder="Ta réponse"><button class="btn round" aria-label="Envoyer">${icon('send')}</button></form></div>`;
  d.addEventListener('cancel', e => { e.preventDefault(); finish(); }); document.body.append(d); d.showModal(); if (can()) ear.ready().catch(() => {}); try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch {}
  speak(last?.role === 'prof' ? last : { role: 'prof', text: h.messages.length ? 'On reprend. Que veux-tu faire ?' : hello(r.id, c.title) });
}
ear.onChange(s => { if (O && s.state === 'installee' && !O.on) { O.on = true; const f = $('#or-form'); if (f) f.hidden = true; if (O.state === 'ecrit') listen(); } });
actions['or-main'] = () => { if (!O) return; if (O.state === 'ecoute') return O.ear?.done(); if (O.state === 'parle') { hush(); caption(O.last?.q?.split('\n').at(-1) || $('#or-say').textContent); } listen(); };
actions['or-again'] = () => { if (O?.last && O.state !== 'cherche') speak(O.last); }; actions['or-write'] = () => { const f = $('#or-form'); f.hidden = !f.hidden; if (!f.hidden) { hush(); state('ecrit', 'Écris ta réponse.'); $('#or-text').focus(); } else listen(); };
actions['or-send'] = () => { const i = $('#or-text'), t = i.value.trim(); if (!t || O?.state === 'cherche') return; i.value = ''; answer(t); }; actions['or-pick'] = el => { if (O && O.state !== 'cherche') { if (O.last?.choices?.includes(el.dataset.q)) O.last = { ...O.last, choices: null }; answer(el.dataset.q); } }; actions['or-end'] = finish;
actions['oral-open'] = () => { if (!talk.ok()) return toast('Ajoute d’abord un cours : le prof parle à partir de lui.'); openOral(); }; actions['oral-course'] = el => { if (el.dataset.role) { store.state.profile.prof = el.dataset.role; store.changed(); } actions['ask-course']({ dataset: { id: el.dataset.id } }); setTimeout(openOral, 80); };
leave.push(() => { if (O) finish(); }); addEventListener('pagehide', () => { O?.mic?.stop(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && O) { hush(); O.mic?.stop(); O.mic = null; state('attend', 'En pause. Touche pour reprendre.'); } });
export const oralReady = () => ai.ready() || talk.ok();
