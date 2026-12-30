"""Injecte le français dans les sources du moteur.
Règle : le fichier fourni fait foi. Un texte qui existe dans la ROM française vient d'elle ; l10n/*.fr.json et les données
officielles ne servent qu'à ce qu'elle ne contient pas (contenus postérieurs à 2005, textes propres au moteur).
Un texte absent de toutes ces sources est laissé tel quel et signalé dans le rapport."""
import json, re, os, sys, glob, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from csrc import c_literals, norm, flat
from typo_fr import Typo, sans
from largeur import Largeur
CODES = {f'DYNAMIC_COLOR_{i}': f'DYNAMIC_COLOR{i}' for i in range(1, 7)}
cle = lambda x: re.sub('[^a-z0-9]', '', sans(x.replace('♀', 'f').replace('♂', 'm')).lower())
POLICE = str.maketrans({'°': 'º', '−': '-', '–': '-', '—': '-', '\u00a0': ' ', '\u202f': ' ', '«': '“', '»': '”'})
def corrompu(t): return '{?F' in t or '{MN}' in t or re.search('[ぁ-んァ-ヶ]', t)
class Injecteur:
    def __init__(self, G, vanilla=os.environ.get('PRET', '/home/user/pret')+'/pokeemerald'):
        self.G = G; self.T = Typo(G); self.manque = {}; self.stat = {}
        D = json.load(open(G+'/align/fr_dict.json')); self.tab = json.load(open(G+'/align/fr_tables.json'))
        self.lab = {k: v for k, v in D['by_label'].items() if not corrompu(v[1]) and not k.startswith('gJP')}
        self.exact = {}; self.plat = {}
        for u, f in list(D['by_us'].items()) + [v for v in self.lab.values()]:
            if corrompu(f) or corrompu(u) or not f.strip('$ '): continue
            self.exact.setdefault(norm(u.rstrip('$')), f); self.plat.setdefault(flat(u), f)
        self.man = {}; self.man_lab = {}
        for p in sorted(glob.glob(G+'/l10n/*.fr.json')):
            for k, v in json.load(open(p, encoding='utf-8')).items():
                if k.startswith('@'): self.man_lab[k[1:]] = v
                else: self.man[norm(k.rstrip('$'))] = v
        p = G+'/align/messages_combat.json'
        if os.path.exists(p):
            for k, v in json.load(open(p)).items(): self.man.setdefault(norm(k), v)
        self.noms = {}                                      # noms officiels par nom anglais
        for f in ('species', 'moves', 'abilities', 'items'):
            d = json.load(open(f'{G}/pokeapi/{f}.json'))['data']; d = d[list(d)[0]]
            self.noms[f] = {cle(r['en'][0]['name']): r for r in d if r['en'] and r['fr']}
        self.esp = self.noms['species']
        opp = open(vanilla+'/include/constants/opponents.h').read()
        self.dresseur = {m.group(1): self.tab['trainers'][int(m.group(2))][1] for m in re.finditer(r'#define (TRAINER_\w+)\s+(\d+)', opp) if int(m.group(2)) < len(self.tab['trainers'])}
        cl = re.findall(r'(TRAINER_CLASS_\w+)', re.search(r'enum[^{]*\{([^}]*TRAINER_CLASS_HIKER[^}]*)\}', open(vanilla+'/include/constants/trainers.h').read(), re.S).group(1)) if 'enum' in open(vanilla+'/include/constants/trainers.h').read() else None
        if not cl: cl = [m.group(1) for m in sorted(re.finditer(r'#define (TRAINER_CLASS_\w+)\s+(0x[0-9a-fA-F]+|\d+)', open(vanilla+'/include/constants/trainers.h').read()), key=lambda m: int(m.group(2), 0))]
        self.classe = dict(zip(cl, [x[1] for x in self.tab['classes']]))
        self.larg = Largeur(G+'/work/genesis')
        p2 = G+'/align/noms_tables.json'; self.nt = json.load(open(p2)) if os.path.exists(p2) else {}
        self.empreinte = hashlib.sha1(b''.join(open(p, 'rb').read() for p in [__file__, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'typo_fr.py'), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'csrc.py')] + sorted(glob.glob(G+'/l10n/*.fr.json')) + [q for q in (p, p2) if os.path.exists(q)])).hexdigest()
    # -- mise en forme
    def conv(self, f):
        f = self.T(f.rstrip('$'))
        f = re.sub(r'\{([^}]*)\}', lambda m: '{' + ' '.join(CODES.get(w, str(int(w, 16)) if re.fullmatch('0x[0-9A-Fa-f]+', w) else w) for w in m.group(1).split()) + '}', f)
        return f
    def lignes(self, f, us):
        if not re.search(r'\\[nlp]', us) and re.search(r'\\[nl]', f): f = re.sub(r' ?\\[nl] ?', ' ', f)
        return f
    def cherche(self, us):
        n = norm(us.rstrip('$'))
        if n in self.man: return self.man[n]
        f = self.exact.get(n) or self.plat.get(flat(us))
        if f: return self.lignes(self.conv(f), us)
        m = re.match(r'^(.*?)(\{CLEAR_TO \d+\}(?:\{FONT_SMALL\})?\s*)([\d,]+)\s?(BP|COINS)$', us)     # listes de prix
        if m:
            q = m.group(1); w = self.man.get(norm(q)) or next((self.officiel(t, q) for t in ('items', 'moves', 'species') if self.officiel(t, q)), None)
            if w is None and q.endswith(' DOLL') and self.officiel('species', q[:-5]): w = 'Poupée '+self.officiel('species', q[:-5])
            if w is None and (self.exact.get(norm(q)) or self.plat.get(flat(q))): w = self.conv(self.exact.get(norm(q)) or self.plat.get(flat(q)))
            if w is None and re.match(r'TM\d', q): w = q.replace('TM', 'CT')
            if w: return w + m.group(2) + m.group(3).replace(',', '.') + (' PCo' if m.group(4) == 'BP' else ' Jetons')
        return None
    def note(self, rel, us, ok):
        s = self.stat.setdefault(rel, [0, 0]); s[0] += 1; s[1] += bool(ok)
        if not ok: self.manque.setdefault(rel, []).append(us)
    # -- descriptions du Pokédex : la première version officielle qui tient dans la fenêtre
    def dex(self, cle_esp):
        if not hasattr(self, 'dexrom'): self.dexrom = {cle(k[1:-11]): v[1] for k, v in self.lab.items() if k.endswith('PokedexText') and k != 'gDummyPokedexText'}
        if cle_esp in self.dexrom: self.n_dexrom = getattr(self, 'n_dexrom', 0)+1; return self.conv(self.dexrom[cle_esp])
        r = self.esp.get(cle_esp)
        if not r: return None
        for police in ('Normal',):
            for x in r['fl']:
                t = re.sub(r'\s+', ' ', x['flavor_text'].replace('\u00ad', '').replace("'", '’')).strip()
                t = re.sub(r'\s+([!?:;])', r'\1', t).replace('« ', '“').replace(' »', '”').replace('«', '“').replace('»', '”').replace('–', '-').replace('—', '-')
                L = self.larg.coupe(t, 224, 4, police)
                if L: return '\\n'.join(L)
        self.trop_long = getattr(self, 'trop_long', []); self.trop_long.append(r['fr'][0]['name']); return None
    TY = dict(Normal='Normal', Fire='Feu', Water='Eau', Electric='Électrik', Grass='Plante', Ice='Glace', Fighting='Combat', Poison='Poison', Ground='Sol', Flying='Vol', Psychic='Psy', Bug='Insecte', Rock='Roche', Ghost='Spectre', Dragon='Dragon', Dark='Ténèbres', Steel='Acier', Fairy='Fée')
    ST = {'Attack': 'l’Attaque', 'Defense': 'la Défense', 'Sp. Atk': 'l’A.Sp.', 'Sp. Def': 'la D.Sp.', 'Speed': 'la Vitesse'}
    def objet(self, us, src, a):
        """description courte d'un objet absent de la ROM : par famille, sinon texte neutre (l'objet est alors signalé)"""
        t = re.sub(r'-\\n(?=type)', '-', us); t = re.sub(r'\s*\\n\s*', ' ', t); ty = '|'.join(self.TY); st = '|'.join(re.escape(k) for k in self.ST)
        q = lambda e: re.fullmatch(e, t); f = None
        if m := q(rf'When smelled, it raises ({st}) and lowers ({st})\.'): f = f'Son parfum monte {self.ST[m[1]]} et baisse {self.ST[m[2]]}.'
        elif m := q(r'This stone enables ([\w\'’. -]+) to Mega (?:Evolve )?in battle\.'): f = f'Permet à {self.officiel("species", m[1]) or m[1]} de méga-évoluer.'
        elif m := q(rf'Boosts the power of an? ({ty})-type move once\.'): f = f'Renforce une seule fois une capacité {self.TY[m[1]]}.'
        elif m := q(rf'Upgrades ({ty})-type moves to Z-Moves\.'): f = f'Donne aux capacités {self.TY[m[1]]} la Force Z.'
        elif m := q(rf"Contains ({ty})-type data\. Changes Silvally's type\."): f = f'Données {self.TY[m[1]]}. Change le type de Silvallié.'
        elif m := q(rf'A held item that (?:raises the power of|boosts) ({ty})-type moves\.'): f = f'À tenir. Renforce les capacités {self.TY[m[1]]}.'
        elif m := q(rf'Weakens one supereffective ({ty})(?:-type)? move\.'): f = f'Affaiblit une attaque {self.TY[m[1]]} super efficace.'
        elif m := q(rf'Changes Techno Blast to an? ({ty})(?:-type)? move\.'): f = f'Techno-Buster devient de type {self.TY[m[1]]}.'
        elif m := q(rf'Promotes (HP|{st}) gain, but cuts Speed in battle\.'): f = f'Muscle {"les PV" if m[1] == "HP" else self.ST[m[1]]}, mais ralentit en combat.'
        elif m := q(rf'Boosts ({st}), but permits only one move\.'): f = f'Monte {self.ST[m[1]]}, mais une seule capacité.'
        elif m := q(rf'A held item that raises ({st}) in a pinch\.'): f = f'À tenir. Monte {self.ST[m[1]]} si peu de PV.'
        elif re.search('makes certain Pokémon evolve|loved by a certain Pokémon|happy', t): f = 'Un objet étrange qui fait évoluer certains Pokémon.'
        elif re.search('high price|be sold', t): f = 'Un objet de valeur à revendre à bon prix.'
        elif re.search('A Ball that|Poké Ball|Ball crafted|remedial Ball|special Ball', t): f = 'Une Ball spéciale conçue par des artisans.'
        elif 'to a Z-Move' in t: f = 'Un cristal qui éveille une capacité Z unique.'
        if f is None: f = 'Un objet venu d’une lointaine région.'; k = re.findall(r'ITEM_NAME\("([^"]*)"\)', src[max(0, a-900):a]); self.neutres = getattr(self, 'neutres', set()); self.neutres.add(k[-1] if k else t)
        L = self.larg.coupe(f, 106, 3); return '\\n'.join(L) if L else None
    def pluriel(self, n):
        m = n.split(' ')
        def p(w):
            if re.search('[sxzSXZ]$', w): return w
            if re.search('(eau|eu|œu)$', w): return w+'x'
            if re.search('al$', w) and w not in ('Régal', 'Final'): return w[:-2]+'aux'
            return w+'s'
        if m[0] in ('PP', 'CT', 'CS', 'ADN', 'EV') or re.match(r'C[TS]\d', n): return n
        if m[-1] == 'Ball' or m[0] in ('Super', 'Hyper', 'Max', 'Méga', 'Mini', 'Multi', 'Ultra', 'Extra'): return ' '.join(m[:-1]+[p(m[-1])]) if m[-1] == 'Ball' else ' '.join([m[0]]+[p(m[1])]+m[2:]) if len(m) > 1 else p(n)
        if m[0] in ('Petit', 'Petite', 'Grand', 'Grande', 'Gros', 'Grosse', 'Vieux', 'Vieille', 'Belle', 'Beau', 'Bon', 'Bonne') and len(m) > 1: return ' '.join([p(m[0]), p(m[1])]+m[2:])
        return ' '.join([p(m[0])]+m[1:])
    # -- scripts assembleur
    def scripts(self, rel, src):
        def bloc(m):
            lab = m.group(2); us = ''.join(re.findall(r'\.string\s+"((?:[^"\\]|\\.)*)"', m.group(4)))
            if not re.search('[A-Za-z]{2}', re.sub(r'\{[^}]*\}', '', us)) or lab.startswith('Debug') : return m.group(0)
            if re.search('[à-ÿÀ-ÝœŒ]', us.replace('é', '')) or '«' in us: return m.group(0)       # déjà en français
            f = self.man_lab.get(lab)
            if f is None and lab in self.lab and (cle(self.lab[lab][0]) == cle(us.rstrip('$')) or flat(self.lab[lab][0]) == flat(us)): f = self.conv(self.lab[lab][1])
            if f is None: f = self.cherche(us)
            self.note(rel, f'{lab}|{us}', f is not None)
            if f is None: return m.group(0)
            f = f.rstrip('$').replace('"', '”').translate(POLICE); fin = '$' if us.rstrip().endswith('$') else ''
            part = [x for x in re.split(r'(?<=\\[nlp])', f) if x] or ['']
            return m.group(1) + ''.join('\t.string "%s"\n' % (x + (fin if i == len(part)-1 else '')) for i, x in enumerate(part))
        return re.sub(r'^((\w+)::?[^\n]*\n((?:[ \t]*(?:@[^\n]*)?\n)*))((?:[ \t]*\.string[^\n]*\n?)+)', bloc, src, flags=re.M)
    # -- littéraux C
    def officiel(self, table, us):
        r = self.noms[table].get(cle(us)); return r['fr'][0]['name'].replace("'", '’') if r else None
    def c(self, rel, src):
        out = []; pos = 0; b = os.path.basename(rel)
        for a, z, us, mac, ctx in c_literals(src):
            if not re.search('[A-Za-z]{2}', re.sub(r'\{[^}]*\}', '', us)): continue
            if re.search('[à-ÿÀ-ÝœŒ]', us.replace('é', '')) or '«' in us: continue
            champ = re.search(r'\.(\w+)\s*=\s*$', ctx); champ = champ.group(1) if champ else ''; f = None
            n = norm(us)
            if n in self.man: f = self.man[n]
            elif b == 'moves_info.h' and champ == 'name': f = self.officiel('moves', us)
            elif b == 'abilities.h' and champ == 'name': f = self.officiel('abilities', us)
            elif b == 'items.h' and mac == 'ITEM_PLURAL_NAME':
                k = re.findall(r'ITEM_NAME\("([^"]*)"\)', src[max(0, a-700):a]); q = k and (self.man.get(norm(k[-1])) or self.officiel('items', k[-1])); f = self.pluriel(q) if q else None
            elif b == 'items.h' and (mac == 'ITEM_NAME' or champ == 'name'): f = self.officiel('items', us)
            elif rel in self.nt and us in self.nt[rel]: f = self.T(self.nt[rel][us])
            elif b == 'shared_dex_text.h':
                e = re.search(r'g(\w+?)PokedexText\[\] = $', ctx); e = cle(e.group(1)) if e else ''
                while len(e) > 2 and e not in self.esp: e = e[:-1]
                f = self.dex(e) if len(e) > 2 else None
            elif 'species_info' in rel or 'pokedex' in rel:
                if champ == 'speciesName': f = self.officiel('species', us)
                elif champ == 'categoryName':
                    e = self.espece_courante(src, a); r = self.esp.get(cle(e)) if e else None
                    g = r['fr'][0].get('genus') if r else None
                    if g: f = re.sub(r'^Pokémon ', '', g.replace("'", '’')).split('/')[0]
                elif champ == 'description':
                    e = self.espece_courante(src, a); f = self.cherche(us) or (self.dex(cle(e)) if e else None)
            elif b == 'battle_main.c':
                k = re.search(r'\[(TRAINER_CLASS_\w+)\] = \{ $', ctx)
                if k and k.group(1) in self.classe: f = self.conv(self.classe[k.group(1)])
            if f is None: f = self.cherche(us)
            if f is None and b == 'items.h' and champ == 'description': f = self.objet(us, src, a)
            self.note(rel, us, f is not None)
            if f is None: continue
            out.append(src[pos:a]); ind = re.search(r'[ \t]*$', src[:a]).group(0) if '\n' in src[a:z] else ''
            part = [x for x in re.split(r'(?<=\\[nlp])', f.replace('"', '”').translate(POLICE)) if x] or ['']
            out.append(('\n'+(ind or '        ')).join('"%s"' % x for x in part) if '\n' in src[a:z] else '"' + ''.join(part) + '"'); pos = z
        out.append(src[pos:]); r = ''.join(out)
        if b == 'items.h':          # pluriel français explicite partout où « nom + s » serait faux
            def plur(m):
                n = m.group(2); q = self.pluriel(n)
                return m.group(0) if 'pluralName' in m.group(3) or q == n+'s' else f'{m.group(1)}ITEM_NAME("{n}"), .pluralName = ITEM_PLURAL_NAME("{q}"),{m.group(3)}'
            r = re.sub(r'(\.name = )ITEM_NAME\("([^"]*)"\),(\n[^\n]*)', plur, r)
        return r
    def espece_courante(self, src, a):
        m = None
        for m in re.finditer(r'\.speciesName = _\("([^"]*)"\)', src[max(0, a-6000):a]): pass
        return m.group(1) if m else None
    def dresseurs(self, rel, src):
        cur = [None]
        def l(m):
            if m.group(1): cur[0] = m.group(1); return m.group(0)
            f = self.dresseur.get(cur[0]); us = m.group(3)
            if not us.strip() or f is None and not cur[0]: return m.group(0)
            v = None
            if f and cle(self.us_dresseur(cur[0])) == cle(us): v = self.conv(f)
            elif norm(us) in self.man: v = self.man[norm(us)]
            self.note(rel, f'{cur[0]}|{us}', v is not None); return m.group(2) + (v or us)
        return re.sub(r'^=== (\w+) ===$|^(Name: )(.*)$', l, src, flags=re.M)
    def us_dresseur(self, k):
        if not hasattr(self, '_us'):
            opp = open(os.environ.get('PRET', '/home/user/pret')+'/pokeemerald/include/constants/opponents.h').read()
            self._us = {m.group(1): self.tab['trainers'][int(m.group(2))][0] for m in re.finditer(r'#define (TRAINER_\w+)\s+(\d+)', opp) if int(m.group(2)) < len(self.tab['trainers'])}
        return self._us.get(k, '')
    def carte(self, rel, src):
        def l(m):
            us = m.group(2); f = self.man.get(norm(us)) or (self.conv(self.exact[norm(us)]) if norm(us) in self.exact else None)
            if re.search('[à-ÿÀ-Ý]', us): return m.group(0)
            self.note(rel, us, f is not None); return m.group(1) + (f or us) + '"'
        return re.sub(r'("name": ")([^"]*)"', l, src)
    def concerne(self, rel):
        r = rel.lower()
        if 'frlg' in r or 'debug' in r or 'trainer_tower' in r or '/test' in r or r.startswith('test') or 'visualizer' in r: return False
        return (rel.startswith('data/') and rel.endswith(('.inc', '.s'))) or (rel.startswith('src/') and rel.endswith(('.c', '.h', '.party'))) or rel.endswith('region_map_sections.json')
    def traiter(self, rel, src):
        self.stat.pop(rel, None); self.manque.pop(rel, None)
        if rel.startswith('data/'): return self.scripts(rel, src)
        if rel.endswith('.party'): return self.dresseurs(rel, src)
        if rel.endswith('.json'): return self.carte(rel, src)
        return self.c(rel, src)
