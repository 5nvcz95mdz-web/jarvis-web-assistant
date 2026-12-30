"""Feuilles des personnages du récit, dessinées par code : petites sculptures (sphères, cônes, bâtonnets) vues de face, de dos et de
profil, ombrées en trois tons puis ramenées à 16 x 32 pixels et 16 couleurs. Aucune image d'origine n'est lue.
usage : personnages.py <dossier de sortie> [planche.png]"""
import sys, os, math
import numpy as np
from PIL import Image
SUR = 6                                   # sur-échantillonnage
L, H = 16, 32
# --- outils de volume : chaque forme rend (distance, matière) -----------------------------------------------------
def ell(p, c, r):
    q = (p-np.array(c))/np.array(r); k = np.linalg.norm(q, axis=-1); return (k-1)*min(r)
def caps(p, a, b, r, r2=None):
    a, b = np.array(a, float), np.array(b, float); ab = b-a; t = np.clip(((p-a)@ab)/(ab@ab), 0, 1); d = np.linalg.norm(p-(a+t[..., None]*ab), axis=-1); return d-(r if r2 is None else r+(r2-r)*t)
def cone(p, y0, y1, r0, r1, ax=(0, 0), pr=1.0):
    """tronc de cône vertical, un peu aplati d'avant en arrière"""
    x, y, z = p[..., 0]-ax[0], p[..., 1], (p[..., 2]-ax[1])/pr; t = np.clip((y-y0)/(y1-y0), 0, 1); r = r0+(r1-r0)*t
    return np.maximum((np.hypot(x, z)-r)*.8, np.maximum(y0-y, y-y1))
def boite(p, c, d, arr=.3):
    q = np.abs(p-np.array(c))-np.array(d)+arr; return np.linalg.norm(np.maximum(q, 0), axis=-1)+np.minimum(q.max(-1), 0)-arr
