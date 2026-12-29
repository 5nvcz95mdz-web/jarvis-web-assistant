export const HIDE = '[masqué]';
// Ce qui ressemble à une information personnelle dans le texte : adresse e-mail, téléphone, « Nom : … » en tête de copie. L'élève voit la liste avant d'envoyer.
const NAME = /^(\s*(?:nom|pr[ée]nom|nom et pr[ée]nom|[ée]l[èe]ve|professeure?|prof|enseignante?|auteure?)\s*:\s*)((?:(?:M|Mme|Mlle)\.?\s+)?\p{Lu}[\p{L}'’-]*(?:\s+\p{Lu}[\p{L}'’.-]*){0,3})\s*$/iu, FIELD = /^(\s*(?:adresse|domicile|t[ée]l[ée]phone|t[ée]l|date de naissance|n[ée]e? le|coll[èe]ge|lyc[ée]e)\s*:\s*)(\S.{1,80})$/i, GRADE = /^(\s*classe\s*:\s*)((?:[3-6](?:e|[èe]me)|cp|ce\d|cm\d|seconde|2(?:n?de)|premi[èe]re|1(?:[èe]?re)|terminale|tle)\b.{0,20})$/i;
const MAIL = /[\p{L}\d._%+-]+@[\p{L}\d.-]+\.\p{L}{2,}/gu, PHONE = /(?<![\d.,])(?:\+\d{1,3}[ .-]?|0)\d(?:[ .-]?\d{2,3}){3,4}(?![\d.,]\d|\d)/g;
const proper = t => t.split(/\s+/).every(w => /^(?:M|Mme|Mlle)\.?$/.test(w) || /^\p{Lu}/u.test(w));
const real = (a, b) => /\d/.test(b) || /coll|lyc/i.test(a) && /^\p{Lu}/u.test(b); // « Adresse : identifiant d'une machine » est une définition
export function scrub(text, found) {
  let t = text; const hit = x => { found.add(x.trim()); return HIDE; };
  t = t.replace(NAME, (all, a, b) => proper(b) ? a + hit(b) : all).replace(FIELD, (all, a, b) => real(a, b) ? a + hit(b) : all).replace(GRADE, (all, a, b) => a + hit(b)); return t.replace(MAIL, hit).replace(PHONE, m => m.replace(/\D/g, '').length >= 9 ? hit(m) : m);
}
// L'en-tête d'une copie (« Nom : … », « Classe : 4e B », « Date : 12/03 ») n'est pas une notion du cours.
const BLANK = /^\s*(?:nom|pr[ée]nom|nom et pr[ée]nom|classe|date|note|observations?|appr[ée]ciations?)\s*:\s*(?:[.…_\s/-]*|\d[\d\s/.,-]*|(?:(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s+)?\d{1,2}(?:er)?\s+\p{L}+(?:\s+\d{4})?|\[masqué\])\s*$/iu;
export const header = t => BLANK.test(t) || GRADE.test(t) || (m => !!m && real(m[1], m[2]))(t.match(FIELD)) || (m => !!m && proper(m[2]) && /^\s*(?:nom|pr[ée]nom|[ée]l[èe]ve|prof)/i.test(m[1]))(t.match(NAME));
