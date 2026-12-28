// Supports construits à partir du cours. Rien n'est ajouté : chaque ligne renvoie à son passage.
import { withArticle } from '../document/analyze.js';
import { cap, lowerFirst, cut, sentences, words } from '../core/text.js';
export function sheet(course, depth = 1) { // 0 simple, 1 normal, 2 approfondi
  const a = course.analysis;
  return a.chapters.map(c => {
    const ns = c.notionIds.map(i => a.notions.find(n => n.id === i)).filter(Boolean).filter(n => depth > 0 || n.main || n.def);
    return { id: c.id, title: c.title, notions: ns.map(n => ({ id: n.id, title: n.title, def: n.def ? { ...n.def, text: depth === 0 ? sentences(n.def.text)[0] : n.def.text } : n.sentences[0], points: depth === 0 ? [] : n.sentences.filter(s => !n.def || !s.text.includes(n.def.text.slice(1, 40))).slice(0, depth === 2 ? 8 : 2), examples: n.examples.slice(0, depth === 2 ? 4 : 1), prereq: n.prereq, difficulty: n.difficulty, nature: n.nature })),
      formulas: a.formulas.filter(f => f.chapterId === c.id), causes: depth ? a.causes.filter(x => x.chapterId === c.id).slice(0, depth === 2 ? 20 : 3) : [], tables: a.tables.filter(t => t.chapterId === c.id), lists: a.lists.filter(l => l.chapterId === c.id).slice(0, depth === 0 ? 1 : 20) };
  }).filter(c => c.notions.length || c.formulas.length || c.tables.length || c.lists.length);
}
export const glossary = course => course.analysis.notions.filter(n => n.def).map(n => ({ id: n.id, term: n.title, def: n.def.text, src: n.def.src })).sort((a, b) => a.term.localeCompare(b.term, 'fr'));
// Script audio : liste de répliques {who:0|1, text, pause (secondes), chapter}.
export function script(course, mode = 'cours', chapterId = null) {
  const sh = sheet(course, mode === 'rapide' ? 0 : 1).filter(c => !chapterId || c.id === chapterId), out = []; const say = (text, o = {}) => out.push({ who: 0, pause: .4, ...o, text });
  const stop = s => s.replace(/\s*[.;:,]?\s*$/, '.');
  if (!chapterId) say(`${course.title}. ${({ cours: 'Le cours, chapitre par chapitre.', dialogue: 'On en parle à deux.', questions: 'Questions et réponses. Réponds à voix haute pendant le silence.', rapide: 'L’essentiel, en version courte.' })[mode]}`, { pause: .8 });
  sh.forEach((c, i) => {
    say(`${sh.length > 1 ? `Chapitre ${i + 1}. ` : ''}${stop(c.title.replace(/^(?:chapitre|partie|item)\s*\d+\s*[:.–-]?\s*/i, '') || c.title)}`, { chapter: c.title, pause: .8 });
    c.notions.forEach((n, j) => {
      const N = course.analysis.notions.find(x => x.id === n.id), t = withArticle(N), d = n.def?.text; if (!d) return;
      if (mode === 'dialogue') {
        say([`Et ${t}, tu l’expliques comment ?`, `Passons à : ${t}. Qu’est-ce qu’il faut retenir ?`, `Je bloque un peu ici : ${t}.`][j % 3], { who: 1 });
        say(stop(d)); if (n.examples[0]) { say('Tu as un exemple dans le cours ?', { who: 1 }); say(stop(n.examples[0].text)); }
        else if (n.points[0]) { say('Autre chose à savoir ?', { who: 1 }); say(stop(n.points[0].text)); }
        if (j % 3 === 2) say('Mets sur pause, et redis cette idée avec tes mots.', { who: 1, pause: 4 });
      } else if (mode === 'questions') { say(`Question. ${/^les /.test(t) ? 'Que sont' : 'Définis'} ${t}.`, { pause: 6 }); say(`Réponse. ${stop(d)}`, { pause: 1.2 }); }
      else { say(`${cap(t)}. ${stop(d)}`, { pause: .7 }); if (mode === 'cours') { for (const p of n.points.slice(0, 1)) say(stop(p.text)); for (const e of n.examples) say(stop(e.text)); } }
    });
    if (mode !== 'questions') for (const f of c.formulas.slice(0, 3)) say(`Formule à retenir. ${f.text.replace(/=/g, ' égale ').replace(/→/g, ' donne ').replace(/\//g, ' sur ')}`);
    if (mode === 'cours' && c.notions.length) say('Avant de continuer : cite de mémoire les notions de ce chapitre.', { pause: 6 });
  });
  say('Fin. Pour que ça tienne, reteste-toi demain.', { pause: 0 });
  return out;
}
export const minutes = s => Math.max(1, Math.round((s.reduce((a, l) => a + words(l.text).length / 2.5 + l.pause, 0)) / 60));