# --- un personnage : liste de formes selon la pose ------------------------------------------------------------------
def corps(P, pas):
    """pas : -1, 0, 1 (jambe avancée). Repère : x vers sa gauche, y vers le haut, z vers l'avant ; unité = 1 pixel ; pieds en y = 0."""
    e = P.get('taille', 1.0); F = []; T = P.get('tete', 5.3); hj = P.get('jambes', 4.2)*e; ht = P.get('tronc', 6.2)*e; yc = hj+ht+T*.80; a = 2.1*pas; larg = P.get('large', 1.0)
    add = lambda f, m: F.append((f, m)); v = P['vetement']; bas = 'B' if P.get('bas', True) else 'A'
    # jambes, chaussures
    for s in (-1, 1):
        z = a*s; lev = max(0, -s*pas)*.9
        add(lambda p, s=s, z=z, lev=lev: caps(p, (1.9*s*larg, hj, 0), (1.9*s*larg, 1.4+lev, z), 1.45), 'B' if v not in ('robe',) else 'S')
        add(lambda p, s=s, z=z, lev=lev: ell(p, (1.9*s*larg, .95+lev, z+.6), (1.55, 1.1, 2.1)), 'X')
    # tronc et vêtement
    if v == 'manteau':
        add(lambda p: cone(p, hj*.38, hj+ht, 4.7*larg, 3.0*larg, pr=.82), 'A'); add(lambda p: boite(p, (0, hj+ht*.35, 3.35*larg), (.35, ht*.62, .5)), 'A-')
    elif v == 'robe':
        add(lambda p: cone(p, hj*.45, hj+ht*.55, 5.0*larg, 3.0*larg, pr=.85), 'A'); add(lambda p: cone(p, hj+ht*.4, hj+ht, 3.1*larg, 2.9*larg, pr=.82), 'C' if P.get('chale') else 'A')
    elif v == 'tablier':
        add(lambda p: cone(p, hj*.75, hj+ht, 3.9*larg, 3.4*larg, pr=.85), 'A'); add(lambda p: np.maximum(cone(p, hj*.5, hj+ht*.78, 4.1*larg, 3.55*larg, pr=.88), 1.1-p[..., 2]), 'W')
    elif v == 'salopette':
        add(lambda p: cone(p, hj*.8, hj+ht, 3.3*larg, 2.9*larg, pr=.85), 'A'); add(lambda p: np.maximum(cone(p, hj*.6, hj+ht*.62, 3.55*larg, 3.2*larg, pr=.88), .0*p[..., 2]-5), 'B')
        for s in (-1, 1): add(lambda p, s=s: np.maximum(caps(p, (1.5*s, hj+ht*.5, 3.0), (1.7*s, hj+ht, 1.4), .55), -9), 'B')
    elif v == 'cape':
        add(lambda p: cone(p, hj*.55, hj+ht, 5.2*larg, 2.7*larg, pr=.9), 'A'); add(lambda p: cone(p, hj+ht*.78, hj+ht+.4, 3.3*larg, 2.6*larg, pr=.9), 'C')
    else: # veste
        add(lambda p: cone(p, hj*.85, hj+ht, 3.6*larg, 3.1*larg, pr=.85), 'A'); add(lambda p: boite(p, (0, hj+ht*.5, 2.9*larg), (.8, ht*.5, .5)), 'C')
    # bras
    man = 'A' if not P.get('manches') else P['manches']
    if v != 'cape':
        for s in (-1, 1):
            z = -a*s*1.05; add(lambda p, s=s, z=z: caps(p, (3.1*s*larg, hj+ht*.86, 0), (4.35*s*larg, hj+ht*.28, z*.8), 1.25, 1.35), man); add(lambda p, s=s, z=z: ell(p, (4.5*s*larg, hj+ht*.13, z*.95), (1.15, 1.15, 1.15)), 'S')
    if P.get('echarpe'):
        add(lambda p: cone(p, hj+ht-.9, hj+ht+.9, 3.3*larg, 3.0*larg, pr=.95), 'C'); add(lambda p: caps(p, (1.5, hj+ht-.3, 2.7), (2.0, hj+ht*.45, 3.3), .85), 'C')
    if P.get('sacoche'): add(lambda p: boite(p, (4.4*larg, hj+.6, .2), (1.2, 1.7, 1.9)), 'C'); add(lambda p: caps(p, (4.2*larg, hj+1.8, 2.0), (-2.4*larg, hj+ht*.96, 2.6), .42), 'C')
    # tête
    add(lambda p: ell(p, (0, yc, 0), (T, T*.94, T*.96)), 'S')
    c = P['cheveux']; h = 'H'; dev = T*.42            # la chevelure s'arrête au-dessus du visage
    calotte = lambda p, k=1.09, front=dev, bas_=-.35: np.maximum(ell(p, (0, yc+.25, -.35), (T*k, T*k*.98, T*k)), np.minimum(1e3, np.where(p[..., 2] > .5, yc+front-(p[..., 1]+.10*np.abs(p[..., 0])), yc+bas_*T-p[..., 1])))
    if c != 'chauve': add(lambda p: calotte(p, bas_={'court': -.45, 'long': -.9, 'carre': -.85}.get(c, -.5)), h)
    if c in ('long', 'carre'): add(lambda p: np.maximum(ell(p, (0, yc-T*(.55 if c == 'long' else .28), -1.4), (T*1.04, T*(1.25 if c == 'long' else .95), T*.78)), p[..., 2]-1.2), h)
    if c == 'chignon':
        add(lambda p: ell(p, (0, yc+T*.86, -T*.58), (2.7, 2.2, 2.3)), h)
        if P.get('crayon'): add(lambda p: caps(p, (-3.6, yc+T*.80, -T*.40), (4.3, yc+T*1.42, -T*.50), .62), 'C')
    if c == 'nattes':
        for s in (-1, 1): add(lambda p, s=s: caps(p, (T*.92*s, yc-1.2, -.3), (T*1.08*s, yc-T*1.05, .8), 1.45, .95), h); add(lambda p, s=s: ell(p, (T*1.08*s, yc-T*1.18, .8), (.95, .8, .95)), 'C')
    if c == 'bataille':
        for x, y, z, r in ((-3.6, .82, .5, 1.9), (0, 1.08, .2, 2.0), (3.5, .85, .2, 1.9), (-4.6, .25, -1, 1.8), (4.7, .3, -1, 1.7), (1.8, .95, -2.8, 2.0), (-2, .9, -3, 2.0)): add(lambda p, x=x, y=y, z=z, r=r: ell(p, (x, yc+T*y, z), (r, r*1.1, r)), h)
    if P.get('barbe'): add(lambda p: np.maximum(ell(p, (0, yc-T*.52, .9), (T*.80, T*.62, T*.86)), .9-p[..., 2]), h)
    if P.get('moustache'): 
        for s in (-1, 1): add(lambda p, s=s: ell(p, (1.35*s, yc-T*.34, T*.93), (1.6, .75, .8)), h)
    if P.get('ruban'): add(lambda p: cone(p, yc+T*.40, yc+T*.62, T*1.13, T*1.02), 'C'); add(lambda p: ell(p, (T*.55, yc+T*.93, 1.0), (1.9, 1.35, .9)), 'C')
    if P.get('foulard'): add(lambda p: cone(p, hj+ht-.6, hj+ht+1.0, 3.2*larg, 2.9*larg, pr=1.0), 'C'); add(lambda p: ell(p, (0, hj+ht-1.0, 2.9), (1.2, 1.5, .8)), 'C')
    k = P.get('coiffe')
    if k == 'casquette': add(lambda p: np.maximum(ell(p, (0, yc+T*.35, -.2), (T*1.14, T*.86, T*1.14)), yc+T*.44-p[..., 1]), 'C'); add(lambda p: ell(p, (0, yc+T*.52, T*.92), (T*.78, .7, 1.7)), 'C-')
    if k == 'chapeau': add(lambda p: ell(p, (0, yc+T*.42, 0), (T*1.36, 1.0, T*1.36)), 'C'); add(lambda p: np.maximum(ell(p, (0, yc+T*.40, 0), (T*.98, T*.95, T*.98)), yc+T*.4-p[..., 1]), 'C'); add(lambda p: cone(p, yc+T*.50, yc+T*.72, T*1.0, T*.95), 'A-')
    if k == 'bonnet': add(lambda p: np.maximum(ell(p, (0, yc+T*.3, -.2), (T*1.15, T*.98, T*1.15)), yc+T*.30-p[..., 1]), 'C'); add(lambda p: ell(p, (0, yc+T*1.28, -.2), (1.5, 1.4, 1.5)), 'W')
    if P.get('baton'): add(lambda p: caps(p, (-5.3*larg, .3, 1.6), (-5.3*larg, yc+T*.7, 1.6), .62), 'X')
    return F, yc, T
