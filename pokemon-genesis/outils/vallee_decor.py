# Décor de la Vallée Genesis (exécuté par vallee.py) : forêts, village, fleurs, rochers
r = RNG(77)
# --- grandes forêts
foret((m.y < 17) & (m.x > 24+m.b(5, 40)*3) & bas & ~((m.x > 50) & (m.x < 58) & (m.y > 3) & (m.y < 9)), 'sapin'); foret((m.x < 6) & (m.y < 7), 'sapin'); foret((m.y > 16) & (m.y < 40) & (m.x > 50.5) & bas & ~salee, 'sapin')
foret((m.y >= 78) & (m.y < 101) & (m.x > 4) & (m.x < 24+m.b(5, 41)*6) & bas & ~sab, 'chene'); foret((m.y > 56) & (m.y < 62) & (m.x < 4), 'chene')
# --- village de Valaurore : place dallée, maisons, clôtures
def entree(x, y, genre='battante'): c.mur[y, x] = False; c.mb[y, x] = c.MB['MB_ANIMATED_DOOR']; c.portes.append((x, y, genre))
place = m.rect(37, 49, 44, 52); dalles = np.tile(O.pave(), (H, L)); s_ = np.where(T.agrandir(place, 16), dalles, 0).astype(np.uint8); px_ = s_ > 0
for a_, b_ in ((0, 1), (1, 0), (0, -1), (-1, 0)): s_[px_ & ~voisin(px_, a_, b_)] = 2 if a_+b_ < 0 else 7
c.poser(s_, 'roche', 0, 0); pris |= place
for x, y, p_ in ((31, 57, 'maison'), (43, 57, 'cerisier'), (29, 65, None)): # la troisième maison est bâtie à la fin, trois rangées plus bas : son toit cachait la grande table
    if p_: B.maison(c, x, y, p_, porte_x=2, fen=(1, 3))
    pris[y-4:y+2, x-1:x+6] = True
bloc_commun(31, 44, [[0x48, 0x49, 0x4A, 0x4B]]+[[a+k for k in range(4)] for a in (0x50, 0x58, 0x60)], (0, 1, 1, 1)); bloc_commun(38, 44, [[0x28, 0x29, 0x29, 0x2B], [0x30, 0x31, 0x32, 0x33], [0x38, 0x39, 0x3A, 0x3B], [0x60, 0x41, 0x42, 0x43]], (0, 1, 1, 1))
for k in range(5): objet(O.cloture(), 'terre', 43+k, 59)
objet(O.puits(), 'roche', 40, 51, h=1); c.poser(O.PUITS, 'terre', 40*16, 50*16-6, base=51)
for x, y in ((36, 48), (45, 53), (36, 54), (30, 49), (24, 53)): objet(O.LAMPADAIRE, 'fleurs', x, y)
for x, y in ((37, 53), (42, 53)): objet(O.banc(), 'terre', x, y)
objet(B.moulin()[:, 8:56], 'roche', 46, 65, w=3, h=2); c.poser(B.coiffe(), 'terre', 46*16, 66*16-88, base=64); c.poser(B.porte(True), 'maison', 47*16, 66*16-24); entree(47, 65)
# --- cerisiers le long de la rivière et du village
for x, y in ((23, 45), (22, 54), (36, 45), (49, 51), (24, 42), (29, 54), (35, 62), (19, 57), (18, 66), (9, 57), (34, 67), (41, 58), (30, 42)):
    if libre(x-1, y, 3, 1): arbre('cerisier', x, y)
for x, y in ((3, 42), (7, 45), (12, 45), (16, 44), (3, 47), (12, 53), (17, 46), (4, 54), (48, 42), (46, 73), (33, 72), (42, 76), (48, 75), (28, 75), (30, 81), (26, 83), (28, 88), (5, 73), (6, 63), (24, 76), (12, 76)):
    if libre(x-1, y, 3, 1): arbre('chene', x, y)
for x, y in ((6, 14), (1, 15), (5, 18), (1, 21), (6, 24), (1, 24), (6, 31), (1, 33), (9, 31), (11, 34), (13, 16), (24, 16), (26, 19), (41, 21), (39, 25), (30, 23), (46, 23), (47, 26), (22, 32), (40, 30)):
    if libre(x, y, 2, 1): arbre('sapin', x, y)
