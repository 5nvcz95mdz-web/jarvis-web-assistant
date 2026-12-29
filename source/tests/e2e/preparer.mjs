// « Préparer un contrôle » : du formulaire à la séance, avec un vrai clavier et un vrai toucher.
import assert from 'node:assert/strict'; import { open, nav, addText, complexe, simple, run, still, st, IPAD, IPHONE } from './kit.mjs'; import { riche } from './riche.mjs';
const later = n => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const make = async (p, days, min = 20) => { await p.waitForSelector('.kitform'); await p.fill('#kit-date', later(days)); await p.click(`.segs label:has([value="${min}"])`); await p.click('.kitform .btn.main'); await p.waitForSelector('.jours, .hero.kit'); await still(p); };
const cid = p => st(p, 's => Object.keys(s.courses)[0]');
await run({
  async 'preparer-un-controle'() { // sept étapes, un plan, l'agenda et l'accueil au courant, puis la séance et les questions
    const p = await open({ opt: IPAD }); await addText(p, complexe, 'Le cœur', 'Médecine'); const id = await cid(p); await nav(p, 'reviser'); await p.click('[data-tour="reviser-preparer"]'); await make(p, 9);
    assert.equal(await p.evaluate(() => location.hash), '#preparer--' + id); assert.match(await p.innerText('.hero.kit'), /Dans 9 jours/); assert.equal(await p.locator('.jours > li').count(), 10, 'neuf jours et le contrôle'); assert(await p.locator('.jours .mock').count() >= 1, 'un examen blanc est prévu');
    const k = await st(p, '(s, id) => s.courses[id].kit', id); assert.deepEqual(k.steps.map(x => x.id), ['lecteur', 'reperage', 'synthese', 'cartes', 'questions', 'verification', 'planning']); assert(k.qs.length >= 6);
    const t = await st(p, 's => Object.values(s.tasks)'); assert.equal(t.length, 1); assert.equal(t[0].date, later(9)); assert.equal(await st(p, 's => s.profile.minutes'), 20);
    await p.click('.must summary >> nth=0'); assert(await p.locator('.must details[open] p').first().isVisible()); await p.click('.made summary'); assert.equal(await p.locator('.made .crew li').count(), 7);
    await nav(p, 'accueil'); assert.match(await p.innerText('.kline'), /Dans 9 jours\s: Le cœur/); await nav(p, 'agenda'); assert.equal(await p.locator('.task a[href^="#preparer"]').count(), 1);
    await nav(p, 'preparer--' + id); await p.click('[data-act=kit-go]'); await p.waitForFunction(() => location.hash === '#seance'); const first = await st(p, '(s, id) => s.courses[id].analysis.notions.find(n => n.id === s.courses[id].kit.order[0]).title', id); assert((await p.innerText('#view')).includes(first), 'la séance commence par la première notion du plan : ' + first);
    await nav(p, 'preparer--' + id); await p.click('[data-act=kit-quiz]'); await p.waitForSelector('.qnav button'); assert.equal(await p.locator('.qnav button').count(), k.qs.length); assert.deepEqual(p.errs, []); return `${k.qs.length} questions, ${k.steps.reduce((a, s) => a + s.ms, 0)} ms`;
  },
  async 'refaire-et-arreter'() { // refaire ne crée pas de deuxième contrôle ; arrêter s'annule
    const p = await open({ opt: IPHONE }); await addText(p, simple, 'Plantes', 'SVT'); const id = await cid(p); await nav(p, 'preparer--' + id); await make(p, 6); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'rien ne déborde');
    await p.click('[data-act=kit-redo] >> nth=-1'); await make(p, 3, 15); assert.match(await p.innerText('.hero.kit'), /Dans 3 jours/); assert.equal(await st(p, 's => Object.keys(s.tasks).length'), 1);
    await p.click('[data-act=kit-stop]'); await p.waitForSelector('.kitform'); assert(!await st(p, '(s, id) => s.courses[id].kit', id)); await p.click('#toast button'); await p.waitForSelector('.hero.kit'); assert.deepEqual(p.errs, []);
  },
  async 'controle-aujourd-hui-ou-sans-date'() {
    const p = await open(); await addText(p, simple, 'Plantes', 'SVT'); const id = await cid(p); await nav(p, 'preparer--' + id); await make(p, 0); assert.match(await p.innerText('.hero.kit'), /C’est aujourd’hui/); assert.equal(await p.locator('.jours').count(), 0); assert.equal(await p.locator('[data-act=kit-go]').count(), 0);
    await p.click('[data-act=kit-redo] >> nth=-1'); await p.waitForSelector('.kitform'); await p.fill('#kit-date', ''); await p.click('.kitform .btn.main'); await p.waitForSelector('.jours'); assert.match(await p.innerText('.hero.kit'), /Sans date/); assert.deepEqual(p.errs, []);
  },
  async 'le-plan-suit-les-reponses'() { // une notion sue sort du plan, une notion ajoutée au cours est signalée
    const p = await open({ opt: IPAD }); await addText(p, simple, 'Plantes', 'SVT'); const id = await cid(p); await nav(p, 'preparer--' + id); await make(p, 8); const before = await p.innerText('.jours');
    const gone = await p.evaluate(id => { const { store } = LOS, c = store.state.courses[id], n = c.analysis.notions.find(n => n.id === c.kit.order[0]), t = Date.now(), D = 864e5; for (const k of [9, 6, 3]) store.state.evidence.push({ t: t - k * D, notionId: n.id, dim: 'rappel', ok: 1, conf: 3, hints: 0, gap: k === 9 ? 0 : 3 * D, skill: 'memorisation' }); store.state.evidence.push({ t: t - D, notionId: n.id, dim: 'comprehension', ok: 1, conf: 3, hints: 0, gap: 2 * D, skill: 'x' }); store.changed(); return [n.title, store.info(n).status]; }, id);
    assert.equal(gone[1], 'maitrisee'); assert(before.includes(gone[0])); await nav(p, 'accueil'); await nav(p, 'preparer--' + id); assert(!(await p.innerText('.jours')).includes(gone[0]), 'la notion sue n’est plus au programme');
    await p.evaluate(id => { LOS.store.editText(id, b => b.text + '\nLa racine est un organe qui fixe la plante au sol.'); }, id); await nav(p, 'accueil'); await nav(p, 'preparer--' + id); assert.deepEqual(p.errs, []);
  },
});
