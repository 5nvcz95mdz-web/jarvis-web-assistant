// Banc d'ouverture : lance la page livrée dans des conditions variées, comme elle peut l'être chez un joueur.
//   node ouverture.cjs <page.html> <dossier des images> [profil,profil…]        (JEU=fichier.gba pour une page sans jeu inclus)
// Pour chaque profil : ce que montre l'accueil, la première erreur, et si la partie démarre vraiment (image non vide, jeu qui avance).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [page, sortie, choix] = process.argv.slice(2), GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const STRICTE = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:";
const P = {
  normal: { nom: 'Navigateur d’ordinateur, fichier local', fichier: true },
  web: { nom: 'Page servie par un site', },
  cadre: { nom: 'Aperçu isolé (cadre « sandbox », sans stockage)', cadre: 'allow-scripts' },
  cadre_csp: { nom: 'Aperçu isolé, règles strictes sans WebAssembly', cadre: 'allow-scripts', csp: STRICTE },
  csp_wasm: { nom: 'Aperçu isolé, règles strictes avec WebAssembly', cadre: 'allow-scripts', csp: STRICTE.replace("'unsafe-inline';", "'unsafe-inline' 'wasm-unsafe-eval';") },
  csp_sansimage: { nom: 'Images intégrées interdites', csp: "default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'unsafe-inline'" },
  sans_js: { nom: 'Aperçu de fichier sans programme (Fichiers sur iPhone)', js: false },
  sans_webgl: { nom: 'WebGL absent', avant: () => { HTMLCanvasElement.prototype.getContext = (o => function (t, ...a) { return /webgl/.test(t) ? null : o.call(this, t, ...a); })(HTMLCanvasElement.prototype.getContext); } },
  webgl1: { nom: 'WebGL 1 seulement', avant: () => { HTMLCanvasElement.prototype.getContext = (o => function (t, ...a) { return t === 'webgl2' ? null : o.call(this, t, ...a); })(HTMLCanvasElement.prototype.getContext); } },
  sans_flottant: { nom: 'Carte sans rendu flottant', avant: () => { const o = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function (n) { return /color_buffer|float/.test(n) ? null : o.call(this, n); }; } },
  sans_gzip: { nom: 'Navigateur sans décompression intégrée', avant: () => { delete globalThis.DecompressionStream; } },
  sans_base: { nom: 'Base de données bloquée', avant: () => { Object.defineProperty(globalThis, 'indexedDB', { get() { throw new DOMException('refusé', 'SecurityError'); } }); Object.defineProperty(globalThis, 'localStorage', { get() { throw new DOMException('refusé', 'SecurityError'); } }); } },
  base_muette: { nom: 'Base de données qui ne répond jamais', avant: () => { IDBFactory.prototype.open = () => ({}); } },
  telephone: { nom: 'Téléphone (écran tactile, portrait)', mobile: { width: 390, height: 780 } },
  paysage: { nom: 'Téléphone (écran tactile, paysage)', mobile: { width: 780, height: 360 } },
  minuscule: { nom: 'Petite fenêtre', vue: { width: 220, height: 150 } },
  zero: { nom: 'Fenêtre de taille nulle au départ', vue: { width: 2, height: 2 }, apres: { width: 800, height: 450 } },
};
(async () => {
  fs.mkdirSync(sortie, { recursive: true }); const L = (choix ? choix.split(',') : Object.keys(P)), N = +(process.env.N || 3), res = []; const srv = http.createServer((q, r) => { const u = new URL(q.url, 'http://x'), p = P[u.searchParams.get('p')] ?? {}; if (u.pathname === '/cadre') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(`<!doctype html><body style="margin:0"><iframe id="f" sandbox="${p.cadre}" src="/page?p=${u.searchParams.get('p')}" style="border:0;width:100vw;height:100vh"></iframe>`); } fs.readFile(page, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': 'text/html; charset=utf-8', ...(p.csp ? { 'content-security-policy': p.csp } : {}) }); r.end(d); }); }); await new Promise(o => srv.listen(0, '127.0.0.1', o)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch({ args: [...GL, '--autoplay-policy=no-user-gesture-required'] });
  const essai = async k => {
    const p = P[k], r = { profil: k, nom: p.nom, erreurs: [] }, cx = await b.newContext({ viewport: p.mobile ?? p.vue ?? { width: 800, height: 450 }, ...(p.mobile ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}), javaScriptEnabled: p.js !== false }), pg = await cx.newPage(), t0 = Date.now(); pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && r.erreurs.length < 4) r.erreurs.push(t.slice(0, 260)); }); pg.on('pageerror', e => r.erreurs.length < 4 && r.erreurs.push('NON RATTRAPÉE ' + String(e.message).slice(0, 260))); if (p.avant) await cx.addInitScript(p.avant);
    try {
      await pg.goto(p.fichier ? 'file://' + path.resolve(page) : base + (p.cadre ? '/cadre?p=' : '/page?p=') + k, { waitUntil: 'load', timeout: 60000 }); const fr = p.cadre ? pg.frames().find(f => f.url().includes('/page')) : pg.mainFrame(); if (p.apres) { await pg.waitForTimeout(1500); await pg.setViewportSize(p.apres); }
      if (p.js === false) { await pg.waitForTimeout(500); r.accueil = (await pg.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200); }
      else { await Promise.race([fr.evaluate(() => globalThis.GENESIS?.pret ?? null).catch(() => null), pg.waitForTimeout(40000)]); await pg.waitForTimeout(500); r.accueil = (await fr.locator('.accueil, #secours').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200); r.pret = ((Date.now() - t0) / 1000).toFixed(1) + ' s';
        const depart = fr.locator('button.grand').first(), choisir = fr.locator('input[type=file]').first(); if (await depart.count()) await depart.click({ timeout: 5000 }).catch(e => r.erreurs.push('clic : ' + String(e.message).slice(0, 120))); else if (await choisir.count() && process.env.JEU) await choisir.setInputFiles(process.env.JEU);
        const lire = () => fr.evaluate(() => { const g = GENESIS; return { mode: g.mode, image: g.jeu?.N?._n_numero?.() ?? 0, message: document.querySelector('.etat')?.textContent ?? '' }; }).catch(e => ({ erreur: String(e.message).slice(0, 160) })); let a = await lire(); for (let i = 0; i < 60 && a.mode !== 'jeu'; i++) { await pg.waitForTimeout(500); a = await lire(); } await pg.waitForTimeout(4000); const c = await lire(); r.jeu = a.mode === 'jeu' && c.image > a.image ? 'OUI (' + (c.image - a.image) + ' images en 4 s)' : 'NON ' + JSON.stringify(c); }
      await pg.screenshot({ path: path.join(sortie, k + '.png') });
    } catch (e) { r.erreurs.push('ESSAI ' + String(e.message).slice(0, 200)); } await cx.close(); return r; };
  const file = [...L]; await Promise.all(Array.from({ length: N }, async () => { while (file.length) { const k = file.shift(), r = await essai(k); res.push(r); } })); res.sort((a, b) => L.indexOf(a.profil) - L.indexOf(b.profil)); for (const r of res) console.log(`${r.jeu?.startsWith('OUI') ? '✔' : '✘'} ${r.profil.padEnd(14)} ${r.nom}\n     accueil : ${r.accueil ?? ''}\n     partie  : ${r.jeu ?? '—'}   (prêt : ${r.pret ?? '—'})${r.erreurs.length ? '\n     erreurs : ' + r.erreurs.join('\n               ') : ''}`);
  fs.writeFileSync(path.join(sortie, 'ouverture.json'), JSON.stringify(res, null, 1)); await b.close(); srv.close();
})();
