"""Textes nouveaux du jeu : l10n/sources/genesis_textes.txt -> data/text/genesis.inc (retours à la ligne calculés selon la police).
Format : « @Etiquette » puis un paragraphe par ligne (= une page de dialogue). « | » force un retour à la ligne. « // » = remarque.
usage : textes_genesis.py <G>"""
import sys, re
G = sys.argv[1]; E = G+'/work/genesis'; sys.path.insert(0, G+'/tools')
from largeur import Largeur
W = Largeur(E); VAR = {'PLAYER': 7, 'RIVAL': 7, 'STR_VAR_1': 11, 'STR_VAR_2': 11, 'STR_VAR_3': 11}; MAX = 208
def larg(t):
    return W(t)+sum(VAR.get(v, 0)*6 for v in re.findall(r'\{(\w+)\}', t))
def coupe(p):
    L = []
    for bout in p.split('|'):
        L.append('')
        for m in bout.split():
            e = (L[-1]+' '+m).strip()
            if larg(e) <= MAX: L[-1] = e
            else: L.append(m)
    return L
def propre(t): return t.replace("'", '’').replace('...', '…').replace(' !', '!').replace(' ?', '?').replace(' :', ':').replace(' ;', ';')
src = open(G+'/l10n/sources/genesis_textes.txt', encoding='utf-8').read().split('\n'); lab, blocs = None, []
for l in src:
    l = l.strip()
    if not l or l.startswith('//'): continue
    if l.startswith('@'): lab = l[1:]; blocs.append((lab, [])); assert re.fullmatch(r'\w+', lab), lab
    else: blocs[-1][1].append(propre(l))
noms = [b[0] for b in blocs]; assert len(set(noms)) == len(noms), 'étiquette en double'
o = ['@ Fichier produit par outils/textes_genesis.py : modifier l10n/sources/genesis_textes.txt', '']
for lab, P in blocs:
    assert P, lab; o.append(lab+'::'); lig = []
    for p in P:
        L = coupe(p); lig.append([x for x in L])
    for i, L in enumerate(lig):
        for j, x in enumerate(L):
            fin = ('$' if i == len(lig)-1 else '\\p') if j == len(L)-1 else ('\\n' if j == 0 else '\\l')
            o.append('\t.string "'+x+fin+'"')
    o.append('')
open(E+'/data/text/genesis.inc', 'w', encoding='utf-8').write('\n'.join(o)); print(len(blocs), 'textes')
