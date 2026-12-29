# Fonctions de décor partagées, exécutées dans l'espace de noms de chaque monde (c : chantier, m : monde, pris : cases occupées, sab : sable, r : hasard)
H_HERBE = 0x00D; herbes = m.rien()
CH, CE, SA = P.feuillu(11), P.feuillu(11), P.sapin(3); OG, OP = P.ombre_sol(24, 56, 28, 12, 22, 7), P.ombre_sol(16, 40, 20, 8, 15, 5); plantes = []
def arbre(e, x, y, bloc=1):
    large = e != 'sapin'; s = {'chene': CH, 'cerisier': CE, 'sapin': SA}[e]; plantes.append((y, x, e, s)); w = 3 if large else 2; x0 = x-1 if large else x
    if bloc == 1 and large: c.mur[y, x] = True
    else: c.mur[y, x0:x0+w] = True
    pris[y, max(0, x0):x0+w] = True
def foret(z, e, py=2):
    w = 3 if e != 'sapin' else 2; o = 1 if w == 3 else 0
    for k, y in enumerate(range(0, H, py)):
        for x in range(-2+(k % 2)*(1 if w == 2 else 1), L+2, w):
            zx = [q for q in range(x-o, x-o+w) if 0 <= q < L]
            if zx and all(z[y, q] and not pris[y, q] for q in zx) and not any(c.alt[max(0, y-2):y+1, zx].ravel() == 0): arbre(e, x, y, 2)
def libre(x, y, w=1, h=1, marge=0):
    z = (slice(max(0, y-marge), min(H, y+h+marge)), slice(max(0, x-marge), min(L, x+w+marge))); return 0 <= x and x+w <= L and 0 <= y and y+h <= H and not pris[z].any() and not sab[y:y+h, x:x+w].any()
def objet(s, pal, x, y, mur=True, w=None, h=1, haut=True):
    """objet posé : (x, y) = case en bas à gauche ; ses h dernières rangées bloquent"""
    a = s if s.ndim == 2 else s[0]; w = w or -(-a.shape[1]//16); c.poser(s, pal, x*16+(w*16-a.shape[1])//2, (y+1)*16-a.shape[0], base=y-h+1 if haut else None)
    pris[max(0, y-h+1):y+1, x:x+w] = True
    if mur: c.mur[y-h+1:y+1, x:x+w] = True
def semer(z, n, sprites, mur=True, marge=1):
    """n objets au hasard dans la zone (liste de (dessin, palette))"""
    ys, xs = np.nonzero(z & ~pris); o = r.permutation(len(ys)); k = 0
    for i in o:
        if k >= n: break
        s, p = sprites[int(r.integers(0, len(sprites)))]; a = s if s.ndim == 2 else s[0]; w = -(-a.shape[1]//16); x, y = int(xs[i]), int(ys[i])
        if libre(x, y, w, 1, marge) and z[y, x:x+w].all(): objet(s, p, x, y, mur, w); k += 1
def parterre(z, teintes, densite=1.):
    F = [O.fleurs(t) for t in teintes]
    for y, x in zip(*np.nonzero(z & ~pris)):
        if r.random() < densite: c.poser(F[(x//3+y//2) % len(F)], 'fleurs', x*16, y*16); pris[y, x] = True
def herbe_haute(z):
    z = nappe(z & ~pris & ~sab) & ~pris & ~sab; c.sol[z] = H_HERBE; pris[z] = True; herbes[z] = True
def bloc_commun(x, y, ids, murs):
    journal.noter(c, 'centre' if ids[0][0] == 0x48 else 'boutique', x, y)
    for j, l in enumerate(ids):
        for i, v in enumerate(l): c.sol[y+j, x+i] = v; c.mur[y+j, x+i] = murs[j]
    pris[y-1:y+len(ids)+1, x-1:x+len(ids[0])+1] = True
def aquatique(z, n, s, p):
    ys, xs = np.nonzero(z)
    for i in r.permutation(len(ys))[:n]: c.poser(s if r.random() < .5 else s[:, ::-1], p, int(xs[i])*16, int(ys[i])*16)
def planter():
    """dessine tous les arbres notés, ombres d'abord, du nord au sud"""
    for y, x, e, s in sorted(plantes, key=lambda t: t[:3]): h, w = s.shape; g = w > 40; c.poser(OG if g else OP, e, x*16+(8-w//2 if g else 0)-4, y*16+(1 if g else 4))
    for y, x, e, s in sorted(plantes, key=lambda t: t[:3]): h, w = s.shape; g = w > 40; c.poser(s, e, x*16+(8-w//2 if g else 0), y*16+16-h, base=y)
