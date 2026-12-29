"""Compile le jeu : work/genesis (sources) -> français injecté -> work/build -> make. Incrémental.
   construire.py <dossier de travail> [--sans-make] [--livraison] [cibles make…]"""
import sys, os, json, subprocess, time, shutil
G = os.path.abspath(sys.argv[1]); args = sys.argv[2:]; S = G+'/work/genesis'; B = G+'/work/build'; J = G+'/work/build.json'
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fr_inject import Injecteur
t0 = time.time(); os.makedirs(B, exist_ok=True)
I = Injecteur(G); vieux = json.load(open(J)) if os.path.exists(J) else {}
if vieux.get('empreinte') != I.empreinte: base = {}
else: base = vieux['fichiers']
fich = [f for f in subprocess.run(['git', 'ls-files', '-co', '--exclude-standard'], cwd=S, capture_output=True, text=True).stdout.split('\n') if f]
# images françaises de la ROM fournie : elles remplacent celles du moteur tant que je ne les ai pas redessinées
modif = set(subprocess.run(['git', 'diff', '--name-only', '11a7f5518c92964cc3b6151d7b080c2e19b31882', '--', 'graphics', 'data/tilesets'], cwd=S, capture_output=True, text=True).stdout.split('\n'))
FR = G+'/align/images_fr'
neuf = {}; ecrits = 0; manque = dict(vieux.get('manque', {})) if base else {}
for f in fich:
    p = os.path.join(FR, f)
    if f in modif or not os.path.exists(p): p = os.path.join(S, f)
    if not os.path.isfile(p) or os.path.islink(p) and not os.path.exists(p): continue
    st = os.stat(p); sig = [st.st_mtime_ns, st.st_size, p.startswith(FR)]; neuf[f] = sig; q = os.path.join(B, f)
    if base.get(f) == sig and os.path.exists(q): continue
    d = open(p, 'rb').read()
    if I.concerne(f):
        d = I.traiter(f, d.decode('utf-8')).encode('utf-8')
        manque.pop(f, None)
        if f in I.manque: manque[f] = I.manque[f]
    if os.path.exists(q):
        with open(q, 'rb') as h:
            if h.read() == d: continue
    else: os.makedirs(os.path.dirname(q), exist_ok=True)
    with open(q, 'wb') as h: h.write(d)
    if st.st_mode & 0o111: os.chmod(q, 0o755)
    ecrits += 1
for f in vieux.get('fichiers', {}):
    if f not in neuf and os.path.exists(os.path.join(B, f)): os.remove(os.path.join(B, f))
json.dump({'empreinte': I.empreinte, 'fichiers': neuf, 'manque': manque}, open(J, 'w'), ensure_ascii=False)
json.dump(manque, open(G+'/align/manque.json', 'w'), ensure_ascii=False, indent=0)
print(f'{len(neuf)} fichiers, {ecrits} écrits, {sum(map(len, manque.values()))} textes encore en anglais ({time.time()-t0:.0f} s)', flush=True)
# retouches des cartes d'origine : seules les cases changées sont notées, jamais la carte entière
r = S+'/data/layouts/genesis_retouches.json'
for f, cases in (json.load(open(r)) if os.path.exists(r) else {}).items():
    L = {x.get('blockdata_filepath'): x['width'] for x in json.load(open(S+'/data/layouts/layouts.json'))['layouts']}; d = bytearray(open(S+'/'+f, 'rb').read())
    for x, y, v in cases: i = (y*L[f]+x)*2; d[i:i+2] = v.to_bytes(2, 'little')
    if open(B+'/'+f, 'rb').read() != bytes(d): open(B+'/'+f, 'wb').write(d)
open(B+'/.histignore', 'w').close()          # la copie de compilation n'a pas d'historique git
if '--sans-make' in args: sys.exit(0)
cibles = [a for a in args if not a.startswith('--')] or (['release'] if '--livraison' in args else ['rom'])   # --livraison : sans banc d'essai ni menus de mise au point
r = subprocess.run(['make', f'-j{os.cpu_count()}', *cibles], cwd=B, capture_output=True, text=True); t = r.stdout+r.stderr
open(G+'/work/build.log', 'w').write(t)
utile = [l for l in t.split('\n') if any(k in l for k in ('error', 'Error', 'warning:', 'undefined', 'overflow', '%', 'Assembler'))]
print('\n'.join(l[:260] for l in utile[-25:])); print('RÉUSSITE' if r.returncode == 0 else 'ÉCHEC', f'({time.time()-t0:.0f} s)'); sys.exit(r.returncode)
