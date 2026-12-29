"""Moteur de dessin de Pokémon Genesis : tout est calculé, aucune image d'origine n'est reprise.
Un dessin est un tableau d'indices (0 = transparent) lié à une palette de 16 couleurs. Lumière : en haut à gauche."""
import numpy as np, math
RNG = np.random.default_rng
def rgb(h): return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def bruit(h, w, pas, graine, perio=False):
    """bruit doux 0..1 ; perio = raccordable (pas doit diviser h et w)"""
    r = RNG(graine); gy, gx = h//pas+2, w//pas+2; g = r.random((gy, gx))
    if perio: g[h//pas:, :] = g[:gy-h//pas, :]; g[:, w//pas:] = g[:, :gx-w//pas]
    y, x = np.mgrid[0:h, 0:w]/pas; j, i = y.astype(int), x.astype(int); fy, fx = y-j, x-i; fy, fx = fy*fy*(3-2*fy), fx*fx*(3-2*fx)
    return (g[j, i]*(1-fx)+g[j, i+1]*fx)*(1-fy)+(g[j+1, i]*(1-fx)+g[j+1, i+1]*fx)*fy
def vide(h, w): return np.zeros((h, w), np.uint8)
def coller(f, s, x, y):
    H, W = f.shape; h, w = s.shape; x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x+w), min(H, y+h)
    if x0 >= x1 or y0 >= y1: return f
    b = s[y0-y:y1-y, x0-x:x1-x]; z = f[y0:y1, x0:x1]; z[b > 0] = b[b > 0]; return f
def voisin(m, dx, dy):
    r = np.zeros_like(m); H, W = m.shape
    r[max(0, dy):min(H, H+dy), max(0, dx):min(W, W+dx)] = m[max(0, -dy):min(H, H-dy), max(0, -dx):min(W, W-dx)]; return r
def contour(s, sombre, clair=None):
    """redessine le bord de la silhouette : sombre en bas/à droite, clair (facultatif) en haut/à gauche"""
    m = s > 0; bas = m & (~voisin(m, 0, -1) | ~voisin(m, -1, 0)); haut = m & (~voisin(m, 0, 1) | ~voisin(m, 1, 0)); r = s.copy()
    if clair is not None: r[haut] = clair
    r[bas] = sombre; return r
# --- feuillages : indices communs à toutes les essences ------------------------------------
# 1 contour, 2 ombre profonde, 3 ombre, 4 moyen, 5 clair, 6 lumière, 7 éclat, 8-11 tronc, 12-13 ombre au sol, 14 accent, 15 herbe
def touffe(s, cx, cy, rx, ry, graine, lobes=9, creux=.13, teinte=0., seuils=(-.34, .04, .40, .74, 1.02), grain=.40):
    H, W = s.shape; y, x = np.mgrid[0:H, 0:W]; u, v = (x+.5-cx)/rx, (y+.5-cy)/ry; r = RNG(graine); ph = r.random()*6.28
    a = np.arctan2(v, u); d = np.hypot(u, v); b = 1-creux+creux*np.abs(np.cos(a*lobes/2+ph))*2-creux*.6*(np.sin(a*3+ph*2)*.5+.5); m = d < b
    nz = np.sqrt(np.clip(1-(d/np.maximum(b, .1))**2, 0, 1)); l = (-u*.50-v*.80+nz*.40)
    g = bruit(H, W, 3, graine+1)-.5; g2 = bruit(H, W, 5, graine+2)-.5
    e = l+g*grain+g2*.30+teinte; t = np.digitize(e, seuils)+2; s[m] = t[m]
    # sous la touffe : ombre portée sur ce qui est déjà peint, puis liseré sombre
    om = voisin(m, 1, 2) & ~m & (s >= 3) & (s <= 7); s[om] -= 1
    bord = m & (~voisin(m, 0, -1) | ~voisin(m, -1, 0)); s[bord & (l < .15)] = 2
    return s
