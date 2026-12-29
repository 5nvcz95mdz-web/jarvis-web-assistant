"""Relief et sols : falaises, berges, chemins, escaliers, cascades. Tout est peint à partir de masques de cases."""
import numpy as np
import pinceau as P
from pinceau import bruit, bruit_p, voisin, RNG, vide
P.PAL['terre'] = '000000 4A3438 7A5240 A87850 D0A468 F0D090 B48C62 D2AE7A E4C894 F4E2B6 A4D5C5 41B483 2E9C78 8CC8F0 F6FAFC 73C5A4'
P.PAL['fleurs'] = '000000 1F5A44 2C7C4A 86C957 C83C48 F07C94 FFC4D0 FFDC58 F09838 4C74D8 94C4F8 8A58C4 C8A0F0 FFFFFF 41B483 73C5A4'
def agrandir(m, k): return np.repeat(np.repeat(m, k, 0), k, 1)
def distance(m, n):
    """distance (1..n) au bord extérieur du masque, en pixels (pas de 4/8 voisins alternés)"""
    d = m.astype(np.int16); c = m.copy()
    for k in range(1, n):
        e = c & voisin_plein(c, 1, 0) & voisin_plein(c, -1, 0) & voisin_plein(c, 0, 1) & voisin_plein(c, 0, -1)
        if k % 2 == 0: e &= voisin_plein(c, 1, 1) & voisin_plein(c, -1, 1) & voisin_plein(c, 1, -1) & voisin_plein(c, -1, -1)
        d += e; c = e
    return d
def bords_pleins(m):
    """prolonge le masque hors de la carte (les bords de carte ne sont pas des bords de relief)"""
    return np.pad(m, 1, mode='edge')
def arrondir(px, r):
    """arrondit les angles saillants d'un masque de pixels (rayon r)"""
    k = [(dx, dy) for dx in range(-r, r+1) for dy in range(-r, r+1) if dx*dx+dy*dy <= r*r+1]; e = px.copy()
    for a, b in k: e &= voisin_plein(px, a, b)
    o = np.zeros_like(px)
    for a, b in k: o |= voisin(e, a, b)
    return o
def voisin_plein(m, dx, dy):
    H, W = m.shape; y = np.clip(np.arange(H)-dy, 0, H-1); x = np.clip(np.arange(W)-dx, 0, W-1); return m[y][:, x]
def treillis(cases, retrait=True, adoucir=1, graine=0):
    """points espacés de 8 pixels, vrais à l'intérieur du masque de cases ; adoucir : angles rabotés"""
    H, L = cases.shape; q = np.pad(agrandir(cases, 2), 1, mode='edge'); a = [q[:-1, :-1], q[1:, :-1], q[:-1, 1:], q[1:, 1:]]; t = (a[0] & a[1] & a[2] & a[3]) if retrait else (a[0] | a[1] | a[2] | a[3])
    r = RNG(graine)
    for _ in range(adoucir):
        n, s, o, e = voisin_plein(t, 0, 1), voisin_plein(t, 0, -1), voisin_plein(t, 1, 0), voisin_plein(t, -1, 0); coin = t & ((~n | ~s) & (~o | ~e)); t = t & ~(coin & (r.random(t.shape) < .8))
    return t
def champ(t, graine=0, ampl=.22):
    """valeur continue au pixel depuis le treillis (interpolation, tremblé nul aux bords de tuile) : > 0,5 = dedans"""
    H, W = t.shape[0]-1, t.shape[1]-1; u = (np.arange(W*8) % 8+.5)/8; v = (np.arange(H*8) % 8+.5)/8; i = np.arange(W*8)//8; j = np.arange(H*8)//8; T = t.astype(float)
    f = (T[j][:, i]*(1-u)+T[j][:, i+1]*u)*(1-v)[:, None]+(T[j+1][:, i]*(1-u)+T[j+1][:, i+1]*u)*v[:, None]
    n = np.tile(bruit(8, 8, 4, graine, True)-.5, (H, W)); return f+n*ampl*np.sin(np.pi*u)*np.sin(np.pi*v)[:, None]*2