# --- rendu --------------------------------------------------------------------------------------------------------
LUM = np.array([-.28, .80, .52]); LUM = LUM/np.linalg.norm(LUM)
def vue(P, sens, pas):
    """tableau H x L de codes : (matière, ton) ou None"""
    F, yc, T = corps(P, pas); n, m = H*SUR, L*SUR; tang = math.radians(17); ca, sa = math.cos(tang), math.sin(tang)
    X = (np.arange(m)+.5)/SUR-L/2; Y = H-1.2-(np.arange(n)+.5)/SUR; xx, yy = np.meshgrid(X, Y)
    R = {'S': 0, 'N': math.pi, 'O': -math.pi/2}[sens]; cy, sy = math.cos(R), math.sin(R)
    # rayon : la caméra regarde vers -z, légèrement plongeante
    def monde(q):  # repère de l'image -> repère du personnage
        x, y, z = q[..., 0], q[..., 1]+q[..., 2]*sa, q[..., 2]*ca
        return np.stack([x*cy-z*sy, y, x*sy+z*cy], -1)
    q = np.stack([xx, yy, np.full_like(xx, 14.)], -1)
    d = np.array([0, 0, -1.]); vivant = np.ones(xx.shape, bool); touche = np.zeros(xx.shape, bool); mat = np.zeros(xx.shape, int); noms = [f[1] for f in F]
    dist = lambda p: np.stack([f(p) for f, _ in F])
    for _ in range(40):
        D = dist(monde(q)); k = D.argmin(0); D = D.min(0); t = vivant & (D < .06); touche |= t; mat[t] = k[t]; vivant &= ~t & (q[..., 2] > -14); q = q+np.where(vivant, np.maximum(D*.82, .05), 0)[..., None]*d
        if not vivant.any(): break
    eps = .12; g = np.stack([dist(monde(q+np.eye(3)[i]*eps)).min(0)-dist(monde(q-np.eye(3)[i]*eps)).min(0) for i in range(3)], -1); g /= np.maximum(1e-6, np.linalg.norm(g, axis=-1, keepdims=True))
    ton = np.clip(g@LUM, -1, 1); O = [[None]*L for _ in range(H)]; prof = q[..., 2]; Z = np.full((H, L), -99.)
    for y in range(H):
        for x in range(L):
            b = np.s_[y*SUR:(y+1)*SUR, x*SUR:(x+1)*SUR]; t = touche[b]
            if t.mean() < .5: continue
            ks = mat[b][t]; m_ = np.bincount(np.array([sorted(set(noms)).index(noms[k]) for k in ks])); nom = sorted(set(noms))[m_.argmax()]; ch = np.array([noms[k] == nom for k in ks]); s = ton[b][t][ch].mean(); Z[y, x] = prof[b][t][ch].mean()
            f = 0
            if nom.endswith('-'): nom, f = nom[0], 1
            O[y][x] = (nom, (0 if s > .02 else 2) if nom == 'S' else min(2, (0 if s > .66 else 1 if s > .16 else 2)+f))
    return O, Z, yc, T
