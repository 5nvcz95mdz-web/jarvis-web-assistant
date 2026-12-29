"""Bourg-en-Vol (village côtier), Route 101 et Rosyères : 20 × 68 cases, à l'ouest de la vallée. Exécuté par vallee.py."""
L, H = 20, 68; m = Monde(L, H, 9); c = Chantier(G, L, H, PALETTES); r = RNG(21)
# --- mer de Bourg-en-Vol, raccordée à la rive ouest de la vallée
mer = ((m.y > 46) & (m.x < 1.1+m.b(5, 1)*1.6)) | (m.y > 60.4+m.b(6, 2)*3) | ((m.x > 16.5) & (m.y >= 58)); mer[60:, 17:] = True; salee = nappe(mer); salee[:46] = False
salee[40:, 19] = rive_est[40:68]; salee[58:60, 18] = salee[58:60, 19]
sab = nappe((m.y > 57.4+m.b(5, 3)*2) & (m.x > 3.5) & (m.x < 15.6)) & ~salee; eaux = salee
c.sol[eaux] = 0x170; c.alt[eaux] = 1; c.mb[eaux] = c.MB['MB_OCEAN_WATER']; ch = m.rien()
def route(pts, l=2.3): global ch; ch |= m.trait(pts, l, 30, .5)
route([(22, 9.6), (13, 9.6), (9.6, 9.4), (-2, 10.6)]); route([(9.6, -2), (9.6, 30)], 2.6); route([(22, 29.6), (9.6, 29.4)]); route([(9.6, 29), (6.2, 31.5), (6, 34), (8.5, 35.4), (10.6, 36.2), (10.6, 42), (10.4, 50)]); route([(22, 50), (10, 49.8), (5, 49.6)]); route([(14, 50), (14.2, 49)], 1.6); route([(7.4, 50), (7.3, 53.4)], 1.8); route([(11.4, 50), (12.2, 54), (10.5, 58), (8.6, 60)]); route([(6.5, 17.6), (9.6, 17.6)]); route([(15, 17.6), (10, 17.6)]); route([(5.4, 9), (5.2, 8)], 1.6); route([(14.4, 9), (14.4, 7)], 1.6)
ch &= ~eaux & ~sab; plage_ = salee & (m.x > 3) & (m.x < 17); T.sable(c, sab, plage_); T.berge(c, salee, ou=salee & ~plage_); T.plage(c, salee, ou=plage_); T.chemin(c, ch); pris = eaux | ch
exec(open(os.path.join(ICI, 'decor_commun.py')).read())
def reserver(x0, y0, x1, y1): pris[y0:y1+1, x0:x1+1] = True
# --- bâtiments : mêmes portes et panneaux que les cartes d'origine
B.maison(c, 2, 48, 'terre', porte_x=3, fen=(1,)); B.maison(c, 13, 48, 'cerisier', porte_x=1, fen=(3,)); B.labo(c, 3, 56); B.maison(c, 3, 7, 'chene', porte_x=2, fen=(1, 3)); B.maison(c, 4, 16, 'maison', porte_x=2, fen=(1, 3))
for a in ((1, 43, 7, 48), (12, 43, 18, 48), (2, 51, 10, 57), (2, 3, 8, 8), (3, 12, 9, 17)): reserver(*a)
bloc_commun(13, 13, [[0x48, 0x49, 0x4A, 0x4B]]+[[a+k for k in range(4)] for a in (0x50, 0x58, 0x60)], (0, 1, 1, 1)); bloc_commun(13, 3, [[0x28, 0x29, 0x29, 0x2B], [0x30, 0x31, 0x32, 0x33], [0x38, 0x39, 0x3A, 0x3B], [0x60, 0x41, 0x42, 0x43]], (0, 1, 1, 1))
def panneau(x, y): pris[y, x] = False; objet(O.PANNEAU, 'terre', x, y)
for x, y in ((7, 48), (12, 48), (6, 57), (15, 53), (5, 29), (11, 9)): panneau(x, y)
pris[33:38, 4:12] = True; pris[7:15, 12:15] = True # clairière du sauvetage, trajet de l'employé de la Boutique
# --- lisières de forêt
haut = (m.y < 2) & ((m.x < 8) | (m.x > 11)); foret(haut | ((m.x < 2) & (m.y < 9)) | ((m.x < 2) & (m.y > 12) & (m.y < 24)) | ((m.x > 17) & (m.y > 12) & (m.y < 25)) | ((m.x > 17) & (m.y < 7)), 'chene')
foret(((m.y >= 34) & (m.y < 40) & (m.x > 12)) | ((m.y >= 38) & (m.y < 44) & (m.x < 5)) | ((m.y >= 38) & (m.y < 42) & (m.x < 9)) | ((m.x < 2) & (m.y > 23) & (m.y < 36)) | ((m.y > 38) & (m.y < 43) & (m.x > 13)), 'chene')
for x, y in ((8, 33), (10, 33)):
    pris[y, x:x+2] = False; objet(O.buisson(), 'chene', x, y)
