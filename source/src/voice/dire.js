// Du texte écrit au texte dit : nombres, unités, formules, sigles et abréviations en toutes lettres.
// La voix naturelle lit mal « 1914 », « x² » ou « 5 L/min » : ici, chaque signe devient un mot. Aucune information n'est ajoutée.
const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'], D = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
function small(n, end) { // de 0 à 999 ; « end » : rien ne suit, donc « quatre-vingts » et « deux cents » prennent un s
  if (n < 20) return U[n];
  if (n < 70) { const u = n % 10, d = D[Math.floor(n / 10)]; return u ? d + (u === 1 ? ' et un' : '-' + U[u]) : d; }
  if (n < 80) return n === 71 ? 'soixante et onze' : 'soixante-' + U[n - 60];
  if (n < 100) return n === 80 ? 'quatre-vingt' + (end ? 's' : '') : 'quatre-vingt-' + U[n - 80];
  const c = Math.floor(n / 100), r = n % 100; return (c > 1 ? U[c] + ' ' : '') + 'cent' + (c > 1 && !r && end ? 's' : '') + (r ? ' ' + small(r, end) : '');
}
export function number(n) {
  if (!Number.isSafeInteger(n) || n < 0 || n >= 1e12) return String(n); if (n < 1000) return small(n, true); const out = [];
  for (const [v, w] of [[1e9, 'milliard'], [1e6, 'million']]) { const k = Math.floor(n / v); if (k) out.push(small(k, true) + ' ' + w + (k > 1 ? 's' : '')); n %= v; }
  const m = Math.floor(n / 1000), r = n % 1000; if (m) out.push((m > 1 ? small(m, false) + ' ' : '') + 'mille'); if (r) out.push(small(r, true)); return out.join(' ');
}
export function ordinal(n, fem) { if (n === 1) return fem ? 'première' : 'premier'; return number(n).replace(/(quatre-vingt|cent|million|milliard)s$/, '$1').replace(/cinq$/, 'cinqu').replace(/neuf$/, 'neuv').replace(/e$/, '') + 'ième'; }
const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
export function roman(s) { let t = 0; for (let i = 0; i < s.length; i++) { const v = ROMAN[s[i]]; t += v < (ROMAN[s[i + 1]] || 0) ? -v : v; } const back = [['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]]; let k = t, w = ''; for (const [a, v] of back) while (k >= v) { w += a; k -= v; } return w === s ? t : 0; }
const digits = s => { const [a, b] = s.replace(/[\s\u00a0\u202f]/g, '').split(/[,.]/), whole = number(+a); if (b == null) return whole; const lead = b.match(/^0*/)[0].length; return `${whole} virgule ${'zéro '.repeat(b.length > lead ? lead : lead - 1)}${b.length > lead ? b.length - lead > 3 ? [...b.slice(lead)].map(x => U[x]).join(' ') : number(+b.slice(lead)) : 'zéro'}`; };
const LETTER = { a: 'a', b: 'bé', c: 'cé', d: 'dé', e: 'eu', f: 'effe', g: 'gé', h: 'hache', i: 'i', j: 'ji', k: 'ka', l: 'elle', m: 'emme', n: 'enne', o: 'o', p: 'pé', q: 'ku', r: 'erre', s: 'esse', t: 'té', u: 'u', v: 'vé', w: 'double vé', x: 'ixe', y: 'i grec', z: 'zède' };
export const spell = s => [...s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()].map(c => LETTER[c] || (/\d/.test(c) ? U[c] : '')).filter(Boolean).join(' ');
// Sigles qui se lisent comme des mots. Les autres sont épelés, comme en classe : A, D, N.
const WORDS = new Set(['OTAN', 'ONU', 'SIDA', 'NASA', 'UNESCO', 'UNICEF', 'PASS', 'SMIC', 'COVID', 'BAC', 'CAF', 'OVNI', 'LASER', 'RADAR', 'INSEE', 'CAPES', 'SAMU', 'CROUS', 'ZEP', 'PACS', 'OPEP', 'AVC'].filter(x => x !== 'AVC'));
const GREEK = { α: 'alpha', β: 'bêta', γ: 'gamma', δ: 'delta', ε: 'epsilon', θ: 'thêta', λ: 'lambda', μ: 'mu', ν: 'nu', π: 'pi', ρ: 'rho', σ: 'sigma', τ: 'tau', φ: 'phi', χ: 'khi', ψ: 'psi', ω: 'oméga', Δ: 'delta', Σ: 'somme de', Ω: 'oméga', Φ: 'phi', Γ: 'gamma', Ψ: 'psi', η: 'êta', κ: 'kappa' };
// Unités, écrites après un nombre : [abréviation, mot, prend un s]
const UNIT = { km: 'kilomètre', m: 'mètre', dm: 'décimètre', cm: 'centimètre', mm: 'millimètre', 'µm': 'micromètre', nm: 'nanomètre', kg: 'kilogramme', g: 'gramme', mg: 'milligramme', 'µg': 'microgramme', t: 'tonne', L: 'litre', l: 'litre', dL: 'décilitre', cL: 'centilitre', mL: 'millilitre', ml: 'millilitre', s: 'seconde', ms: 'milliseconde', min: 'minute', h: 'heure', j: 'jour', J: 'joule', kJ: 'kilojoule', kcal: 'kilocalorie', W: 'watt', kW: 'kilowatt', MW: 'mégawatt', kWh: 'kilowattheure', V: 'volt', mV: 'millivolt', A: 'ampère', mA: 'milliampère', 'Ω': 'ohm', Hz: 'hertz', kHz: 'kilohertz', N: 'newton', Pa: 'pascal', hPa: 'hectopascal', bar: 'bar', mol: 'mole', mmol: 'millimole', 'µmol': 'micromole', K: 'kelvin', ha: 'hectare', bpm: 'battement par minute', mmHg: 'millimètre de mercure', Mo: 'mégaoctet', Go: 'gigaoctet', ans: 'an', '€': 'euro', '$': 'dollar', UI: 'unité internationale' };
const many = (w, n) => n < 2 || /[sxz]$/.test(w) ? w : w.replace(/^[^ ]+/, x => x + 's'), unit = (u, n) => { const [a, ...b] = u.replace(/²/g, '2').replace(/³/g, '3').split(/[/.]/), one = (x, k) => { const m = x.match(/^(.+?)([23])?$/), w = UNIT[m?.[1]]; return w && many(w, k) + (m[2] === '2' ? k < 2 ? ' carré' : ' carrés' : m[2] === '3' ? k < 2 ? ' cube' : ' cubes' : ''); }, l = [one(a, n), ...b.map(x => one(x, 1))]; return l.every(Boolean) ? l.join(' par ') : null; };
const UNITS = Object.keys(UNIT).sort((a, b) => b.length - a.length).map(x => x.replace(/\$/, '\\$')).join('|'), NUM = '\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+(?!\\d)(?:,\\d+)?|\\d+(?:[,.]\\d+)?';
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const ABBR = [[/\bc\.?-?à-?d\.?/g, 'c’est-à-dire'], [/\bp\. ?ex\./gi, 'par exemple'], [/\bex\. ?:?/g, 'exemple '], [/\bav\. J\.?-?C\.?/g, 'avant Jésus-Christ'], [/\bapr?\. J\.?-?C\.?/g, 'après Jésus-Christ'], [/\bcf\.?(?=\s)/gi, 'voir'], [/\bpp?\. ?(?=\d)/g, 'page '], [/\bfig\. ?(?=\d)/gi, 'figure '], [/\bchap\. ?(?=\d)/gi, 'chapitre '], [/\betc\./g, 'et cetera'], [/\bMme\b/g, 'Madame'], [/\bM\. (?=[A-ZÉ])/g, 'Monsieur '], [/\bDr(?![\p{L}])/gu, 'Docteur'], [/\bPr\.? (?=[A-ZÉ])/gu, 'Professeur '], [/\bvs\.?(?=\s)/g, 'contre'], [/\benv\./g, 'environ'], [/\b[nN]°\s?/g, 'numéro '], [/\bmax\./g, 'maximum'], [/\bmin\.(?=\s)/g, 'minimum'], [/\bSt[- ](?=[A-Z])/g, 'Saint '], [/\bet\/ou\b/g, 'et ou']];
const NAMED = 'Louis|Henri|Charles|François|Napoléon|Philippe|Jean|Paul|Pie|Benoît|Georges?|Guillaume|Édouard|Elizabeth|Élisabeth|Catherine|Frédéric|Nicolas|Alexandre|Ramsès|Léopold|Albert|Hassan|Mohammed|[Cc]hapitre|[Pp]artie|[Aa]cte|[Ss]cène|[Tt]ome|[Ll]ivre|[Tt]itre|[Tt]ype|[Pp]hase|[Ss]tade|[Gg]rade|[Ff]acteur|[Nn]erf|[Cc]lasse|[Gg]roupe|[Aa]xe|[Dd]egré|[Aa]nnexe|[Rr]épublique|[Pp]aul II';
const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 }, SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-', '⁺': '+' };
const power = p => p === '2' ? ' au carré' : p === '3' ? ' au cube' : ` puissance ${p[0] === '-' ? 'moins ' : ''}${number(+p.replace(/\D/g, ''))}`;
export function dire(text) {
  let s = ' ' + String(text).replace(/\$([^$]+)\$/g, '$1').replace(/\\(?:frac|text|mathrm|left|right)|[{}]/g, ' ').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ') + ' ';
  s = s.replace(/[₀-₉]/g, c => SUB[c]).replace(/[’‘]/g, '’').replace(/−/g, '-');
  s = s.replace(/^\s*[•●▪*·–—-]\s*/, ' ').replace(/^\s*([IVX]+)[.)]\s/, (m, r) => roman(r) ? ` ${number(roman(r))}. ` : m);
  for (const [r, w] of ABBR) s = s.replace(r, w);
  s = s.replace(/\bpH\b/g, 'pé hache').replace(/(?<![\p{L}])([a-zA-Z])\(([a-z])\)/gu, (m, f, x) => `${LETTER[f.toLowerCase()]} de ${LETTER[x]}`).replace(/\/\(([^()]{1,12})\)/g, (m, u) => '/' + u.replace(/[·⋅.]/g, '/')).replace(/(\d)\s?[–-]\s?(?=\d)/g, '$1 à ');
  s = s.replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, (m, j, k, a) => +k >= 1 && +k <= 12 ? `${+j === 1 ? '1er' : +j} ${MONTHS[k - 1]} ${a}` : m);
  // Chiffres romains : siècles et souverains
  s = s.replace(/\b([IVX]|[IVXLC]{2,})(ème|er|re|ère|e)\b/g, (m, r, e) => roman(r) ? ordinal(roman(r), /re$|ère$/.test(e) || undefined) : m).replace(new RegExp(`(?<![\\p{L}])(${NAMED}) ([IVX]+)(?![\\p{L}])`, 'gu'), (m, a, r) => roman(r) ? `${a} ${number(roman(r))}` : m);
  s = s.replace(/\b(\d+)(ères?|ers?|res?|èmes?|es?|nde?s?)\b/g, (m, n, e) => ordinal(+n, /^(r|è)re/.test(e) || e === 're') + (/s$/.test(e) && e !== 'es' ? 's' : ''));
  // Heures, pourcentages, unités
  s = s.replace(/(^|[\s(=])-(?=\d)/g, '$1moins ');
  s = s.replace(/\b([01]?\d|2[0-4]) ?h ?([0-5]\d)\b/g, (m, h, n) => `${+h === 1 ? 'une heure' : number(+h) + ' heures'}${+n ? ' ' + number(+n) : ''}`);
  s = s.replace(new RegExp(`(${NUM})[ \\u00a0\\u202f]?°[ \\u00a0]?C\\b`, 'g'), (m, n) => `${digits(n)} degrés Celsius`).replace(new RegExp(`(${NUM})[ \\u00a0\\u202f]?°`, 'g'), (m, n) => `${digits(n)} degrés`).replace(new RegExp(`(${NUM})[ \\u00a0\\u202f]?%`, 'g'), (m, n) => `${digits(n)} pour cent`);
  s = s.replace(new RegExp(`(${NUM})([ \\u00a0\\u202f]?)((?:${UNITS})[23²³]?(?:/(?:${UNITS})[23²³]?)*)(?![\\p{L}\\d²³])`, 'gu'), (m, n, sp, u) => { const w = unit(u, parseFloat(n.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'))); return !w || !sp && u.length === 1 && /[a-z]/.test(u) && !/[gms]/.test(u) ? m : `${/^(minute|heure|seconde|tonne|mole|milliseconde|kilocalorie|unité)/.test(w) && /^1$/.test(n) ? 'une' : digits(n)} ${w}`; });
  // Formules chimiques avec un nombre (CO2, H2O), puis puissances et signes
  s = s.replace(/(?<![\p{L}\d])((?:[A-Z][a-z]?\d*){1,8})([+-]|\d?[⁺⁻])?(?![\p{L}\d])/gu, (m, f, c) => /\d/.test(f) && !/^[A-Z]\d+$/.test(f) || /^(O|H|N|Cl|F|Br|I)2$/.test(f) || c && f.length < 6 || /^(NaCl|HCl|KCl|NaOH|KOH|CO|NO|Na|Ca|Fe|Cu|Zn|Mg)$/.test(f) && f.length > 1 && f !== 'Ca' ? ` ${(f.match(/[A-Za-z]|\d+/g) || []).map(x => /\d/.test(x) ? number(+x) : LETTER[x.toLowerCase()]).join(' ')}${c ? /[-⁻]/.test(c) ? ' moins' : ' plus' : ''}` : m);
  s = s.replace(/\^\{?(-?\d+)\}?/g, (m, p) => power(p)).replace(/[⁻⁺]?[⁰¹²³⁴-⁹]+/g, p => power([...p].map(c => SUP[c]).join('')));
  s = s.replace(/√\s*/g, ' racine de ').replace(/∞/g, ' l’infini ').replace(/±/g, ' plus ou moins ').replace(/≤/g, ' inférieur ou égal à ').replace(/≥/g, ' supérieur ou égal à ').replace(/≠/g, ' différent de ').replace(/[≈≃]/g, ' environ égal à ').replace(/\s?(?:→|⇒|->|=>)\s?/g, ' donne ').replace(/[×⋅·*](?=\s?[\p{L}\d(])/gu, ' fois ').replace(/÷/g, ' divisé par ').replace(/=/g, ' égale ').replace(/\s<\s/g, ' inférieur à ').replace(/\s>\s/g, ' supérieur à ').replace(/\s?\+\s?/g, ' plus ').replace(/(\d|\b[a-zA-Z]|\)|carré|cube) - (?=[\d(a-zA-Z]\b|\d)/g, '$1 moins ').replace(/(\d|\b[A-Za-zÀ-ÿ]+)\s?\/\s?(?=[\p{L}\d])/gu, '$1 sur ').replace(/&/g, ' et ');
  s = s.replace(/[α-ωΓ-Ω]/g, c => GREEK[c] ? ` ${GREEK[c]} ` : c);
  // Une lettre seule suivie d'un nombre (x2, F1), puis tous les nombres qui restent
  s = s.replace(new RegExp(`(?<![\\d])(${NUM})(?!\\d)`, 'g'), (m, n) => ` ${digits(n)} `);
  s = s.replace(/(?<![\p{L}])[\p{Lu}]{7,}(?![\p{L}])/gu, m => m.toLowerCase());
  s = s.replace(/(?<![\p{L}'’])(?=\p{L}*[a-z])(?:[B-DF-HJ-NP-TV-XZb-df-hj-np-tv-xz]{2,3}|[a-z][A-Z]{1,3}[a-z]?)(?![\p{L}'’.])/gu, m => /^(Mr|Ms|St|km|cm|mm|kg|mg|ml)$/.test(m) ? m : ` ${spell(m)} `);
  s = s.replace(/(?<![\p{L}])([A-Z]{2,6})(s)?(?![\p{L}])/gu, (m, a) => WORDS.has(a) || a.length > 3 && (a.match(/[AEIOUY]/g) || []).length > 1 && !/[^AEIOUY]{3}/.test(a) ? a[0] + a.slice(1).toLowerCase() : ` ${spell(a)} `).replace(/(?<![\p{L}’'])([B-DF-HJ-NP-TV-XZ]|[b-df-hjkp-tv-xz])(?![\p{L}’'.])/gu, (m, a) => ` ${LETTER[a.toLowerCase()]} `);
  return s.replace(/[«»“”"]/g, ' ').replace(/\s*\(\s*/g, ', ').replace(/\s*\)\s*(?=[,.;:!?])/g, '').replace(/\s*\)\s*/g, ', ').replace(/[[\]|_#~•●▪]/g, ' ').replace(/\s[–—-]\s/g, ', ').replace(/[’]\s*/g, "'").replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').replace(/ ?([;:!?])/g, ' $1').replace(/([,;:])\s*,/g, '$1').replace(/,\s*([.!?])/g, '$1').replace(/^[\s,;:.]+/, '').trim();
}
