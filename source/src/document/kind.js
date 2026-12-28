// Que contient vraiment ce fichier ? Le nom ne suffit pas : un site scolaire peut enregistrer sa page d'erreur sous le nom « cours.pdf ».
import { unzipSync } from 'fflate';
// Un refus dit toujours pourquoi (why) et quoi faire (fix), en français simple.
export const refuse = (why, fix) => Object.assign(new Error(`${why} ${fix}`), { why, fix });
const AGAIN = 'Rouvre le document là où tu l’as trouvé, attends de voir les pages, puis enregistre-le de nouveau. Des captures d’écran des pages marchent aussi.';
const TO_PDF = 'Ouvre-le dans son application, enregistre-le en PDF, puis ajoute le PDF.';

const sum = (b, i, s) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
export function sniff(b) { // premiers octets -> famille
  const t = new TextDecoder('latin1').decode(b.subarray(0, 1024));
  if (t.includes('%PDF-')) return 'pdf';
  if (sum(b, 0, 'PK\x03\x04') || sum(b, 0, 'PK\x05\x06')) return 'zip';
  if (b[0] === 0xD0 && b[1] === 0xCF && b[2] === 0x11 && b[3] === 0xE0) return 'ole';
  if (sum(b, 0, '{\\rtf')) return 'rtf';
  if (b[0] === 0xFF && b[1] === 0xD8 || sum(b, 1, 'PNG') || sum(b, 0, 'GIF8') || sum(b, 0, 'BM') && !b[6] && !b[8] || sum(b, 0, 'RIFF') && sum(b, 8, 'WEBP') || sum(b, 0, 'II*\0') || sum(b, 0, 'MM\0*') || sum(b, 4, 'ftyp') && /^(heic|heix|hevc|heim|heis|mif1|msf1|avif|avis)/.test(t.slice(8, 12))) return 'image';
  if (/^(?:\xEF\xBB\xBF)?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)?<(?:!doctype html|html|head|body)\b/i.test(t)) return 'html';
  if (sum(b, 4, 'ftyp') || sum(b, 0, 'ID3') || sum(b, 0, 'OggS') || sum(b, 0, 'RIFF') || b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF) return 'media';
  if (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0 && b[1] < 0xFE || sum(b, 0, 'fLaC') || sum(b, 0, 'caff') || sum(b, 0, 'FORM')) return 'media'; // mp3 et aac sans étiquette, flac, caf, aiff
  if (b[0] === 0xFF && b[1] === 0xFE || b[0] === 0xFE && b[1] === 0xFF) return 'text';
  return b.subarray(0, 1024).some(x => x < 9 || x > 13 && x < 27) ? 'inconnu' : 'text';
}
// Texte d'un fichier : UTF-8, UTF-16 ou l'ancien codage de Windows, sans accents abîmés.
export function decode(b) {
  if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xFE && b[1] === 0xFF) return new TextDecoder('utf-16be').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); }
}
export function webPage(text) { // titres et paragraphes d'une page web, sans ses menus ni son code
  const d = new DOMParser().parseFromString(text, 'text/html'); for (const x of d.querySelectorAll('script,style,noscript,template,svg,nav,footer,form')) x.remove();
  for (const x of d.querySelectorAll('br')) x.replaceWith('\n'); for (const x of d.querySelectorAll('td,th')) x.append('\t'); for (const x of d.querySelectorAll('li')) x.prepend('• '); for (const x of d.querySelectorAll('h1,h2,h3,h4')) { x.prepend('\n' + '#'.repeat(+x.tagName[1]) + ' '); x.append('\n'); } for (const x of d.querySelectorAll('p,div,li,tr,section,article,blockquote,pre')) x.append('\n');
  const clean = s => (s || '').replace(/[ \u00a0]*\n[ \u00a0]*/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); return { title: clean(d.title), text: clean(d.body?.textContent) };
}
const LOST = /\b(erreur|error)\s*:?\s*[45]\d\d\b|\b(404|403|410|500|502|503)\b|n['’]existe (pas|plus)|introuvable|not found|a expiré|session (est )?(expirée|terminée)|expired|accès (refusé|interdit)|access denied|forbidden|identifiez-vous|connectez-vous|se connecter|sign in|log ?in/i;
// Renvoie { k, bytes, text } ou lève un refus clair. Rien n'est lu deux fois : les octets servent ensuite à la lecture.
export async function open(file) {
  if (file.size > 150e6) throw refuse('Ce fichier est trop lourd.', 'La limite est de 150 Mo : partage-le en plusieurs parties.');
  let bytes; try { bytes = new Uint8Array(await file.arrayBuffer()); } catch { throw refuse('L’appareil n’arrive pas à ouvrir ce fichier.', 'S’il est dans iCloud ou Google Drive, ouvre-le une fois dans l’app Fichiers pour qu’il se télécharge, puis ajoute-le de nouveau.'); }
  if (!bytes.length) throw refuse('Ce fichier est vide.', 'Le téléchargement n’était sans doute pas fini. ' + AGAIN);
  const k = sniff(bytes), name = file.name || '';
  if (k === 'zip') {
    const names = []; try { unzipSync(bytes, { filter: f => { names.push(f.name); return false; } }); } catch { throw refuse('Ce fichier est abîmé ou incomplet.', AGAIN); }
    const has = r => names.some(n => r.test(n));
    if (has(/^word\/document\.xml$/)) return { k: 'docx', bytes }; if (has(/^ppt\/slides\//)) return { k: 'pptx', bytes }; if (has(/^content\.xml$/)) return { k: 'odt', bytes };
    if (has(/^Index\//) || has(/\.iwa$/)) throw refuse('Learning OS ne lit pas les fichiers Pages, Keynote et Numbers.', 'Dans Pages, touche Partager, « Exporter et envoyer », puis PDF, et ajoute ce PDF.');
    if (has(/^xl\//)) throw refuse('Learning OS ne lit pas les tableaux Excel.', TO_PDF); throw refuse('C’est un dossier compressé (zip).', 'Ouvre-le dans l’app Fichiers, puis ajoute les documents qu’il contient.');
  }
  if (k === 'ole') throw refuse('C’est un ancien format de Word ou PowerPoint, ou un document protégé par un mot de passe.', TO_PDF);
  if (k === 'html') {
    const { title, text } = webPage(decode(bytes)), lines = text.split('\n').map(l => l.replace(/^[#•\s]+/, '').trim()).filter(Boolean);
    if (text.length < 1500 && (LOST.test(title + '\n' + text) || !/\.html?$/i.test(name)) || text.length < 40) { const said = lines.filter(l => LOST.test(l)).join(', ').slice(0, 110); throw refuse(`Ce fichier ne contient pas le cours. Le site a donné une page web à la place${said ? ` : « ${said} »` : ''}.`, AGAIN); }
    return { k, bytes, text: (/^#/.test(text) || !title ? '' : `# ${title}\n\n`) + text };
  }
  if (k === 'inconnu') { if (/\.pdf$/i.test(name)) throw refuse('Ce fichier porte le nom d’un PDF, mais ce n’en est pas un.', AGAIN); throw refuse('Learning OS ne sait pas lire ce type de fichier.', 'Il lit les PDF, Word, PowerPoint, LibreOffice, les textes, les photos et les sons.'); }
  return { k, bytes, text: k === 'text' ? decode(bytes) : undefined };
}
// Une erreur du lecteur de PDF, dite en français.
export const pdfTrouble = e => /password/i.test(`${e?.name} ${e?.message}`) ? refuse('Ce PDF est protégé par un mot de passe.', 'Ouvre-le avec son mot de passe, imprime-le en PDF ou fais des captures d’écran, puis ajoute le résultat.') : refuse('Ce PDF est abîmé ou incomplet.', AGAIN);