# --- arbres isolés, fleurs, haies
for e, x, y in (('cerisier', 9, 53), ('cerisier', 17, 57), ('cerisier', 3, 13), ('cerisier', 16, 27), ('chene', 13, 25), ('cerisier', 4, 25), ('chene', 14, 57), ('cerisier', 17, 11), ('chene', 3, 27), ('chene', 2, 59), ('sapin', 13, 31), ('chene', 18, 32), ('cerisier', 13, 53), ('chene', 13, 20), ('cerisier', 6, 20)):
    w = 2 if e == 'sapin' else 3; o = 0 if e == 'sapin' else 1
    if libre(x-o, y, w, 1): arbre(e, x, y)
herbe_haute(m.ellipse(5, 23, 3, 1.8, 40)); herbe_haute(m.ellipse(14.5, 23, 3, 1.8, 41)); herbe_haute(m.ellipse(3, 35.4, 3, 2, 42)); herbe_haute(m.ellipse(15.5, 32, 3, 1.7, 43)); herbe_haute(m.ellipse(4, 31, 2, 1.2, 44))
for x, y in ((8, 48), (11, 53), (12, 8), (8, 12), (12, 28)):
    if libre(x, y): objet(O.LAMPADAIRE, 'fleurs', x, y)
for x in (3, 4, 6): pris[49, x] or objet(O.cloture(), 'terre', x, 49, False)
objet(O.potager(), 'terre', 15, 51); objet(O.BOITE_LETTRES, 'maison', 1, 49) if libre(1, 49) else None
parterre(m.rect(1, 50, 4, 50) | m.rect(12, 49, 12, 49) | m.rect(16, 49, 18, 49), ['rose', 'jaune'], .8); parterre(m.rect(11, 51, 18, 55), ['blanc', 'mauve'], .25); parterre(m.rect(2, 9, 7, 12), ['rouge', 'jaune'], .3); parterre((m.y < 46) & ~pris, ['blanc', 'jaune', 'rose'], .05)
c.poser(O.ponton(3, 5), 'terre', 8*16, 61*16); c.mur[61:66, 8:11] = False; c.alt[61:66, 8:11] = 3; c.mb[61:66, 8:11] = 0; pris[60:67, 7:12] = True; objet(O.barque(), 'terre', 11, 64)
semer((m.y < 60), 10, [(O.buisson_petit(), 'chene'), (O.buisson_petit(5), 'chene'), (O.rocher(7, 16, 16), 'roche')]); semer(m.rien() | True, 26, [(O.TOUFFE_HERBE, 'fleurs'), (O.herbe_drue(2), 'fleurs'), (O.herbe_drue(5), 'fleurs')], False, 0)
for x, y in ((6, 60), (13, 60)): sab[y, x] and c.poser(O.coquillage(), 'terre', x*16, y*16)
planter(); c.resoudre()
