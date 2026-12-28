// Lecture locale des fichiers : PDF, DOCX, PPTX, ODT, RTF, page web, texte, sous-titres, images et scans (OCR).
import { unzipSync, strFromU8 } from 'fflate';
import { toBlocks } from './analyze.js';
import { assetUrl, assetBytes } from '../core/assets.js';
import { uid } from '../core/util.js';
import { open, refuse, pdfTrouble } from './kind.js';
import * as hand from './hand.js'; import { readHand } from './photo.js'; import * as ear from '../voice/ear.js'; import { suspects } from './suspect.js';
import Tesseract from 'tesseract.js/dist/tesseract.esm.min.js';
const { createWorker } = Tesseract;
const xml = s => new DOMParser().parseFromString(s, 'application/xml');
const all = (n, t) => [...n.getElementsByTagName(t)];
const mkDoc = (name, kind, blocks, extra = {}) => ({ id: uid('d'), name, kind, addedAt: Date.now(), blocks, ...extra });

// Pour lire un sujet d'annales, il faut le texte ligne par ligne, sans regroupement en paragraphes.
let raw = false; const cutUp = (text, page) => raw ? [{ type: 'p', page, text }] : toBlocks(text, page);
export async function rawText(file, say) { raw = true; try { return (await extract(file, say)).blocks.map(b => b.type === 'li' ? '• ' + b.text : b.text).join('\n'); } finally { raw = false; } }

let pdfjs; export const loadPdf = async () => pdfjs ??= (async () => { globalThis.pdfjsWorker = await import(await assetUrl('pdfworker')); return import(await assetUrl('pdf')); })();
// Un seul lecteur pour tous les écrans : les lectures passent l'une après l'autre, et il ne s'éteint qu'une fois inoccupé.
let ocrW, listen, failOcr, line = Promise.resolve(), jobs = 0, stopping = false; const STALL = 90000;
export function ocr(...a) { jobs++; const job = line.then(() => readImage(...a)); line = job.catch(() => {}); return job.finally(() => { if (!--jobs && stopping) return quit(); }); }
export const stopOcr = () => { hand.stop(); if (jobs) stopping = true; else return quit(); };
async function quit() { stopping = false; const p = ocrW; ocrW = null; await (await p?.catch(() => null))?.terminate(); }
async function readImage(source, onProgress, { sparse = false } = {}) { // sparse : textes épars d'un schéma, avec leur place
  ocrW ??= new Promise((ok, no) => { failOcr = () => { ocrW = null; no(new Error('La reconnaissance de texte n’a pas pu démarrer.')); }; (async () => createWorker([{ code: 'fra', data: await assetBytes('ocrfra') }], 1, { workerPath: await assetUrl('ocr'), workerBlobURL: false, corePath: 'integre.js', cacheMethod: 'none', logger: m => listen?.(m), errorHandler: e => failOcr?.(e) }))().then(ok, failOcr); });
  const w = await ocrW; let timer; const dead = new Promise((_, no) => { const arm = () => { clearTimeout(timer); timer = setTimeout(() => { quit(); no(new Error('La lecture de l’image s’est arrêtée. Réessaie avec une image plus petite.')); }, STALL); }; arm(); listen = m => { arm(); if (m.status === 'recognizing text') onProgress?.(m.progress); }; }); // un lecteur tué par manque de mémoire ne répond plus jamais
  const run = async () => {
    if (!sparse) { const { data } = await w.recognize(source); return { text: data.text, confidence: data.confidence }; }
    await w.setParameters({ tessedit_pageseg_mode: '11', user_defined_dpi: '300' }); try { const { data } = await w.recognize(source, {}, { blocks: true, text: false }); return { confidence: data.confidence, lines: (data.blocks || []).flatMap(b => b.paragraphs).flatMap(p => p.lines).map(l => l.words) }; } finally { await w.setParameters({ tessedit_pageseg_mode: '3', user_defined_dpi: '0' }).catch(() => {}); }
  };
  try { return await Promise.race([run(), dead]); } finally { clearTimeout(timer); }
}

