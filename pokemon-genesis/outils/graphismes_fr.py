"""Compare chaque image compilée de l'Émeraude anglaise à la ROM française fournie : liste les images localisées.
usage : graphismes_fr.py <G>  -> align/images_fr.json  {fichier png: {sym, fr, lz, bpp}}"""
import re, sys, json, os, glob
G = sys.argv[1]; sys.path.insert(0, G+'/tools'); V = os.environ.get('PRET', '/home/user/pret')+'/pokeemerald'
rom = open(G+'/rom/emeraude_fr.gba', 'rb').read(); S = json.load(open(G+'/align/fr_syms.json'))
from lz77 import lz
if __name__ == '__main__':
    R = {}; vus = absent = memes = 0; manq = []
    for p in glob.glob(V+'/src/**/*.[ch]', recursive=True):
        s = open(p, encoding='utf-8', errors='replace').read()
        for m in re.finditer(r'(\w+)((?:\[[^\]]*\])+)\s*=\s*((?:INC(?:BIN|GFX)_[US](?:8|16|32)\([^)]*\)\s*,?\s*)+);', s):
            sym = m.group(1); off = 0; L = re.findall(r'INC(BIN|GFX)_[US](?:8|16|32)\(([^)]*)\)', m.group(3))
            L = [(k, [y]) for k, a in L if k == 'BIN' for y in re.findall(r'"([^"]*)"', a)] if L[0][0] == 'BIN' else [(k, re.findall(r'"([^"]*)"', a)) for k, a in L]
            for k, a in L:
                if k == 'GFX': src = a[0]; q = f"{V}/build/assets/{a[0]}{re.sub('[^A-Za-z0-9]', '_', a[2]) if len(a) > 2 else ''}{a[1]}"; ext = a[1]; opt = a[2] if len(a) > 2 else ''
                else: src = a[0]; q = V+'/'+a[0]; ext = os.path.splitext(a[0])[1]; opt = ''
                if sym not in S or not os.path.exists(q): absent += 1; manq.append((sym, q)); continue
                d = open(q, 'rb').read(); vus += 1; a0 = S[sym][0][1]-0x8000000+off
                if rom[a0:a0+len(d)] == d: memes += 1; off += len(d); continue
                r = dict(sym=sym, fr=a0, ext=ext, opt=opt, src=os.path.relpath(p, V))
                if q.endswith('.lz'):
                    x, n = lz(rom, a0); u, _ = lz(d, 0)
                    r.update(lz=1, ok=x is not None, n=len(x) if x else 0, us=len(u), diff=sum(i != j for i, j in zip(x or b'', u))); off += (n+3)//4*4 if n else len(d)
                else: x = rom[a0:a0+len(d)]; r.update(lz=0, ok=True, n=len(d), us=len(d), diff=sum(i != j for i, j in zip(x, d))); off += len(d)
                R[src+'|'+ext] = r
    print('sans correspondance :', [x[0] for x in manq][:60])
    print(vus, 'fichiers comparés,', memes, 'identiques,', absent, 'sans correspondance,', len(R), 'différents')
    json.dump(R, open(G+'/align/images_fr.json', 'w'), indent=0)
    for f, r in sorted(R.items()): print(f"{f:75} {r['us']:6} {r['n']:6} diff {r['diff']:6} {'' if r['ok'] else 'ILLISIBLE'} {r['opt']}")
