"""Matières et images du moteur 3D, entièrement en pixel art (D52) : 16 points par case, petites palettes, dessinées par calcul.
   python3 textures3d.py [dossier d'aperçu]      Création originale : aucune image du jeu d'origine n'est lue ici."""
import json, os, sys, numpy as np
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI+'/art'); SORTIE = os.path.join(ICI, '../moteur3d/ressources')
import pinceau as P, objets as O
N = 64; RNG = np.random.default_rng; Y, X = np.mgrid[0:N, 0:N]
def pal(t): return np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for h in t.split()], np.uint8)
def vide(v=0, h=N, w=N): return np.full((h, w), v, np.uint8)
def br(pas, g, h=N, w=N): return P.bruit(h, w, pas, g, True)
def tache(s, y, x, motif, tons):
    """pose un petit motif en caractères ; raccordable"""
    for j, l in enumerate(motif.split('/')):
        for i, c in enumerate(l):
            if c in tons: s[(y+j) % s.shape[0], (x+i) % s.shape[1]] = tons[c]
def semer(s, g, n, motifs, tons, mini=6, ou=None):
    """motifs espacés d'au moins mini points, bords raccordés"""
    r = RNG(g); L = []; H, W = s.shape
    for _ in range(n*40):
        if len(L) >= n: break
        y, x = int(r.integers(0, H)), int(r.integers(0, W))
        if any(min(abs(y-a), H-abs(y-a))+min(abs(x-b), W-abs(x-b)) < mini for a, b in L) or (ou is not None and not ou[y, x]): continue
        L.append((y, x)); tache(s, y, x, motifs[int(r.integers(0, len(motifs)))], tons)
    return s
def cellules(nx, ny, g, ex=1., ey=1., gigue=.8, h=N, w=N, decale=False):
    """pavage raccordable : numéro, écart à la limite, position dans la cellule"""
    r = RNG(g); C = [((i+.5+(j % 2)*.5*decale+r.uniform(-.5, .5)*gigue)*w/nx, (j+.5+r.uniform(-.5, .5)*gigue)*h/ny) for j in range(ny) for i in range(nx)]; y, x = np.mgrid[0:h, 0:w]+.5; D, U, V = [], [], []
    for a, b in C: u = (x-a+w/2) % w-w/2; v = (y-b+h/2) % h-h/2; U.append(u); V.append(v); D.append(np.maximum(abs(u)*ex, abs(v)*ey)*.5+np.hypot(u*ex, v*ey)*.5)
    D = np.array(D); o = np.argsort(D, 0); t = lambda a, k: np.take_along_axis(a, o[k:k+1], 0)[0]; return o[0], t(D, 1)-t(D, 0), t(np.array(U), 0), t(np.array(V), 0), len(C)