// Imprimé ou écrit à la main ? Le lecteur d'imprimé passe d'abord ; s'il doute, l'autre essaie, et le plus sûr des deux est gardé. Devant des carreaux, le premier invente des lettres : la longueur de son texte ne prouve rien.
const SURE = 85; async function readSheet(c, say) {
  const r = await ocr(c, q => say(q)); if (r.confidence >= SURE || !hand.available()) return r;
  try { const h = await readHand(c, q => say(q)); if (h.confidence > r.confidence + 5 && (h.confidence >= 85 || h.confidence >= 70 && h.text.length > r.text.trim().length * .5)) return h; } catch (e) { console.warn(e); } return r;
}

// Une police sans table de caractères donne un texte illisible : mieux vaut alors lire l'image de la page.
const garbled = t => { const n = t.replace(/\s/g, ''); return n.length > 40 && (n.match(/[\uE000-\uF8FF\uFFFD\u0000-\u001f\u007f-\u009f]/g) || []).length > n.length * .2; };
async function pdf(file, bytes, say) {
  const lib = await loadPdf(), doc = await lib.getDocument({ data: bytes, isEvalSupported: false, useWorkerFetch: false, disableFontFace: true }).promise.catch(e => { console.warn(e); throw pdfTrouble(e); }), blocks = [], missed = []; let scanned = 0, conf = [], dead = null, byHand = false;
  const pages = [], sizes = {};
  for (let p = 1; p <= doc.numPages; p++) {
    say(`Lecture de la page ${p} sur ${doc.numPages}`); const page = await doc.getPage(p), tc = await page.getTextContent(), lines = [];
    for (const it of tc.items) {
      if (!it.str && !it.hasEOL) continue; const x = it.transform[4], y = it.transform[5], h = Math.abs(it.transform[3]) || it.height || 10; let l = lines.at(-1);
      if (!l || Math.abs(l.y - y) > h * .5) { if (!it.str.trim()) continue; l = { y, h, parts: [] }; lines.push(l); } if (it.str) l.parts.push({ x, w: it.width, s: it.str }); l.h = Math.max(l.h, it.str.trim() ? h : 0);
    }
    const chars = lines.reduce((a, l) => a + l.parts.reduce((b, q) => b + q.s.length, 0), 0);
    if (chars < 25 || garbled(lines.map(l => l.parts.map(q => q.s).join('')).join(''))) { pages.push({ p, page }); scanned++; } else { for (const l of lines) sizes[Math.round(l.h)] = (sizes[Math.round(l.h)] || 0) + l.parts.reduce((b, q) => b + q.s.length, 0); pages.push({ p, lines }); }
  }
  const body = +Object.entries(sizes).sort((a, b) => b[1] - a[1])[0]?.[0] || 11;
  // En-têtes et pieds de page répétés : retirés.
  const seen = {}; for (const g of pages) for (const l of new Set((g.lines || []).map(l => l.parts.map(q => q.s).join('').trim().replace(/\d+/g, '#')))) seen[l] = (seen[l] || 0) + 1;
  for (const g of pages) {
    if (g.page) {
      say(`Reconnaissance du texte, page ${g.p}`); const vp0 = g.page.getViewport({ scale: 1 }), vp = g.page.getViewport({ scale: Math.min(3, 1800 / vp0.width) }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      // Une page qui ne se lit pas (image trop lourde, lecteur arrêté) ne fait pas perdre les autres. Une page sans texte, une illustration, ne compte pas dans la confiance.
      if (!dead) try { await g.page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; const r = await readSheet(c, q => say(`Reconnaissance du texte, page ${g.p} : ${Math.round(q * 100)} %`)); if (r.text.replace(/[^\p{L}\p{N}]/gu, '').length >= 20) { conf.push(r.confidence); byHand ||= !!r.hand; blocks.push(...cutUp(r.text, g.p)); } } catch (e) { console.warn(e); dead = e; }
      if (dead) missed.push(g.p); c.width = 0; continue;
    }
    let buf = [], prev = null; const flush = () => { if (buf.length) blocks.push(...cutUp(buf.join('\n'), g.p)); buf = []; };
    for (const l of g.lines) {
      l.parts = l.parts.filter(q => q.s.trim()).sort((a, b) => a.x - b.x); // les blancs sont recalculés d'après l'écart réel, sinon les colonnes d'un tableau se collent
      let t = '', end = null;
      for (const q of l.parts) { if (end != null) { const gap = q.x - end; if (gap > l.h * 1.8) t += '\t'; else if (gap > l.h * .18 && !/\s$/.test(t) && !/^\s/.test(q.s)) t += ' '; } t += q.s; end = q.x + q.w; }
      const plain = t.trim(); if (!plain || pages.length > 2 && seen[plain.replace(/\d+/g, '#')] > pages.length * .6 || /^\d{1,4}$/.test(plain)) continue;
      if (Math.round(l.h) >= body * 1.15 && plain.length < 120 && !/\t/.test(plain)) { flush(); blocks.push({ id: uid('b'), page: g.p, type: 'h', level: l.h >= body * 1.5 ? 1 : 2, text: plain.replace(/^#+\s*/, '') }); prev = l; continue; }
      if (prev && prev.y - l.y > l.h * 2.1) buf.push(''); buf.push(t); prev = l;
    }
    flush();
  }
  await doc.destroy(); if (!blocks.length && dead) throw refuse('Les pages de ce PDF sont des images, et leur texte n’a pas pu être lu.', 'Ferme les autres applications et réessaie, ou ajoute des captures d’écran, une page à la fois.');
  return mkDoc(file.name, scanned ? 'pdf scanné' : 'pdf', blocks, { pages: pages.length, ...(missed.length ? { missed } : {}), ...(byHand ? { hand: true } : {}), confidence: conf.length ? conf.reduce((a, b) => a + b) / conf.length : null });
}
async function docx(file, bytes) {
  const z = unzipSync(bytes, { filter: f => /^word\/(document|styles)\.xml$/.test(f.name) });
  const styles = {}; if (z['word/styles.xml']) for (const s of all(xml(strFromU8(z['word/styles.xml'])), 'w:style')) styles[s.getAttribute('w:styleId')] = all(s, 'w:name')[0]?.getAttribute('w:val') || '';
  const body = all(xml(strFromU8(z['word/document.xml'])), 'w:body')[0], blocks = [], text = p => { let t = ''; const go = n => { for (const c of n.childNodes) { if (c.nodeName === 'w:t' || c.nodeName === 'm:t') t += c.textContent; else if (c.nodeName === 'w:tab') t += ' '; else if (c.nodeName === 'w:br') t += '\n'; else if (c.nodeName !== 'w:del' && c.nodeName !== 'w:pPr') go(c); } }; go(p); return t.trim(); };
  for (const n of body.childNodes) {
    if (n.nodeName === 'w:tbl') { const rows = [...n.childNodes].filter(r => r.nodeName === 'w:tr').map(r => [...r.childNodes].filter(c => c.nodeName === 'w:tc').map(text)); if (rows.length) blocks.push({ id: uid('b'), type: 'table', rows, text: rows.map(r => r.join(' | ')).join('\n') }); continue; }
    if (n.nodeName !== 'w:p') continue; const t = text(n); if (!t) { if (raw) blocks.push(...cutUp('')); continue; }
    const st = styles[all(n, 'w:pStyle')[0]?.getAttribute('w:val')] || '', h = st.match(/^(?:heading|titre) (\d)/i);
    if (h || /^(title|titre)$/i.test(st)) blocks.push({ id: uid('b'), type: 'h', level: h ? +h[1] : 1, text: t }); else if (all(n, 'w:numPr').length) blocks.push({ id: uid('b'), type: 'li', text: t }); else blocks.push(...cutUp(t));
  }
  return mkDoc(file.name, 'docx', blocks);
}
async function pptx(file, bytes) {
  const z = unzipSync(bytes, { filter: f => /^ppt\/slides\/slide\d+\.xml$/.test(f.name) }), blocks = [], num = s => +s.match(/(\d+)\.xml/)[1];
  for (const k of Object.keys(z).sort((a, b) => num(a) - num(b))) for (const sp of all(xml(strFromU8(z[k])), 'p:sp')) { const ps = all(sp, 'a:p').map(p => all(p, 'a:t').map(t => t.textContent).join('').trim()).filter(Boolean); if (!ps.length) continue; const title = /title/i.test(all(sp, 'p:ph')[0]?.getAttribute('type') || ''); if (title) blocks.push({ id: uid('b'), type: 'h', level: 2, page: num(k), text: ps.join(' ') }); else blocks.push(...ps.flatMap(p => cutUp(p, num(k)))); }
  return mkDoc(file.name, 'pptx', blocks);
}
async function odt(file, bytes) { // LibreOffice et OpenOffice, textes et diaporamas
  const body = all(xml(strFromU8(unzipSync(bytes, { filter: f => f.name === 'content.xml' })['content.xml'])), 'office:body')[0], blocks = []; if (!body) throw refuse('Ce document LibreOffice est abîmé ou incomplet.', 'Enregistre-le en PDF, puis ajoute le PDF.');
  const text = n => { let t = ''; const go = n => { for (const c of n.childNodes) { if (c.nodeType === 3) t += c.data; else if (c.nodeName === 'text:s') t += ' '; else if (c.nodeName === 'text:tab') t += '\t'; else if (c.nodeName === 'text:line-break') t += '\n'; else if (!/^(text:note|office:annotation|text:tracked-changes)$/.test(c.nodeName)) go(c); } }; go(n); return t.trim(); };
  const walk = (n, li) => { for (const c of n.childNodes) {
    if (c.nodeName === 'text:h') { const t = text(c); if (t) blocks.push({ id: uid('b'), type: 'h', level: +c.getAttribute('text:outline-level') || 2, text: t }); }
    else if (c.nodeName === 'text:p') { const t = text(c); if (t && li) blocks.push({ id: uid('b'), type: 'li', text: t }); else if (t || raw) blocks.push(...cutUp(t)); }
    else if (c.nodeName === 'table:table') { const rows = all(c, 'table:table-row').map(r => [...r.childNodes].filter(x => x.nodeName === 'table:table-cell').map(text)).filter(r => r.some(Boolean)); if (rows.length) blocks.push({ id: uid('b'), type: 'table', rows, text: rows.map(r => r.join(' | ')).join('\n') }); }
    else if (c.nodeType === 1 && c.nodeName !== 'text:tracked-changes') walk(c, li || c.nodeName === 'text:list-item'); } };
  walk(body, false); return mkDoc(file.name, 'odt', blocks);
}
function rtf(src) { // le texte seul : polices, styles et images sont sautés
  const skip = /^(fonttbl|colortbl|stylesheet|info|pict|object|header\w?|footer\w?|generator|themedata|datastore|latentstyles|listtable|listoverridetable|rsidtbl|xmlnstbl|mmathPr|fldinst|footnote|\*)$/, stack = []; let out = '', off = false, uc = 1, drop = 0; const w1252 = new TextDecoder('windows-1252');
  for (const [, open, close, hex, uni, word, , sym, ch] of src.matchAll(/(\{)|(\})|\\'([0-9a-f]{2})|\\u(-?\d+) ?|\\([a-z]+)(-?\d+)? ?|\\([^a-z])|([^\\{}\r\n])/gi)) {
    if (open) stack.push([off, uc]); else if (close) [off, uc] = stack.pop() || [false, 1]; else if (word) { if (skip.test(word)) off = true; else if (!off) out += { par: '\n', line: '\n', sect: '\n\n', page: '\n\n', tab: '\t', cell: '\t', row: '\n', emdash: '—', endash: '–', bullet: '•', lquote: '‘', rquote: '’', ldblquote: '“', rdblquote: '”' }[word] || ''; }
    else if (sym === '*') off = true; else if (off) continue; else if (uni) { out += String.fromCharCode(uni < 0 ? +uni + 65536 : +uni); drop = uc; } else if (drop && (hex || ch)) drop--; else if (hex) out += w1252.decode(new Uint8Array([parseInt(hex, 16)])); else if (sym === '~') out += ' '; else if (sym && /[\\{}]/.test(sym)) out += sym; else if (ch) out += ch;
  }
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
async function image(file, say) {
  say('Préparation de l’image'); const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(3, Math.max(1, 1600 / bmp.width), 4000 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = bmp.width * k; c.height = bmp.height * k; const x = c.getContext('2d'); x.filter = 'grayscale(1) contrast(1.25)'; x.drawImage(bmp, 0, 0, c.width, c.height);
  const r = await readSheet(c, q => say(`Reconnaissance du texte : ${Math.round(q * 100)} %`)); return mkDoc(file.name, 'image', cutUp(r.text), { confidence: r.confidence, ...(r.hand ? { hand: true, check: suspects(r.text) } : {}) });
}
// Un cours parlé devient un texte. Sans titres ni alinéas à l'oral, on regroupe les phrases, et on change de paragraphe quand la personne passe à autre chose.
const TURN = /^(?:d['’]abord|premièrement|deuxièmement|troisièmement|ensuite|enfin|passons|maintenant|autre (?:point|chose)|dernier point|pour finir|en conclusion|on va voir)\b/i;
export function spokenText(t) { const out = []; let p = []; for (const s of t.replace(/\s+/g, ' ').trim().split(/(?<=[.?!…]) (?=\p{Lu})/u)) { if (p.length && (p.length >= 5 || TURN.test(s) || p.join(' ').length + s.length > 600)) { out.push(p.join(' ')); p = []; } p.push(s); } if (p.length) out.push(p.join(' ')); return out.join('\n\n'); }
const LONG = 90; const lasts = blob => new Promise(ok => { const a = new Audio(), u = URL.createObjectURL(blob), end = v => { URL.revokeObjectURL(u); ok(v); }; a.preload = 'metadata'; a.onloadedmetadata = () => end(a.duration); a.onerror = () => end(NaN); a.src = u; });
async function sound(file, say) {
  if (!ear.here()) throw Object.assign(refuse('C’est un son. Pour l’écrire à ta place, l’app a besoin de l’écoute.', ear.can() ? 'Installe-la ci-dessous : ce fichier sera ensuite lu tout seul, sans quitter ton appareil.' : 'Ce navigateur ne le permet pas.'), { need: ear.can() });
  const d = await lasts(file); if (Number.isFinite(d) && d > LONG * 60) throw refuse(`Cet enregistrement dure ${Math.round(d / 60)} minutes.`, `La limite est de ${LONG} minutes : coupe-le en deux.`);
  say('Préparation du son'); const r = await ear.transcribe(file, { onProgress: q => say(`Écoute du cours : ${Math.round(q * 100)} %`) }).catch(e => { console.warn(e); throw /format/.test(e.message) ? refuse('Ce navigateur ne sait pas lire ce son.', 'Enregistre-le en mp3, m4a ou wav, puis ajoute-le de nouveau.') : refuse('L’écoute s’est arrêtée avant la fin.', 'Ferme les autres applications et réessaie, ou coupe l’enregistrement en deux.'); });
  return mkDoc(file.name, 'son', cutUp(spokenText(r.text)), { heard: Math.round(r.seconds), check: suspects(r.text, r.doubt) });
}
export const fromText = (text, name = 'Texte collé') => mkDoc(name, 'texte', cutUp(text));
export async function extract(file, say = () => {}) {
  const { k, bytes, text } = await open(file), n = (file.name || '').toLowerCase();
  if (k === 'media') return sound(file, say); if (k === 'pdf') return pdf(file, bytes, say); if (k === 'docx') return docx(file, bytes); if (k === 'pptx') return pptx(file, bytes); if (k === 'odt') return odt(file, bytes);
  if (k === 'image') { try { return await image(file, say); } catch (e) { console.warn(e); if (e.name === 'InvalidStateError' || /decode|source image/i.test(e.message)) throw refuse('Cette photo est dans un format que ton navigateur ne lit pas.', 'Ouvre-la à l’écran, fais une capture d’écran, puis ajoute la capture.'); throw refuse('Le texte de cette image n’a pas pu être lu.', 'Ferme les autres applications et réessaie, ou recadre la photo pour qu’elle soit plus petite.'); } }
  if (k === 'rtf') return fromText(rtf(new TextDecoder('latin1').decode(bytes)), file.name); if (k === 'html') return fromText(text, file.name);
  let t = text; if (/\.(srt|vtt)$/.test(n)) t = t.replace(/^WEBVTT.*$/m, '').replace(/^\d+\s*$/gm, '').replace(/^.*-->.*$/gm, '').replace(/\n+/g, ' ').trim(); if (/\.csv$/.test(n)) t = t.split('\n').map(l => l.split(/[;,]/).join('\t')).join('\n'); return fromText(t, file.name);
}
