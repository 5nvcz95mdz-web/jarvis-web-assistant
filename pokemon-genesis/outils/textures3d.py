"""Textures du moteur 3D, dessinées par calcul (32 pixels par case, raccordables) : couleur + relief. python3 textures3d.py [dossier d'aperçu]
   Création originale : aucune image du jeu d'origine n'est lue ici."""
import os, sys, numpy as np
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, '../moteur3d/ressources'); N = 128
RNG = np.random.default_rng
hexa = lambda t: np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for h in t.split()], float)
def bruit(pas, g, h=N, w=N):
    """bruit de valeur raccordable, 0 à 1"""
    r = RNG(g); ny, nx = max(1, round(h/pas)), max(1, round(w/pas)); a = r.random((ny, nx)); y = np.arange(h)*ny/h; x = np.arange(w)*nx/w
    i, j = y.astype(int), x.astype(int); fy, fx = y-i, x-j; fy, fx = (fy*fy*(3-2*fy))[:, None], (fx*fx*(3-2*fx))[None]
    q = lambda a_, b_: a[np.ix_(a_ % ny, b_ % nx)]
    return (q(i, j)*(1-fx)+q(i, j+1)*fx)*(1-fy)+(q(i+1, j)*(1-fx)+q(i+1, j+1)*fx)*fy
def fbm(pas, g, n=3, **k): return sum(bruit(pas/2**i, g+i*17, **k)*.5**i for i in range(n))/sum(.5**i for i in range(n))
def cellules(nx, ny, g, etire=(1, 1), gigue=.8, h=N, w=N, decale=False):
    """pavage de cellules raccordable : distance au centre, distance au bord, numéro"""
    r = RNG(g); P = [((i+.5+(j % 2)*.5*decale+r.uniform(-.5, .5)*gigue)*w/nx, (j+.5+r.uniform(-.5, .5)*gigue)*h/ny) for j in range(ny) for i in range(nx)]
    y, x = np.mgrid[0:h, 0:w]+.5; D = []
    for px, py in P:
        dx = (x-px+w/2) % w-w/2; dy = (y-py+h/2) % h-h/2; D.append(np.maximum(abs(dx)*etire[0], abs(dy)*etire[1])*.45+np.hypot(dx*etire[0], dy*etire[1])*.55)
    D = np.array(D); o = np.argsort(D, 0); a = np.take_along_axis(D, o[:1], 0)[0]; b = np.take_along_axis(D, o[1:2], 0)[0]; return a, b-a, o[0], P
def tons(t, pal, lisse=0):
    """0–1 -> couleurs franches de la palette"""
    p = hexa(pal); i = np.clip((t*len(p)).astype(int), 0, len(p)-1); return p[i]
def relief(h, force=1.):
    dx = (np.roll(h, -1, 1)-np.roll(h, 1, 1))*.5*force; dy = (np.roll(h, -1, 0)-np.roll(h, 1, 0))*.5*force; n = np.dstack([-dx, -dy, np.ones_like(h)]); return n/np.linalg.norm(n, axis=2, keepdims=True)
def traits(g, n, lo, hi, sens=(0, -1), courbe=.35, h=N, w=N):
    """brins : liste de (points, longueur, hasard)"""
    r = RNG(g)
    for _ in range(n):
        x, y, l, k = r.integers(0, w), r.integers(0, h), int(r.integers(lo, hi+1)), r.uniform(-courbe, courbe); yield [(int(round(y+sens[1]*i+abs(sens[0])*k*i)) % h, int(round(x+sens[0]*i+abs(sens[1])*k*i)) % w) for i in range(l)], l, r.random()
COUCHES = []
def couche(nom, rgb, h, force=2.2, brillance=0.): COUCHES.append((nom, rgb, h, force, brillance))

# 0 herbe -------------------------------------------------------------------------------------------------------------
def herbe(g, pal, n=900, sec=0.):
    t = .36+.20*fbm(48, g)+.10*(bruit(5, g+3)-.5); h = bruit(6, g+5)*.6
    for pts, l, a in traits(g+1, n, 3, 6):
        ton = .30+.42*a
        for k, (y, x) in enumerate(pts): t[y, x] = ton+.10*k/l+(.12 if k == l-1 else 0); h[y, x] = .7+k*.25
        y, x = pts[0]; t[y, (x+1) % N] = min(t[y, (x+1) % N], .22)
    return tons(t, pal), h
couche('herbe', *herbe(10, '2F7D55 3A8F5B 4AA562 5DB868 74C870 93D67B B7E48C'), force=1.1)
# 1 sous-bois ----------------------------------------------------------------------------------------------------------
a, h = herbe(20, '1F5545 28664B 337A52 3F8A58 4F9A5C 6BAA62 8DB96A', 620); r = RNG(21); f = hexa('6B4A35 8C6238 A9793F 5A7B3C C09247')
for _ in range(150):
    y, x, c = r.integers(0, N), r.integers(0, N), f[r.integers(0, 5)]
    for dy, dx in ((0, 0), (0, 1), (1, 0)) if r.random() < .6 else ((0, 0), (0, 1), (0, 2), (1, 1)): a[(y+dy) % N, (x+dx) % N] = c*(1.12 if dy == 0 else .85); h[(y+dy) % N, (x+dx) % N] += .5