def feuilles(s, n, graine, zone=None):
    """petites feuilles : arcs de 3 pixels, un ton au-dessus du fond et leur ombre dessous"""
    r = RNG(graine); H, W = s.shape
    for _ in range(n):
        x, y = int(r.integers(2, W-3)), int(r.integers(2, H-3)); t = int(s[y, x])
        if not 3 <= t <= 6 or (zone is not None and not zone[y, x]): continue
        for dx, dy, dt in ((0, 0, 1), (1, 0, 1), (-1, 1, 1), (0, 1, -1), (1, 1, -1)):
            if 2 <= s[y+dy, x+dx] <= 7: s[y+dy, x+dx] = min(7 if t > 5 else 6, max(2, t+dt))
    return s
def tronc(s, cx, y0, y1, l, racines=3):
    for y in range(y0, y1):
        k = max(0, y-(y1-4)); w = l/2+k*racines/4; 
        for x in range(int(round(cx-w)), int(round(cx+w))):
            u = (x+.5-cx)/w; t = 11 if u < -.55 else 10 if u < -.1 else 9 if u < .5 else 8
            if y < y0+4: t = max(8, t-1) if y < y0+2 else t
            s[y, x] = t
    return s
def ombre_sol(h, w, cx, cy, rx, ry, graine=5):
    y, x = np.mgrid[0:h, 0:w]; d = np.hypot((x+.5-cx)/rx, (y+.5-cy)/ry)+(bruit(h, w, 4, graine)-.5)*.16; s = vide(h, w); s[d < 1] = 12; s[d < .78] = 13; return s
def feuillu(graine=11, W=48, H=56):
    """grand feuillu : houppier de touffes étagées, 3 cases de large"""
    s = vide(H, W); cx = W/2; tronc(s, cx, H-20, H-2, 9, 4); r = RNG(graine)
    T = [(1, -15, 11, 8.5), (-10, -10, 10.5, 8.5), (12, -8, 9.5, 8.5), (1, -5, 11, 8.5), (-15, 0, 8.5, 8), (15, 2, 8.5, 8), (-5, 3, 11, 8.5), (8, 7, 10, 8), (-13, 10, 9.5, 7), (0, 12, 10, 7), (14, 12, 8, 6.5)]
    c = vide(H, W)
    for i, (x, y, a, b) in enumerate(T): touffe(c, cx+x+r.uniform(-1, 1), H*.45+y+r.uniform(-1, 1), a, b, graine*31+i, teinte=.10-.20*(y/12)-.09*(x/14))
    feuilles(c, 170, graine+7); c = contour(c, 1); m = c > 0; haut = m & ~voisin(m, 0, 1); c[haut & (c > 3)] = 3
    s[m] = c[m]; return s
def sapin(graine=3, W=32, H=56, etages=6):
    s = vide(H, W); cx = W/2; tronc(s, cx, H-9, H-2, 6, 2); r = RNG(graine); hc = H-8
    for k in range(etages-1, -1, -1):
        y0 = 1+k*(hc-13)/(etages-1) if etages > 1 else 1; rx = 4.2+k*(W/2-4.8)/(etages-1); hh = 11.5+k*.6; ph = r.random()*6
        for x in range(W):
            u = (x+.5-cx)/rx
            if abs(u) >= 1: continue
            top = y0+(abs(u)**1.25)*hh*.62; dent = (abs(((x+ph)*.33) % 1-.5)*2); bas = y0+hh*(.80+.13*abs(u))-dent*3.4+abs(u)*1.2
            for y in range(int(top), int(bas)+1):
                if not 0 <= y < H: continue
                q = (y-top)/max(1, bas-top); e = .74-u*.42-q*.80+(((x*7+y*13+k*5) % 5)-2)*.05; t = 2+int(np.digitize(e, [.02, .30, .58, .86]))
                if y >= int(bas)-0: t = 2 if u > -.2 else 3
                s[y, x] = t
    m = s > 0; f = (s >= 2) & (s <= 7); r2 = RNG(graine+9)
    for _ in range(60):
        x, y = int(r2.integers(2, W-2)), int(r2.integers(3, H-12))
        if f[y, x] and f[y+1, x-1] and s[y, x] < 6: s[y, x] += 1; s[y+1, x-1] = min(6, s[y+1, x-1]+1)
    q = contour(np.where(f, s, 0).astype(np.uint8), 1); s[f] = q[f]; return s
