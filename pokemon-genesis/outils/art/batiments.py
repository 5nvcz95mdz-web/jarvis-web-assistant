"""Bâtiments : toits à écailles, murs à colombages, moulin, phare. Les cinq premiers tons des palettes servent de gamme de toit :
le même toit devient bleu (maison), brun (terre), rose (cerisier), vert (chene) ou gris (roche) sans tuile supplémentaire."""
import numpy as np
import pinceau as P
from pinceau import vide, coller, RNG
P.PAL['maison'] = '000000 262C48 2F4A78 4674A8 6FA4D0 A8D4EC C4AC94 E8D8BC FBF2DC 5C4038 8E6650 3A6484 9CDCEC FFE08C CC5048 73C5A4'
def toit(W, H, haut, faite=5):
    """pan de toit vu de face : trapèze (haut = retrait en haut), rangs d'écailles de 8 × 8 décalés"""
    s = vide(H, W); y, x = np.mgrid[0:H, 0:W]; g = haut*(1-y/(H-1)); m = (x >= g) & (x < W-g)
    r = y-faite; rang = r//8; xx = (x+(rang % 2)*4) % 8; yy = r % 8; t = np.full((H, W), 3); t[yy <= 1] = 4; t[(yy == 0) & (xx > 0) & (xx < 5)] = 5; t[(yy >= 5)] = 3; t[(xx == 7)] = 2; t[(yy == 7)] = 2; t[(yy == 6) & ((xx == 0) | (xx >= 6))] = 2; t[(yy == 7) & (xx == 7)] = 1
    t[(rang == 0)] = np.minimum(5, t[(rang == 0)]+0); s[m] = t[m]; fa = m & (y < faite); s[fa] = 4; s[m & (y == 0)] = 1; s[m & (y == 1)] = 5; s[m & (y == faite-1)] = 2
    k = y == faite-3; s[fa & (x % 8 == 7)] = 2
    b = m & (~P.voisin(m, 1, 0) | ~P.voisin(m, -1, 0)); s[b] = 1; b2 = m & ~b & ~P.voisin(m & ~b, 1, 0); s[b2] = 5; b3 = m & ~b & ~P.voisin(m & ~b, -1, 0); s[b3] = 2; s[H-1] = np.where(m[H-1], 1, 0); s[H-2] = np.where(m[H-2] & (s[H-2] != 1), 4, s[H-2]); s[H-3] = np.where(m[H-3] & (s[H-3] != 1), 5, s[H-3]); return s
def fenetre(allumee=False, W=16, H=15, fleurs=True):
    s = vide(H, W); s[0:12, 1:W-1] = 9; s[1:11, 2:W-2] = 11; s[1:6, 2:W-2] = 12; s[1:3, 2:W-2] = 11; m = W//2; s[1:11, m-1:m+1] = 10; s[5:7, 2:W-2] = 10
    for k in range(3): s[3+k, 3+k] = 8
    s[11, 0:W] = 8; s[12, 0:W] = 10; s[13, 1:W-1] = 9
    if fleurs: s[9:12, 1:W-1] = 14; s[9, 2:W-1:3] = 13; s[10, 3:W-1:3] = 8; s[11, 1:W-1] = 9
    return s
def porte(pleine=False):
    s = vide(24, 16); s[:, 1:15] = 9; s[2:, 3:13] = 10; s[2:, 3] = 6; s[2:, 7:9] = 9; s[4:10, 4:7] = 12; s[4:10, 9:12] = 12; s[4:6, 4:7] = 11; s[4:6, 9:12] = 11; s[14:16, 11] = 13; s[23, 1:15] = 1; s[0, 0:16] = 9; s[1, 1:15] = 6
    if pleine: s[:, 0] = 1; s[:, 15] = 1
    return s
