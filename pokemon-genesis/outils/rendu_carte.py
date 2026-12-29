"""Rend une carte (ou une partie) en image, directement depuis les sources : tuiles, palettes, objets, passages.
usage : rendu_carte.py <G> <NomCarte> <sortie.png> [x0 y0 x1 y1] [--ech N] [--col] [--src build|genesis] [--sans-objets]
--col : colore les cases infranchissables (rouge) et les hauteurs ; quadrillage tous les 10."""
import sys, json, struct, re, os
from PIL import Image, ImageDraw, ImageFont
class Jeu:
    def __init__(self, racine):
        self.R = racine; L = json.load(open(racine+'/data/layouts/layouts.json'))['layouts']
        self.lay = {l['id']: l for l in L if 'id' in l}; self.ts = {}
        h = open(racine+'/src/data/tilesets/headers.h').read(); g = open(racine+'/src/data/tilesets/graphics.h').read()+open(racine+'/src/graphics.c').read(); m = open(racine+'/src/data/tilesets/metatiles.h').read()
        self.inc = dict(re.findall(r'(g\w+)\[\]\s*=\s*INC\w+\(\s*"([^"]+)"', g+m))
        self.pals = {n: re.findall(r'"([^"]+/[^"]+)"', b) for n, b in re.findall(r'(gTilesetPalettes_\w+)\[\]\[16\]\s*=\s*\{(.*?)\};', g, re.S)}
        for n, b in re.findall(r'const struct Tileset (gTileset_\w+)\s*=\s*\{(.*?)\};', h, re.S):
            self.ts[n] = dict(re.findall(r'\.(\w+)\s*=\s*(\w+)', b))
        self.cache = {}
    def tileset(self, n):
        if n in self.cache: return self.cache[n]
        t = self.ts[n]; f = self.inc[t['tiles']]; f = self.R+'/'+re.sub(r'\.(4bpp|png).*$', '.png', f)
        im = Image.open(f); w = im.width//8; px = im.load(); tu = []
        nb = 16 if im.mode == 'P' else 0
        for i in range((im.height//8)*w):
            x0, y0 = i % w*8, i//w*8; tu.append([[px[x0+x, y0+y] & 15 for x in range(8)] for y in range(8)])
        P = []
        for p in self.pals[t['palettes']]:
            L = open(self.R+'/'+re.sub(r'\.(gbapal|pal).*$', '.pal', p)).read().split('\n')[3:19]; P.append([tuple(map(int, l.split())) for l in L if l.strip()])
        me = open(self.R+'/'+self.inc[t['metatiles']], 'rb').read(); at = open(self.R+'/'+self.inc[t['metatileAttributes']], 'rb').read()
        self.cache[n] = (tu, P, me, at); return self.cache[n]
    def meta(self, a, b, i):
        k = (a, b, i)
        if k in self.cache: return self.cache[k]
        A, B = self.tileset(a), self.tileset(b); s, j = (A, i) if i < 512 else (B, i-512)
        im = Image.new('RGB', (16, 16), A[1][0][0]); px = im.load()
        if (j+1)*16 <= len(s[2]):
            for q in range(8):
                v, = struct.unpack_from('<H', s[2], j*16+q*2); ti, pal = v & 1023, v >> 12; T = A[0] if ti < 512 else B[0]; tj = ti if ti < 512 else ti-512
                if tj >= len(T): continue
                C = (A if pal < 6 else B)[1][pal]; X, Y = q % 2*8, q//2 % 2*8
                for y in range(8):
                    for x in range(8):
                        c = T[tj][7-y if v & 2048 else y][7-x if v & 1024 else x]
                        if c: px[X+x, Y+y] = C[c]
        self.cache[k] = im; return im
    def carte(self, nom): return json.load(open(f'{self.R}/data/maps/{nom}/map.json'))
    def blocs(self, l):
        d = open(self.R+'/'+l['blockdata_filepath'], 'rb').read(); return struct.unpack(f'<{len(d)//2}H', d)
    def rendu(self, nom, zone=None, col=False, objets=True, grille=True):
        c = self.carte(nom); l = self.lay[c['layout']]; W, H = l['width'], l['height']; b = self.blocs(l); x0, y0, x1, y1 = zone or (0, 0, W, H); x1, y1 = min(x1, W), min(y1, H)
        im = Image.new('RGB', ((x1-x0)*16, (y1-y0)*16)); a, s = l['primary_tileset'], l['secondary_tileset']
        for y in range(y0, y1):
            for x in range(x0, x1): im.paste(self.meta(a, s, b[y*W+x] & 1023), ((x-x0)*16, (y-y0)*16))
        d = ImageDraw.Draw(im, 'RGBA')
        for y in range(y0, y1):
            for x in range(x0, x1):
                v = b[y*W+x]; X, Y = (x-x0)*16, (y-y0)*16
                if col:
                    if v >> 10 & 3: d.rectangle((X, Y, X+15, Y+15), fill=(255, 0, 0, 90))
                    else: d.text((X+3, Y+2), str(v >> 12), fill=(255, 255, 255, 200))
        if objets:
            for i, o in enumerate(c.get('object_events', [])):
                X, Y = (o['x']-x0)*16, (o['y']-y0)*16; d.rectangle((X, Y, X+15, Y+15), outline=(255, 0, 255, 255)); d.text((X+3, Y+2), str(i+1), fill=(255, 0, 255, 255))
            for k, co in (('warp_events', (0, 255, 255, 255)), ('coord_events', (255, 255, 0, 255)), ('bg_events', (255, 160, 0, 255))):
                for i, o in enumerate(c.get(k) or []):
                    X, Y = (o['x']-x0)*16, (o['y']-y0)*16; d.rectangle((X+1, Y+1, X+14, Y+14), outline=co)
        if grille:
            for x in range(x0 - x0 % 10, x1, 10):
                if x >= x0: d.line(((x-x0)*16, 0, (x-x0)*16, im.height), fill=(0, 0, 0, 110)); d.text(((x-x0)*16+1, 0), str(x), fill=(0, 0, 0, 255))
            for y in range(y0 - y0 % 10, y1, 10):
                if y >= y0: d.line((0, (y-y0)*16, im.width, (y-y0)*16), fill=(0, 0, 0, 110)); d.text((1, (y-y0)*16), str(y), fill=(0, 0, 0, 255))
        return im
if __name__ == '__main__':
    A = sys.argv[1:]; ech = 1; src = 'genesis'; col = '--col' in A; so = '--sans-objets' in A; A = [a for a in A if a not in ('--col', '--sans-objets')]
    if '--ech' in A: i = A.index('--ech'); ech = float(A[i+1]); del A[i:i+2]
    if '--src' in A: i = A.index('--src'); src = A[i+1]; del A[i:i+2]
    J = Jeu(f'{A[0]}/work/{src}'); im = J.rendu(A[1], tuple(map(int, A[3:7])) if len(A) >= 7 else None, col, not so)
    if ech != 1: im = im.resize((int(im.width*ech), int(im.height*ech)), Image.NEAREST if ech > 1 else Image.LANCZOS)
    im.save(A[2]); print(im.size)
