"""Chantier : un monde peint au pixel (fragments liés à une palette) devient tuiles, métatuiles à trois couches et cartes."""
import journal; import sys, os, struct, json, re
import numpy as np
from collections import defaultdict, Counter
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rendu_carte import Jeu
import pinceau as P
def comportements(R):
    t = open(R+'/include/constants/metatile_behaviors.h').read(); r = {}; n = 0
    for a, b in re.findall(r'^\s*(MB_\w+)\s*(?:=\s*(\w+))?\s*,', t, re.M): n = int(b, 0) if b else n; r[a] = n; n += 1
    return r
class Chantier:
    def __init__(s, G, L, H, palettes, primaire='gTileset_General', sol=1):
        s.G, s.L, s.H, s.prim = G, L, H, primaire; s.R = G+'/work/genesis'; s.J = Jeu(s.R); t = s.J.tileset(primaire); s.gt = [np.array(x, np.uint8).reshape(8, 8) for x in t[0]]; s.gm = struct.unpack(f'<{len(t[2])//2}H', t[2]); s.ga = struct.unpack(f'<{len(t[3])//2}H', t[3])
        s.pals = [np.array(p, np.int32).reshape(16, 3) for p in t[1][:6]]+[np.array(P.palette(p), np.int32) for p in palettes]; s.np = {p: 6+i for i, p in enumerate(palettes)}
        s.sol = np.full((H, L), sol, int); s.frag = defaultdict(list); s.mb = np.full((H, L), -1); s.mur = np.zeros((H, L), bool); s.alt = np.full((H, L), 3); s.MB = comportements(s.R); s.libre = np.zeros((H, L), bool); s.portes = []; s.journal = []
        s.herbe = np.zeros((16, 16), np.uint8); g = s.gm[8:12] # motif de l'herbe commune : 0 clair, 1 base, 2 sombre (d'après la clarté)
        for k, e in enumerate(g):
            q = s.gt[e & 1023]; q = q[:, ::-1] if e & 1024 else q; q = q[::-1] if e & 2048 else q; s.herbe[k//2*8:k//2*8+8, k % 2*8:k % 2*8+8] = q
        c = s.pals[g[0] >> 12]; u = sorted(set(s.herbe.ravel()), key=lambda i: -c[i].sum()); s.herbe_rgb = [tuple(c[i]) for i in u]; s.herbe = np.searchsorted(np.arange(len(u)), np.vectorize({i: n for n, i in enumerate(u)}.get)(s.herbe)).astype(np.uint8)
    @classmethod
    def origine(cls, G, nom, palettes):
        """une carte du jeu telle quelle (numéros ≥ 512 compris) : sert à partager ses métatuiles avec les cartes voisines"""
        J = Jeu(G+'/work/genesis'); l = J.lay[J.carte(nom)['layout']]; s = cls(G, l['width'], l['height'], palettes); b = np.array(J.blocs(l)).reshape(s.H, s.L); t = J.tileset('gTileset_Petalburg'); plein = lambda v, n: tuple(v)+(0,)*(n-len(v))
        s.gm = plein(s.gm, 4096)+struct.unpack(f'<{len(t[2])//2}H', t[2]); s.ga = plein(s.ga, 512)+struct.unpack(f'<{len(t[3])//2}H', t[3]); s.gt = (s.gt+[np.zeros((8, 8), np.uint8)]*512)[:512]+[np.array(x, np.uint8).reshape(8, 8) for x in t[0]]
        s.sol = b & 1023; s.mur = (b >> 10 & 3) > 0; s.alt = b >> 12; s.brut = b; return s
    # --- peinture ---
    def poser(s, img, pal, px, py, base=None):
        """img : indices (H×L) ou images animées (N×H×L) ; base : 1re rangée de cases où l'objet passe SOUS le joueur (rien : tout dessous)"""
        journal.noter(s, 'poser', journal.nom(img), pal, px, py, img.shape[-1], img.shape[-2])
        a = img[None] if img.ndim == 2 else img; n, h, w = a.shape; dx, dy = px % 8, py % 8; W, Hh = -(-(w+dx)//8)*8, -(-(h+dy)//8)*8
        b = np.zeros((n, Hh, W), np.uint8); b[:, dy:dy+h, dx:dx+w] = a; tx0, ty0 = (px-dx)//8, (py-dy)//8
        for j in range(Hh//8):
            for i in range(W//8):
                q = b[:, j*8:j*8+8, i*8:i*8+8]; ty, tx = ty0+j, tx0+i
                if q.any() and 0 <= tx < s.L*2 and 0 <= ty < s.H*2: s.frag[ty, tx].append((base is not None and ty//2 < base, s.np[pal], q.copy()))
    def zone(s, x, y, w, h, mur=None, mb=None, alt=None, sol=None):
        z = (slice(max(0, y), max(0, y+h)), slice(max(0, x), max(0, x+w)))
        if mur is not None: s.mur[z] = mur
        if mb is not None: s.mb[z] = s.MB[mb] if isinstance(mb, str) else mb
        if alt is not None: s.alt[z] = alt
        if sol is not None: s.sol[z] = sol
    # --- résolution ---
    def _pix(s, e):
        q = s.gt[e & 1023]; q = q[:, ::-1] if e & 1024 else q; return q[::-1] if e & 2048 else q
    def _fusion(s, a, b):
        """b posé sur a, ramenés à une seule palette ; renvoie (coût, fragment)"""
        (h1, p1, q1), (h2, p2, q2) = a, b; n = max(len(q1), len(q2)); q1 = np.broadcast_to(q1, (n, 8, 8)) if len(q1) == 1 else q1; q2 = np.broadcast_to(q2, (n, 8, 8)) if len(q2) == 1 else q2
        if p1 == p2: return 0, (h2, p1, np.where(q2 > 0, q2, q1))
        rgb = np.where((q2 > 0)[..., None], s.pals[p2][q2], s.pals[p1][q1]); op = (q1 > 0) | (q2 > 0); best = None
        for p in ({p1, p2} if p1 >= 6 else {p2} if p2 >= 6 else {p1, p2}):
            d = np.abs(rgb[..., None, :]-s.pals[p][None, None, None, 1:]).sum(-1); i = d.argmin(-1); c = int((np.take_along_axis(d, i[..., None], -1)[..., 0]*op).sum())//n
            if best is None or c < best[0]: best = (c, (h2, p, np.where(op, i+1, 0).astype(np.uint8)))
        return best
    def resoudre(s, verbeux=True):
        tw, th = s.L*2, s.H*2; s.pertes = []; F = {}
        for ty in range(th):
            for tx in range(tw):
                fr = s.frag.get((ty, tx)); y, x = ty//2, tx//2; m = s.sol[y, x]
                if not fr: continue
                k = (ty % 2)*2+tx % 2; e0, e1 = s.gm[m*8+k], s.gm[m*8+4+k]; pile = [('G', e0)]+([('G', e1)] if s.gt[e1 & 1023].any() else [])+fr
                op = [i for i, f in enumerate(pile) if (s._pix(f[1]).all() if f[0] == 'G' else (f[2] > 0).all())]
                if op: pile = pile[op[-1]:]
                q = []
                for f in pile:
                    if q and f[0] != 'G' and q[-1][0] != 'G' and q[-1][1] == f[1] and q[-1][0] == f[0]: q[-1] = s._fusion(q[-1], f)[1]
                    else: q.append(f)
                bas = [f for f in q if f[0] == 'G' or not f[0]]; haut = [f for f in q if f[0] != 'G' and f[0]]
                cache = s.mur[y, x] and (y+1 >= s.H or s.mur[y+1, x]) and not s.libre[y, x]
                while len(haut) > 1:
                    if cache and len(bas) < 2: bas.append((False,)+haut.pop(0)[1:])
                    else: c, f = s._fusion(haut[0], haut[1]); haut[:2] = [f]; c and s.pertes.append((c, x, y))
                while len(bas) > (3 if cache and not haut else 2):
                    dec = [(False, f[1] >> 12, s._pix(f[1])[None]) if f[0] == 'G' else f for f in bas]; o = min(((s._fusion(dec[i], dec[i+1]), i) for i in range(len(bas)-1)), key=lambda t: t[0][0]); (c, f), i = o; bas[i:i+2] = [f]; c and s.pertes.append((c, x, y))
                if len(bas) == 3: haut = [bas.pop()]
                F[ty, tx] = (bas, haut)
        s.F = F; return s
    def entrees(s, x, y):
        """les 12 emplacements d'une case (3 couches × 4) : fragment, entrée du jeu commun, ou 0"""
        m = s.sol[y, x]; g = s.ga[m]; t = []
        for c in range(3):
            for j in (0, 1):
                for i in (0, 1):
                    k = (2*y+j, 2*x+i)
                    if k in s.F: bas, haut = s.F[k]; f = haut[0] if c == 2 and haut else bas[c] if c < len(bas) else None; t.append(0 if f is None else f[1] if f[0] == 'G' else f)
                    else: t.append(s.gm[m*8+j*2+i] if c == 0 else s.gm[m*8+4+j*2+i] if c == ((g >> 12 == 1) and 1 or 2) else 0)
        return t
def cle(f):
    q = f[2]; q = q[:1] if (q == q[:1]).all() else q; v = [(q[:, ::-1 if b else 1, ::-1 if a else 1].tobytes(), a, b) for a in (0, 1) for b in (0, 1)]; k = min(v); return (len(q), k[0]), k[1], k[2], q
class Carte:
    """une carte du jeu, découpée dans un monde (x0, y0, x1, y1) ; gx, gy : position globale (Bourg-en-Vol = 0, 0)"""
    def __init__(s, nom, monde, x0, y0, x1, y1, gx, gy): s.nom, s.m, s.x0, s.y0, s.x1, s.y1, s.gx, s.gy = nom, monde, x0, y0, x1, y1, gx, gy; s.L, s.H = x1-x0, y1-y0; s.tuiles = {}; s.metas = {}; s.bord = None
class Atlas:
    """numérotation commune : une tuile ou une métatuile visible depuis plusieurs cartes a le même numéro dans leurs jeux de tuiles"""
    MARGE_X, MARGE_Y = 8, 6     # ce que l'écran montre d'une carte voisine (le moteur retraduit le reste au passage)
    def __init__(s, cartes, reserves=None):
        s.cartes = cartes; V = {}; s.voisins = {c.nom: [] for c in cartes}
        for a in cartes:
            for b in cartes:
                bord = (a.gx < b.gx+b.L and b.gx < a.gx+a.L and (a.gy+a.H == b.gy or b.gy+b.H == a.gy)) or (a.gy < b.gy+b.H and b.gy < a.gy+a.H and (a.gx+a.L == b.gx or b.gx+b.L == a.gx))
                if a is not b and not bord: continue
                k, ky = (s.MARGE_X, s.MARGE_Y) if a is not b else (0, 0); a is not b and s.voisins[a.nom].append(b.nom)
                for y in range(max(b.gy, a.gy-ky), min(b.gy+b.H, a.gy+a.H+ky)):
                    for x in range(max(b.gx, a.gx-k), min(b.gx+b.L, a.gx+a.L+k)): V.setdefault((id(b.m), b.x0+x-b.gx, b.y0+y-b.gy), (b.m, set()))[1].add(a.nom)
        for a in cartes: # motif de bordure : un petit monde à part, visible de cette carte seulement
            if a.bord:
                bm, bx, by, bl, bh = a.bord
                for y in range(by, by+bh):
                    for x in range(bx, bx+bl): V.setdefault((id(bm), x, y), (bm, set()))[1].add(a.nom)
        T = {}; C = {}
        for (_, x, y), (m, q) in V.items():
            E = [e if isinstance(e, (int, np.integer)) else (cle(e), e[1]) for e in m.entrees(x, y)]; C[id(m), x, y] = (E, m, q)
            for e in E:
                if isinstance(e, tuple): T.setdefault(e[0][0], [e[0], set()])[1].update(q)
        nom = {c.nom: c for c in cartes}; num = {}; s.plages = {c.nom: [] for c in cartes}; grp = {}
        for k, (e, q) in T.items(): (k[0] > 1) and grp.setdefault(frozenset(q), []).append(k)
        pris = {c.nom: set() for c in cartes}; res = reserves or {}
        for c in cartes: pris[c.nom] |= set(res.get(c.nom, ()))
        def image(k): (n, _), a, b, q = T[k][0]; return q[:, ::-1 if b else 1, ::-1 if a else 1]
        for q, ks in sorted(grp.items(), key=lambda t: (-len(t[0]), sorted(t[0]))): # tuiles animées : plages d'un seul tenant
            i = next(i for i in range(4096) if not any(j in pris[n] for n in q for j in range(i, i+len(ks))))
            for j, k in enumerate(ks): num[k] = i+j
            for n in q: pris[n] |= set(range(i, i+len(ks))); s.plages[n].append((i, i+len(ks)))
        for k, (e, q) in sorted(((k, v) for k, v in T.items() if k[0] == 1), key=lambda t: -len(t[1][1])):
            i = next(i for i in range(4096) if not any(i in pris[n] for n in q)); num[k] = i
            for n in q: pris[n].add(i)
        for k, (e, q) in T.items():
            for n in q: nom[n].tuiles[num[k]] = image(k)
        M = {}
        for (mid, x, y), (E, m, q) in C.items():
            sol = m.sol[y, x]; mb = m.mb[y, x]; g = m.ga[sol]
            if sol < 512 and not any(isinstance(e, tuple) for e in E) and (mb < 0 or mb == (g & 255)) and not any((2*y+j, 2*x+i) in m.F for j in (0, 1) for i in (0, 1)): M.setdefault(('G', int(sol)), [set(), []])[1].append((m, x, y)); continue
            t = tuple(int(e) if not isinstance(e, tuple) else 512+num[e[0][0]] | e[0][1] << 10 | e[0][2] << 11 | e[1] << 12 for e in E); z = M.setdefault((t, int(mb if mb >= 0 else g & 255)), [set(), []]); z[0].update(q); z[1].append((m, x, y))
        pm = {c.nom: set() for c in cartes}
        for m in {id(m): m for m, _ in V.values()}.values(): m.carte = np.zeros((m.H, m.L), np.uint16)
        for k, (q, cs) in sorted(M.items(), key=lambda t: -len(t[1][0])):
            if k[0] == 'G': v = k[1]
            else:
                i = next(i for i in range(4096) if not any(i in pm[n] for n in q)); v = 512+i
                for n in q: pm[n].add(i); nom[n].metas[i] = k
            for m, x, y in cs: m.carte[y, x] = min(v, 1023)
        for c in cartes: c.m.blocs = (c.m.carte & 1023) | np.where(c.m.mur, 1, 0).astype(np.uint16) << 10 | c.m.alt.astype(np.uint16) << 12; print(f'{c.nom:12} {len(c.tuiles):4} tuiles (max {max(c.tuiles, default=0)}, {sum(b-a for a, b in s.plages[c.nom])} animées), {len(c.metas):4} métatuiles (max {max(c.metas, default=0)})', '*** DÉPASSEMENT ***' if max(c.tuiles, default=0) > 503 or max(c.metas, default=0) > 511 else '')
        s.C = C
    def rendu(s, c, ech=1, t=0, x0=0, y0=0, x1=None, y1=None):
        """image d'une carte avec ses propres tuiles"""
        from PIL import Image
        m = c.m; x1, y1 = x1 or c.L, y1 or c.H; im = np.zeros(((y1-y0)*16, (x1-x0)*16, 3), np.uint8)
        for y in range(y0, y1):
            for x in range(x0, x1):
                i = int(m.carte[c.y0+y, c.x0+x])
                if i < 512: g = m.ga[i] >> 12; e = list(m.gm[i*8:i*8+4])+(list(m.gm[i*8+4:i*8+8])+[0]*4 if g == 1 else [0]*4+list(m.gm[i*8+4:i*8+8]))
                else: e = c.metas[i-512][0] if i-512 in c.metas else [0]*12
                for n, v in enumerate(e):
                    if not v: continue
                    l, k = divmod(n, 4); z = (v & 1023)-512; q = m.gt[v & 1023] if z < 0 else (lambda u: u[t % len(u)])(c.tuiles[z]) if z in c.tuiles else np.zeros((8, 8), np.uint8); q = q[:, ::-1] if v & 1024 else q; q = q[::-1] if v & 2048 else q
                    Y, X = (y-y0)*16+k//2*8, (x-x0)*16+k % 2*8; w = im[Y:Y+8, X:X+8]; o = q > 0; w[o] = m.pals[v >> 12][q][o]
        return Image.fromarray(im).resize((im.shape[1]*ech, im.shape[0]*ech), Image.NEAREST)
