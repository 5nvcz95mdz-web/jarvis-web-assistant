"""Vallée Genesis : 60 × 118 cases entre Bourg-en-Vol, Rosyères, Poivressel et la mer. python3 vallee.py <G> [--apercu]"""
import sys, os
G = sys.argv[1]; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art'))
from chantier import *; import terrain as T, pinceau as P, objets as O, batiments as B
from geographie import *
L, H = 68, 118; m = Monde(L, H, 7); c = Chantier(G, L, H, ['chene', 'sapin', 'cerisier', 'roche', 'terre', 'fleurs', 'maison'])
# --- eaux ------------------------------------------------------------------------------------
fjord = m.polygone([(5.5, -1), (23.5, -1), (22.5, 5), (20, 8), (18.5, 12.6), (11.5, 12.6), (10, 8), (7, 5)], 1, 1.2); fjord[0, :] = False; fjord[0:2, 6:24] = True
detroit = (m.x > 51.2+m.b(6, 2)*3+np.clip((26-m.y)*1.2, 0, 9)); detroit[:21] = False
lac = m.ellipse(17.5, 66, 11.5, 7, 3, .22); ilot = m.ellipse(18.5, 66, 3.2, 2.5, 4, .1); lac &= ~ilot
riviere = m.trait([(27.5, 35), (27.5, 46), (27, 52), (23, 58), (20, 62)], [3.2, 3, 3, 3.2, 4], 6, .5); riviere[:36] = False
mer = (m.y > 106+m.b(7, 7)*5-np.abs(m.x-32)*.25) | (m.x < 3.2+m.b(5, 8)*3-np.clip((66-m.y)*.8, 0, 9)) | ((m.x > 46.5+m.b(6, 9)*4) & (m.y > 80))
mer &= m.y >= 58; detroit |= (m.x > 50.5) & (m.y >= 74); mer[110:] = True
salee = nappe(fjord | detroit | mer); salee[0] = False; salee[0, 6:24] = True; salee[1:21, 24:] = False; salee[78:, 60:] = True;  douce = nappe(lac | riviere) & ~salee; douce[35:46, 26:29] = True; douce[35:46, 24:26] = douce[35:46, 29:31] = False
# --- relief ----------------------------------------------------------------------------------
n1 = m.polygone([(8, 15), (24, 10), (30, 5), (45, 5), (50, 16), (49, 26), (45, 33), (24, 33.6), (13, 27), (7, 26)], 11, 1.8); n2 = m.polygone([(9, 14.5), (23, 14), (27, 7), (41, 7), (45, 16), (42, 27.6), (12, 27.6), (9, 23)], 12, 1.4); n3 = m.ellipse(35, 13, 6.5, 4.2, 13, .12)
def aplatir(z, x0, x1, y): z[y+1:y+5, x0:x1+1] = False; z[max(0, y-5):y+1, x0:x1+1] = True # bord sud droit à la rangée y
n2 = plateau(marches(n2 & ~salee), 4)
for a, b in ((24, 31), (34, 45)): aplatir(n2, a, b, 27)
n3 = plateau(marches(n3), 2); aplatir(n3, 31, 38, 16)
n1 |= n2 | np.roll(n2, 2, 0) | np.roll(n2, 1, 0); n1 = plateau(marches(n1) & ~salee, 2); aplatir(n1, 14, 47, 33)
cap = plateau(marches(m.polygone([(33, 84), (46, 84), (46, 95), (33, 95)], 14, 1.2)), 2); aplatir(cap, 35, 42, 93)
haute = nappe(m.ellipse(17, 21.5, 6.5, 3.6, 5, .2) | m.trait([(20, 23), (27, 25), (27, 29)], [3, 2.6, 3], 5, 0)); haute[25:28, 26:29] = True; haute[28:] = False; haute[25:28, 24:26] = haute[26:28, 29:31] = False
ruisseau = m.rien(); ruisseau[30:34, 26:29] = True
eaux = salee | douce | haute | ruisseau
c.sol[eaux] = 0x170; c.zone(0, 0, 0, 0); c.alt[eaux] = 1; c.mb[salee] = c.MB['MB_OCEAN_WATER']; c.mb[douce | haute | ruisseau] = c.MB['MB_POND_WATER']
# --- sols -------------------------------------------------------------------------------------
sab = nappe((m.y > 93+m.b(6, 20)*5) & (m.x > 18+m.b(6, 21)*8)) & ~salee; sab &= ~(cap | np.roll(cap, 2, 0) | np.roll(cap, 1, 0)); ch = m.rien()
def route(pts, l=2.3): global ch; ch |= m.trait(pts, l, 30, .5)
route([(-2, 50), (8, 50), (14, 48.5), (24, 50.5), (36, 50.5), (46, 48), (50, 46), (54, 45.6)]); route([(-2, 9.6), (2.5, 10), (3.2, 26), (3.4, 34), (8, 40), (8.5, 50)]); route([(-2, 29.6), (3.4, 29.6)]); route([(5, 37.4), (12, 38.2), (18.5, 38), (18.5, 36)])
route([(38.5, 51), (40, 62), (37, 74), (32, 80), (30, 92), (30, 97)]); route([(35, 77), (22, 79), (14, 84), (14, 89)]); route([(43.5, 36), (43.6, 42), (43, 48)]); route([(38.5, 96), (38, 98), (31, 97)])
haut1 = m.trait([(18.5, 33), (19, 31.4), (24, 31.2)], 2, 31, .3) | m.trait([(30, 31.4), (43.5, 31.4), (43.5, 33)], 2, 32, .3); haut2 = m.trait([(36.5, 28), (36.5, 22), (35, 20)], 2, 33, .3) | m.trait([(36, 22), (28, 21), (24, 20)], 2, 34, .3)
plage_ = salee & (m.y > 91) & (m.x > 14); rive = salee & ~plage_; parois = lambda z: (np.roll(z, 1, 0) | np.roll(z, 2, 0)) & ~z
bas = ~(n1 | parois(n1) | cap | parois(cap)); ch &= bas & ~eaux; ch &= ~sab
toute = salee | douce; T.sable(c, sab, plage_); T.berge(c, toute, ou=toute & ~plage_); T.plage(c, toute, ou=plage_); T.chemin(c, ch)
T.falaise(c, n1, eau=eaux); T.chemin(c, haut1 & n1 & ~n2 & ~parois(n2) & ~eaux); T.berge(c, ruisseau | m.rect(26, 34, 28, 35)); T.falaise(c, n2, niveau=7); T.berge(c, haute | m.rect(26, 28, 28, 29)); T.chemin(c, haut2 & n2 & ~n3 & ~parois(n3) & ~haute); T.falaise(c, n3, niveau=9); T.falaise(c, cap, eau=eaux)
T.cascade(c, 26, 28, 3, 2); T.cascade(c, 26, 34, 3, 2)
for x, y in ((18, 34), (36, 28), (34, 17), (43, 34), (38, 94)): T.escalier(c, x, y)
T.pont_bois(c, 25, 50, 5)
# --- occupation, arbres ------------------------------------------------------------------------
pris = eaux | ch | (haut1 & n1) | (haut2 & n2) | c.mur | (c.alt == 0); 
for z in (n1, n2, n3, cap): # le bord des plateaux reste dégagé
    for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): pris |= z & ~T.voisin_plein(z, a, b)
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
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vallee_decor.py')).read())
for y, x, e, s in sorted(plantes): h, w = s.shape; g = w > 40; c.poser(OG if g else OP, e, x*16+(8-w//2 if g else 0)-4, y*16+(1 if g else 4))
for y, x, e, s in sorted(plantes): h, w = s.shape; g = w > 40; c.poser(s, e, x*16+(8-w//2 if g else 0), y*16+16-h, base=y)
c.resoudre()
CARTES = [Carte('hauteurs', c, 0, 0, 68, 44, 20, -40), Carte('valaurore', c, 0, 44, 68, 78, 20, 4), Carte('cote', c, 0, 78, 60, 118, 20, 38)]
if '--apercu' in sys.argv:
    A = Atlas(CARTES)
    for n, k in enumerate(CARTES): A.rendu(k).save(G+f'/work/vues/vallee{n}.png')
