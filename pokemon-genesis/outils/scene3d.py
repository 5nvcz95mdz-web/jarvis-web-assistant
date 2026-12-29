"""Description des cartes nouvelles pour le moteur 3D : sols, niveaux, arbres, objets, bâtiments (aucune image). Appelé par vallee.py --scene"""
import json, numpy as np
def grille(H, L, *couches):
    g = np.full((H, L), '.', '<U1')
    for z, c in couches: g[z] = c
    return [''.join(l) for l in g]
def scene(c, cle, x0, y0, sols, niveaux, plantes, herbes):
    """niveaux : liste de (zone, niveau) dans l'ordre croissant"""
    n = np.zeros((c.H, c.L), int)
    for z, k in niveaux: n[z] = k
    J = []
    for e in c.journal:
        k = e[0]
        if k == 'poser':
            _, nm, pal, px, py, w, h = e
            if nm and nm.split(':')[0] not in ('ombre_sol', 'feuillu', 'sapin', 'pave', 'ombre_batiment'): J.append([nm, round((px+w/2)/16, 3), round((py+h)/16, 3), w, h, pal])
        elif k in ('maison', 'labo', 'escalier', 'cascade', 'pont_bois', 'pont_pierre', 'centre', 'boutique'): J.append([v if isinstance(v, (int, float, str, dict)) else int(v) for v in e if not isinstance(v, np.ndarray)])
    return dict(cle=cle, x0=x0, y0=y0, L=c.L, H=c.H, sol=grille(c.H, c.L, *sols, (herbes, 'H')), niv=[''.join(map(str, l)) for l in n], mur=[''.join('#' if v else '.' for v in l) for l in c.mur], arbres=[[e, int(x), int(y)] for y, x, e, _ in plantes], objets=J)
def ecrire(f, scenes): open(f, 'w').write('[\n'+',\n'.join(json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in scenes)+'\n]\n')
