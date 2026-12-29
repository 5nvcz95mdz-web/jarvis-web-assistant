// Une seule feuille de style pour les deux sens de lecture : au montage, « left » devient « début de ligne » et « right » « fin de ligne ».
// En français rien ne change ; en arabe, tout l'écran se retourne. Ce qui est placé au centre, posé par le programme ou dessiné sur une image reste physique.
const KEEP = /\.label|\.tag\b|\.grip|\.pop\b|#tour|\.orb|\.bille|\.halo|\.lens|\.inkc|\.apercu|#nb|\.nb|\.onde|\.spark|\.aura|\.star/;
const cut = v => { const out = []; let b = '', d = 0; for (const c of v) { if (c === '(') d++; if (c === ')') d--; if (c === ' ' && !d) { if (b) out.push(b); b = ''; } else b += c; } if (b) out.push(b); return out; };
const EDGE = { left: 'inline-start', right: 'inline-end' }, CORNER = { 'top-left': 'start-start', 'top-right': 'start-end', 'bottom-left': 'end-start', 'bottom-right': 'end-end' };
const decl = d => {
  const i = d.indexOf(':'); if (i < 0) return d; const p = d.slice(0, i).trim(), raw = d.slice(i + 1).trim(); if (p.startsWith('--')) return d; const strong = /!important$/.test(raw) ? '!important' : '', v = raw.replace(/\s*!important$/, '');
  if (p === 'left' || p === 'right') return `inset-${EDGE[p]}:${raw}`;
  let m = p.match(/^(margin|padding|border|scroll-margin|scroll-padding)-(left|right)(-\w+)?$/); if (m) return `${m[1]}-${EDGE[m[2]]}${m[3] || ''}:${raw}`;
  m = p.match(/^border-(top|bottom)-(left|right)-radius$/); if (m) return `border-${CORNER[m[1] + '-' + m[2]]}-radius:${raw}`;
  if (p === 'text-align' && EDGE[v]) return `text-align:${v === 'left' ? 'start' : 'end'}${strong}`;
  if (/^(margin|padding|inset)$/.test(p)) { const a = cut(v); if (a.length === 4 && a[1] !== a[3] && !(a[0] === a[3] && a[0].startsWith('-'))) return p === 'inset' ? `inset-block:${a[0]} ${a[2]}${strong};inset-inline:${a[3]} ${a[1]}${strong}` : `${p}-block:${a[0]} ${a[2]}${strong};${p}-inline:${a[3]} ${a[1]}${strong}`; }
  if (p === 'border-radius' && !v.includes('/')) { const a = cut(v); if (a.length === 4) return Object.values(CORNER).map((c, k) => `border-${c}-radius:${a[[0, 1, 3, 2][k]]}${strong}`).join(';'); }
  return d;
};
export const logical = css => css.replace(/([^{}]*)\{([^{}]*)\}/g, (all, sel, body) => KEEP.test(sel) || /(^|;)\s*(left|right):\s*(calc\()?50%/.test(body) || sel.trim().startsWith('@font-face') ? all : `${sel}{${splitDecl(body).map(decl).join(';')}}`);
const splitDecl = b => { const out = []; let s = '', d = 0, q = ''; for (const c of b) { if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') d--; if (c === ';' && !d && !q) { out.push(s); s = ''; } else s += c; } if (s.trim()) out.push(s); return out; };