if __name__ == '__main__':
    G = sys.argv[1]; E = G+'/work/genesis'; I = Injecteur(G); os.chdir(E)
    import subprocess
    for rel in subprocess.run(['git', 'ls-files', '-co', '--exclude-standard'], capture_output=True, text=True).stdout.split('\n'):
        if rel and I.concerne(rel): I.traiter(rel, open(rel, encoding='utf-8').read())
    t = sum(s[0] for s in I.stat.values()); o = sum(s[1] for s in I.stat.values()); print(f'{o} / {t} textes en français ({100*o/t:.1f} %), restent {t-o}')
    for r in sorted(I.manque, key=lambda r: -len(I.manque[r]))[:60]: print(f'{len(I.manque[r]):5} {sum(map(len, I.manque[r])):7} car.  {r}')
    print('Pokédex pris dans la ROM :', getattr(I, 'n_dexrom', 0), '| objets au texte neutre :', len(getattr(I, 'neutres', []))); json.dump(sorted(getattr(I, 'neutres', [])), open(G+'/align/objets_neutres.json', 'w'), ensure_ascii=False)
    print('Pokédex trop longs :', len(getattr(I, 'trop_long', [])), getattr(I, 'trop_long', [])[:20])
    json.dump(I.manque, open(G+'/align/manque.json', 'w'), ensure_ascii=False, indent=0)
