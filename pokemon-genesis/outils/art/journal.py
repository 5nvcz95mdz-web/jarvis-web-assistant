"""Journal des objets posés sur un chantier : la même scène est ensuite modelée en 3D (voir ../scene3d.py)."""
import numpy as np, functools
NOMS, GARDE, MUET = {}, [], [0]
def nommer(a, n): GARDE.append(a); NOMS[id(a)] = n; return a
def nom(a):
    while isinstance(a, np.ndarray):
        if id(a) in NOMS: return NOMS[id(a)]
        a = a.base
def noter(c, *a): MUET[0] or c.journal.append(list(a))
def emballer(f, k):
    @functools.wraps(f)
    def g(*a, **n):
        ch = a and hasattr(a[0], 'journal')
        if ch: noter(a[0], k, *a[1:], {q: v for q, v in n.items() if not isinstance(v, np.ndarray)}); MUET[0] += 1
        try: r = f(*a, **n)
        finally: MUET[0] -= bool(ch)
        t = k+(':'+a[0] if a and isinstance(a[0], str) else ''); isinstance(r, np.ndarray) and nommer(r, t); isinstance(r, tuple) and isinstance(r[0], np.ndarray) and nommer(r[0], t); return r
    return g
def suivre(mod, sauf=()):
    for k, v in list(vars(mod).items()):
        if k in sauf or k.startswith('_'): continue
        if isinstance(v, np.ndarray): nommer(v, k)
        elif callable(v) and getattr(v, '__module__', None) == mod.__name__ and not isinstance(v, type): setattr(mod, k, emballer(v, k))
