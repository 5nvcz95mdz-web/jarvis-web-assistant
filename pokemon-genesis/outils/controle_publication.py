"""Le dépôt est public : refuse tout binaire de jeu, tout texte recopié de la ROM et toute adresse privée."""
import sys, os, json, re, unicodedata
G, R = sys.argv[1:3]; ko = []
plat = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', re.sub(r'\\[nlp]|\{[^}]*\}', ' ', s)).encode('ascii', 'ignore').decode().lower()).strip()
rom = set()
p = G+'/align/fr_dict.json'
if os.path.exists(p):
    for u, f in json.load(open(p))['by_label'].values():
        m = plat(f).split()
        if u != f and len(m) >= 12:
            for i in range(0, len(m)-11): rom.add(' '.join(m[i:i+12]))      # suites de 12 mots
for d, sd, fs in os.walk(R):
    sd[:] = [x for x in sd if x != '__pycache__']
    for f in fs:
        q = os.path.join(d, f); r = os.path.relpath(q, R)
        if f == 'runner' or f.endswith('.log'): continue
        if re.search(r'\.(gba|sav|bps|ips|elf|zip|sa1)$', f): ko.append((r, 'binaire interdit')); continue
        b = open(q, 'rb').read()
        if len(b) > 8_000_000: ko.append((r, 'fichier trop gros')); continue
        try: t = b.decode('utf-8')
        except UnicodeDecodeError: continue
        for a in re.findall(r'[\w.+-]+@[\w-]+\.\w+', t):
            if a not in ('noreply@anthropic.com',): ko.append((r, 'adresse e-mail'))
        m = plat(t).split()
        n = sum(' '.join(m[i:i+12]) in rom for i in range(len(m)-11)) if rom else 0
        if n: ko.append((r, f'{n} passages recopiés de la ROM'))
if ko:
    print('PUBLICATION REFUSÉE'); [print('  ', *k) for k in ko[:20]]; sys.exit(1)
print('contrôle de publication : rien d’interdit')
