"""Commandes de haut niveau pour essayer le jeu : nouvelle partie, téléportation, combat, menus…
   from jeu import Jeu ; j = Jeu(G) ; j.nouvelle() ; j.aller('MAP_ROUTE101', 10, 9)"""
import json, re, os, sys
from emu import Emu, sheet
CMD = dict(aller=1, drapeau=2, variable=3, pokemon=4, sauvage=5, heure=6, objet=7, script=8, vider=9, soigner=10, attaque=11, equipe=12)
class Jeu(Emu):
    def __init__(self, G, rom=None, etat=None, **k):
        self.G = G; B = G+'/work/build'; rom = rom or B+'/pokeemerald.gba'
        super().__init__(rom, rom[:-4]+'.elf', **k); self.B = B; self.vues = []; self.noms = []
        self._c = {}; g = json.load(open(G+'/work/genesis/data/maps/map_groups.json')); self.cartes = {}
        for i, n in enumerate(g['group_order']):
            for q, m in enumerate(g[n]):
                p = f'{G}/work/genesis/data/maps/{m}/map.json'
                if os.path.exists(p): self.cartes[re.search(r'"id":\s*"(\w+)"', open(p).read()).group(1)] = (i, q)
        if etat: self.load_state(etat)
    def const(self, nom):
        """valeur d'une constante (espèce, objet, drapeau…) lue dans les en-têtes, par le préprocesseur"""
        if not isinstance(nom, str): return nom
        if nom in self._c: return self._c[nom]
        import subprocess
        src = '#include "global.h"\n#include "constants/species.h"\n#include "constants/items.h"\n#include "constants/flags.h"\n#include "constants/vars.h"\n#include "constants/moves.h"\n#include "constants/opponents.h"\nconst int x = %s;\n' % nom
        r = subprocess.run(['arm-none-eabi-gcc', '-S', '-x', 'c', '-', '-o', '-', '-iquote', 'include', '-I', 'tools/agbcc/include', '-DMODERN=1', '-std=gnu17', '-w', '-mthumb', '-O1', '-mabi=apcs-gnu', '-fno-toplevel-reorder'], cwd=self.B, input=src, capture_output=True, text=True)
        m = re.search(r'^x:\n\s*\.word\s+(-?\d+)', r.stdout, re.M)
        if not m and re.search(r'^x:\n\s*\.(space|zero)', r.stdout, re.M): self._c[nom] = 0; return 0
        if not m: raise KeyError(nom+' '+r.stderr[:300])
        self._c[nom] = int(m.group(1)); return self._c[nom]
    def ordre(self, cmd, *a, attendre=600):
        a = [self.const(x) & 0xFFFFFFFF for x in a]; p = self.addr('gBancCommande')
        for i, v in enumerate(a): self.w32(p+4+4*i, v)
        self.w32(p, CMD[cmd])
        for _ in range(attendre//4):
            self.run(4)
            if self.r32(p) == 0: return self.r32('gBancResultat')
        raise RuntimeError(f'commande {cmd} {a} non exécutée')
    def nouvelle(self):
        self.run(420)
        for _ in range(12):
            self.tap('SELECT', wait=30)
            if self.cb2() in ('CB2_NewGame', 'CB2_Overworld', 'CB2_LoadMap') or self.r32('gSaveBlock1Ptr') and self.carte() != (0, 0): break
        self.libre(3000)
    def sans_recit(self):
        """fait taire les scènes du récit qui peuvent survenir n'importe où (Carnet, vagues, appel du rival)"""
        self.ordre('variable', 'VAR_GENESIS_PROLOGUE', 2); self.ordre('variable', 'VAR_GENESIS_VAGUES', 8); self.ordre('variable', 'VAR_GENESIS_RIVAL_VALLEE', 0)
    def cb2(self):
        a = self.r32(self.addr('gMain')+4) & ~1
        if not hasattr(self, '_inv'): self._inv = {v[0] & ~1: k for k, v in self.sym.items() if v[0] >= 0x8000000}
        return self._inv.get(a, hex(a))
    def carte(self):
        s = self.r32('gSaveBlock1Ptr'); return (self.r8(s+4), self.r8(s+5))
    def pos(self):
        s = self.r32('gSaveBlock1Ptr'); return (self.r16(s), self.r16(s+2))
    def est_libre(self): return self.cb2() == 'CB2_Overworld' and not self.r8('sLockFieldControls') and not self.r8(self.addr('gPaletteFade')+7) & 0x80
    def libre(self, maxi=900, touche=None):
        n = 0
        for i in range(maxi//10):
            if self.est_libre(): n += 1
            else: n = 0
            if n >= 3: return True
            if touche and i % 3 == 0: self.tap(touche, wait=6)
            else: self.run(10)
        return False
    def aller(self, carte, x, y, attendre=400):
        g, n = self.cartes[carte]; self.ordre('aller', g, n, x, y); self.run(40); self.libre(attendre)
    def pas(self, touche, n=1, courir=False):
        for _ in range(n): self.run(16 if not courir else 8, touche+('+B' if courir else '')); 
        self.run(4)
    def parler(self, maxi=80, chaque=0, fin=None):
        """appuie sur A jusqu'à ce que le joueur retrouve la main ; chaque=n : une vue tous les n appuis"""
        n = 0
        for i in range(maxi):
            n = n+1 if self.est_libre() else 0
            if n >= 3 or fin and fin(): return i
            if not self.est_libre(): self.tap('A', wait=18)
            else: self.run(10)
            if chaque and i % chaque == 0: self.vue(f'A{i}')
        return maxi
    def grille(self):
        a = self.addr('gBackupMapLayout'); w, h, p = self.r32(a), self.r32(a+4), self.r32(a+8); d = self.rb(p, w*h*2)
        import struct; return w, h, struct.unpack(f'<{w*h}H', bytes(d))
    def objets(self):
        """personnages présents : {numéro: (x, y, graphisme)}"""
        a = self.addr('gObjectEvents'); t = self.sym['gObjectEvents'][1]//16; o = {}
        for i in range(16):
            b = a+i*t
            if self.r8(b) & 1:
                x, y = self.r16(b+self.OBJ_X), self.r16(b+self.OBJ_X+2); o[self.r8(b+self.OBJ_ID)] = (x-7, y-7)
        return o
    OBJ_X, OBJ_ID = 16, 8
    def nom_carte(self):
        if not hasattr(self, '_nc'): self._nc = {v: k for k, v in self.cartes.items()}
        return self._nc.get(self.carte())
    def donnees(self, nom=None):
        """map.json de la carte (nom en MAP_… ; carte courante par défaut)"""
        if not hasattr(self, '_mj'):
            self._mj = {}
            import glob
            for p in glob.glob(self.G+'/work/genesis/data/maps/*/map.json'):
                m = re.search(r'"id":\s*"(\w+)"', open(p).read(400))
                if m: self._mj[m.group(1)] = p
        return json.load(open(self._mj[nom or self.nom_carte()]))
    def passages(self): return {(w['x'], w['y']) for w in self.donnees().get('warp_events') or []}
    def chemin(self, cible, eviter=(), adjacent=False):
        """plus court trajet à pied jusqu'à une case (ou à côté), selon les collisions et hauteurs réelles de la carte chargée"""
        from collections import deque
        w, h, m = self.grille(); X, Y = self.pos(); obs = {tuple(v) for k, v in self.objets().items() if k != 255}-{(X, Y)} | set(eviter) | self.passages()-{tuple(cible)}; vu = {(X, Y): None}; q = deque([(X, Y)])
        def ok(x, y): return -7 <= x < w-8 and -7 <= y < h-7 and not m[(y+7)*w+x+7] >> 10 & 3 and (x, y) not in obs
        def haut(x, y): return m[(y+7)*w+x+7] >> 12
        while q:
            p = q.popleft()
            if p == tuple(cible) or adjacent and abs(p[0]-cible[0])+abs(p[1]-cible[1]) == 1:
                r = []
                while vu[p]: r.append(vu[p][1]); p = vu[p][0]
                return r[::-1]
            for t, dx, dy in (('UP', 0, -1), ('DOWN', 0, 1), ('LEFT', -1, 0), ('RIGHT', 1, 0)):
                n = (p[0]+dx, p[1]+dy)
                if n in vu or not ok(*n): continue
                a, b = haut(*p), haut(*n)
                if a != b and a not in (0, 15) and b not in (0, 15): continue
                vu[n] = (p, t); q.append(n)
        return None
    def marcher(self, x, y, adjacent=False, essais=6):
        """marche réellement jusqu'à la case (x, y) ; renvoie True si elle est atteinte, False si bloqué ou interrompu"""
        for _ in range(essais):
            c = self.chemin((x, y), adjacent=adjacent)
            if c is None: return False
            carte = self.carte()
            for t in c:
                p = self.pos()
                for k in range(4):
                    self.run(3, t)
                    if self.pos() != p: self.run(14); break
                    self.run(8)
                    if self.pos() != p or not self.est_libre(): self.run(8); break
                if self.carte() != carte or not self.est_libre(): return self.pos() == (x, y)
                if self.pos() == p: break
            else: return True
        return False
    def var(self, nom):
        n = self.const(nom)-0x4000
        if not hasattr(self, '_dv'):
            import subprocess
            self._dv, self._df = (self.const('offsetof(struct SaveBlock1, vars)'), self.const('offsetof(struct SaveBlock1, flags)'))
        return self.r16(self.r32('gSaveBlock1Ptr')+self._dv+2*n)
    def drapeau(self, nom):
        n = self.const(nom)
        if not hasattr(self, '_df'): self.var('VAR_TEMP_0')
        return self.r8(self.r32('gSaveBlock1Ptr')+self._df+n//8) >> (n % 8) & 1
    def sol(self, carte):
        """(largeur, hauteur, blocs) de la carte d'après les sources"""
        import struct
        d = self.donnees(carte)
        if not hasattr(self, '_lay'): self._lay = {l['id']: l for l in json.load(open(self.G+'/work/genesis/data/layouts/layouts.json'))['layouts'] if l.get('id')}
        l = self._lay[d['layout']]; b = open(self.G+'/work/genesis/'+l['blockdata_filepath'], 'rb').read()
        return l['width'], l['height'], struct.unpack(f'<{len(b)//2}H', b)
    def abords(self, carte, x, y, interdits=()):
        """cases praticables voisines de (x, y)"""
        w, h, b = self.sol(carte); r = []
        for dx, dy, face in ((0, 1, 'UP'), (0, -1, 'DOWN'), (-1, 0, 'RIGHT'), (1, 0, 'LEFT')):
            a, c = x+dx, y+dy
            if 0 <= a < w and 0 <= c < h and not b[c*w+a] >> 10 & 3 and (a, c) not in interdits: r.append((a, c, face))
        return r
    def selection_equipe(self, n=2):
        """écran « choisis tes Pokémon » avant un combat à plusieurs : inscrit les n premiers et valide"""
        for k in range(n):
            self.tap('A', wait=24); self.tap('A', wait=24)
            if k < n-1: self.tap('DOWN' if k else 'RIGHT', wait=16)
        self.tap('START', wait=20); self.tap('A', wait=60)
    def scene(self, maxi=400, chaque=0, touche='A', equipe=0):
        """joue une scène jusqu'au retour des commandes : dialogues, déplacements et combats compris
           touche : une touche ou une suite de touches ; equipe=n : inscrit n Pokémon si le jeu le demande"""
        n = 0; prec = None; suite = touche if isinstance(touche, (list, tuple)) else [touche]
        for i in range(maxi):
            n = n+1 if self.est_libre() else 0
            if n >= 4: return i
            c = self.cb2()
            if self.est_libre(): self.run(12)
            elif 'Party' in c and equipe: self.run(40); self.vue('équipe'); self.selection_equipe(equipe); self.vue('inscrits'); equipe = 0
            elif 'Party' in c or 'Bag' in c: self.tap('B', hold=3, wait=30) # écran ouvert par erreur
            else: self.tap(suite[i % len(suite)], hold=3, wait=15)
            if chaque and (i % chaque == 0 or c != prec): self.vue(f'{i} {c[4:16]}')
            prec = c
        return -1
    def declencher(self, carte, script, depuis=None, **k):
        """se place à côté d'un déclencheur de la carte, marche dessus et joue la scène"""
        d = self.donnees(carte); c = [e for e in d['coord_events'] if e.get('script', '').endswith(script)]
        if not c: raise KeyError(script)
        c = c[0]; tous = {(e['x'], e['y']) for e in d['coord_events']}
        for a, b, face in ([(*depuis, None)] if depuis else self.abords(carte, c['x'], c['y'], tous)):
            self.aller(carte, a, b)
            if self.pos() != (a, b): continue
            self.marcher(c['x'], c['y']); self.run(10)
            return self.scene(**k)
        return -2
    def parler_a(self, carte, script, teleport=True, **k):
        """va parler au personnage qui porte ce script et joue la scène"""
        d = self.donnees(carte); i = [n for n, e in enumerate(d['object_events']) if e.get('script', '').endswith(script)]
        if not i: raise KeyError(script)
        o = d['object_events'][i[0]]; essais = [None]
        if teleport: # la position réelle peut différer de celle de la carte : on s'approche, on regarde, puis on se place
            for a, b, _ in self.abords(carte, o['x'], o['y'], {(e['x'], e['y']) for e in d['object_events']}): self.aller(carte, a, b); break
            p = self.objets().get(i[0]+1)
            if p is None: return -3
            essais = self.abords(carte, *p, {tuple(v) for k, v in self.objets().items() if k < 250} | {(w['x'], w['y']) for w in d.get('warp_events') or []})
        for e in essais:
            if e: self.aller(carte, e[0], e[1])
            p = self.objets().get(i[0]+1)
            if p is None: return -3
            if not self.marcher(*p, adjacent=True): continue
            x, y = self.pos(); self.run(3, 'LEFT' if x > p[0] else 'RIGHT' if x < p[0] else 'UP' if y > p[1] else 'DOWN'); self.run(14)
            self.tap('A', wait=20)
            if self.est_libre(): continue
            return self.scene(**k)
        return -2
    def texte(self, a, n=20):
        """chaîne du jeu à l'adresse a, en clair"""
        if not hasattr(self, '_cm'):
            self._cm = {}
            for l in open(self.G+'/work/genesis/charmap.txt', encoding='utf-8'):
                m = re.match(r"'(.|\\')'\s*=\s*([0-9A-F]{2})\s*$", l)
                if m: self._cm.setdefault(int(m.group(2), 16), m.group(1).replace("\\'", "'"))
        r = ''
        for c in self.rb(a, n):
            if c == 0xFF: break
            r += self._cm.get(c, '·')
        return r
    def nom_espece(self, e): return self.texte(self.addr('gSpeciesInfo')+e*self.const('sizeof(struct SpeciesInfo)')+self.const('offsetof(struct SpeciesInfo, speciesName)'), 13)
    def equipe_dresseur(self, dresseur):
        """équipe réellement affrontée, compte tenu des Badges : [(nom, niveau, [attaques])]"""
        import struct
        self.ordre('equipe', dresseur); b = struct.unpack('<48H', self.rb('gBancListe', 96)); r = []
        for i in range(6):
            q = b[8*i:8*i+8]
            if q[0]: r.append((self.nom_espece(q[0]), q[1], q[4:]))
        return r
    def combats_rapides(self, anims=True):
        """style « Défini » (pas de question entre deux Pokémon) ; anims=False coupe les animations d'attaque"""
        a = self.r32('gSaveBlock2Ptr')+21; v = self.r8(a) | 2; self.w8(a, v | 4 if not anims else v)
    def vue(self, nom=''): self.vues.append(self.img()); self.noms.append(nom)
    def planche(self, chemin, cols=4, scale=1): sheet(self.vues, chemin, cols, scale, labels=self.noms if any(self.noms) else None); print(len(self.vues), 'vues ->', chemin, '; erreurs mémoire :', self.faults())
