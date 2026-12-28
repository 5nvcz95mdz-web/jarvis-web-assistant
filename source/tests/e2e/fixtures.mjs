// Fabrique les documents de test : PDF avec texte, PDF scanné, photo, Word, document incomplet, tableau.
import { writeFile, readFile, mkdir } from 'node:fs/promises'; import { zipSync, strToU8 } from 'fflate';
export const OUT = new URL('./tmp/', import.meta.url).pathname;
const C = `<h1>Le système cardiovasculaire</h1><h2>Le cœur</h2><p>Le cœur est un muscle creux qui propulse le sang dans les vaisseaux. Le débit cardiaque est le volume de sang éjecté par le cœur en une minute. Au repos, il est d'environ 5 litres par minute chez l'adulte. Le débit cardiaque augmente pendant l'effort car les muscles consomment plus d'oxygène.</p><h2>Les vaisseaux</h2><p>Une artère est un vaisseau qui transporte le sang du cœur vers les organes. Une veine est un vaisseau qui ramène le sang vers le cœur. Un capillaire est un vaisseau très fin où se font les échanges avec les cellules. Par exemple, les capillaires du poumon laissent passer l'oxygène.</p>`;
const T = `<h2>Comparaison</h2><table><tr><th>Vaisseau</th><th>Paroi</th><th>Pression</th></tr><tr><td>Artère</td><td>épaisse</td><td>élevée</td></tr><tr><td>Veine</td><td>fine</td><td>basse</td></tr><tr><td>Capillaire</td><td>très fine</td><td>faible</td></tr></table>`;
const page = b => `<meta charset=utf-8><style>body{font:16px/1.6 Arial,sans-serif;margin:50px;width:680px}h1{font-size:30px}h2{font-size:22px}td,th{padding:4px 50px 4px 0;text-align:left}</style>${b}`;
// Planche fabriquée pour les tests : des formes simples, des légendes imprimées, des traits de rappel.
const L = [['Veine cave supérieure', 40, 170, 390, 200], ['Artère pulmonaire', 40, 250, 470, 235], ['Oreillette droite', 40, 340, 400, 330], ['Ventricule droit', 40, 520, 430, 500], ['Aorte', 760, 150, 520, 160], ['Oreillette gauche', 760, 300, 590, 320], ['Ventricule gauche', 760, 440, 590, 470], ['Septum|interventriculaire', 760, 550, 510, 520]];
const PLANCHE = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700" viewBox="0 0 1000 700" font-family="Arial" font-size="22"><rect width="1000" height="700" fill="#fff"/><text x="330" y="62" font-size="40" font-weight="700">Le cœur humain</text><path d="M500 640C340 560 330 400 360 300C390 230 470 250 500 290C530 250 640 240 650 310C670 420 640 570 500 640Z" fill="#f3b5b5" stroke="#a33" stroke-width="4"/><path d="M500 290V600M370 410H640" stroke="#a33" stroke-width="5"/><path d="M380 300V170M520 280V150" stroke="#46a" stroke-width="26"/>${L.map(([t, x, y, a, b]) => `${t.split('|').map((w, i) => `<text x="${x}" y="${y + i * 26}">${w}</text>`).join('')}<path d="M${x < 500 ? x + t.length * 11.5 : x - 8} ${y - 7}L${a} ${b}" stroke="#333" stroke-width="1.5"/>`).join('')}</svg>`;
export const NOMS = L.map(l => l[0].replace('|', ' '));
export const SUJET = `QCM 1 : Quelle cavité envoie le sang dans l’aorte ?
A. L’oreillette droite
B. Le ventricule gauche
C. Le ventricule droit
D. L’oreillette gauche

QCM 2 : Parmi les propositions suivantes, lesquelles sont exactes ?
A. Une artère part du cœur
B. Une veine part du cœur
C. Un capillaire permet les échanges
D. Le cœur est un muscle

QCM 3 : Quel vaisseau ramène le sang au cœur ?
A. L’artère
B. La veine
C. Le capillaire`;
export const DOSSIER = `Dossier progressif n°1 : Une femme de 45 ans consulte pour une fatigue apparue il y a trois mois.

Question 1 : Quels examens demandez-vous ?
A. Une numération sanguine
B. Une ferritinémie
C. Une radiographie du pied
Réponses : A et B
Commentaire : on cherche d’abord une anémie.

L’hémoglobine est basse et la ferritine est effondrée.

Question 2 (QRU) : Quel est le diagnostic le plus probable ?
A. Une anémie par carence en fer
B. Une grippe
Réponse : A

Question 3 : Quel traitement proposez-vous ?
Réponse : Un traitement par fer et la recherche d’un saignement`;
export async function make(browser) {
  await mkdir(OUT, { recursive: true }); const p = await browser.newPage({ viewport: { width: 800, height: 1000 }, deviceScaleFactor: 2 });
  await p.setContent(page(C + T)); await writeFile(OUT + 'texte.pdf', await p.pdf({ format: 'A4' })); const shot = await p.screenshot({ type: 'jpeg', quality: 80 }); await writeFile(OUT + 'photo.jpg', shot);
  await p.setContent(`<style>body{margin:0}img{width:100%}</style><img src="data:image/jpeg;base64,${shot.toString('base64')}">`); await p.waitForFunction(() => document.images[0].complete); await writeFile(OUT + 'scan.pdf', await p.pdf({ format: 'A4' })); await p.close();
  const q = await browser.newPage({ viewport: { width: 1000, height: 700 } }); await q.setContent(`<style>body{margin:0}</style>${PLANCHE}`); await writeFile(OUT + 'coeur.png', await q.screenshot()); await writeFile(OUT + 'coeur.pdf', await q.pdf({ width: '1000px', height: '700px', printBackground: true }));
  await q.setContent(`<style>body{margin:0;background:#8a7f70}div{position:absolute;inset:26px;rotate:1.3deg;filter:contrast(.8) brightness(.93) blur(.35px)}svg{width:100%;height:100%}i{position:absolute;inset:0;background:linear-gradient(100deg,#0004,#0000 45%)}</style><div>${PLANCHE}</div><i></i>`); await writeFile(OUT + 'coeur-photo.jpg', await q.screenshot({ type: 'jpeg', quality: 72 })); await q.close();
  const e = s => s.replace(/&/g, '&amp;'), P = (t, st) => `<w:p>${st ? `<w:pPr><w:pStyle w:val="${st}"/></w:pPr>` : ''}<w:r><w:t xml:space="preserve">${e(t)}</w:t></w:r></w:p>`, ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', row = r => `<w:tr>${r.map(c => `<w:tc>${P(c)}</w:tc>`).join('')}</w:tr>`;
  const body = P('La Révolution française', 'Titre1') + P('Les causes', 'Titre2') + P('Les privilèges sont des avantages réservés à la noblesse et au clergé. La crise financière oblige le roi à convoquer les états généraux, car les caisses du royaume sont vides.') + P('Les événements', 'Titre2') + P('La prise de la Bastille a lieu le 14 juillet 1789. La Déclaration des droits de l’homme et du citoyen est un texte qui proclame l’égalité des citoyens devant la loi.') + `<w:tbl>${row(['Date', 'Événement'])}${row(['5 mai 1789', 'Ouverture des états généraux'])}${row(['14 juillet 1789', 'Prise de la Bastille'])}</w:tbl>`;
  await writeFile(OUT + 'cours.docx', zipSync({ '[Content_Types].xml': strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>'), 'word/document.xml': strToU8(`<w:document ${ns}><w:body>${body}</w:body></w:document>`), 'word/styles.xml': strToU8(`<w:styles ${ns}><w:style w:styleId="Titre1"><w:name w:val="heading 1"/></w:style><w:style w:styleId="Titre2"><w:name w:val="heading 2"/></w:style></w:styles>`) }));
  await writeFile(OUT + 'dossier.txt', DOSSIER); const u = await browser.newPage(); await u.setContent(page(SUJET.split('\n').map(l => l ? `<div>${l}</div>` : '<br>').join('') + '<br><div>Corrigé</div><div>1. B</div><div>2. ACD</div><div>3. B</div>')); await writeFile(OUT + 'annales.pdf', await u.pdf({ format: 'A4' })); await u.setViewportSize({ width: 800, height: 760 }); await writeFile(OUT + 'annales.jpg', await u.screenshot({ type: 'jpeg', quality: 80 })); await u.close();
  await writeFile(OUT + 'incomplet.txt', 'Chapitre 1\n\nLa mitose est la division d’une cellule en deux cellules identiques. Elle comporte quatre phases (à compléter).\n\nLa méiose : voir schéma page 12\n\nDéfinition du caryotype : ...');
}
