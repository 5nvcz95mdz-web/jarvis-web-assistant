// Import de PDF et d'images dans un cahier. Le fichier d'origine est gardé tel quel : on écrit par-dessus sans l'abîmer.
import * as pages from './pages.js'; import * as books from './books.js'; import { pdfDoc } from './pdf-pages.js'; import * as store from '../core/store.js';
export const isPdf = f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '');
export async function importPdf(nbId, file, { after, say = () => {} } = {}) {
  if (file.size > 150e6) throw new Error('Ce PDF est trop lourd (150 Mo maximum).'); const id = await pages.addFile(new Blob([await file.arrayBuffer()], { type: 'application/pdf' })); let doc;
  try { doc = await pdfDoc(id); } catch (e) { throw new Error(/password/i.test(e.message) ? 'Ce PDF est protégé par un mot de passe.' : 'Ce PDF est abîmé ou illisible.'); }
  let last = after, first = null; const N = doc.numPages;
  for (let n = 1; n <= N; n++) { say(`Page ${n} sur ${N}`); const pg = await doc.getPage(n), v = pg.getViewport({ scale: 1 }); let text = ''; try { const t = await pg.getTextContent(); let y = null; for (const i of t.items) { if (y != null && Math.abs(i.transform[5] - y) > 3) text += '\n'; text += i.str; if (i.hasEOL) { text += '\n'; y = null; } else y = i.transform[5]; } } catch {}
    const p = await books.addPage(nbId, { after: last, page: pages.blankPage('ink', { w: 1000, h: Math.round(1000 * v.height / v.width), paper: 'blanc', pdf: { file: id, page: n }, pdfText: text.replace(/\n{3,}/g, '\n\n').trim() }) }); last = p.id; first ||= p; pg.cleanup(); }
  return { first, count: N };
}
// Photo ou image : réduite si elle est immense, remise à l'endroit, sans ses données de localisation.
export async function shrink(file, max = 2200) {
  let bmp; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error('Cette image n’est pas lisible par ce navigateur. Convertis-la en JPEG ou PNG.'); }
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); const x = c.getContext('2d'), png = /png|webp|gif|svg/.test(file.type); if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
  const blob = await new Promise(ok => c.toBlob(ok, png ? 'image/png' : 'image/jpeg', .88)), out = { blob, w: c.width, h: c.height }; c.width = 0; return out;
}
export async function addImage(file) { const s = await shrink(file); return { id: await pages.addFile(s.blob), w: s.w, h: s.h }; }
export async function newBookFromPdf(file, o = {}) { const nb = await books.create({ title: (file.name || 'Document').replace(/\.pdf$/i, '').slice(0, 80), color: 'rouge', paper: 'blanc', first: false, ...o }); try { const r = await importPdf(nb.id, file, o); store.changed(); return { nb, ...r }; } catch (e) { await books.destroy(nb.id); throw e; } }
