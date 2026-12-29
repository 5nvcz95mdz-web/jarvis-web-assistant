"""Formes naturelles sur une grille de cases : ellipses et traits bruités, nettoyage des plateaux, semis d'arbres."""
import numpy as np
from pinceau import bruit, RNG, voisin
class Monde:
    def __init__(s, L, H, graine=1): s.L, s.H = L, H; s.y, s.x = np.mgrid[0:H, 0:L]; s.graine = graine
    def rien(s): return np.zeros((s.H, s.L), bool)
    def b(s, pas, k): return bruit(s.H, s.L, pas, s.graine*100+k)-.5
    def ellipse(s, cx, cy, rx, ry, k=0, a=.35): return np.hypot((s.x-cx)/rx, (s.y-cy)/ry)+s.b(5, k)*a*2 < 1
    def rect(s, x0, y0, x1, y1): return (s.x >= x0) & (s.x <= x1) & (s.y >= y0) & (s.y <= y1)
    def trait(s, pts, l, k=0, a=0.):
        """ligne brisée d'épaisseur l (cases) ; l peut être une liste (une valeur par point)"""
        m = np.full((s.H, s.L), 1e9); l = [l]*len(pts) if np.isscalar(l) else l
        for (x0, y0, l0), (x1, y1, l1) in zip([p+(q,) for p, q in zip(pts, l)], [p+(q,) for p, q in zip(pts[1:], l[1:])]):
            n = max(1e-6, (x1-x0)**2+(y1-y0)**2); t = np.clip(((s.x-x0)*(x1-x0)+(s.y-y0)*(y1-y0))/n, 0, 1); m = np.minimum(m, np.hypot(s.x-x0-t*(x1-x0), s.y-y0-t*(y1-y0))-(l0+(l1-l0)*t)/2)
        return m+s.b(4, k)*a < 0
    def polygone(s, pts, k=0, a=0.):
        """remplissage pair-impair d'un polygone, bord bruité de a cases"""
        X, Y = s.x+s.b(4, k)*a, s.y+s.b(4, k+50)*a; m = s.rien()
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]+pts[:1]):
            if y0 == y1: continue
            c = ((Y >= min(y0, y1)) & (Y < max(y0, y1))) & (X < x0+(Y-y0)*(x1-x0)/(y1-y0)); m ^= c
        return m
def lisser(m, n=1):
    for _ in range(n):
        q = np.pad(m, 1, mode='edge').astype(int); c = sum(q[1+j:q.shape[0]-1+j, 1+i:q.shape[1]-1+i] for j in (-1, 0, 1) for i in (-1, 0, 1)); m = c >= 5
    return m
def boucher(m, axe, trou, plein):
    """le long d'un axe : comble les trous plus courts que « trou », efface les pleins plus courts que « plein » (hors bords de carte)"""
    m = m.copy() if axe == 0 else m.T.copy(); H = m.shape[0]
    for x in range(m.shape[1]):
        for val, mini in ((False, trou), (True, plein)):
            y = 0
            while y < H:
                if m[y, x] == val:
                    z = y
                    while z < H and m[z, x] == val: z += 1
                    if z-y < mini and y > 0 and z < H: m[y:z, x] = not val
                    y = z
                else: y += 1
    return m if axe == 0 else m.T
def plateau(m, h=2):
    """rend un masque de plateau dessinable : pas de saillie d'une case, assez de place pour la paroi"""
    for _ in range(4): m = lisser(m); m = boucher(m, 0, h+2, 2); m = boucher(m, 1, 3, 3)
    return m
def nappe(m):
    for _ in range(3): m = lisser(m); m = boucher(m, 0, 2, 2); m = boucher(m, 1, 2, 2)
    return m

def marches(m, pas=2):
    """contour en marches de « pas » cases : moins de formes différentes, silhouette plus nette"""
    H, L = m.shape; q = m[:H//pas*pas, :L//pas*pas].reshape(H//pas, pas, L//pas, pas).sum((1, 3)) >= pas*pas/2; r = np.repeat(np.repeat(q, pas, 0), pas, 1); o = np.zeros_like(m); o[:r.shape[0], :r.shape[1]] = r; return o
