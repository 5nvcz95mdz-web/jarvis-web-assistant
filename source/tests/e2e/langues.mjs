// L'interface dans d'autres langues : choix, retour au français, sens de lecture de l'arabe, contenu du cours jamais traduit.
import assert from 'node:assert/strict'; import { open, nav, run, addText, IPHONE, IPAD, serve, still } from './kit.mjs'; import { riche } from './riche.mjs';
const COURS = 'La photosynthèse est le processus par lequel les plantes fabriquent du glucose. La chlorophylle est le pigment vert qui capte la lumière. Le chloroplaste est l’organite qui contient la chlorophylle.';
export const parle = async (p, l) => { await nav(p, 'reglages--affichage'); await p.click(`[data-act=p-lang][data-v=${l}]`); await p.waitForFunction(l => document.documentElement.lang === l && document.body.dataset.ready === '1', l); };
const h1 = p => p.locator('#view h1').first().innerText(), SCREENS = ['accueil', 'cours', 'prof', 'reviser', 'studio', 'cahiers', 'agenda', 'concentration', 'progres', 'cerveau', 'plus', 'preparer', 'examens', 'cartes', 'reglages', 'reglages--affichage', 'horsligne', 'aide', 'connexions'];
// Part des textes affichés encore en français, hors contenu des cours. Sert de garde-fou : un nouvel écran oublié fait monter ce nombre.
const reste = p => p.evaluate(() => { const names = new Set(Object.values(LOS.store.state.courses).flatMap(c => [c.title, ...c.analysis.notions.map(n => n.title || n.name || n.term)]).filter(Boolean).map(x => x.toLowerCase())); let all = 0; const fr = [], w = document.createTreeWalker(document.querySelector('#view'), 4); let n; while (n = w.nextNode()) { const t = n.data.trim(); if (!/\p{L}{3}/u.test(t) || n.parentElement.closest('script,style,svg,[translate=no]') || !n.parentElement.getClientRects().length || names.has(t.toLowerCase().replace(/\.$/, ''))) continue; all++; if (!/[\u0600-\u06ff]/.test(t)) fr.push(t.slice(0, 60)); } return { all, fr }; });
const arabe = opt => async () => {
  const p = await open({ opt }); await riche(p); await parle(p, 'ar'); assert.equal(await p.evaluate(() => document.documentElement.dir), 'rtl'); let all = 0; const fr = [];
  for (const s of SCREENS) { await nav(p, s); await still(p); const [w, max] = await p.evaluate(() => [document.documentElement.scrollWidth, screen.width]); assert.ok(w <= max + 1, `${s} déborde : ${w} pour ${max}`); const r = await reste(p); all += r.all; fr.push(...r.fr); }
  assert.ok(fr.length / all < .08, `${fr.length} textes français sur ${all} : ${[...new Set(fr)].slice(0, 12).join(' | ')}`); if (opt === IPAD) { const [rail, view] = await p.evaluate(() => ['#rail', '#view'].map(s => document.querySelector(s).getBoundingClientRect().left)); assert.ok(rail > view, 'le menu est à droite'); } assert.deepEqual(p.errs, []); return `${all - fr.length} textes traduits sur ${all}`;
};
const T = {
  'arabe-sur-iphone': arabe(IPHONE), 'arabe-sur-ipad': arabe(IPAD),
  async 'choisir-anglais-puis-revenir'() {
    const p = await open(); await addText(p, COURS, 'La photosynthèse', 'SVT'); await parle(p, 'en'); assert.equal(await h1(p), 'Display'); assert.equal(await p.evaluate(() => location.hash), '#reglages--affichage');
    await nav(p, 'cours'); assert.equal(await h1(p), 'My courses'); assert.match(await p.title(), /^My courses/); assert.match(await p.locator('#view').innerText(), /La photosynthèse/); assert.match(await p.locator('#rail').innerText(), /Review/);
    await nav(p, 'agenda'); assert.match(await p.locator('#view').innerText(), /Nothing to do for now/); await parle(p, 'fr'); await nav(p, 'cours'); assert.equal(await h1(p), 'Mes cours'); assert.deepEqual(p.errs, []);
    return 'cours gardé, page gardée, retour au français complet';
  },
  async 'accueil-en-espagnol'() {
    const p = await open({ level: null, opt: IPHONE }); await p.click('[data-act=p-lang][data-v=es]'); await p.waitForFunction(() => document.documentElement.lang === 'es' && document.body.dataset.ready === '1'); assert.match(await h1(p), /profesor de bolsillo/);
    await p.click('[data-id="3e"][data-act=set-level]'); await p.waitForFunction(() => location.hash === '#depart' && LOS.store.state.profile.level); await still(p); assert.match(await h1(p), /Empezamos juntos/); return 'dès le premier écran';
  },
  async 'une-seance-en-arabe-garde-le-cours-en-francais'() {
    const p = await open({ opt: IPAD }); await addText(p, COURS, 'La photosynthèse', 'SVT'); await parle(p, 'ar'); await nav(p, 'accueil'); await p.locator('[data-act=start-session],[data-act=session],.hero .btn').first().click(); await p.waitForSelector('.study'); await still(p);
    const t = await p.locator('#view').innerText(); assert.match(t, /[\u0600-\u06ff]/); assert.match(t, /photosynthèse|chlorophylle|chloroplaste/i); assert.doesNotMatch(t, /glucose.{0,3}و|و.{0,3}glucose/); assert.deepEqual(p.errs, []); return 'consignes en arabe, cours en français';
  },
  async 'langue-sans-internet'() {
    const s = await serve(), p = await open({ url: s.url + '/index.html', offline: false }); await p.waitForFunction(() => navigator.serviceWorker?.controller || navigator.serviceWorker?.ready.then(r => r.active)); await p.waitForTimeout(1500); await p.context().setOffline(true); await parle(p, 'en'); await nav(p, 'reviser'); assert.equal(await h1(p), 'Review'); await p.context().setOffline(false); s.close?.(); return 'la langue se charge sans réseau';
  },
};
await run(T);