def teinte(c, k):
    r, g, b = c; return tuple(int(max(0, min(255, v))) for v in ((r*k+(1-k)*30, g*k+(1-k)*24, b*k+(1-k)*52) if k < 1 else (r+(255-r)*(k-1), g+(255-g)*(k-1)*.95, b+(255-b)*(k-1)*.8)))
def palette(P):
    c = P['couleurs']; p = [(115, 197, 164), (38, 30, 48)]; D = {'O': [1]}
    def pose(n, coul, tons): D[n] = [len(p)+i for i in range(len(tons))]; p.extend(teinte(coul, t) for t in tons)
    pose('S', c['S'], (1.12, .80)); pose('H', c['H'], (1.22, .92, .62)); pose('A', c['A'], (1.20, .94, .66)); pose('B', c['B'], (1.05, .68)); pose('C', c['C'], (1.12, .74)); p.append((250, 248, 240)); D['W'] = [len(p)-1]; p.append(teinte((214, 206, 200), .95)); D['W'].append(len(p)-1)
    D['X'] = [D['B'][1], 1] if 'X' not in c else None
    assert len(p) <= 16, len(p); return p, D
def feuille(P):
    p, D = palette(P); im = Image.new('P', (144, 32), 0); im.putpalette(sum(([*q] for q in (p+[(0, 0, 0)]*16)[:16]), []))
    ordre = [('S', 0), ('N', 0), ('O', 0), ('S', 1), ('S', -1), ('N', 1), ('N', -1), ('O', 1), ('O', -1)]
    for i, (s, pas) in enumerate(ordre):
        O, Z, yc, T = vue(P, s, pas); idx = np.zeros((H, L), int)
        for y in range(H):
            for x in range(L):
                if O[y][x]:
                    n, t = O[y][x]; g = D[n]; idx[y, x] = g[min(len(g)-1, t if len(g) == 3 else (t+1)//2 if len(g) == 2 else 0)]
        # contour : bord de silhouette et ruptures de profondeur
        plein = idx > 0; bord = np.zeros_like(plein)
        for y in range(H):
            for x in range(L):
                if not plein[y, x]: continue
                v = [(y, x-1), (y, x+1), (y+1, x), (y-1, x)]
                if any(not (0 <= a < H and 0 <= b < L) or not plein[a, b] for a, b in v): bord[y, x] = True
                elif O[y][x][0] != 'S' and any(Z[a, b]-Z[y, x] > 2.6 for a, b in v): bord[y, x] = True
        fonce = idx.copy()
        for y in range(H):
            for x in range(L):
                if bord[y, x]: n, t = O[y][x]; fonce[y, x] = D['C'][0] if n == 'C' and P.get('crayon') else 1
        idx = fonce
        # yeux
        o = 1; yo = int(H-1.2-(yc-T*.10-T*.95*math.tan(math.radians(17))))
        if s == 'S' and not P.get('yeux_clos'):
            for x in (5, 10):
                for y in (yo-1, yo): idx[y, x] = o
        if s == 'S' and P.get('yeux_clos'):
            for x in (5, 6, 9, 10): idx[yo, x] = o
        if s == 'O':
            for y in ((yo-1, yo) if not P.get('yeux_clos') else (yo,)): idx[y, 4] = o
        im.paste(Image.fromarray(idx.astype('uint8'), 'L'), (i*16, 0))
    return im
PEAU, HALE, PALE = (240, 196, 160), (214, 160, 118), (246, 212, 186)
PERSONNAGES = {
 'vera': dict(vetement='manteau', cheveux='chignon', crayon=True, echarpe=False, couleurs=dict(S=PALE, H=(92, 64, 58), A=(134, 92, 58), B=(70, 64, 82), C=(236, 186, 74))),
 'oree': dict(vetement='salopette', cheveux='bataille', foulard=True, taille=.72, tete=5.0, couleurs=dict(S=PEAU, H=(138, 84, 48), A=(240, 226, 190), B=(76, 108, 164), C=(208, 58, 52))),
 'basile': dict(vetement='tablier', cheveux='court', coiffe='casquette', moustache=True, large=1.14, couleurs=dict(S=HALE, H=(104, 76, 58), A=(108, 132, 150), B=(96, 82, 72), C=(222, 212, 190))),
 'philomene': dict(vetement='robe', cheveux='chignon', chale=True, yeux_clos=True, taille=.86, couleurs=dict(S=PALE, H=(214, 212, 222), A=(96, 84, 128), B=(80, 70, 96), C=(196, 120, 150))),
 'fusain': dict(vetement='cape', cheveux='court', coiffe='chapeau', moustache=True, baton=True, couleurs=dict(S=PEAU, H=(186, 182, 186), A=(92, 96, 108), B=(84, 70, 62), C=(128, 118, 106))),
 'sanguine': dict(vetement='veste', cheveux='carre', couleurs=dict(S=PEAU, H=(158, 52, 44), A=(142, 62, 52), B=(60, 56, 74), C=(226, 206, 176))),
 'lavis': dict(vetement='veste', cheveux='long', echarpe=True, taille=.90, couleurs=dict(S=PALE, H=(110, 128, 158), A=(74, 92, 132), B=(92, 84, 110), C=(166, 200, 214))),
 'copiste': dict(vetement='manteau', cheveux='court', sacoche=True, coiffe='bonnet', couleurs=dict(S=HALE, H=(86, 62, 52), A=(150, 126, 92), B=(84, 76, 78), C=(112, 82, 62)))}
if __name__ == '__main__':
    d = sys.argv[1]; os.makedirs(d, exist_ok=True); from multiprocessing import Pool
    with Pool(4) as q: R = q.map(feuille, PERSONNAGES.values())
    for n, im in zip(PERSONNAGES, R): im.save(f'{d}/{n}.png', transparency=0)
    if len(sys.argv) > 2:
        P = Image.new('RGB', (144*6, 32*6*len(R)), (120, 168, 120))
        for i, im in enumerate(R): z = im.convert('RGBA'); a = np.array(z); a[np.array(im) == 0, 3] = 0; z = Image.fromarray(a).resize((144*6, 32*6), 0); P.paste(z, (0, i*32*6), z)
        P.save(sys.argv[2])
    print(len(R), 'personnages')