COUCHES = []
def couche(nom, s, p): COUCHES.append((nom, pal(p)[s] if s.ndim == 2 else s))
BRIN = ['a.b/.ab/.a.', 'b..a/.ba./.a..', 'a.a/.b.', '.b/ab/a.']; HERBE = '73C5A4 62BC95 41B483 2E9C78 8CD2B4'
# 0 herbe, 1 sous-bois --------------------------------------------------------------------------------------------------
s = semer(vide(0), 11, 22, BRIN, {'a': 2, 'b': 1}, 9); semer(s, 12, 22, ['a', 'aa'], {'a': 4}, 9); semer(s, 13, 5, ['a.b.a/.aba./..a..'], {'a': 3, 'b': 2}, 18); couche('herbe', s, HERBE)
s = semer(vide(0), 21, 34, BRIN, {'a': 2, 'b': 1}, 7); semer(s, 22, 16, ['ab', 'a/b', 'ab/.a'], {'a': 3, 'b': 4}, 10); semer(s, 23, 12, ['a'], {'a': 5}, 12); couche('sous-bois', s, '62B88F 50A981 379B70 A8754C C99A62 8CD2A8')
# 2 sentier, 3 sable ----------------------------------------------------------------------------------------------------
s = semer(vide(0), 31, 14, ['aa', 'ab/.a', 'a'], {'a': 1, 'b': 2}, 10); semer(s, 32, 10, ['cc', 'c'], {'c': 3}, 12); semer(s, 33, 6, ['.a./aca/bbb'], {'a': 1, 'b': 2, 'c': 3}, 18); couche('sentier', s, 'E4C894 D2AE7A B48C62 F4E2B6')
s = vide(0); r = RNG(41)
for k in range(8):
    x0, y0, l = int(r.integers(0, N)), k*8+int(r.integers(0, 4)), int(r.integers(10, 26))
    for i in range(l): s[(y0+(i//5) % 2) % N, (x0+i) % N] = 1
semer(s, 42, 12, ['c', 'cc'], {'c': 2}, 9); semer(s, 43, 5, ['b'], {'b': 3}, 16); couche('sable', s, 'F2E2B0 E4CE96 FCF4D4 CFAE78')
# 4 dalles de pierre claire ----------------------------------------------------------------------------------------------
n, b, u, v, m = cellules(7, 7, 51, gigue=.6); t = RNG(52).integers(1, 3, m)[n]; s = t.astype(np.uint8); s[(b < 2.6) & (u+v < 0)] = 3; s[b < 1.25] = 0; couche('dalles', s, 'A89480 CDBBA0 D8C8AC EADDC4')
# 5 roche (paroi : hauteur en y), 28 paroi de grotte -----------------------------------------------------------------------
def pans(g, nx, ny, ex, ey, dur=1.):
    """grands blocs à facettes, éclairés en haut à gauche, fissures sombres ; raccordable dans les deux sens"""
    n, b, u, v, m = cellules(nx, ny, g, ex, ey, .9, decale=True); r = RNG(g+1); T, I = r.uniform(-.5, .5, m)[n], r.uniform(-.35, .35, m)[n]; e = .50+T*.26-(u*ex+v*I)*.055*dur-(v*ey)*.075*dur+(br(4, g+2)-.5)*.30
    s = np.digitize(e, [.16, .36, .58, .80]).astype(np.uint8)+2; s[(b < 2.4) & (u*ex+v*ey < -1)] = 6; s[b < 1.1] = 1; s[(b < .6)] = 0; return s
couche('roche', pans(60, 6, 4, 1.15, .75), '2E2A3C 4C4356 6E5F6C 94807F B8A296 DAC8B0 EFE2C6')
# 6 sol rocheux, 7 berge de galets, 8 terre ---------------------------------------------------------------------------------
n, b, u, v, m = cellules(9, 9, 70, gigue=.9); s = (RNG(71).integers(1, 4, m)[n]).astype(np.uint8); s[(b < 2.2) & (u+v < 0)] = 4; s[b < 1.] = 0; couche('sol rocheux', s, '7A6768 94807F A8928A B8A296 D2BEA6')
s = semer(vide(0), 80, 26, ['.aa./abca/.dd.', 'aba/.d.', 'abba/addd'], {'a': 2, 'b': 3, 'c': 3, 'd': 1}, 7); couche('galets', s, '8A6A52 6B4F42 A8968A CDBFAE')
s = semer(vide(0), 90, 26, ['ab', 'a', 'aab/.a.'], {'a': 1, 'b': 2}, 8); semer(s, 91, 14, ['a'], {'a': 3}, 9); couche('terre', s, '8A6048 74503E 624234 A0745A')
# 9 planches (le long de x) -------------------------------------------------------------------------------------------------
s = vide(2); lame = Y//8; r = RNG(100); dec = r.integers(0, N, 8)[lame]; s[:] = r.integers(2, 4, 8)[lame]
for k in range(8):
    for _ in range(4): a, l = int(r.integers(0, N)), int(r.integers(5, 14)); s[k*8+int(r.integers(2, 6)), (a+np.arange(l)) % N] = 1
s[Y % 8 == 0] = 4; s[Y % 8 == 7] = 0; q = (X+dec) % 32; s[(q == 0) & (Y % 8 != 7)] = 0; s[np.isin(q, (2, 30)) & (Y % 8 == 3)] = 0; couche('planches', s, '6B4634 A8754C C08A58 CC9966 E6BE88')
# 10 enduit, 11 pierre taillée ------------------------------------------------------------------------------------------------
s = semer(vide(0), 110, 9, ['aa', 'a', 'a/a'], {'a': 1}, 13); semer(s, 111, 6, ['b'], {'b': 2}, 14); couche('enduit', s, 'F4EAD6 E6D8C0 FFFAEC')
as_ = Y//8; u = (X+(as_ % 2)*8) % 16; bl = ((X+(as_ % 2)*8) % N)//16; t = RNG(120).integers(1, 4, (8, 4))[as_, bl]; s = t.astype(np.uint8); s[(Y % 8 == 0)] = 4; s[u == 0] = 4; s[Y % 8 == 7] = 0; s[u == 15] = 0; couche('pierre', s, '7A6C70 A89688 B8A694 C6B4A0 E2D4BC')
# 12 tuiles (grises, teintées par le moteur) --------------------------------------------------------------------------------------
rg = Y//8; u = (X+(rg % 2)*4) % 8; v = Y % 8; s = vide(3); s[u >= 5] = 2; s[u <= 1] = 4; s[v == 0] = 1; s[(v == 7) & (u > 0) & (u < 7)] = 5; s[(u == 7) | (v == 0) & (u % 4 == 3)] = 0; couche('tuiles', s, '58585E 7E7E84 9C9CA0 B4B4B6 CCCCCC E8E8E6')
# 13 bois sombre, 14 écorce ---------------------------------------------------------------------------------------------------------
s = vide(1); r = RNG(140)
for k in range(26): a, l, y0 = int(r.integers(0, N)), int(r.integers(8, 26)), int(r.integers(0, N)); s[y0, (a+np.arange(l)) % N] = (0, 2)[k % 2]
couche('bois', s, '5C4240 7A5548 94694F')
s = vide(2); r = RNG(150)
for k in range(40): a, l, y0 = int(r.integers(0, N)), int(r.integers(5, 14)), int(r.integers(0, N)); s[(y0+np.arange(l)) % N, a] = (0, 1, 3)[k % 3]
couche('écorce', s, '4A3432 6B4A40 86604A A87E5C')
# 15 labour, 16 neige, 17 cendre, 18 grès ---------------------------------------------------------------------------------------------
s = np.array([2, 3, 2, 1, 1, 0, 0, 1], np.uint8)[Y % 8]; semer(s, 160, 16, ['a'], {'a': 3}, 9); couche('labour', s, '5C3E34 74503E 8A6048 A67A5A')
s = semer(vide(0), 170, 12, ['aaa', 'aa', 'a.a'], {'a': 1}, 12); semer(s, 171, 6, ['b'], {'b': 2}, 16); couche('neige', s, 'F4F8FC DCE8F6 C2D6EC')
s = semer(vide(0), 180, 18, ['aa', 'aab', 'a/.b'], {'a': 1, 'b': 2}, 9); semer(s, 181, 14, ['c', 'cc'], {'c': 3}, 10); couche('cendre', s, 'B4AEB2 A29CA2 8E888E CAC6C8')
couche('grès', pans(190, 5, 6, .85, 1.15, .8), '5E352F 8A4C38 A8623F C27C4C D69660 E8B680 F4CE9C')
# 19 plateau (sol de montagne neutre), 20 talus --------------------------------------------------------------------------------------------
s = semer(vide(0), 200, 18, ['aa', 'aaa/..a', 'a'], {'a': 1}, 10); semer(s, 201, 9, ['.cc/abba/.dd'.replace('b', 'c'), 'cc/dd'], {'a': 2, 'c': 3, 'd': 2}, 15); couche('plateau', s, 'C2B2A4 AE9C90 8E7C74 DCD0C2')
s = np.array([4, 3, 3, 2, 3, 3, 2, 1], np.uint8)[(Y+(br(16, 210)*5).astype(int)) % 8]; semer(s, 211, 20, ['aab/.c.', 'ab'], {'a': 4, 'b': 3, 'c': 0}, 9); couche('talus', s, '5C4850 7E6A66 94807F AA9688 CAB8A2')
# 21 écailles, 22 dalles lisses, 23 briques -----------------------------------------------------------------------------------------------------
rg = Y//8; u = (X+(rg % 2)*8) % 16; v = Y % 8; arc = np.array([1, 3, 5, 6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 3, 1])[u]; s = vide(1); s[v < 2] = 2; s[v == arc] = 0; s[v > arc] = 1; couche('écailles', s, 'A8A098 D2CAC0 E6E0D6')
u, v = X % 16, Y % 16; s = RNG(230).integers(1, 3, (4, 4))[Y//16, X//16].astype(np.uint8); s[(u == 0) | (v == 0)] = 3; s[(u == 15) | (v == 15)] = 0; couche('dalles lisses', s, 'B4ACA2 DAD4CA E2DCD2 F4F0E8')
u = (X+(Y//8 % 2)*8) % 16; v = Y % 8; s = RNG(240).integers(1, 4, (8, 4))[Y//8, ((X+(Y//8 % 2)*8) % N)//16].astype(np.uint8); s[(v == 1) & (u > 0)] = 4; s[(v == 0) | (u == 0)] = 0; couche('briques', s, '8E867E B8AEA4 C2B8AE CCC2B8 DED6CC')
# 24 chaume, 25 tôle, 26 rondins, 27 bardeaux (clairs, teintés par le moteur) -----------------------------------------------------------------------
r = RNG(250); s = np.stack([r.permutation(np.repeat([1, 2, 2, 3], 16)) for _ in range(8)])[Y//8, X].astype(np.uint8); s[Y % 8 == 7] = 0; s[(Y % 8 == 6) & (X % 3 == 0)] = 0; s[Y % 8 == 0] = 3; couche('chaume', s, '8C6E44 B8945C CFAE74 E8CC94')
s = np.array([0, 1, 2, 3, 4, 3, 2, 1], np.uint8)[X % 8]; s[Y % 32 == 0] = 0; s[(Y % 32 == 3) & (X % 16 == 4)] = 0; couche('tôle', s, '90909A A8A8B0 C0C0C6 D6D6DA EEEEF0')
s = np.array([3, 4, 3, 3, 2, 2, 1, 0], np.uint8)[Y % 8]; r = RNG(290)
for k in range(8):
    for _ in range(2): a, l = int(r.integers(0, N)), int(r.integers(6, 14)); s[k*8+3, (a+np.arange(l)) % N] = 2
couche('rondins', s, '5E3E30 8A6044 A87852 C6965E E2B884')
k = (Y//8) % 4; u = (X+np.array([0, 5, 2, 7])[k]) % 8; s = RNG(300).integers(2, 4, (8, 8))[Y//8, ((X+np.array([0, 5, 2, 7])[k]) % N)//8].astype(np.uint8); s[Y % 8 == 6] = 4; s[u == 0] = 1; s[Y % 8 == 7] = 0; couche('bardeaux', s, '5A5A60 80808A 9E9EA4 B4B4BA D4D4D8')
# 28 paroi de grotte, 29 sol de caverne, 30 glace ----------------------------------------------------------------------------------------------------
couche('paroi', pans(310, 5, 4, 1.05, .80), '2A282E 423E46 5C565C 7E767A A0968F BEB4AA DAD0C4')
s = semer(vide(0), 320, 20, ['aa', 'aab/.b.', 'a'], {'a': 1, 'b': 2}, 9); semer(s, 321, 10, ['.cc/addc/.bb', 'cc/bb'], {'a': 1, 'b': 2, 'c': 3, 'd': 0}, 14); couche('caverne', s, 'A89E98 968B86 7E7470 C4BAB2')
s = vide(0); s[((X+Y*2) % 32 < 3) & (br(16, 330) > .5)] = 1; s[((X+Y*2) % 32 == 6) & (br(16, 331) > .45)] = 1; n, b, u, v, m = cellules(3, 3, 332, gigue=1.); s[b < .8] = 2; couche('glace', s, 'C6E4F4 EAF8FE 98C6E0')

# ==== images dressées : indices de palette ====================================================================================================
# indices communs : 1 contour, 2-7 feuillage de l'ombre à l'éclat, 8-11 tronc, 14 accent
IM = {}
def im(nom, *L): IM[nom] = [np.asarray(s, np.uint8) for s in L]
net = lambda s: np.where(np.isin(s, (12, 13, 15)), 0, s).astype(np.uint8)
def petit(g, W=32, H=40):
    """feuillu de lisière, deux cases de large"""
    s = P.vide(H, W); c = P.vide(H, W); P.tronc(s, W/2, H-13, H-1, 6, 3); r = RNG(g)
    for i, (x, y, a, b) in enumerate([(0, -11, 8, 6.5), (-7, -6, 7.5, 6.5), (8, -5, 7, 6.5), (0, -2, 8.5, 7), (-9.5, 2, 6, 6), (9.5, 3, 6, 6), (-3, 6, 8, 6), (6, 8, 7, 5.5)]): P.touffe(c, W/2+x+r.uniform(-.8, .8), H*.43+y+r.uniform(-.8, .8), a, b, g*37+i, teinte=.10-.20*(y/11)-.09*(x/10))
    P.feuilles(c, 70, g+7); c = P.contour(c, 1); m = c > 0; s[m] = c[m]; return s
def geant(g, W=80, H=92):
    s = P.vide(H, W); c = P.vide(H, W); P.tronc(s, W/2, H-34, H-2, 17, 8); r = RNG(g); T = [(2, -26, 17, 13), (-17, -18, 16, 13), (19, -15, 15, 13), (0, -9, 18, 14), (-26, -2, 13, 12), (26, 1, 13, 12), (-9, 4, 18, 13), (13, 9, 17, 12), (-23, 14, 14, 10), (0, 18, 16, 10), (24, 17, 12, 9)]
    for i, (x, y, a, b) in enumerate(T): P.touffe(c, W/2+x+r.uniform(-1, 1), H*.42+y+r.uniform(-1, 1), a, b, g*31+i, lobes=13, creux=.10, teinte=.10-.20*(y/22)-.09*(x/22))
    P.feuilles(c, 420, g+7); c = P.contour(c, 1); m = c > 0; s[m] = c[m]; return s
def palmier(g, W=48, H=56):
    s = P.vide(H, W); r = RNG(g); pen = r.uniform(-3, 3); cx = lambda y: W/2-pen*(1-(y-16)/(H-17))**2*1.6
    for y in range(17, H-1):
        w = 3.2-(H-1-y)*.022; c = cx(y)
        for x in range(int(round(c-w)), int(round(c+w))): u = (x+.5-c)/w; s[y, x] = 8 if y % 5 == 0 else 11 if u < -.4 else 10 if u < .3 else 9
    c, y0 = cx(17), 16; F = P.vide(H, W)
    for a, L_ in [(-2.75, 20), (-.4, 20), (-3.5, 19), (.36, 19), (-2.2, 16), (-.95, 16), (2.35, 15), (.80, 15), (-1.57, 13)]:
        L_ += r.uniform(-1, 1.5)
        for q in np.arange(0, L_, .25):
            f = q/L_; x, y = c+np.cos(a)*q, y0+np.sin(a)*q*.62+f*f*15; w = 3.4*np.sin(np.pi*min(1, f*.86+.14))**.7
            for d in np.arange(-w, w+.1, .5):
                X_, Y_ = int(round(x-np.sin(a)*d*.25)), int(round(y+d+abs(d)*.2))
                if 0 <= X_ < W and 0 <= Y_ < H and not (int(q*1.0+abs(d)) % 4 == 0 and abs(d) > 1.2): F[Y_, X_] = 7 if d < -w*.55 and f < .8 else 6 if d < -.3 else 5 if d < w*.35 else 3 if d < w*.75 else 2
    F = P.contour(F, 1); m = F > 0; s[m] = F[m]
    for x, y in ((-3, 3), (2, 4), (0, 2)): P.coller(s, np.array([[0, 1, 1, 0], [1, 10, 9, 1], [1, 9, 8, 1], [0, 1, 1, 0]], np.uint8), int(c+x)-1, y0+y-1)
    return s
im('feuillu', *[net(P.feuillu(g)) for g in (11, 12, 14)]); im('feuillu_p', *[petit(g) for g in (5, 6, 8)]); im('feuillu_g', geant(3), geant(7))
im('sapin', *[net(P.sapin(g)) for g in (3, 4, 7)]); im('sapin_p', *[net(P.sapin(g, 24, 40, 5)) for g in (3, 5)]); im('sapin_g', net(P.sapin(6, 44, 76, 8))); im('palmier', palmier(1), palmier(4)); im('palmier_p', palmier(2, 40, 44), palmier(5, 40, 44))
im('buisson', *[net(O.buisson(g)) for g in (3, 5)]); im('buisson_p', *[net(O.buisson_petit(g)) for g in (3, 6)]); im('touffe', *[np.asarray(P.contour(P.touffe(P.vide(12, 13), 6.5, 6, 6, 5.4, g), 1)) for g in (2, 3, 5, 9)])
d = lambda t: O.d('\n'+t.strip('\n').replace('/', '\n'))
im('brins', d('..5...../5.4..5../.54.4..5/.44.4.4./..4344../...33...'), d('.5....../.4..5.../5.4.4.5./.44.44../..3433../...33...'), d('5..5/.4.4/.44./.33.'), d('.5.../.4..5/5.4.4/.434./..3..'))
im('haute', d('...6......6...../...5..6...5..6../.6..5.5...5..5../.5..5.5.6.5.5..6/..5.45.5.5.45.5./6.5.44.5.5.4.55./.5.4.44.54.445../.54.434.4434445./..443334.4334444./...4333443333443./..443323333323344/.5433223322223334/..433222222222334/...332212221222332/....2211221112211/.....11....11....'))
im('haute', IM['haute'][0], IM['haute'][0][:, ::-1])
im('roseau', d('...8.......8..../...8..6....8..6./..9...5...9...5./..95.45...95.45./..45.44.8.44.44./..44544.8.4454../..4434.94.4434../..4434.45.4434../..3434.4434434../..1434.43443434./..1433443343434./..1333343334434./..1332223223342./...122213122123./...112112112112./....1..1..11....'))
# fleurs : palettes « f » (1 contour, 2-3 tige et feuille, 4 cœur, 5 ombre du pétale, 6 pétale, 7 éclat)
im('fleur', d('..66....../.6776...../.6446..66./..66..6776/..2...6446/.32.3..66./..2322..2./..322.23../...2232.../....22....'), d('.6..6....../.67.6..6.6./.666...676./..2..6.666./.32.67..2../..2.66.32../..23.2.2.../...2222..../....22.....'), d('..6....6../.676..676./.656..656./.666..666./..5.6..5../..2676.2../..2656.23./..3266322./...22222../....22....'), d('...66...../.667766.../..6446..../...22..66./.66.2.6776/6776..6446/.646.2.66./..2..222../..3222.3../...222....'))
im('champignon', d('....1111..../..11666611../.1667666761./1766666666611/1666676666651/.15555555551./..11aa1a11../...1bab1..../...1bab1..../...1aab1..../....111.....'.replace('a', '9').replace('b', 'a')))
im('ombelle', d('...676..../.6777776../..64746.../...222..66/.66.2.6776/67762..646/.646.2..2./..2..2.22./..32222.../...222....'))
PALETTES = {  # une ligne de seize couleurs par essence
 'chene': P.PAL['chene'], 'sapin': P.PAL['sapin'], 'cerisier': P.PAL['cerisier'], 'erable': P.PAL['erable'],
 'herbe': '000000 1F5A44 2E9C78 41B483 41B483 A4D5C5 C4E8A8 F0FBA8 3A2C30 6B4A40 9A7053 CBA178 41B483 2E9C78 E8564E 73C5A4',
 'haute': '000000 0F3C34 1B6B4C 238257 2FA468 5CC47C 9CDC90 D8F0B0 7A4A34 A8704C 9A7053 CBA178 41B483 2E9C78 E8564E 73C5A4',
 'buisson': '000000 153E36 1F6248 2A8052 48A656 82C860 BCE478 ECF8A8 3A2C30 6B4A40 9A7053 CBA178 41B483 2E9C78 E8564E 73C5A4',
 'seche': '000000 4A3C2C 6E5C38 8E7A44 B09A54 CDBB6C E6DA90 FAF4C0 7A4A34 A8704C 9A7053 CBA178 41B483 2E9C78 E8564E 73C5A4',
 'givre': '000000 34506A 54788E 7298AA 98BACA BCD6E0 DEEEF4 FFFFFF 3A2C30 6B4A40 9A7053 CBA178 41B483 2E9C78 E8564E 73C5A4',
 'cendre': '000000 443C46 645A66 82767E A0949A BCB2B4 D8D0D0 F2EEEC 3A3036 5C4E50 7E6E6C A2928A 41B483 2E9C78 E8564E 73C5A4',
 'palmier': '000000 1A4438 24684A 2F8652 58AC54 92CC5C C8E67C F4FAB4 5A3C34 86604A B08A5E D6B480 41B483 2E9C78 E8564E 73C5A4'}
for k, (a, b, c, e) in {'blanc': ('F6C84C', 'C4CCE4', 'FFFFFF', 'FFFFFF'), 'jaune': ('E07830', 'E8A830', 'FFDC58', 'FFF4B0'), 'rose': ('FFF0A0', 'D8688C', 'F8A0BC', 'FFD6E0'), 'bleu': ('FFF0A0', '4C6CC8', '80A8F4', 'C0DCFF'), 'mauve': ('FFE890', '7C50B4', 'B48CE4', 'E0C8FA'), 'rouge': ('FFDC58', 'A82C3C', 'E4505C', 'FF9C98'), 'orange': ('FFF0A0', 'C86428', 'F49840', 'FFCC80'), 'azur': ('FFFFFF', '3C88B8', '6CC4E8', 'C4F0FC')}.items(): PALETTES['f_'+k] = f'000000 1F5A44 2C7C4A 58B45C {a} {b} {c} {e} 6B4A40 C9B79C F2E6CE CBA178 41B483 2E9C78 E8564E 73C5A4'
def ranger(IM, L=512):
    """range les images dans une planche, par hauteurs décroissantes"""
    B = sorted([(k, i, s) for k, v in IM.items() for i, s in enumerate(v)], key=lambda b: (-b[2].shape[0], -b[2].shape[1])); x = y = h = 0; R = {k: [None]*len(v) for k, v in IM.items()}; pos = []
    for k, i, s in B:
        H, W = s.shape
        if x+W > L: x, y, h = 0, y+h, 0
        pos.append((x, y, s)); R[k][i] = [x, y, W, H]; x += W; h = max(h, H)
    A = np.zeros((-(-(y+h)//64)*64, L), np.uint8)
    for a, b, s in pos: A[b:b+s.shape[0], a:a+s.shape[1]] = s
    return A, R
if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True); n = len(COUCHES); col = np.vstack([c for _, c in COUCHES]); Image.fromarray(col).save(f'{SORTIE}/sols.png', optimize=True); A, R = ranger(IM); Image.fromarray(np.dstack([A*16]*3)).save(f'{SORTIE}/plantes.png', optimize=True)
    lin = lambda c: (c/255)**2.2; moy = [[round(float(v), 4) for v in (lin(c.reshape(-1, 3).astype(float))).mean(0)] for _, c in COUCHES]
    json.dump({'sols': moy, 'images': R, 'palettes': PALETTES, 'planche': list(A.shape[::-1])}, open(f'{SORTIE}/dessins.json', 'w'), separators=(',', ':'))
    print(n, 'matières ;', sum(map(len, IM.values())), 'images, planche', A.shape[::-1], {f: os.path.getsize(f'{SORTIE}/{f}') for f in ('sols.png', 'plantes.png', 'dessins.json')})
    if len(sys.argv) > 1:
        V = Image.new('RGB', (8*196, 4*196), (30, 30, 36))
        for i in range(n): V.paste(Image.fromarray(COUCHES[i][1]).resize((192, 192), 0), (i % 8*196+2, i//8*196+2))
        V.save(sys.argv[1]+'/sols_vue.png'); fond = np.tile(COUCHES[0][1], (A.shape[0]//64+1, 8, 1))[:A.shape[0], :512]; q = np.zeros((*A.shape, 3), np.uint8); qui = {'feuillu': 'chene', 'feuillu_p': 'cerisier', 'feuillu_g': 'chene', 'sapin': 'sapin', 'sapin_p': 'sapin', 'sapin_g': 'sapin', 'palmier': 'palmier', 'palmier_p': 'palmier', 'brins': 'herbe', 'haute': 'haute', 'roseau': 'haute', 'fleur': 'f_rose', 'champignon': 'f_rouge', 'ombelle': 'f_blanc', 'touffe': 'erable'}
        for k, L in R.items():
            for x, y, w, h in L: q[y:y+h, x:x+w] = pal(PALETTES[qui.get(k, 'buisson')])[A[y:y+h, x:x+w]]
        Image.fromarray(np.where((A > 0)[..., None], q, fond)).resize((A.shape[1]*3, A.shape[0]*3), 0).save(sys.argv[1]+'/plantes_vue.png')
