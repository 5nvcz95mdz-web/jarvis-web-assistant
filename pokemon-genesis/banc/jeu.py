"""Commandes de haut niveau pour essayer le jeu : nouvelle partie, téléportation, combat, menus…
   from jeu import Jeu ; j = Jeu(G) ; j.nouvelle() ; j.aller('MAP_ROUTE101', 10, 9)"""
import json, re, os, sys
from emu import Emu, sheet
CMD = dict(aller=1, drapeau=2, variable=3, pokemon=4, sauvage=5, heure=6, objet=7, script=8, vider=9, soigner=10)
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
    def vue(self, nom=''): self.vues.append(self.img()); self.noms.append(nom)
    def planche(self, chemin, cols=4, scale=1): sheet(self.vues, chemin, cols, scale, labels=self.noms if any(self.noms) else None); print(len(self.vues), 'vues ->', chemin, '; erreurs mémoire :', self.faults())