couche('sous-bois', np.clip(a, 0, 255), h, force=1.1)
# 2 sentier ------------------------------------------------------------------------------------------------------------
t = .44+.34*(fbm(40, 30)-.5)+.14*(bruit(4, 33)-.5); h = bruit(9, 35)*.8+bruit(3, 36)*.25; r = RNG(37); C = tons(t, '9A6C45 AE7E50 C1925F D0A46E DDB57F E9C894')
for _ in range(95):
    y, x, s = r.integers(0, N), r.integers(0, N), r.integers(2, 5); g = r.uniform(.86, 1.1)
    for dy in range(-1, s+1):
        for dx in range(-1, s+2):
            u, v = (dx-(s-1)/2)/(s*.62), (dy-(s-1)/2)/(s*.5); d = u*u+v*v; Y, X = (y+dy) % N, (x+dx) % N
            if d < 1: C[Y, X] = hexa('8D7C70 B7A48F D3C2A8 EADCC2')[int(np.clip(2.2-v*1.4-u*.7, 0, 3))]*g; h[Y, X] = 1.5+1.2*(1-d)
            elif d < 1.9 and v > 0: C[Y, X] = C[Y, X]*.86
couche('sentier', np.clip(C, 0, 255), h, force=1.0)
# 3 sable --------------------------------------------------------------------------------------------------------------
y, x = np.mgrid[0:N, 0:N]; o = np.sin((y*9/N+.28*np.sin(x*2*np.pi/N*2)+2.6*fbm(42, 40))*2*np.pi)*.5+.5; t = .50+.13*(o-.5)+.30*(fbm(26, 41)-.5)+.12*(bruit(2, 42)-.5); C = tons(t, 'D2B684 DBC290 E3CD9E EAD7AC F1E2BC'); r = RNG(43)
for _ in range(60): C[r.integers(0, N), r.integers(0, N)] = hexa('B99466 FFF8E2 D89A80')[r.integers(0, 3)]
couche('sable', C, o*1.1+bruit(3, 44)*.3, force=.8)
# 4 dalles -------------------------------------------------------------------------------------------------------------
d, b, n, _ = cellules(6, 6, 50, gigue=.62); r = RNG(51); ton = r.uniform(-.16, .16, 36)[n]; hc = np.clip(b/3.2, 0, 1); t = .52+ton+.12*(fbm(10, 52)-.5)+.10*(bruit(2, 53)-.5); C = tons(t, '8C8187 A0958F B4A89A C6BAA6 D6CBB3 E4DAC2'); C[b < 3.4] *= .93; J = b < 1.7; C[J] = tons(bruit(4, 54), '4E6A4C 5E5A58 6D6460 5B7F52')[J]
couche('dalles', C, hc*2.4+ton*2+bruit(3, 55)*.3, force=1.5)
# 5 roche (paroi : hauteur en y) -----------------------------------------------------------------------------------------
d, b, n, P = cellules(7, 6, 60, (1.18, .84), .95, decale=True); r = RNG(61); m = len(P); inc = np.stack([r.uniform(-.10, .10, m), r.uniform(-.09, .05, m)], 1); hau = r.uniform(0, 1, m); yy, xx = np.mgrid[0:N, 0:N]+.5
px, py = np.array(P)[n, 0], np.array(P)[n, 1]; dx, dy = (xx-px+N/2) % N-N/2, (yy-py+N/2) % N-N/2; bi = np.clip(b/5.5, 0, 1); h = hau[n]*4+bi*3.4+dx*inc[n, 0]*2.2+dy*inc[n, 1]*2.2+(fbm(12, 62)-.5)*2.2; strate = (np.sin((yy+3*fbm(40, 63)*6)/N*2*np.pi*8) > .55)*1.
t = .40+.16*(hau[n]-.5)+.22*(bi-.5)-dy*.012+dx*-.006+.16*(fbm(9, 64)-.5)-.07*strate; pal = '3F3A49 5A4F5B 74656A 8E7C76 A89484 C1AD95 D8C6AA'; C = tons(t, pal); C[b < 1.25] = hexa('352F40'); C[(b >= 1.25) & (b < 2.4) & (dy > 0)] *= .84
z = (b > 1.6) & (b < 3.1) & (dy < -2); C[z] = np.minimum(C[z]*1.16+6, 255); q = (fbm(26, 65) > .60) & (bruit(3, 66) > .42) & (b > 1.2); C[q] = tons(.25+.6*bruit(4, 67), '4B6B4E 5F8157 7A9A62 97B26F')[q]
couche('roche', C, h, force=.62, brillance=.05)
# 6 sol rocheux --------------------------------------------------------------------------------------------------------
d, b, n, _ = cellules(9, 9, 70, gigue=.95); r = RNG(71); ha = r.random(81)[n]; t = .45+.2*(ha-.5)+.3*(fbm(14, 72)-.5)+.12*np.clip(b/4, 0, 1); C = tons(t, '6A5C5E 807067 988673 AE9B83 C4B295'); C[b < 1] = C[b < 1]*.72; couche('sol rocheux', C, ha*2+np.clip(b/3, 0, 1)*1.6+bruit(4, 73), force=.8)
# 7 galets / berge ------------------------------------------------------------------------------------------------------
d, b, n, _ = cellules(13, 15, 80, (1, 1.25), .8); r = RNG(81); k = r.random(195)[n]; C = tons(bruit(6, 82)*.6+.2, '54453F 65544A 776453 8A7560'); z = (k > .42) & (b > 1.5); t = np.clip(.5+.5*(k-.7)-.02*0+.25*np.clip(b/4, 0, 1), 0, 1); C[z] = tons(t, '7A7274 8D8482 A0968E B3A99B C5BBA9')[z]; couche('galets', C, z*2.2*np.clip(b/3, 0, 1)+bruit(5, 83), force=1.1)
# 8 terre ---------------------------------------------------------------------------------------------------------------
t = .45+.5*(fbm(18, 90)-.5)+.25*(bruit(3, 91)-.5); C = tons(t, '573B33 6B493A 7F5843 94694E A97C5B'); couche('terre', C, fbm(10, 92)*2+bruit(3, 93)*.5, force=1.)
# 9 planches (le long de x) -----------------------------------------------------------------------------------------------
yy, xx = np.mgrid[0:N, 0:N]; lame = yy//8; r = RNG(100); dec = r.integers(0, N, 16)[lame]; bout = (xx+dec) % 64; ton = r.uniform(-.15, .15, (16, 2))[lame, ((xx+dec) % N)//64]; veine = np.concatenate([np.roll(bruit(1, 101+i, 8, N//8).repeat(8, 1), int(r.integers(0, N)), 1) for i in range(16)]); t = .52+ton+.26*(veine-.5)+.1*(fbm(30, 102)-.5)
C = tons(t, '6A4637 80583F 986D4B AF835A C59A6C D8B283'); C[yy % 8 == 7] = hexa('4A3130'); C[yy % 8 == 0] *= 1.08; C[bout == 0] = hexa('4A3130'); clou = (np.isin(bout, (3, 60))) & (yy % 8 == 3); C[clou] = hexa('4B4450'); h = 1.5-1.4*(yy % 8 == 7)-1.2*(bout == 0)+.4*veine; couche('planches', np.clip(C, 0, 255), h, force=1.)
# 10 enduit ------------------------------------------------------------------------------------------------------------
t = .60+.5*(fbm(36, 110)-.5)+.18*(bruit(3, 111)-.5); C = tons(t, 'CDBFAE DACDBB E6DBCA F0E7D8 F8F1E5'); couche('enduit', C, fbm(8, 112)*1.4+bruit(2, 113)*.35, force=.7)
# 11 pierre taillée (assises de 16) --------------------------------------------------------------------------------------
as_ = yy//16; dec = np.array([0, 13, 5, 19, 2, 15, 8, 21])[as_]; u = (xx+dec) % 32; bl = ((xx+dec) % N)//32; r = RNG(120); ton = r.uniform(-.17, .17, (8, 4))[as_, bl]; e = np.minimum(np.minimum(u, 31-u), np.minimum(yy % 16, 15-yy % 16)); t = .50+ton+.24*(fbm(9, 121)-.5)+.08*(yy % 16 < 3)-.10*(yy % 16 > 12); C = tons(t, '6E656D 857A7B 9C9088 B2A695 C7BBA4 DACFB6'); C[e == 0] = hexa('4F4853'); q = (fbm(20, 122) > .62) & (yy % 16 > 8); C[q] = C[q]*.6+hexa('6E9158')*.4
couche('pierre', C, np.clip(e, 0, 3)*.9+ton*3+fbm(7, 123)*1.2, force=1.)
# 12 tuiles (grises, teintées par le moteur) -----------------------------------------------------------------------------
rg = yy//8; u = (xx+(rg % 2)*4) % 8; r = RNG(130); num = (((xx+(rg % 2)*4) % N)//8); ton = r.uniform(-.13, .13, (16, 16))[rg, num]; v = yy % 8; arr = v > 7-np.array([2.2, 1, .3, 0, 0, .3, 1, 2.2])[u]; t = .60+ton+.05*v/8*2-.05*abs(u-3.5)/3.5+.10*(bruit(3, 131)-.5); t[v == 0] -= .30; t[arr] = .10; t[(u == 0) & (v > 1)] -= .16; t[(v == 5) & (u > 1) & (u < 6)] += .10
C = tons(t, '3E3E46 5C5C64 7C7C82 9A9A9E B6B6B8 D2D2D2 ECECEA'); couche('tuiles', C, v*.35+1.2*np.cos((u-3.5)/4*1.3), force=1.1)
# 13 bois sombre (le long de x) ------------------------------------------------------------------------------------------
v = np.concatenate([np.roll(bruit(1, 140+i, 2, N//8).repeat(8, 1), int(RNG(141+i).integers(0, N)), 1) for i in range(64)]); t = .45+.45*(v-.5)+.3*(fbm(24, 142)-.5); C = tons(t, '4A3131 5D3E36 734F40 8B634D A3795C'); couche('bois', C, v*1.2, force=.9)
# 14 écorce (hauteur en y) ----------------------------------------------------------------------------------------------
d, b, n, _ = cellules(14, 5, 150, (1.5, .42), .95); r = RNG(151); k = r.random(70)[n]; t = .42+.3*(k-.5)+.22*np.clip(b/4, 0, 1)+.2*(fbm(8, 152)-.5); C = tons(t, '3B2B31 53393A 6D4C44 886450 A27E62 BB9A7A'); C[b < 1] = hexa('2F242C'); q = fbm(24, 153) > .64; C[q] = C[q]*.55+hexa('6F9B5A')*.45; couche('écorce', C, np.clip(b/2.5, 0, 1)*2.6+k*1.2, force=1.1)
# 15 terre labourée (sillons le long de x) --------------------------------------------------------------------------------
s = np.sin(yy/N*2*np.pi*8)*.5+.5; t = .22+.42*s+.35*(fbm(10, 160)-.5)+.15*(bruit(3, 161)-.5); C = tons(t, '4B3230 60413A 775144 8F6550 A87B60'); couche('labour', C, s*3+bruit(4, 162), force=.9)
# 16 neige, 17 cendre, 18 grès ---------------------------------------------------------------------------------------------
t = .6+.5*(fbm(40, 170)-.5)+.1*(bruit(3, 171)-.5); couche('neige', tons(t, 'BFD3EA D3E2F3 E4EEF9 F3F8FD FFFFFF'), fbm(20, 172)*3, force=.6, brillance=.3)
t = .5+.5*(fbm(30, 180)-.5)+.2*(bruit(3, 181)-.5); couche('cendre', tons(t, '7E7A84 918D94 A5A1A5 B9B5B5 CCC8C5'), fbm(12, 182)*2, force=.8)
d, b, n, P = cellules(5, 8, 190, (.62, 1.3), .9, decale=True); r = RNG(191); k = r.random(len(P))[n]; t = .45+.2*(k-.5)+.2*np.clip(b/6, 0, 1)+.2*(fbm(10, 192)-.5); C = tons(t, '7A4334 95543C AF6A47 C68455 D99F69 E8BC86'); C[b < 1.1] = hexa('5E352F'); couche('grès', C, k*3+np.clip(b/4, 0, 1)*2.6+fbm(8, 193)*1.5, force=.7)

# 19 plateau (sol de montagne, clair et neutre, teinté par région) ------------------------------------------------------------
t = .55+.42*(fbm(34, 200)-.5)+.16*(bruit(3, 201)-.5); h = fbm(12, 202)*2+bruit(3, 203)*.4; d, b, n, _ = cellules(4, 4, 204, gigue=1.1); fis = (b < 1.0) & (fbm(22, 205) > .54); C = tons(t, '8C837E A0968F B1A79E C0B6AB CEC5B8'); C[fis] = C[fis]*.80; h[fis] -= 1.2; C[np.roll(fis, 1, 0) & ~fis] *= 1.05; r = RNG(206)
for _ in range(58):
    y, x, s_ = r.integers(0, N), r.integers(0, N), r.integers(1, 4); g = r.uniform(.9, 1.08)
    for dy in range(-1, s_+1):
        for dx in range(-1, s_+2):
            u, v = (dx-(s_-1)/2)/(s_*.62), (dy-(s_-1)/2)/(s_*.5); q = u*u+v*v; Y, X = (y+dy) % N, (x+dx) % N
            if q < 1: C[Y, X] = hexa('8A807C A79D94 C9C0B4 E2DACB')[int(np.clip(2.2-v*1.4-u*.7, 0, 3))]*g; h[Y, X] = 1.6+1.2*(1-q)
            elif q < 1.9 and v > 0: C[Y, X] = C[Y, X]*.88
couche('plateau', np.clip(C, 0, 255), h, force=.9)
# 20 talus (coupe de terre : strates horizontales) --------------------------------------------------------------------------
yy, xx = np.mgrid[0:N, 0:N]; o = (yy+4.5*fbm(38, 210)*2)/N*8; s_ = o % 1; k = np.floor(o).astype(int) % 8; r = RNG(211); ton = r.uniform(-.16, .16, 8)[k]; t = .48+ton+.20*(fbm(9, 212)-.5)+.14*(bruit(2, 213)-.5)-.14*(s_ > .86)+.08*(s_ < .14); C = tons(t, '5B4A46 72605A 897569 A18B7A B9A28D CDB8A0'); h = (1-abs(s_-.5)*2)*1.8+ton*4; d, b, n, _ = cellules(11, 11, 214, (1, 1.5), .9); z = (r.random(121)[n] > .80) & (b > 1.3); C[z] = tons(np.clip(.5+.25*np.clip(b/4, 0, 1)+.1*(bruit(3, 215)-.5), 0, 1), '8D817A A59A90 BDB2A5 D5CBBB')[z]; h[z] += 1.6; couche('talus', C, h, force=1.)
# 21 pavés en écailles, 22 grandes dalles lisses, 23 briques (clairs et neutres, teintés par ville) ------------------------------
rg = yy//8; u = (xx+(rg % 2)*8) % 16; v = yy % 8; num = ((xx+(rg % 2)*8) % N)//16; r = RNG(220); ton = r.uniform(-.10, .10, (16, 8)); arc = 7.4-((u-7.5)/7.5)**2*5.2; bas = v > arc; t = .66+np.where(bas, np.roll(ton, -1, 0)[rg, num], ton[rg, num])+.12*(fbm(20, 221)-.5)+.08*(bruit(2, 222)-.5); j = abs(v-arc) < .75; C = tons(t, '9F9994 B4AEA7 C6C0B8 D6D1C8 E6E1D8 F2EEE6'); C[j] = C[j]*.80; couche('écailles', C, np.where(j, 0, 1.6)+t, force=.9)
u, v = xx % 32, yy % 32; e = np.minimum(np.minimum(u, 31-u), np.minimum(v, 31-v)); r = RNG(230); ton = r.uniform(-.09, .09, (4, 4))[yy//32, xx//32]; t = .62+ton+.18*(fbm(26, 231)-.5)+.07*(bruit(2, 232)-.5)+.06*((u == 1) | (v == 1)); C = tons(t, 'A6A19C BAB5AF CBC6BF DAD6CE E8E4DC F3F0E9'); C[e == 0] *= .78; couche('dalles lisses', C, np.clip(e, 0, 2)*1.1+fbm(9, 233), force=.8)
rg = yy//8; u = (xx+(rg % 2)*8) % 16; v = yy % 8; num = ((xx+(rg % 2)*8) % N)//16; r = RNG(240); ton = r.uniform(-.15, .15, (16, 8))[rg, num]; t = .55+ton+.16*(fbm(14, 241)-.5)+.08*(v == 1)-.10*(v == 7); C = tons(t, '8E8781 A59D95 B9B1A8 CBC4BA DCD6CC'); j = (v == 0) | (u == 0); C[j] = hexa('8A8079'); couche('briques', C, np.where(j, 0, 1.6)+ton*2, force=.9)

# 24 chaume (brins dans le sens de la pente), 25 tôle ondulée, 26 rondins, 27 bardeaux (gris clairs, teintés par le moteur) ----------------
rg = yy//16; r = RNG(250); dec = r.integers(0, N, 8)[rg]; br = np.array([np.roll(bruit(1, 251+i, 1, N//2).repeat(2, 1)[0], int(r.integers(0, N))) for i in range(8)])[rg, xx]; fr = np.array([RNG(260+i).integers(0, 5, N//2).repeat(2) for i in range(8)])[rg, xx]; v = yy % 16; t = .56+.34*(br-.5)+.16*(v/16-.5)+.14*(fbm(24, 270)-.5); t[v > 15-fr*.8] -= .26; t[v < 2] -= .12; C = tons(t, '6E5A3C 8C744C A88F60 C3AB76 D9C48F EBDBB0'); couche('chaume', C, br*2.2+v*.12-(v > 15-fr*.8)*1.2, force=1.1)
o = np.cos((xx % 8-3.5)/8*2*np.pi); jo = yy % 64; t = .60+.20*o+.10*(fbm(30, 280)-.5)+.05*(bruit(3, 281)-.5); t[jo == 0] -= .22; t[jo == 1] += .08; ri = (jo == 5) & (xx % 16 == 3); t[ri] += .2; C = tons(t, '77777C 94949A B0B0B5 CACACD E0E0E2 F2F2F2'); couche('tôle', C, o*1.7+(jo == 1)*.6+ri*.8, force=1.1, brillance=.2)
rg = yy//16; v = yy % 16; r = RNG(290); ton = r.uniform(-.10, .10, 8)[rg]; gr = np.concatenate([np.roll(bruit(1, 291+i, 8, N//8).repeat(8, 1).repeat(2, 0), int(r.integers(0, N)), 1) for i in range(8)]); t = .56+ton+.26*np.cos((v-5.5)/16*2*np.pi)*.6+.20*(gr-.5); C = tons(t, '5A3B2E 77503A 94694A B0855D C9A274 E0C093'); C[v == 15] = hexa('4A3029'); h = 2.2*np.sqrt(np.clip(1-((v-7.5)/8.2)**2, 0, 1))+gr*.4; d, b, n, _ = cellules(4, 8, 299, (1, 1.2), .9); nd = (d < 2.2) & (abs(v-7) < 5); C[nd] = hexa('6B4634'); C[(d >= 2.2) & (d < 3.2) & (abs(v-7) < 5)] *= 1.08; couche('rondins', np.clip(C, 0, 255), h, force=1.2)
rg = yy//8; k = rg % 4; u = (xx+np.array([0, 7, 3, 11])[k]) % 16; num = ((xx+np.array([0, 7, 3, 11])[k]) % N)//16; r = RNG(300); ton = r.uniform(-.17, .17, (16, 8))[rg, num]; lo = r.integers(0, 2, (16, 8))[rg, num]; v = yy % 8; t = .56+ton+.12*(fbm(9, 301)-.5)+.03*(v-4)/4; t[(v == 0) | (v == 7) & (lo == 1)] = .08; t[(u == 0)] -= .22; t[(v == 6)] += .06; C = tons(t, '46464C 65656C 83838A A0A0A6 BBBBBF D5D5D6 ECECEA'); couche('bardeaux', C, v*.32+ton*2-(u == 0)*.8, force=1.1)

# 28 paroi de grotte (hauteur en y), 29 sol de caverne, 30 glace (neutres, teintés par région) ------------------------------------------------
d, b, n, P = cellules(5, 5, 310, (1.25, .80), .95, decale=True); r = RNG(311); m = len(P); inc = np.stack([r.uniform(-.13, .13, m), r.uniform(-.12, .03, m)], 1); hau = r.uniform(0, 1, m); yy, xx = np.mgrid[0:N, 0:N]+.5
px, py = np.array(P)[n, 0], np.array(P)[n, 1]; dx, dy = (xx-px+N/2) % N-N/2, (yy-py+N/2) % N-N/2; bi = np.clip(b/7, 0, 1); d2, b2, n2, _ = cellules(11, 13, 312, (1.2, .8), .95, decale=True); fin = (b2 < .9) & (fbm(18, 313) > .50) & (b > 2.5); ton = r.random(m)[n]
t = .40+.20*(ton-.5)+.24*(bi-.5)-dy*.0125+dx*-.005+.20*(fbm(9, 314)-.5)+.07*(np.random.RandomState(315).rand(len(_))[n2]-.5); C = tons(t, '3A383C 514D51 6A6566 857F7D A29B96 C0B9B1 DCD5CB'); C[fin] *= .82; C[b < 1.5] = hexa('2A282D'); C[(b >= 1.5) & (b < 2.9) & (dy > 0)] *= .80; z = (b > 1.7) & (b < 3.4) & (dy < -2); C[z] = np.minimum(C[z]*1.20+8, 255)
couche('paroi', C, hau[n]*5+bi*4.2+dx*inc[n, 0]*2.4+dy*inc[n, 1]*2.4+(fbm(12, 316)-.5)*2.6-fin*1.2, force=.60, brillance=.05)
t = .50+.34*(fbm(30, 320)-.5)+.20*(fbm(9, 321)-.5)+.12*(bruit(2, 322)-.5); h = fbm(16, 323)*2.6+bruit(4, 324)*.7; C = tons(t, '716B69 847D7A 989190 ABA4A0 BEB7B1 CFC9C2'); d, b, n, _ = cellules(6, 6, 325, gigue=1.1); pl = (np.random.RandomState(326).rand(36)[n] > .56) & (b > 1.4); C[pl] = np.minimum(C[pl]*1.09+3, 255); h[pl] += 1.3; bo = (np.random.RandomState(326).rand(36)[n] > .56) & (b <= 1.4) & (b > .5); C[bo] *= .84; r = RNG(327)
for _ in range(150):
    y, x, s_ = r.integers(0, N), r.integers(0, N), r.integers(1, 4); g = r.uniform(.86, 1.06)
    for dy in range(-1, s_+1):
        for dx in range(-1, s_+2):
            u, v = (dx-(s_-1)/2)/(s_*.62), (dy-(s_-1)/2)/(s_*.5); q = u*u+v*v; Y, X = (y+dy) % N, (x+dx) % N
            if q < 1: C[Y, X] = hexa('6E6866 8E8784 AEA7A2 CBC5BE')[int(np.clip(2.2-v*1.4-u*.7, 0, 3))]*g; h[Y, X] = 1.8+1.4*(1-q)
            elif q < 1.9 and v > 0: C[Y, X] = C[Y, X]*.86
couche('caverne', np.clip(C, 0, 255), h, force=1.0)
t = .60+.34*(fbm(36, 330)-.5)+.10*(bruit(3, 331)-.5); d, b, n, _ = cellules(3, 3, 332, gigue=1.1); d2, b2, n2, _ = cellules(6, 5, 333, (1.3, .8), 1.); fe = (b < .9)*1.+((b2 < .7) & (fbm(24, 334) > .52))*.7; yy, xx = np.mgrid[0:N, 0:N]; ray = ((xx+yy*2+(fbm(20, 335)*14).astype(int)) % 64 < 5) & (fbm(22, 336) > .47); t = t+.10*(np.random.RandomState(337).rand(9)[n]-.5); C = tons(t, '8FB4CF A9CCE2 C2DFEF D8EDF8 ECF8FD'); C[fe > .5] = np.minimum(C[fe > .5]*1.10+10, 255); C[ray] = np.minimum(C[ray]*1.07+8, 255); C[np.roll(fe > .9, 1, 0) & (fe < .5)] *= .90
couche('glace', C, fbm(28, 338)*1.4-fe*.8, force=.5, brillance=.6)

# ==== feuillages : tons (R), variation (G), hauteur relative (B), présence (A) =============================================
C = 64
def cellule(): return np.zeros((C, C, 4), np.uint8)
def poser(im, y, x, ton, var, haut):
    if 0 <= y < C and 0 <= x < C: im[y, x] = (int(np.clip(ton, 0, 1)*255), int(var*255), int(np.clip(haut, 0, 1)*255), 255)
def feuille(im, y, x, ang, l, large, ton, var, haut):
    s, c = np.sin(ang), np.cos(ang)
    for dy in range(-l, l+1):
        for dx in range(-l, l+1):
            u, v = dx*c+dy*s, -dx*s+dy*c; m = abs(u)/l
            if m <= 1 and abs(v) <= large*(1-m*m)+.15: poser(im, y+dy, x+dx, ton+(.13 if v < -.4 else -.12 if v > .8 else 0)+(.05 if abs(v) < .5 else 0), var, haut)
def touffe(g, n=64, r0=25, l=(4, 6), large=2., aplati=.9, dense=1.):
    r = RNG(g); im = cellule(); F = []
    for i in range(n):
        a, d = r.uniform(0, 2*np.pi), np.sqrt(r.random())*r0; F.append((32+np.sin(a)*d*aplati, 32+np.cos(a)*d, a+r.uniform(-.7, .7), int(r.integers(l[0], l[1]+1)), d/r0))
    F.sort(key=lambda f: -f[4]+r.uniform(-.3, .3))
    for y, x, a, k, d in F: feuille(im, int(y), int(x), a, k, large, .34+.34*(1-y/C)+.16*(1-d)+r.uniform(-.08, .08), r.random(), 1-d)
    return im
def branche(g, dents=9):
    """rameau de conifère, pointe en bas"""
    r = RNG(g); im = cellule()
    for i in range(5):
        y0 = 4+i*10
        for k in range(dents):
            u = (k+.5)/dents*2-1; x0 = 32+u*29+r.uniform(-1.5, 1.5); L_ = (15-5*abs(u))*r.uniform(.8, 1.15)*(1 if i < 4 else .75)
            for q in range(int(L_)):
                w = max(0, 3.1*(1-q/L_)); xx_ = x0+u*q*.35
                for dx in range(-int(np.ceil(w)), int(np.ceil(w))+1):
                    if abs(dx) <= w: poser(im, int(y0+q), int(xx_+dx), .62-.40*q/L_-.10*(i/5)+(.16 if dx < 0 else -.10 if dx > 0 else .04)+r.uniform(-.03, .03), r.random()*.3+.35, 1-i/5)
    return im
def brins(g, n=16, haut=(18, 40), ecart=22, base=62, epais=1.6, courbe=.018):
    r = RNG(g); im = cellule(); B = [(r.uniform(-1, 1), r.integers(*haut), r.random()) for _ in range(n)]; B.sort(key=lambda b: -b[1])
    for u, h_, v in B:
        x = 32+u*ecart*.55
        for q in range(int(h_)):
            f = q/h_; w = epais*(1-f)+.35; X = x+u*ecart*.6*f+np.sign(u)*courbe*q*q*.6
            for dx in range(-2, 3):
                if abs(dx) <= w: poser(im, int(base-q), int(round(X+dx)), .16+.62*f+(.10 if dx < 0 else 0), v, f)
    return im
def jupe(g):
    r = RNG(g); im = cellule(); D = [(i*8+4+r.uniform(-1, 1), r.uniform(40, 60), r.uniform(-1.5, 1.5)) for i in range(8)]+[(i*8+r.uniform(-1, 1), r.uniform(30, 46), r.uniform(-1, 1)) for i in range(8)]
    for x0, L_, inc in sorted(D, key=lambda d: -d[1]):
        for q in range(int(L_)):
            f = q/L_; w = 5.4*(1-f)**.75+.5; X = x0+inc*f*2
            for dx in range(-7, 8):
                if abs(dx) <= w:
                    a = int(round(X+dx)) % C; t = .14+.62*f**1.3+(.16 if dx <= -w+1.4 else -.12 if dx > w*.3 else 0)+(.07 if (q+int(x0)) % 7 == 0 else 0); poser(im, q, a, t, (int(x0*7) % 16)/16, f)
    return im
def frange(g):
    """herbe qui retombe au bord d'une falaise : haut plein, pointes en bas, raccordable en largeur"""
    r = RNG(g); im = cellule(); h_ = 14+10*np.repeat(r.random(16), 4)+r.uniform(-3, 3, 64)
    for x in range(64):
        k = x % 4; L_ = max(8, h_[x//4*4]-(abs(k-1.5)*3.2))
        for y_ in range(int(L_)): poser(im, y_, x, .66-.42*y_/L_+(.08 if k == 0 else -.06 if k == 3 else 0), (x//4*37 % 16)/16, 1-y_/L_)
    return im
def lierre(g):
    r = RNG(g); im = cellule()
    for i in range(10):
        x = r.uniform(5, 59); y = 0.; f = r.integers(26, 62)
        while y < f:
            feuille(im, int(y), int(x+r.uniform(-3, 3)), r.uniform(0, 6.3), 3, 1.8, .55-.3*y/C+r.uniform(-.1, .1), r.random(), 1-y/C); y += r.uniform(2, 3.4); x += r.uniform(-1, 1)
    return im
def fougere(g):
    r = RNG(g); im = cellule()
    for a in np.linspace(-1.25, 1.25, 9):
        L_ = r.uniform(24, 32)
        for q in range(int(L_)):
            f = q/L_; X = 32+np.sin(a)*q*1.05; Y = 60-np.cos(a)*q*1.1+f*f*13; w = (1-f)*5.2+.8
            for d in range(-int(w), int(w)+1):
                if (q % 3 != 2) or d == 0: poser(im, int(Y+abs(d)*.35+d*np.sin(a)*.5), int(X+d*np.cos(a)), .30+.4*f+(.12 if d < 0 else 0)-.03*abs(d), .5+.4*r.random(), f)
    return im
F = [touffe(200+i) for i in range(4)]+[touffe(210+i, 90, 25, (2, 3), 1.7) for i in range(4)]+[branche(220+i) for i in range(4)]+[brins(230+i) for i in range(4)]+[brins(240+i, 22, (34, 58), 20, epais=2.1) for i in range(4)]+[frange(250+i) for i in range(2)]+[lierre(255), fougere(256)]+[touffe(260+i, 40, 27, (6, 8), 2.6) for i in range(4)]+[brins(270+i, 9, (40, 60), 12, epais=1.3, courbe=.004) for i in range(2)]+[jupe(290), jupe(291)]
# ==== petits décors en couleurs ============================================================================================
def dessin(lignes, pal, ech=2):
    a = np.zeros((C, C, 4), np.uint8); L_ = [l for l in lignes.strip('\n').split('\n')]; H_, W_ = len(L_), max(map(len, L_)); x0, y0 = (C-W_*ech)//2, C-H_*ech; p = {k: hexa(v)[0] for k, v in pal.items()}
    for j, l in enumerate(L_):
        for i, k in enumerate(l):
            if k in p: a[y0+j*ech:y0+j*ech+ech, x0+i*ech:x0+i*ech+ech] = [*p[k], 255]
    return a
V = {'v': '2F7D4A', 'V': '58B05C', 'w': '1F5B40'}
MARG = '''
.......bb....
.bb...bBBb...
bBBb..BjjB...
BjjB..bBBb.bb
bBBb...bb.bBB
.bv....v..BjB
..v...vv..bBb
..v...v....v.
.wvV..v.V.vv.
..vvVvv.vVv..
.w.vvvVvvv.w.
..wwvvvvvww..'''
TULI = '''
...a.........
..aAa....a...
..AAA...aAa..
.aAAAa..AAA..
.aAAAa.aAAAa.
..aAa..aAAAa.
...v....aAa..
...v.....v...
.V.v..V..v.V.
.VvvvVv.Vv.V.
..vVvvvvvVvv.
..wwvvvvvww..'''
CLOCH = '''
......m......
..m..mMm.....
.mMm.mMm..m..
.mMm..v..mMm.
..v..mMm.mMm.
.mMm.mMm..v..
.mMm..v..mMm.
..v...v..mMm.
.Vv..Vv.V.v..
.VvvvVvvVvv..
..vVvvvvvVv..
..wwvvvvww...'''
CHAMP = '''
.............
....rRRr.....
...rRoRRr....
..rRRRRoRr...
..rrrrrrrr.rR
....bBb..rRoR
....bBb..rrrr
....bBb...bB.
...bbBbb..bB.
..wwvvvvwwvv.'''
ROSEAU = '''
......q...........
......Q..q........
..q...Q..Q...q....
..Q...Q..Q...Q....
..Q...v..Q...Q....
..Q...v..v...Q....
..v.V.v..v.V.v....
..v.V.v.Vv.V.v....
..v.Vvv.Vv.Vvv....
..vvVv..Vvv.Vv.V..
.V.vVv.VVv..Vv.V..
.V.vvv.Vvv.Vvv.V..
.Vvvvv.Vvv.Vvv.v..
..vvvvvvvvvvvvvv..
..wvvwvvvwvvvwv...'''
OMBEL = '''
....bBb......
..bBBBBBb....
...bBjBb..bb.
.....v...bBBb
.bb..v..bBjBb
bBBb.v...bvb.
BjjBbv....v..
.bvb.v...vv..
..vv.v..vv...
.V.vvvVvv.V..
.VvvVvvvvVv..
..wwvvvvww...'''
def fl(d, b, B, j='FFD95A', **k): return dessin(d, {**V, 'b': b, 'B': B, 'j': j, 'a': b, 'A': B, 'm': b, 'M': B, **k})
D = [fl(MARG, 'C9D3E8', 'FFFFFF'), fl(MARG, 'D9A531', 'FFE16A', 'E88A2E'), fl(MARG, 'D9628F', 'FFA7C4'), fl(MARG, '5B7BD8', '9DBBFF'), fl(MARG, '8D5BC4', 'C79AF0'), fl(TULI, 'C2334A', 'F0616A'), fl(TULI, 'D98BB0', 'FFC9DB'), fl(CLOCH, '5B55C0', '9A93F5'), fl(CLOCH, 'B04E96', 'EE93CE'), fl(OMBEL, 'D8DCC8', 'FFFFFF', 'EDE9A8'),
     dessin(CHAMP, {**V, 'r': 'A63C3C', 'R': 'DB6A55', 'o': 'FFEFD8', 'b': 'C9B79C', 'B': 'F2E6CE'}), dessin(ROSEAU, {**V, 'q': 'A87B4A', 'Q': '6A4130'}), fl(OMBEL, 'E8B04A', 'FFDF8E', 'F08A3C'), fl(TULI, 'E08A2E', 'FFC25A')]
D += [cellule()]*(16-len(D))
def planche(L_, nx=8): 
    ny = -(-len(L_)//nx); a = np.zeros((ny*C, nx*C, 4), np.uint8)
    for i, im in enumerate(L_): a[i//nx*C:i//nx*C+C, i % nx*C:i % nx*C+C] = im
    return a
def saigner(a):
    """étend les couleurs sous la transparence : pas de liseré sombre dans les réductions"""
    a = a.astype(float); n = len(a)//C
    for _ in range(10):
        v = a[..., 3] > 0; s = np.zeros_like(a[..., :3]); k = np.zeros(v.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): w = np.roll(v, (dy, dx), (0, 1)); s += np.roll(a[..., :3], (dy, dx), (0, 1))*w[..., None]; k += w
        z = ~v & (k > 0); a[z, :3] = s[z]/k[z][:, None]; a[z, 3] = .5
    a[..., 3] = np.where(a[..., 3] == .5, 0, a[..., 3]); return a.astype(np.uint8)
if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True); n = len(COUCHES); col = np.zeros((n*N, N, 4), np.uint8); rel = np.zeros((n*N, N, 4), np.uint8)
    for i, (nom, rgb, h, f, b) in enumerate(COUCHES):
        g = np.clip(rgb, 0, 255); e = (h-h.min())/(np.ptp(h)+1e-6); q = relief(h, f); col[i*N:i*N+N] = np.dstack([g, 255*np.ones((N, N))]); rel[i*N:i*N+N] = np.dstack([q[..., 0]*127+128, q[..., 1]*127+128, e*255, np.full((N, N), 255)])
    Image.fromarray(col[..., :3]).save(f'{SORTIE}/sols.png', optimize=True); Image.fromarray(rel[..., :3]).save(f'{SORTIE}/reliefs.png', optimize=True)
    fe, de = saigner(planche(F)), saigner(planche(D)); Image.fromarray(fe).save(f'{SORTIE}/feuilles.png', optimize=True); Image.fromarray(de).save(f'{SORTIE}/fleurs.png', optimize=True)
    print(n, 'couches :', ', '.join(c[0] for c in COUCHES)); print({f: os.path.getsize(f'{SORTIE}/{f}')//1024 for f in ('sols.png', 'reliefs.png', 'feuilles.png', 'fleurs.png')}, 'Ko')
    if len(sys.argv) > 1:
        A = Image.new('RGB', (6*260, -(-n//6)*260+10), (30, 30, 36))
        for i in range(n): im = Image.fromarray(col[i*N:i*N+N, :, :3]).resize((256, 256), 0); A.paste(im, (i % 6*260+2, i//6*260+2))
        A.save(sys.argv[1]+'/sols_vue.png'); B_ = Image.new('RGB', (1024, 1024), (110, 140, 120)); f = Image.fromarray(np.dstack([fe[..., 0]//2+fe[..., 0]//4, fe[..., 0], fe[..., 0]//2, fe[..., 3]])).resize((1024, fe.shape[0]*2), 0); B_.paste(f, (0, 0), f); f = Image.fromarray(de).resize((1024, de.shape[0]*2), 0); B_.paste(f, (0, fe.shape[0]*2), f); B_.save(sys.argv[1]+'/feuilles_vue.png')
