// Dictée : alignement mot à mot entre la phrase dictée et la phrase écrite.
const tok = s => s.replace(/[’]/g, "'").match(/[\p{L}\p{N}]+'?|[^\s\p{L}\p{N}]/gu) || [];
export function diff(ref, got) {
  const a = tok(ref), b = tok(got), D = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i ? j ? 0 : i : j));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const out = []; let i = a.length, j = b.length;
  while (i || j) { if (i && j && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { out.unshift(a[i - 1] === b[j - 1] ? { ok: a[i - 1] } : { want: a[i - 1], got: b[j - 1] }); i--; j--; } else if (i && D[i][j] === D[i - 1][j] + 1) out.unshift({ want: a[--i] }); else out.unshift({ got: b[--j] }); }
  const err = out.filter(x => !('ok' in x)).length; return { parts: out, errors: err, ok: err === 0 ? 1 : err / a.length <= .15 ? .5 : 0 };
}
