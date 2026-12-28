// Écrit un épisode audio à partir du cours. Chaque affirmation vient d'une phrase du cours et garde sa source ; le reste n'est que conduite de la conversation.
// Choix appuyés sur la recherche (docs/LEARNING_SCIENCE.md) : un élève qui se trompe et qu'on corrige, des arrêts pour répondre à voix haute, un rappel à la fin.
import { withArticle } from '../document/analyze.js'; import { cap, lowerFirst, stems, strip, words } from '../core/text.js';
export const FORMATS = [
  { id: 'duo', name: 'Dialogue', icon: 'chat', does: 'Un prof et un élève qui se trompe, puis comprend.' },
  { id: 'solo', name: 'Récit', icon: 'ear', does: 'Une seule voix raconte le cours, avec des arrêts.' },
  { id: 'oral', name: 'Interrogation', icon: 'timer', does: 'Des questions, un silence pour répondre, la réponse.' },
  { id: 'flash', name: 'Révision express', icon: 'cards', does: 'Seulement l’essentiel, juste avant le contrôle.' },
];
export const LENGTHS = [3, 5, 10, 15], DETAILS = [['simple', 'Simple'], ['normal', 'Normal'], ['approfondi', 'Approfondi']];
const dot = s => s.replace(/\s*[.;:,]?\s*$/, m => /[!?…]/.test(s.trim().at(-1)) ? '' : '.'), ART = /^(le |la |les |l['’]|un |une |des |du )/i, many = n => /^(les|des) /i.test(withArticle(n)) || /^des /i.test(n.def?.text || '');
let peers = []; export const setPeers = c => { peers = c.analysis.notions; }; // notions du cours en train d'être lu : « la sève élaborée » donne son article à « sève brute »
export const named = n => { let w = withArticle(n); if (!ART.test(w) && !n.formula && w.includes(' ')) { const o = peers.find(x => x !== n && ART.test(withArticle(x)) && strip(x.title).split(' ')[0] === strip(n.title).split(' ')[0]), a = o && withArticle(o).match(ART)[0]; if (a) w = a + lowerFirst(w); } return ART.test(w) || n.formula || /^[A-ZÉ]{2,}|^[A-ZÉ]\p{Ll}+ [A-ZÉ]/u.test(w) ? w : lowerFirst(w); };
// « La chlorophylle, c'est un pigment vert… » : la définition du cours, dite comme on parle.
export const told = n => { const d = n.def.text; return n.formula ? `La formule à retenir : ${dot(d)}` : ART.test(d) ? `${cap(named(n))}, ${many(n) ? 'ce sont' : 'c’est'} ${lowerFirst(dot(d))}` : `${cap(named(n))} : ${dot(d)}`; };
const reverse = n => ART.test(n.def.text) ? `Comment appelle-t-on ${lowerFirst(n.def.text).replace(/^des /, 'les ').replace(/\s*\.\s*$/, '')} ?` : `De quoi parle-t-on ? ${dot(n.def.text)}`;
export const because = w => cap(w.replace(/^(car|parce que|parce qu['’]|puisque|puisqu['’]|en effet,?)\s*/i, m => /qu['’]$/i.test(m.trim()) ? 'parce qu’' : 'parce que ').replace(/^parce que (?=[aeiouyéèêàâîôûh])/i, m => /^parce que (il|elle|on|un|une|ils|elles)\b/i.test(w.replace(/^car /, 'parce que ')) ? 'parce qu’' : m));
// Une confusion possible : une notion voisine, assez différente pour que l'erreur soit nette.
export const twin = (n, all) => { const a = new Set(stems(n.def.text)); return all.filter(x => x !== n && x.def && !x.formula && !n.formula && !!many(x) === !!many(n) && ART.test(x.def.text)).map(x => ({ x, near: x.chapterId === n.chapterId ? 1 : 0, same: stems(x.def.text).filter(w => a.has(w)).length / Math.max(1, stems(x.def.text).length), says: strip(x.def.text).includes(strip(n.title)) || strip(n.def.text).includes(strip(x.title)) })).filter(x => x.same < .5 && !x.says).sort((p, q) => q.near - p.near || q.same - p.same)[0]?.x; };
const secs = l => l.reduce((a, x) => a + words(x.text).length / 2.6 + (x.pause ?? .3), 0); export const lasting = l => Math.max(1, Math.round(secs(l) / 60));
// Un exemple utilisable seul : pas « Elle nourrit… » quand on ne sait plus qui est « elle ».
const LEAD = /^(par exemple|ainsi|exemple)\s*[,:]?\s*/i, vague = t => /^(il|elle|ils|elles|cela|ce|cette|ces|celui|celle)(?![\p{L}])/iu.test(t.replace(LEAD, '')); export const example = (n, ok = () => true) => { const e = n.examples.find(x => ok(x) && (!n.def || x.src.block === n.def.src.block && x.text.includes(n.title) || !vague(x.text))); return e ? { text: dot(cap(e.text.replace(LEAD, ''))), raw: e.text, src: e.src } : null; };
const wait = n => Math.min(9, 4 + Math.round(words(n.def?.text || '').length / 5));

// L'ouverture, les rappels et la fin prennent un temps variable : si l'épisode déborde de la durée demandée, on le refait plus court.
export function episode(course, o = {}) { let e = build(course, o), over = 0; const max = (o.minutes || 5) * 66; for (let k = 0; e && k < 4 && secs(e.lines) > max; k++) { over += secs(e.lines) - max + 6; const f = build(course, o, over); if (secs(f.lines) >= secs(e.lines)) break; e = f; } return e; }
function build(course, { format = 'duo', minutes = 5, detail = 'normal', chapterId = null, docs = null, info = null, weak = false } = {}, over = 0) {
  const a = course.analysis, ok = s => !docs || !s || docs.includes(s.doc), all = a.notions.filter(n => n.def && ok(n.def.src)), pool = all.filter(n => !chapterId || n.chapterId === chapterId); if (!pool.length) return null; peers = a.notions; let turn = [...course.title].reduce((h, c) => h * 31 + c.charCodeAt(0) >>> 0, 7) % 3; const turns = {}, one = l => { const k = l.at(-1).slice(0, 9); turns[k] ??= turn; return l[turns[k]++ % l.length]; }, defs = all.map(n => strip(n.def.text));
  const prof = (text, o = {}) => ({ who: 0, pause: .35, ...o, text }), eleve = (text, o = {}) => ({ who: 1, pause: .3, ...o, text }), solo = format === 'solo', duo = format === 'duo', chap = a.chapters.find(c => c.id === chapterId), title = chap?.title.replace(/^(?:chapitre|partie|item)\s*\d+\s*[:.–-]?\s*/i, '') || course.title;
  const fragile = n => { const m = info?.(n); return m && ['fragile', 'oubliee'].includes(m.status) ? 1 : 0; }, rank = [...pool].sort((x, y) => (weak ? fragile(y) - fragile(x) : 0) || !!y.main - !!x.main || a.notions.indexOf(x) - a.notions.indexOf(y));
  const causes = n => a.causes.filter(c => { const k = new Set(stems(c.claim + ' ' + c.why)); return ok(c.src) && stems(n.title).every(w => k.has(w)); }), used = new Set(), extra = [];
  // Chaque notion donne un noyau, puis des ajouts pris tant qu'il reste du temps.
  const parts = new Map(); let left = minutes * 60 - (format === 'flash' ? 12 : format === 'oral' ? 18 : 45) - over;
  const core = (n, i) => {
    const src = n.def.src, t = named(n), T = cap(t), is = told(n);
    if (format === 'flash') return [prof(is, { src, pause: .8 })];
    if (format === 'oral') return n.formula ? [prof(`Quelle formule relie ces grandeurs : ${n.title} ?`, { pause: 7, ask: true }), prof(is, { src, pause: 1 })] : i % 3 === 1 ? [prof(reverse(n), { pause: 5, ask: true, src }), prof(`${T}.`, { pause: 1.2 })] : [prof(`${many(n) ? 'Que sont' : 'Qu’est-ce que'} ${t} ?`, { pause: wait(n), ask: true }), prof(is, { src, pause: 1 })];
    if (solo) return [prof(is, { src, pause: .6 })];
    if (n.formula) return [prof(is, { src, pause: .6 }), eleve('Je la redis une fois à voix haute, et je l’écris.', { pause: 4 })];
    const o = twin(n, pool), k = i % 4;
    if (k === 1 && o) { used.add(n.id); return [prof(`Et ${t}, tu saurais dire ce que ${many(n) ? 'ce sont' : 'c’est'} ?`), eleve(`Attends… ${many(n) ? 'ce ne sont pas' : 'ce n’est pas'} ${lowerFirst(o.def.text).replace(/\s*\.\s*$/, '')} ?`, { wrong: true }), prof(`${one([`Non, là tu décris ${named(o)}.`, `Presque, mais ça, c’est ${named(o)}.`, `Attention : tu viens de définir ${named(o)}.`])} ${is}`, { src }), eleve(one(['D’accord, je confondais les deux.', 'Ah oui, je les mélangeais.', 'Compris. Je note les deux côte à côte.']), { pause: .7 })]; }
    if (k === 2) return [prof(`Je te donne la définition, tu cherches le mot. ${reverse(n)}`, { pause: 4, ask: true, src }), eleve(`${T} !`), prof(one(['Exactement.', 'C’est ça.', 'Oui, bien vu.']), { pause: .6 })];
    if (k === 3) return [eleve(`Là, il y a un mot que j’entends partout : ${t}. ${many(n) ? 'Ce sont' : 'C’est'} quoi, au juste ?`), prof(is, { src, pause: .7 })];
    return [eleve([`Alors, ${t}, concrètement, ${many(n) ? 'ce sont' : 'c’est'} quoi ?`, `On m’a parlé ${/^les /i.test(t) ? 'des ' + t.slice(4) : /^le /i.test(t) ? 'du ' + t.slice(3) : /^(la |l['’]|un |une )/i.test(t) ? 'de ' + t : 'de ' + t}. Tu peux m’expliquer ?`][i % 8 ? 1 : 0]), prof(is, { src, pause: .7 })];
  };
  const more = n => {
    const L = [], e = example(n, x => ok(x.src) && !used.has(x.text)), c = causes(n)[0], p = n.sentences.filter(s => ok(s.src) && s.text.length > 25 && s.text !== e?.raw && !strip(s.text).includes(strip(n.def.text).slice(0, 40)) && !(c && s.text.includes(c.claim)) && !defs.some(d => d.length > 12 && strip(s.text).includes(d.slice(0, 60))) && !/^(on appelle|il|elle|ils|elles|cela|ce|cette)\b/i.test(s.text)).slice(0, detail === 'approfondi' ? 3 : 1);
    if (e) used.add(e.raw); if (e) L.push(duo ? [eleve('Tu as un exemple ?'), prof(e.text, { src: e.src, pause: .6 })] : [prof(`Un exemple. ${e.text}`, { src: e.src, pause: .6 })]);
    if (c && detail !== 'simple' && !used.has(c)) { used.add(c); L.push(duo ? [prof(`${dot(cap(c.claim))} Tu vois pourquoi ?`, { pause: 4, ask: true }), eleve(`${dot(because(c.why))}`), prof(one(['Oui. Retiens la raison, pas seulement la phrase.', 'Voilà. Si tu sais dire pourquoi, tu as compris.', 'C’est ça, et c’est souvent ce qu’on te demande au contrôle.']), { src: c.src })] : [prof(`${dot(cap(c.claim))} Pourquoi ? Réfléchis un instant.`, { pause: 4, ask: true }), prof(dot(because(c.why)), { src: c.src, pause: .6 })]); }
    if (detail !== 'simple') for (const s of p) { if (used.has(s.text)) continue; used.add(s.text); L.push(duo ? [eleve(['Et il y a autre chose à savoir dessus ?', 'Qu’est-ce qu’il faut ajouter ?', 'Et dans le cours, ils en disent quoi d’autre ?'][extra.length++ % 3]), prof(dot(s.text), { src: s.src, pause: .5 })] : [prof(dot(s.text), { src: s.src, pause: .5 })]); }
    return L;
  };
  for (const [i, n] of rank.entries()) { const l = core(n, i), d = secs(l); if (parts.size && left - d < 0) break; left -= d; parts.set(n, [l]); }
  if (!['oral', 'flash'].includes(format)) for (const n of [...parts.keys()]) for (const l of more(n)) { const d = secs(l); if (left - d < 0) break; left -= d; parts.get(n).push(l); }
  const list = [...parts.keys()].sort((x, y) => a.notions.indexOf(x) - a.notions.indexOf(y)), out = [], n0 = list.find(n => n.main && !n.formula) || list[0], topics = `${list.length} notion${list.length > 1 ? 's' : ''}`;
  if (format === 'flash') out.push(prof(`${dot(cap(title))} L’essentiel, en ${topics}.`, { pause: .9 })); else if (format === 'oral') out.push(prof(`${dot(cap(title))} Je pose une question, tu réponds à voix haute pendant le silence, puis tu vérifies.`, { pause: 1 }));
  else if (solo) out.push(prof(`${dot(cap(title))} Voici ${topics} à retenir. Écoute, et réponds à voix haute quand je m’arrête.`, { pause: .8 }));
  else out.push(prof(`Bonjour ! Aujourd’hui, on parle d’un cours : ${dot(lowerFirst(title))} Il y a ${topics} à retenir.`), eleve(one(['Et moi, je pose les questions qu’on n’ose pas toujours poser en classe.', 'Et moi, je découvre en même temps que toi. Je vais sûrement me tromper.', 'Moi, je vais essayer de tout comprendre. Interromps-moi si je me trompe.']), { pause: .6 }));
  if (['duo', 'solo'].includes(format) && !n0.formula && list.length > 2) out.push(prof(`Avant de commencer, essaie. À ton avis, ${many(n0) ? 'que sont' : 'qu’est-ce que'} ${named(n0)} ?`, { pause: 6, ask: true }), prof(one(['Pas grave si tu n’es pas sûr. Chercher la réponse aide déjà à la retenir.', 'Garde ta réponse en tête, on la vérifie dans un instant.']), { pause: .7 }));
  let ch = null, since = [];
  list.forEach((n, i) => {
    if (n.chapterId !== ch && !chapterId) { ch = n.chapterId; const c = a.chapters.find(x => x.id === ch), name = c?.title.replace(/^(?:chapitre|partie|item)\s*\d+\s*[:.–-]?\s*/i, ''); if (c && a.chapters.length > 1 && strip(name) !== strip(title)) out.push(prof(i ? `${['On passe à la suite', 'Partie suivante', 'On avance'][i % 3]} : ${dot(lowerFirst(name))}` : `On commence par : ${dot(lowerFirst(name))}`, { chapter: name, pause: .7 })); }
    parts.get(n).forEach(l => out.push(...l)); if (!n.formula) since.push(n);
    if (['duo', 'solo'].includes(format) && since.length >= 3 && i < list.length - 1) { const [x, y] = since.slice(-3); out.push(prof(`On s’arrête un instant. Sans regarder ton cours, redis à voix haute ce que ${many(x) ? 'sont' : 'c’est que'} ${named(x)}${y ? `, puis ${named(y)}` : ''}.`, { pause: 9, ask: true }), prof(`${told(x)}${y ? ' ' + told(y) : ''}`, { src: x.def.src, pause: .8 })); since = []; }
  });
  const back = list.filter(n => !n.formula).slice(0, 3);
  if (['duo', 'solo'].includes(format) && back.length > 1) { if (duo) out.push(eleve('Je peux essayer de résumer ?')); out.push((duo ? eleve : prof)(`${duo ? 'Alors, à retenir' : 'Ce qu’il faut garder'} : ${list.filter(n => !n.formula).slice(0, 6).map(named).join(', ')}.`, { pause: .6 }), prof('Dernier effort. Je dis un mot, tu l’expliques à voix haute.', { pause: .5 })); for (const n of back.slice(-2)) out.push(prof(`${cap(named(n))}.`, { pause: wait(n), ask: true }), prof(told(n), { src: n.def.src, pause: .7 })); }
  out.push(prof(format === 'flash' ? 'C’est tout. Ferme les yeux, et redis ce qui te revient.' : 'C’est fini pour aujourd’hui. Reteste-toi demain, sans réécouter d’abord : c’est là que ça se fixe.', { pause: .3 }));
  return { title: cap(title), format, lines: out, notions: list.map(n => n.id), rest: pool.length - list.length };
}