# --- hautes herbes
herbe_haute(m.ellipse(9, 55, 5, 2.6, 60)); herbe_haute(m.ellipse(17, 45.5, 5, 2, 61)); herbe_haute(m.ellipse(31, 70, 4.5, 3, 62)); herbe_haute(m.ellipse(5.5, 21, 2.2, 5, 63)); herbe_haute(m.ellipse(34, 23, 3, 2.2, 64) & n2); herbe_haute(m.ellipse(38, 31.5, 5, 1.6, 65) & n1); herbe_haute(m.ellipse(25, 84, 4, 4, 66)); herbe_haute(m.ellipse(12, 86, 4, 3, 67)); herbe_haute(m.ellipse(54, 6, 3.4, 2.4, 68)); herbe_haute(m.ellipse(48, 41, 3, 1.8, 69)); herbe_haute(m.ellipse(37, 88, 3, 2.6, 70) & cap); herbe_haute(m.ellipse(10, 20, 1.6, 4, 71) & n1)
# --- champs de fleurs
for k, t in enumerate(('rose', 'jaune', 'bleu')): parterre(m.rect(42, 67+k*2, 49, 68+k*2) & bas, [t])
parterre(ilot & (np.hypot(m.x-18.5, m.y-66) > 1.2), ['blanc', 'mauve'], .7); parterre(m.ellipse(26, 48, 3, 6, 80, .3) & bas & ~eaux, ['rose', 'blanc'], .28); parterre(m.rect(31, 58, 35, 58) | m.rect(43, 58, 47, 58) | m.rect(29, 66, 33, 66), ['jaune', 'rose'], .6)
parterre(m.ellipse(20, 25, 8, 5, 81) & n2, ['blanc', 'bleu'], .35); parterre(m.ellipse(34, 13, 5, 3, 82) & n3, ['mauve'], .3); parterre((m.y > 40) & (m.y < 78) & bas, ['blanc', 'jaune', 'rose', 'mauve'], .035); parterre((m.y < 40) & bas, ['blanc'], .04)
# --- rochers, buissons, touffes
R_ = [(O.rocher(4), 'roche'), (O.rocher(7, 16, 16), 'roche'), (O.rocher(9, 16, 14, False), 'roche')]; BU = [(O.buisson(), 'chene'), (O.buisson_petit(), 'chene'), (O.buisson_petit(5), 'chene')]
semer((n1 | n2 | n3) & (c.alt > 3), 14, R_); semer((m.y < 40) & bas, 8, R_); semer((m.y > 76) & bas & (m.x > 20), 10, R_+BU); semer((m.y > 40) & (m.y < 78) & bas, 15, BU+R_[1:]); semer(n1 | n2 | n3 | bas, 150, [(O.TOUFFE_HERBE, 'fleurs'), (O.herbe_drue(2), 'fleurs'), (O.herbe_drue(5), 'fleurs'), (O.TOUFFE_HERBE[:, ::-1], 'fleurs')], False, 0)
semer((m.y > 78) & (m.x < 26) & bas, 9, [(O.CHAMPIGNONS, 'fleurs'), (O.souche(), 'terre')])
# --- eau : nénuphars, roseaux ; plage : rochers et coquillages ; phare
bord_lac = (lac | haute) & douce; proche = np.zeros_like(bord_lac)
for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): proche |= voisin(~eaux, a, b)
large = eaux & ~proche; deux = np.zeros_like(large)
for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): deux |= voisin(proche, a, b)
aquatique((douce | haute) & large & deux & (m.y > 55), 18, O.NENUPHAR, 'fleurs'); aquatique((douce | haute) & large & deux, 9, O.ROSEAUX, 'fleurs')
for x, y in ((25, 97), (41, 99), (35, 101), (22, 98)): c.poser(O.coquillage(), 'terre', x*16, y*16)
objet(B.phare(), 'maison', 40, 91, w=3, h=2); entree(41, 91); objet(B.moulin(), 'roche', 41, 71 if False else 60, w=4, h=2) if False else None
# --- le récit : ajouté à la fin, pour ne pas déplacer le décor semé au hasard -------------------------
def degager(x0, y0, x1, y1):
    """retire du journal les fleurs et touffes que recouvre un objet posé après coup"""
    c.journal[:] = [e for e in c.journal if not (e[0] == 'poser' and e[1] and e[1].split(':')[0] in ('fleurs', 'TOUFFE_HERBE', 'herbe_drue', 'buisson_petit') and x0 <= (e[3]+e[5]/2)/16 < x1+1 and y0 <= (e[4]+e[6]-1)/16 < y1+1)]
def poser_recit(s, x, y, w=1):
    assert not (c.mur[y, x:x+w] | eaux[y, x:x+w] | (c.alt[y, x:x+w] == 0)).any(), (x, y); degager(x, y, x+w-1, y); objet(s, 'roche', x, y, w=w)
zone_ = (slice(65, 69), slice(29, 34)); assert not (c.mur[zone_] | eaux[zone_]).any() and not eaux[69, 28:35].any(), (c.mur[zone_], eaux[zone_]); degager(28, 63, 34, 69); B.maison(c, 29, 68, 'terre', porte_x=2, fen=(1, 3))
seuil_ = herbes & m.rect(27, 64, 35, 69); c.sol[seuil_] = c.sol[62, 32]; herbes[seuil_] = False # herbe rase autour du seuil
poser_recit(O.table(), 30, 60, 6) # la grande table des absents, au sud-ouest du puits
DRESSEE = O.menhir(23, 30)
for k, (x, y) in enumerate(((32, 10), (30, 12), (32, 14), (34, 11), (36, 13), (38, 10), (40, 12), (38, 14))): poser_recit(DRESSEE, x, y) # huit pierres : un huit couché
