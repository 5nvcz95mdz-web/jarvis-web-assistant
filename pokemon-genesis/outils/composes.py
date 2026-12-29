"""Remplace dans les sources les descriptions découpées par #if (config figée) par une phrase française unique : composes.py <G>"""
import sys, re, os
G = sys.argv[1]; sys.path.insert(0, G+'/tools')
from largeur import Largeur
E = G+'/work/genesis'; W = Largeur(E); T = {}
for ln in open(G+'/l10n/sources/composes.txt', encoding='utf-8'):
    if '|' in ln: k, t = ln.rstrip('\n').split('|', 1); T[k] = t
F = {'MOVE': ('src/data/moves_info.h', 149, 2), 'ITEM': ('src/data/items.h', 106, 3), 'ABILITY': ('src/data/abilities.h', 176, 1)}
for pre, (f, px, nl) in F.items():
    L = open(f'{E}/{f}', encoding='utf-8').read().split('\n'); out = []; i = 0; cur = None; n = 0
    while i < len(L):
        m = re.match(r'\s*\[(\w+)\]\s*=', L[i])
        if m: cur = m.group(1)
        if re.search(r'\.description = COMPOUND_STRING\(\s*$', L[i]) and cur in T:
            j = i+1; d = 0; ferme = False; diese = False
            while True:
                s = L[j].strip()
                if s.startswith('#if'): d += 1; diese = True
                elif s.startswith('#endif'): d -= 1
                elif re.search(r'"\s*\),$', s): ferme = True
                if ferme and d == 0: break
                j += 1
            if diese:
                r = W.coupe(T[cur], px, nl)
                if not r: print('TROP LONG', cur, T[cur]); r = [T[cur]]
                ind = re.match(r'\s*', L[i]).group(0)
                out.append(L[i]); out += [f'{ind}    "{x}' + ('\\n"' if k < len(r)-1 else '"),') for k, x in enumerate(r)]; i = j+1; n += 1; continue
        out.append(L[i]); i += 1
    open(f'{E}/{f}', 'w', encoding='utf-8').write('\n'.join(out)); print(f, n, 'descriptions composées remplacées')
