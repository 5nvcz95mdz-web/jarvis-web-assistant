// Enregistrement du cours et réécoute. Pendant la réécoute, ce qui n'était pas encore écrit est estompé, et toucher un trait ramène au moment où il a été écrit.
import { L } from '../core/locale.js'; import { html, raw, $, icon, toast, plural, slug } from './dom.js'; import { actions } from './registry.js'; import * as store from '../core/store.js'; import * as rec from '../notebook/recorder.js'; import * as books from '../notebook/books.js'; import { file } from '../notebook/pages.js';
import { ask, confirmBox, menu, deliver } from './overlay.js'; import { clock } from '../organize/timer.js'; import { go } from './app.js';
function toCourse(f, nb) { close(); go('ajouter'); setTimeout(() => { const t = $('#add-title,[name=title]'); if (t && !t.value) { t.value = nameOfFile(f); t.dispatchEvent(new Event('input', { bubbles: true })); } actions.files({ files: [f], value: '' }); }, 120); } const nameOfFile = f => f.name.replace(/\.\w+$/, '');
let P = null, where = () => null; export const connect = f => { where = f; }; // P : réécoute en cours ; where() : cahier ouvert à l'écran
const box = () => $('#rec'), SPEEDS = [1, 1.25, 1.5, 2, .75], num = x => String(x).replace('.', ',');
const nameOf = r => r.title || 'Cours du ' + new Date(r.t0).toLocaleString(L.tag, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const span = s => clock(s * 1000);

function draw() {
  const e = box(), c = rec.current(); if (!e) return; const on = !!(c || P); e.hidden = !on; document.body.toggleAttribute('data-rec', on); e.className = c ? 'live' : 'player'; const ink = where()?.ink; if (ink) { ink.foot = on ? 160 : 90; }
  if (c) { const nb = books.get(c.nbId), here = where()?.nb.id === c.nbId; e.innerHTML = html`<span class="dot ${c.paused ? 'off' : ''}" aria-hidden="true"></span><time role="timer" aria-label="Durée enregistrée">${span(c.sec)}</time>${here ? '' : html`<a href="#cahier--${c.nbId}">${nb?.title || 'Cahier'}</a>`}<button class="ib" data-act="rec-pause" aria-label="${c.paused ? 'Reprendre l’enregistrement' : 'Mettre en pause'}">${icon(c.paused ? 'mic' : 'pause', 20)}</button>${here ? html`<button class="ib" data-act="rec-mark" aria-label="Poser un repère" title="Poser un repère">${icon('flag', 20)}</button>` : ''}<button class="tx" data-act="rec-stop">Terminer</button>`; return; }
  if (!P) { e.innerHTML = ''; return; } const r = P.rec;
  e.innerHTML = html`<div class="ph"><b>${nameOf(r)}</b><button class="ib" data-act="play-more" aria-label="Options de l’enregistrement" aria-haspopup="menu">${icon('more', 20)}</button><button class="ib" data-act="play-close" aria-label="Fermer la réécoute">${icon('x', 20)}</button></div>
    <div class="track">${r.marks.filter(m => m.label).map(m => html`<i style="left:${(m.a / r.dur * 100).toFixed(2)}%" aria-hidden="true"></i>`)}<input type="range" id="play-at" min="0" max="${r.dur}" step=".1" value="${P.audio.currentTime}" aria-label="Position dans l’enregistrement"></div>
    <div class="pc"><span class="t"><time id="play-t">${span(P.audio.currentTime)}</time> / ${span(r.dur)}</span><button class="tx" data-act="play-jump" data-d="-10" aria-label="Reculer de 10 secondes">−10 s</button><button class="ib go" data-act="play-go" id="play-go" aria-label="Écouter">${icon('play', 24)}</button><button class="tx" data-act="play-jump" data-d="10" aria-label="Avancer de 10 secondes">+10 s</button><button class="tx" data-act="play-speed" id="play-speed" aria-label="Vitesse">${num(P.audio.playbackRate)} ×</button></div>`;
  $('#play-at').oninput = ev => { seek(+ev.target.value); }; face();
}
function face() { const b = $('#play-go'); if (!b || !P) return; const on = !P.audio.paused; b.innerHTML = String(icon(on ? 'pause' : 'play', 24)); b.setAttribute('aria-label', on ? 'Mettre en pause' : 'Écouter'); }
const pageAt = t => P.rec.marks.filter(m => m.a <= t + .05).at(-1)?.page;
// Accorde la page affichée et les traits avec le moment écouté.
function follow(force = false) {
  if (!P) return; const t = P.audio.currentTime, i = $('#play-at'), l = $('#play-t'), w = where(); if (i && document.activeElement !== i || force) i && (i.value = t); if (i) i.setAttribute('aria-valuetext', span(t)); if (l && l.textContent !== span(t)) l.textContent = span(t);
  const pg = pageAt(t); if (pg !== P.page) { P.page = pg; if (pg && w?.nb.id === P.nb.id && w.page?.id !== pg && P.nb.pages.some(p => p.id === pg)) P.open(pg); } (w?.ink || w?.editor)?.listen(P.rec.id, t);
}
function seek(t) { if (!P) return; P.audio.currentTime = Math.max(0, Math.min(P.rec.dur - .05, t)); follow(true); }
export const playing = () => P?.rec.id; export const hear = t => { seek(t - .4); P?.audio.play().catch(() => {}); };
export async function play(nb, r, open) {
  close(); const b = await file(r.file); if (!b) return toast('Le son est resté sur l’appareil où il a été enregistré. Une sauvegarde qui contient les enregistrements l’apportera ici.');
  const audio = new Audio(), url = URL.createObjectURL(b), me = P = { nb, rec: r, audio, url, open }; audio.preload = 'auto'; audio.src = url;
  // Un fichier enregistré par le navigateur n'annonce pas toujours sa durée : aller à la fin une fois la fait calculer.
  await new Promise(ok => { audio.onloadedmetadata = () => { if (Number.isFinite(audio.duration)) return ok(); audio.ontimeupdate = () => { audio.ontimeupdate = null; audio.currentTime = 0; ok(); }; audio.currentTime = 1e9; }; audio.onerror = () => ok(false); setTimeout(ok, 4000); }); if (P !== me) return;
  if (audio.error) { close(); return toast('Ce navigateur ne sait pas lire cet enregistrement. Exporte le son pour l’ouvrir ailleurs.'); }
  audio.ontimeupdate = () => follow(); audio.onplay = audio.onpause = face; audio.onended = () => { face(); follow(); }; draw(); audio.currentTime = 0; follow(true); audio.play().catch(() => {});
}
export function close() { if (!P) return; const { audio, url } = P; P = null; audio.pause(); audio.removeAttribute('src'); URL.revokeObjectURL(url); (where()?.ink || where()?.editor)?.listen(null); draw(); }
// Appelé quand une page s'affiche ou quand on quitte le cahier.
export function shown(w) { const c = rec.current(); if (c && w && c.nbId === w.nb.id) rec.mark(w.page.id); if (P && w?.nb.id !== P.nb.id) close(); draw(); if (P) { P.page = pageAt(P.audio.currentTime); (w.ink || w.editor)?.listen(P.rec.id, P.audio.currentTime); } }

export async function begin(nb, page) {
  close(); if (!store.state.recOk) { const r = await ask({ title: 'Enregistrer le cours', yes: 'Démarrer', body: html`<p>Le son est lié à ce que tu écris. En réécoutant, tu touches un mot et tu retrouves ce qui se disait à ce moment.</p><ul><li>Demande d’abord l’accord de la personne qui parle.</li><li>Le son reste sur cet appareil. Une heure prend environ 20 Mo.</li><li>Garde l’application à l’écran. Sur iPhone et iPad, l’enregistrement se met en pause si tu ouvres une autre application.</li></ul>` }); if (!r) return; store.state.recOk = true; }
  try { await rec.start(nb, page.id); toast('Enregistrement en cours'); } catch (e) { toast(e.message); }
}
export const items = (nb, page, open) => { const c = rec.current(), l = rec.list(nb); return [c ? { t: 'Terminer l’enregistrement', i: 'stop', run: end } : { t: 'Enregistrer le cours', i: 'mic', sub: rec.possible() ? 'Le son suit ce que tu écris' : 'Ce navigateur ne le permet pas', off: !rec.possible(), run: () => begin(nb, page) }, ...(l.length ? [null] : []), ...l.map(r => ({ t: nameOf(r), i: 'play', sub: `${span(r.dur)}${r.marks.some(m => m.label) ? ', ' + plural(r.marks.filter(m => m.label).length, 'repère') : ''}`, off: !!c, run: () => play(nb, r, open) }))]; };
async function end() { const r = await rec.stop(); draw(); toast(r ? `Enregistrement gardé, ${span(r.dur)}` : 'Rien n’a été enregistré'); }
Object.assign(actions, {
  'rec-pause': () => rec.current()?.paused ? rec.resume() : rec.pause(), 'rec-stop': () => end(), 'rec-mark': () => { const w = where(); if (!w?.page) return; const a = rec.mark(w.page.id, 'Repère'); if (a != null) toast(`Repère posé à ${span(a)}`); },
  'play-go': () => { if (!P) return; P.audio.paused ? P.audio.play().catch(() => {}) : P.audio.pause(); }, 'play-close': () => close(), 'play-jump': el => P && seek(P.audio.currentTime + +el.dataset.d), 'play-speed': el => { if (!P) return; const v = SPEEDS[(SPEEDS.indexOf(P.audio.playbackRate) + 1) % SPEEDS.length]; P.audio.playbackRate = v; el.textContent = num(v) + ' ×'; },
  'play-more': el => { if (!P) return; const { rec: r, nb } = P; menu(el, [...r.marks.filter(m => m.label).map(m => ({ t: `${m.label} à ${span(m.a)}`, i: 'flag', run: () => hear(m.a) })), r.marks.some(m => m.label) && null, { t: 'Renommer', i: 'edit', run: async () => { const v = await ask({ title: 'Nom de l’enregistrement', body: html`<label class="field">Nom<input name="title" value="${nameOf(r)}" maxlength="80"></label>` }); if (v?.title?.trim()) { r.title = v.title.trim(); books.changed(nb); draw(); } } },
    { t: 'En faire un cours écrit', i: 'edit', sub: 'L’app écoute et écrit, sans internet', run: async () => { const b = await file(r.file); if (b) toCourse(new File([b], `${nameOf(r)}.${/mp4/.test(b.type) ? 'm4a' : 'webm'}`, { type: b.type }), nb); } }, { t: 'Exporter le son', i: 'share', run: async () => { const b = await file(r.file); if (b) deliver(b, `${slug(nameOf(r))}.${/mp4/.test(b.type) ? 'm4a' : /ogg/.test(b.type) ? 'ogg' : 'webm'}`, 'Son enregistré'); } }, null, { t: 'Supprimer l’enregistrement', i: 'trash', danger: true, run: async () => { if (!await confirmBox('Supprimer cet enregistrement ? Ce que tu as écrit reste, le son est perdu.')) return; close(); rec.remove(nb, r.id); toast('Enregistrement supprimé'); } }]); }
});
rec.onRecord(e => { if (e?.note) toast(e.note); if (e === 'coupe') toast('Le micro est occupé ailleurs. L’enregistrement reprendra tout seul.'); draw(); });
setInterval(() => { const c = rec.current(), t = c && $('#rec time'); if (t) { const s = span(c.sec); if (t.textContent !== s) t.textContent = s; } }, 500);
addEventListener('beforeunload', e => { if (rec.current()) e.preventDefault(); });