PAL = {
 'chene':    '000000 143A34 1F5A44 2C7C4A 4BA352 86C957 C4E873 F0FBA8 3A2C30 6B4A40 9A7053 CBA178 41B483 2E9C78 E8564E 73C5A4',
 'sapin':    '000000 12303C 194A50 21685C 35886A 5FAC7A 9CCF90 D8F0B8 33282E 5C4240 86624F B98F6C 41B483 2E9C78 F2F6F0 73C5A4',
 'cerisier': '000000 6A2E52 9A4470 C4648C E58CAC F5B2C6 FFD6DE FFF4F2 3E2A30 6E4A44 9C7058 C99E7C 41B483 2E9C78 FFE98A 73C5A4',
 'erable':   '000000 5A2622 8A3A24 BC5A28 E08434 F4B048 FCD874 FFF4B4 38282A 664640 946A50 C49A74 41B483 2E9C78 E8564E 73C5A4',
}
def palette(n): return [rgb(h) for h in PAL[n].split()]
def image(s, pal, fond=None):
    from PIL import Image
    p = np.array(palette(pal) if isinstance(pal, str) else pal, np.uint8); a = p[s]
    if fond is not None: a = np.where((s > 0)[..., None], a, fond)
    return Image.fromarray(a.astype(np.uint8))

# --- roche -----------------------------------------------------------------------------------
# palette « roche » : 1 fissure, 2-7 tons de roche, 8-9 mousse, 10 herbe claire, 11 herbe ombre, 12 herbe sombre, 13 reflet, 14 terre, 15 herbe
PAL['roche'] = '000000 2E2A3C 4C4356 6E5F6C 94807F B8A296 DAC8B0 F6ECD2 3E7A5A 6FAE66 A4D5C5 41B483 2E9C78 8CC8E8 A07A58 73C5A4'
def pierres(h, w, graine, tx=9, ty=11, perio_x=True, etire=1.):
    """paroi : blocs irréguliers (cellules), éclairés en haut à gauche, fissures sombres ; raccordable en largeur"""
    r = RNG(graine); nx, ny = max(2, round(w/tx)), max(1, round(h/ty)); P = []
    for j in range(-1, ny+1):
        dec = r.random()*.9
        for i in range(nx): P.append(((i+dec+r.uniform(-.22, .22))*w/nx, (j+.5+r.uniform(-.24, .24))*h/ny, r.uniform(-.55, .55), r.uniform(-.25, .25)))
    y, x = np.mgrid[0:h, 0:w]; D = []
    for px, py, _, inc in P:
        best = None
        for k in ((-w, 0, w) if perio_x else (0,)):
            dx, dy = (x+.5-px-k-(y+.5-py)*inc)/tx, (y+.5-py)/ty*etire; d = np.maximum(np.abs(dx)*1.05, np.abs(dy))*.55+np.hypot(dx, dy)*.55; d = d+(bruit(h, w, 4, graine+91, False)-.5)*.0
            if best is None: best = d; bx, by = dx, dy
            else: z = d < best; best = np.where(z, d, best); bx = np.where(z, dx, bx); by = np.where(z, dy, by)
        D.append((best, bx, by))
    A = np.stack([d[0] for d in D]); o = np.argsort(A, 0); n1, n2 = o[0], o[1]; d1 = np.take_along_axis(A, o[:1], 0)[0]; d2 = np.take_along_axis(A, o[1:2], 0)[0]
    BX = np.stack([d[1] for d in D]); BY = np.stack([d[2] for d in D]); bx = np.take_along_axis(BX, o[:1], 0)[0]; by = np.take_along_axis(BY, o[:1], 0)[0]
    T = np.array([p[2] for p in P])[n1]; g = bruit(h, w, 4, graine+5, perio_x and w % 4 == 0 and h % 4 == 0)-.5
    e = .52+T*.24-bx*.50-by*.62+g*.42; t = np.digitize(e, [.02, .28, .54, .80, 1.04])+2; f = (d2-d1) < .15; t[f] = 1+(T[f] > .1)*1; t[(d2-d1 < .27) & ~f & (bx+by < -.35)] = 7
    return t.astype(np.uint8)
