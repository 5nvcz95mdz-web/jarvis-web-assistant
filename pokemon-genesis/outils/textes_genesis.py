"""Textes nouveaux du jeu : l10n/sources/genesis_textes.txt -> data/text/genesis.inc (retours à la ligne calculés selon la police).
Format : « @Etiquette » puis un paragraphe par ligne (= une page de dialogue). « | » force un retour à la ligne. « // » = remarque.
« %CLE Nom » déclare un personnage ; « @Etiquette [CLE] » affiche son nom au-dessus du dialogue, « [-] » n'affiche aucun nom (récit).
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
def propre(t): return t.replace("'", '’').replace('« ', '“').replace(' »', '”').replace('...', '…').replace(' !', '!').replace(' ?', '?').replace(' :', ':').replace(' ;', ';')
src = open(G+'/l10n/sources/genesis_textes.txt', encoding='utf-8').read().split('\n'); lab, blocs, qui, perso = None, [], {}, {'-': None}
for l in src:
    l = l.strip()
    if not l or l.startswith('//'): continue
    if l.startswith('%'): c, n = l[1:].split(None, 1); assert c not in perso and re.fullmatch('[A-Z0-9_]+', c), l; perso[c] = propre(n); continue
    if l.startswith('@'):
        m = re.fullmatch(r'@(\w+)(?: \[([A-Z0-9_]+|-)\])?', l); assert m and (m[2] is None or m[2] in perso), l; lab = m[1]; blocs.append((lab, [])); qui[lab] = m[2]
    else: blocs[-1][1].append(propre(l))
noms = [b[0] for b in blocs]; assert len(set(noms)) == len(noms), 'étiquette en double'
o = ['@ Fichier produit par outils/textes_genesis.py : modifier l10n/sources/genesis_textes.txt', '']
for lab, P in blocs:
    assert P, lab; o.append(lab+'::'); lig = []; code = {None: '', '-': '{SPEAKER 0}'}.get(qui[lab], '{SPEAKER %d}' % (list(perso).index(qui[lab])+2) if qui[lab] in perso and qui[lab] != '-' else '')
    for p in P:
        L = coupe(p); lig.append([x for x in L])
    for i, L in enumerate(lig):
        for j, x in enumerate(L):
            fin = ('$' if i == len(lig)-1 else '\\p') if j == len(L)-1 else ('\\n' if j == 0 else '\\l')
            o.append('\t.string "'+(code if i == j == 0 else '')+x+fin+'"')
    o.append('')
open(E+'/data/text/genesis.inc', 'w', encoding='utf-8').write('\n'.join(o))
def ecrire(f, t): # n'écrit que si le contenu change : évite de tout recompiler
    if not __import__('os').path.exists(E+f) or open(E+f, encoding='utf-8').read() != t: open(E+f, 'w', encoding='utf-8').write(t)
T = '// Fichier produit par outils/textes_genesis.py\n'; N = [c for c in perso if c != '-']
d, z = '    // Genesis : personnages nommés (outils/textes_genesis.py)\n', '    // Genesis : fin\n'; f = '/include/constants/speaker_names.h'; s = re.sub(re.escape(d)+'.*?'+re.escape(z), '', open(E+f, encoding='utf-8').read(), flags=re.S).replace('#include "constants/genesis_noms.h"\n', '')
assert s.count('    SP_NAME_COUNT\n') == 1; ecrire(f, s.replace('    SP_NAME_COUNT\n', d+''.join(f'    SP_NAME_GENESIS_{c},\n' for c in N)+z+'    SP_NAME_COUNT\n')) # noms écrits en place : l'assembleur ne lit pas d'#include dans une énumération
ecrire('/src/data/genesis_noms.h', T+''.join(f'    [SP_NAME_GENESIS_{c}] = COMPOUND_STRING("{perso[c]}"),\n' for c in N))
print(len(blocs), 'textes,', len(N), 'personnages nommés')