def mur(W, H, poteaux=()):
    s = vide(H, W); s[:] = 7; s[:3] = 6; s[3] = 7; s[4:H-7, 3:W-3] = 8; s[(np.arange(H) % 5 == 4)] = 7; s[:3] = 6
    for x in (0,)+tuple(poteaux)+(W-4,): s[:, x:x+4] = 10; s[:, x] = 9; s[:, x+3] = 9; s[:, x+1] = 6
    s[H-6:] = np.where((np.arange(W)//6+np.arange(H-6, H)[:, None]//3) % 2 == 0, 6, 7); s[H-6] = 9; s[H-3] = 6; s[H-1] = 1; s[:, 0] = 1; s[:, W-1] = 1; return s
def maison(c, x, y, pal='maison', l=5, porte_x=1, fen=(3,), h_toit=44, cheminee=True, graine=1):
    """maison de l cases ; (x, y) = case en bas à gauche ; porte à la colonne porte_x ; renvoie la case de la porte"""
    W = l*16; hm = 32; py = (y+1)*16; m = mur(W-8, hm+6); coller(m, porte(), porte_x*16-4, hm+6-24)
    for k in fen: coller(m, fenetre(), k*16-4, 10)
    b = y+1-2; c.poser(ombre_batiment(W, hm), 'chene', x*16+4, py-12); c.poser(m, 'maison', x*16+4, py-hm-6, base=b); t = toit(W, h_toit, 10); c.poser(t, pal, x*16, py-hm-h_toit+2, base=b)
    if cheminee: ch = vide(18, 12); ch[:] = 6; ch[:, 0] = 1; ch[:, 11] = 1; ch[0:3] = 7; ch[0] = 1; ch[3] = 9; ch[5::4, 1:11] = 9; ch[4:, 8:11] = 9; ch[17] = 9; c.poser(ch, 'maison', x*16+W-28, py-hm-h_toit-6, base=b)
    n = -(-(hm+h_toit)//16); c.mur[y-n+2:y+1, x:x+l] = True; c.mur[y, x+porte_x] = False; c.mb[y, x+porte_x] = c.MB['MB_ANIMATED_DOOR']; c.portes.append((x+porte_x, y, 'battante')); return x+porte_x, y
def ombre_batiment(W, hm):
    s = vide(16, W+2); s[4:13, W-9:W-2] = 12; s[12:14, 3:W-3] = 12; return s
def phare(H=112):
    """phare blanc et rouge, 3 cases de large"""
    W = 48; s = vide(H, W); y, x = np.mgrid[0:H, 0:W]; h0 = 30; dem = 13.5+(y-h0)/(H-h0)*7.5; u = (x+.5-24)/dem; m = (y >= h0) & (np.abs(u) < 1)
    bande = ((y-h0)//18) % 2; t = np.where(bande == 0, np.select([u < -.75, u < .15, u < .62], [7, 8, 7], 6), np.select([u < -.75, u < .15, u < .62], [14, 14, 14], 9)); s[m] = t[m]; s[m & ((y-h0) % 18 == 17)] = 9; s[m & (bande == 1) & (np.abs(u+.45) < .12)] = 13 if False else 14
    b = m & (~P.voisin(m, 1, 0) | ~P.voisin(m, -1, 0)); s[b] = 1; s[H-6:, :][m[H-6:, :]] = 6; s[H-6][m[H-6]] = 9; s[H-1][m[H-1]] = 1
    s[24:30, 8:40] = 6; s[24, 8:40] = 8; s[25, 8:40] = 7; s[29, 8:40] = 1; s[24:30, 8] = 1; s[24:30, 39] = 1; s[18:24, 9:39:4] = 9; s[18, 9:39] = 9; s[10:24, 14:34] = 13; s[10:24, 14] = 9; s[10:24, 33] = 9; s[10:24, 20] = 9; s[10:24, 27] = 9; s[12:16, 15:19] = 8; s[12:16, 21:24] = 8
    for k in range(10): a = 24-(2+k*1.25); s[k, int(a):int(48-a)] = 14; s[k, int(a)] = 1; s[k, int(48-a)-1] = 1; s[k, int(a)+1] = 13 if False else 14
    s[9, 11:37] = 1; s[0:2, 23:25] = 1; coller(s, porte(True), 16, H-24)
    for q in (44, 66): s[q:q+9, 21:27] = 9; s[q+1:q+8, 22:26] = 11; s[q+1:q+4, 22:26] = 12
    return s
def moulin(H=88):
    """tour de moulin en pierre, coiffe de bois ; les ailes sont un objet animé posé devant"""
    W = 64; s = vide(H, W); y, x = np.mgrid[0:H, 0:W]; h0 = 26; dem = 17+(y-h0)/(H-h0)*7; u = (x+.5-32)/dem; m = (y >= h0) & (np.abs(u) < 1); q = np.tile(P.pierres(16, 16, 12, 8, 8), (H//16+1, W//16))[:H]; t = q.astype(int); t[u > .45] -= 1; t[u > .8] -= 1; t[u < -.6] += 0; t = np.clip(np.where(q == 1, 3, t+1), 2, 7); s[m] = t[m]
    b = m & (~P.voisin(m, 1, 0) | ~P.voisin(m, -1, 0) | (y == H-1)); s[b] = 1; return s
def coiffe():
    s = vide(30, 48); y, x = np.mgrid[0:30, 0:48]; d = np.hypot((x+.5-24)/23.5, (y-29.)/29); m = d < 1; u = (x-24)/24; k = (x+((y//6) % 2)*4) % 8; t = np.select([u < -.35, u < .2, u < .6], [4, 4, 3], 2); t[(y % 6 == 0)] += 1; t[(k == 0)] -= 1; t[y % 6 == 5] -= 1; s[m] = np.clip(t, 2, 5)[m]; b = m & (~P.voisin(m, 1, 0) | ~P.voisin(m, -1, 0) | ~P.voisin(m, 0, 1) | (y == 29)); s[b] = 1; return s

def porte_vitree():
    s = vide(24, 16); s[:] = 9; s[0] = 1; s[1] = 6; s[2:23, 1:15] = 11; s[3:22, 2:7] = 12; s[3:22, 9:14] = 12; s[2:23, 7:9] = 9
    for k in range(5): s[5+k, 5-k+1] = 8; s[12+k, 12-k+1] = 8
    s[22, 1:15] = 6; s[23] = 1; return s
def labo(c, x, y, l=7, porte_x=4):
    """laboratoire : murs blancs, bandeau vitré, toit bleu nuit à coupole d'observation ; (x, y) = case en bas à gauche"""
    W = l*16; hm = 38; py = (y+1)*16; m = vide(hm+4, W-4); m[:] = 7; m[4:hm-4, 4:W-8] = 8; m[:3] = 6; m[hm-2:] = 6; m[hm-3] = 9; m[hm+3] = 1; m[:, 0] = 1; m[:, -1] = 1; m[:, 1] = 6; m[:, -2] = 6
    for a in range(16, W-8, 32): m[4:hm-3, a-2:a] = 6
    m[10:22, 6:W-10] = 9; m[11:21, 7:W-11] = 11; m[11:16, 7:W-11] = 12
    for a in range(6, W-8, 12): m[10:22, a:a+2] = 9
    for a in range(9, W-14, 12):
        for k in range(4): m[12+k, a+6-k] = 8
    p = porte_x*16-2; m[8:hm+4, p-4:p+20] = 7; m[8:hm+4, p-4] = 9; m[8:hm+4, p+19] = 9; m[8:11, p-4:p+20] = 5; m[8, p-4:p+20] = 1; m[11, p-4:p+20] = 1; m[9, p-3:p+19] = 13; coller(m, porte_vitree(), p, hm+4-24)
    b = y+1-2; c.poser(ombre_batiment(W, hm), 'chene', x*16+2, py-12); c.poser(m, 'maison', x*16+2, py-hm-4, base=b); H = 40; t = vide(H, W); yy, xx = np.mgrid[0:H, 0:W]; g = 14*(1-yy/(H-1)); z = (xx >= g) & (xx < W-g); t[z] = 3; t[z & (yy % 6 == 5)] = 2; t[z & (yy % 6 == 0)] = 4; t[z & (xx % 16 == 0)] = 2; t[z & (yy < 4)] = 4; t[z & (yy == 1)] = 5; t[z & (yy == 0)] = 1; t[z & (yy == 4)] = 2; t[z & (yy > H-4)] = 5; t[z & (yy == H-1)] = 1
    e = z & (~P.voisin(z, 1, 0) | ~P.voisin(z, -1, 0)); t[e] = 1; c.poser(t, 'maison', x*16, py-hm-H+1, base=b)
    q = vide(26, 40); yy, xx = np.mgrid[0:26, 0:40]; d = np.hypot((xx-19.5)/18.5, (yy-23)/22.); z = (d < 1) & (yy < 23); u = (xx-19.5)/18.5; q[z] = np.select([u < -.55, u < -.05, u < .5], [7, 8, 7], 6)[z]; q[z & (np.abs(xx-19.5) < 4)] = 11; q[z & (np.abs(xx-19.5) < 3) & (yy < 14)] = 12; q[z & (np.abs(np.abs(xx-19.5)-4.5) < .6)] = 9; q[23:26, 0:40] = 6; q[23, 0:40] = 9; q[25, 0:40] = 1
    e = z & (~P.voisin(z, 1, 0) | ~P.voisin(z, -1, 0) | ~P.voisin(z, 0, 1)); q[e] = 1; c.poser(q, 'maison', x*16+14, py-hm-H-8, base=b)
    n = 5; c.mur[y-n+2:y+1, x:x+l] = True; c.mur[y, x+porte_x] = False; c.mb[y, x+porte_x] = c.MB['MB_ANIMATED_DOOR']; c.portes.append((x+porte_x, y, 'coulissante')); return x+porte_x, y