def chemin(c, cases, graine=3, retrait=False, tons=(6, 7, 8, 9), adoucir=1, sauf=None):
    """chemin de terre : bord irrégulier, léger creux, cailloux"""
    t = treillis(cases, retrait, adoucir, graine); f = champ(t, graine); H, W = f.shape; m = f > .5; plein = agrandir(t[:-1, :-1] & t[1:, :-1] & t[:-1, 1:] & t[1:, 1:], 8); d = distance(m, 5); s = vide(H, W); fo, mo, ba, cl = tons
    s[m] = ba; s[m & (d <= 1)] = fo; s[m & (d == 2)] = mo; haut = m & (~voisin(m, 0, 1) | ~voisin(m, 0, 2)); s[haut & (d == 2)] = fo
    motif = np.tile(cailloux(graine), (H//32+1, W//32+1))[:H, :W]; z = plein & (motif > 0); s[z] = np.array([0, fo, mo, cl], np.uint8)[motif[z]]
    if sauf is not None: s[agrandir(sauf, 16)] = 0
    c.poser(s, 'terre', 0, 0); return m
def cailloux(graine):
    r = RNG(graine); s = vide(32, 32)
    for k in range(4):
        X, Y = [(0, 0), (16, 8), (8, 16), (24, 24)][k]
        for _ in range(3):
            x, y = X+int(r.integers(1, 6)), Y+int(r.integers(1, 6)); q = r.random()
            if q < .45: s[y, x] = 2; s[y, x+1] = 2
            elif q < .75: s[y, x] = 3; s[y, x+1] = 3; s[y+1, x] = 1; s[y+1, x+1] = 1
            else: s[y, x] = 1
    return s
def berge(c, eau, graine=5, ou=None):
    """rive d'herbe autour de l'eau (cases d'eau : masque) ; la terre déborde de 4 pixels dans l'eau"""
    t = treillis(eau, True, 1, graine); f = champ(t, graine); H, W = f.shape; e = f > .5; terre = ~e & agrandir(eau, 16)[:H, :W]; autour = ~e; d = distance(autour, 6); s = vide(H, W); g = np.tile(c.herbe, (c.H, c.L))
    s[terre] = np.array([10, 15, 11], np.uint8)[g[terre]]
    dessous = autour & (~voisin_plein(autour, 0, -1)); sud = np.zeros_like(e) # bord bas de la terre : petit talus de roche au-dessus de l'eau
    for k in range(6): sud |= voisin(dessous, 0, -k)
    b = terre | (autour & (d <= 6)); s[autour & (d == 3) & ~sud] = 11; s[autour & (d == 2) & ~sud] = 5; s[autour & (d == 1) & ~sud] = 3
    q = np.zeros(e.shape, int); acc = dessous.copy()
    for k in range(7): q[acc & (q == 0) & autour] = k+1; acc = voisin(acc, 0, -1)
    for k, ton in ((1, 1), (2, 3), (3, 4), (4, 5), (5, 6), (6, 11)): s[(q == k)] = ton
    tr = np.tile(np.array([0, 0, 1, 0, 0, 0, 1, 1]), W//8+1)[:W]; s[(q == 4) & (tr[None] == 1)] = 4; s[(q == 3) & (np.roll(tr, 3)[None] == 1)] = 3; s[(q == 5) & (np.roll(tr, 5)[None] == 1)] = 5
    ec = e & (voisin(autour, 0, 1) | voisin(autour, 1, 0) | voisin(autour, -1, 0)); s[ec] = 13; ec2 = e & ~ec & voisin(dessous, 0, 2) & (np.roll(tr, 2)[None] == 1); s[ec2] = 7; s[ec & (np.roll(tr, 1)[None] == 1) & voisin(autour, 0, 1)] = 7
    hors = ~agrandir(eau, 16)[:H, :W] & ~(autour & (d <= 3)) & (q == 0); s[hors] = 0
    if ou is not None: s[~agrandir(ou, 16)] = 0
    c.poser(s, 'roche', 0, 0); return e
LEVRE = np.array([2, 3, 4, 4, 3, 2, 2, 3, 4, 5, 4, 3, 2, 3, 3, 2])
def falaise(c, plateau, hauteur=2, graine=5, niveau=5, eau=None):
    """plateau : masque de cases du niveau supérieur ; peint paroi, lèvre d'herbe, flancs et ombre ; règle collisions et altitudes"""
    H, L = c.H, c.L; M = agrandir(plateau, 16); Mb = np.pad(M, 16, mode='edge'); Mb = arrondir(Mb, 7); hp = hauteur*16; HH, WW = Mb.shape
    tex = np.vstack([P.paroi(32, 32, graine), P.paroi(32, 32, graine+1)]); ye = np.full(Mb.shape, -1); bas = Mb & ~voisin_plein(Mb, 0, -1); s = vide(HH, WW); prof = np.zeros(Mb.shape, int); cour = np.zeros(WW, int)
    for y in range(HH): # profondeur sous le bord : 1..hp
        cour = np.where(Mb[y], 0, np.where((cour > 0) & (cour < hp), cour+1, 0)); 
        if y: cour = np.where(~Mb[y] & Mb[y-1], 1, cour)
        prof[y] = cour
    F = prof > 0; xs = np.arange(WW); 
    yy, xx = np.nonzero(F); s[yy, xx] = tex[(prof[yy, xx]-1) % tex.shape[0], xx % 32]
    dg = np.full(Mb.shape, 99); dd = np.full(Mb.shape, 99); k = np.full(HH, 99); pl = F | Mb
    for x in range(WW): k = np.where(F[:, x] & (x > 0) & ~pl[:, x-1], 1, np.where(F[:, x], np.minimum(k+1, 99), 99)) if x else np.full(HH, 99); dg[:, x] = k
    k = np.full(HH, 99)
    for x in range(WW-1, -1, -1): k = np.where(F[:, x] & (x < WW-1) & ~pl[:, min(x+1, WW-1)], 1, np.where(F[:, x], np.minimum(k+1, 99), 99)) if x < WW-1 else np.full(HH, 99); dd[:, x] = k
    ton = s.astype(int); r = F & (ton >= 2) & (ton <= 7); ton[r & (dg <= 5) & (dg > 1)] += 1; ton[r & (dd <= 6) & (dd > 1)] -= 1; ton[r & (dd <= 3)] -= 1; ton[r & (prof > hp-6)] -= 1; ton[r & (prof <= 5)] -= 1; ton = np.where(r, np.clip(ton, 2, 7), ton); ton[F & ((dg == 1) | (dd == 1) | (prof == hp))] = 1
    s = ton.astype(np.uint8); lev = LEVRE[xs % 16]; z = F & (prof <= lev[None]); s[z] = 11; s[F & (prof == lev[None])] = 9 if False else 8; s[F & (prof == lev[None]+1)] = 1
    # flancs et bord nord du plateau (à l'intérieur de sa case)
    dh = np.full(Mb.shape, 99); k = np.full(HH, 99)
    for x in range(1, WW): k = np.where(Mb[:, x] & ~Mb[:, x-1], 1, np.where(Mb[:, x], np.minimum(k+1, 99), 99)); dh[:, x] = k
    de = np.full(Mb.shape, 99); k = np.full(HH, 99)
    for x in range(WW-2, -1, -1): k = np.where(Mb[:, x] & ~Mb[:, x+1], 1, np.where(Mb[:, x], np.minimum(k+1, 99), 99)); de[:, x] = k
    dn = np.full(Mb.shape, 99); k = np.full(WW, 99)
    for y in range(1, HH): k = np.where(Mb[y] & ~Mb[y-1], 1, np.where(Mb[y], np.minimum(k+1, 99), 99)); dn[y] = k
    ond = np.array([0, 0, 1, 1, 0, 1, 0, 0])[np.arange(HH) % 8][:, None]
    for d, tons in ((dh, (1, 4, 6, 7, 6, 5, 5, 3, 11)), (de, (1, 2, 3, 3, 4, 4, 5, 3, 11))):
        e = np.where(d < 99, d, 0); w = e-((e > 2) & (ond == 1))*1
        for n, v in enumerate(tons): s[Mb & (d < 99) & (w == n+1) & (d <= 9)] = v
    for n, v in ((1, 1), (2, 7), (3, 6), (4, 5), (5, 3), (6, 11)): s[Mb & (dn == n) & (dh > 5) & (de > 5)] = v
    # ombre portée au sol, à droite et au pied
    om = (voisin(pl, 3, 0) | voisin(pl, 6, 0) | voisin(pl, 5, 2) | voisin(F, 0, 3)) & ~pl; s[om & (s == 0)] = 12
    s = s[16:-16, 16:-16]; F = F[16:-16, 16:-16]
    if eau is not None: # pied dans l'eau : écume au lieu d'ombre
        E = agrandir(eau, 16); s[(s == 12) & E] = 0; pd = E & (voisin(F, 0, 1) | voisin(F, 0, 2)) & ~F; s[pd & ((np.arange(L*16)[None] % 8) < 6)] = 13; s[E & voisin(F, 0, 1) & ~F] = 7
    c.poser(s, 'roche', 0, 0)
    for y in range(H):
        for x in range(L):
            if plateau[y, x]: c.alt[y, x] = niveau
            elif y and F[y*16+8, x*16+8]: c.mur[y, x] = True
    return F
def escalier(c, x, y, l=2, h=2, sens='s'):
    """escalier de pierre posé sur une paroi de h cases, à partir de la case (x, y) (1re rangée de paroi)"""
    W, Hh = l*16, h*16+6; s = vide(Hh, W); marche = 4
    for k in range(Hh):
        q = k % marche; s[k] = (7, 6, 5, 3)[q]
    r = RNG(x*7+y); 
    for k in range(0, Hh, marche):
        for _ in range(l): a = int(r.integers(6, W-7)); s[k:k+3, a] = 4
    for a, b in ((0, 1), (W-5, -1)):
        col = (1, 6, 5, 4, 2) if a == 0 else (2, 6, 5, 3, 1)
        for n, v in enumerate(col): s[:, a+n] = v
        for k in range(3, Hh, 8): s[k, a+1:a+4] = 2; s[(k+1) % Hh, a+1:a+4] = 7
    c.poser(s, 'roche', x*16, y*16-4); s2 = c; 
    c.mur[y:y+h, x:x+l] = False; c.alt[y:y+h, x:x+l] = 0

def sable(c, cases, eau, graine=8): return chemin(c, cases | eau, graine, True, (7, 8, 9, 5), 1, eau)
def plage(c, eau, graine=9, ou=None):
    """sable autour de l'eau : la vague avance et recule de 3 pixels (4 images), sable mouillé et écume"""
    t = treillis(eau, True, 1, graine); f = champ(t, graine, .16); H, W = f.shape; E = agrandir(eau, 16); images = []
    g = np.tile(np.array([0, 1, 1, 0, 0, 1, 0, 1]), W//8+1)[:W][None]; g2 = np.tile(np.array([1, 0, 0, 1, 1, 0, 1, 0]), H//8+1)[:H][:, None]; tr = (g ^ g2) > 0
    for k, a in enumerate((.50, .36, .24, .36)):
        s = vide(H, W); terre = (f <= .5); s[terre & E] = 9; m = (f > .20) & (f <= .5) & terre; s[m] = 8; s[(f > .20) & (f <= .24) & terre & tr] = 7
        fr = f > a; bord = fr & (~voisin_plein(fr, 0, 1) | ~voisin_plein(fr, 0, -1) | ~voisin_plein(fr, 1, 0) | ~voisin_plein(fr, -1, 0)); s[fr & (f <= .5)] = 13; s[fr & (f > .5)] = 0; s[bord] = 14
        d2 = fr & ~bord & (f < a+.24); s[d2 & tr & (f > a+.10)] = 14; s[(f > a+.24) & (f < .80) & tr] = 13; s[(f > .98)] = 0; s = s if ou is None else np.where(agrandir(ou, 16), s, 0).astype(np.uint8); images.append(s)
    c.poser(np.stack(images), 'terre', 0, 0); return f > .5
def cascade(c, x, y, l, h, pal='terre', fond=True):
    """chute d'eau animée de l cases sur h cases de paroi, avec bouillon au pied"""
    im = []; W, H = l*16, h*16; r = RNG(4); base = np.zeros((16, 16), int); lon = [(0, 5, 2), (2, 7, 1), (5, 0, 2), (7, 9, 1), (9, 3, 2), (11, 12, 1), (13, 6, 2), (15, 1, 1), (4, 13, 1), (12, 2, 1)]
    for a, b, v in lon:
        for k in range(7): base[(b+k) % 16, a] = max(base[(b+k) % 16, a], v)
    for n in range(4):
        q = np.roll(base, n*4, 0); q = np.tile(q, (h, l)); s = np.where(q == 2, 14, np.where(q == 1, 13, 0)).astype(np.uint8); s[s == 0] = 13 if False else 0
        f = np.full((H, W), 13, np.uint8); f[(np.arange(W) % 4 == 1)[None].repeat(H, 0)] = 13; p = np.where(s > 0, s, 0); z = np.where(q == 0, 0, 1); f = np.where(q == 2, 14, np.where(q == 1, 14, 13)).astype(np.uint8); som = (np.add.outer(np.arange(H)*0, np.arange(W)) % 8 == 6); f[som & (f == 13)] = 13; im.append(f)
    im = np.stack(im)
    for n in range(4): # bords et bouillon
        im[n][:, 0] = 14; im[n][:, 1] = np.where((np.arange(H)+n*4) % 8 < 5, 14, 13); im[n][:, -1] = 14; im[n][:, -2] = np.where((np.arange(H)+n*4+3) % 8 < 5, 14, 13)
        for a in range(W): k = 3+int(2*abs(np.sin(a*.8+n*1.57))); im[n][H-k:, a] = 14
    c.poser(im, pal, x*16, y*16); c.mur[y:y+h, x:x+l] = False; c.alt[y:y+h, x:x+l] = 1; c.mb[y:y+h, x:x+l] = c.MB['MB_WATERFALL']
def pont_bois(c, x, y, l, h=2):
    """passerelle de bois horizontale, l cases de long, 2 cases de large, garde-corps"""
    W, H = l*16, h*16+4; s = vide(H, W); xs = np.arange(W) % 8
    s[4:H-3] = np.where(xs == 0, 2, np.where(xs == 1, 5, np.where(xs == 7, 3, 4)))[None]; r = RNG(3); 
    for k in range(6, H-6, 9): s[k, (np.arange(W)+k*3) % 16 < 3] = 3
    for a in (0, H-7): s[a] = 5; s[a+1] = 4; s[a+2] = 3; s[a+3] = 1
    for q in range(0, W, 16): 
        for a in (0, H-8): s[a:a+8, q+1:q+4] = np.array([5, 4, 2]); s[a, q+1:q+4] = 5; s[a+7, q+1:q+4] = 1
    s[H-1] = 1; s[H-2] = 2; c.poser(s, 'terre', x*16, y*16-4); c.mur[y:y+h, x:x+l] = False; c.alt[y:y+h, x:x+l] = 3; c.mb[y:y+h, x:x+l] = 0
def pont_pierre(c, x0, x1, y, pave):
    """grand pont de pierre au-dessus de la mer (rangées y et y+1) : tablier au premier plan, arches en dessous ; on peut passer dessous en Surf"""
    W = (x1-x0)*16; H = 74; s = vide(H, W); xs = np.arange(W); s[8:42] = np.tile(pave, (3, W//16+1))[:34, :W]; s[8] = 3
    def parapet(y0):
        for k, v in enumerate((1, 7, 6, 6, 5, 4, 3, 2, 1)): s[y0+k] = v
        for q in range(0, W, 32):
            for k, v in enumerate((1, 7, 6, 5, 5, 4, 3, 1)): s[y0:y0+9, q+k] = v
            s[y0, q:q+8] = 1; s[y0+1, q+1:q+7] = 7; s[y0+8, q:q+8] = 1
        z = (xs % 32 > 8) & (xs % 8 == 4); s[y0+3:y0+6, z] = 3
    parapet(0); parapet(39); a = np.abs((xs % 32)-3.5); a = np.minimum(a, 32-a); fond = np.where(a < 4.5, 26, 4+np.clip(9-np.sqrt(np.clip(12.5**2-(16-a)**2, 0, None))*.75, 0, 20)).astype(int)
    for x in range(W):
        h = min(26, fond[x]); t = 5 if a[x] < 2 else 4; u = xs[x] % 32
        for k in range(h): s[48+k, x] = 3 if (k//4+u//5) % 3 == 0 else t
        s[48:50, x] = 2
        if h < 26: s[48+h, x] = 1
        elif u in (0, 7): s[48:74, x] = 1
        else: s[73, x] = 13; s[72, x] = 13 if u % 2 else 2
        if u == 6 and h == 26: s[50:72, x] = 2
    c.poser(s, 'roche', x0*16, y*16-8, base=c.H); c.mur[y:y+2, x0:x1] = False; c.alt[y:y+2, x0:x1] = 15; c.mb[y:y+2, x0:x1] = c.MB['MB_BRIDGE_OVER_OCEAN']