def bruit_p(h, w, py, px, graine):
    """bruit doux étiré (pas py × px), raccordable en largeur (px divise w)"""
    r = RNG(graine); gy, gx = h//py+3, w//px+2; g = r.random((gy, gx)); g[:, w//px:] = g[:, :gx-w//px]
    y, x = np.mgrid[0:h, 0:w]; y = y/py; x = x/px; j, i = y.astype(int), x.astype(int); fy, fx = y-j, x-i; fy, fx = fy*fy*(3-2*fy), fx*fx*(3-2*fx)
    return (g[j, i]*(1-fx)+g[j, i+1]*fx)*(1-fy)+(g[j+1, i]*(1-fx)+g[j+1, i+1]*fx)*fy
def paroi(h, w, graine, cx=11, cy=22, rel=1., fissure=.055):
    """falaise naturelle : grands pans verticaux à facettes, éclairés en haut à gauche ; raccordable en largeur"""
    r = RNG(graine); nx, ny = max(2, round(w/cx)), max(1, round(h/cy))+1; P = []
    for j in range(-1, ny+1):
        dec = r.random()
        for i in range(nx): P.append(((i+dec+r.uniform(-.30, .30))*w/nx, (j+.5+r.uniform(-.32, .32))*cy, r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.5, .5)))
    y, x = np.mgrid[0:h, 0:w]; wx = (bruit_p(h, w, 6, 8, graine+3)-.5)*5; wy = (bruit_p(h, w, 8, 8, graine+4)-.5)*8; A = []; B = []
    for px, py, _, _, _ in P:
        c = [((x+.5+wx-px-k)/cx, (y+.5+wy-py)/cy) for k in (-w, 0, w)]; d = np.stack([np.hypot(a, b) for a, b in c]); o = d.argmin(0); A.append(d.min(0)); B.append(np.choose(o, [a for a, _ in c]))
    A = np.stack(A); o = np.argsort(A, 0); n1 = o[0]; d1 = np.take_along_axis(A, o[:1], 0)[0]; d2 = np.take_along_axis(A, o[1:2], 0)[0]; bx = np.take_along_axis(np.stack(B), o[:1], 0)[0]
    Q = np.array(P); T = Q[n1, 2]; pente = Q[n1, 3]
    ht = bruit_p(h, w, 7, 4, graine+6)*1.0+bruit_p(h, w, 16, 8, graine+7)*1.2; gx = np.roll(ht, -1, 1)-np.roll(ht, 1, 1); gy = np.vstack([ht[1:], ht[-1:]])-np.vstack([ht[:1], ht[:-1]])
    arete = bx+pente*.25  # chaque pan : face gauche claire, face droite sombre
    e = .50+T*.13+np.where(arete < -.06, .27, np.where(arete > .16, -.27, 0))+(gx*.55+gy*.75)*rel
    t = np.digitize(e, [.04, .27, .50, .74, .98])+2; f = d2-d1; cr = f < fissure; t[cr] = np.where((T > .2)[cr], 2, 1); br = (np.roll(cr, 1, 1) | np.vstack([cr[:1]*False, cr[:-1]])) & ~cr & (t > 2) & (t < 7); t[br] += 1
    return t.astype(np.uint8)
