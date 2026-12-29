"""l10n/sources/*.txt (« ## fichier » puis « rang|traduction ») -> l10n/<nom>.fr.json (anglais -> français), avec contrôle des variables."""
import json, sys, re, os, collections
G, nom = sys.argv[1:3]; ref = sys.argv[3] if len(sys.argv) > 3 else G+'/align/manque_ref.json'
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from largeur import Largeur
LISTES = {'attaques': (149, 2), 'talents': (176, 1)}
if nom in LISTES:                                          # « rang|texte » sur une liste unique, coupé automatiquement
    U = json.load(open(ref)); W = Largeur(G+'/work/genesis'); px, nl = LISTES[nom]; out = {}
    for ln in open(f'{G}/l10n/sources/{nom}.txt', encoding='utf-8'):
        if '|' not in ln: continue
        k, t = ln.rstrip('\n').split('|', 1); us = U[int(k)]
        if '\\n' in t: ok = max(W(x) for x in t.split('\\n')) <= px; r = t
        else: L = W.coupe(t, px, nl); ok = bool(L); r = '\\n'.join(L) if L else t
        if not ok: print('TROP LONG', nom, k, t, W(t))
        out[us] = r
    json.dump(out, open(f'{G}/l10n/{nom}.fr.json', 'w'), ensure_ascii=False, indent=0, sort_keys=True); print(nom, len(out), '/', len(U)); sys.exit(0)
M = json.load(open(ref)); LAB = {x.split('|', 1)[0]: x.split('|', 1)[1] for q in M if q.startswith('data/') for x in M[q]}; out = {}; f = None; ko = 0; fait = collections.Counter()
for ln in open(f'{G}/l10n/sources/{nom}.txt', encoding='utf-8'):
    ln = ln.rstrip('\n')
    if ln.startswith('## '): f = ln[3:].strip(); continue
    if not ln.strip(): continue
    k, t = ln.split('|', 1)
    v = lambda s: collections.Counter(re.findall(r'\{[^}]*\}', s))
    if k.startswith('@'):
        u = LAB.get(k[1:])
        if u is None: print('ÉTIQUETTE INCONNUE', k)
        elif v(u) != v(t): ko += 1; print('VARIABLES', k, dict(v(u)-v(t)), dict(v(t)-v(u)))
        out[k] = t; fait[f] += 1; continue
    us = M[f][int(k)]
    if f.startswith('data/'):
        lab, us = us.split('|', 1); cle = '@'+lab
    else: cle = us
    if v(us) != v(t): ko += 1; print('VARIABLES', f, k, dict(v(us)-v(t)), dict(v(t)-v(us)))
    if cle in out and out[cle] != t and len(us) > 3: print('DOUBLON', f, k, us[:50], '|', out[cle][:40], '|', t[:40])
    out[cle] = t; fait[f] += 1
json.dump(out, open(f'{G}/l10n/{nom}.fr.json', 'w'), ensure_ascii=False, indent=0, sort_keys=True)
print(nom, len(out), 'traductions', ko, 'écarts de variables'); 
for q in fait:
    if q in M and fait[q] < len(M[q]): print('   incomplet :', q, fait[q], '/', len(M[q]))
