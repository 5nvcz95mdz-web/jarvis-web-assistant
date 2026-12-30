"""Joue le récit « Le Vœu d'oubli » dans le vrai jeu et vérifie chaque étape : états, drapeaux, textes affichés, demandes au moteur 3D.
   python3 recit.py <G> [étape de départ] [étape de fin] [image] ; un état est gardé avant chaque étape dans work/etats/recit<n>.ss"""
import sys, os, time, struct
G = sys.argv[1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jeu import Jeu
SCENES = ['?', 'CARTON', 'VAGUE', 'CAMERA', 'BANDES', 'LUEUR', 'CARNET', 'NOTE', 'IMAGE']
class Recit(Jeu):
    serie = None; textes = (); demandes = ()
    def menu(self):
        """vrai si un choix attend une réponse"""
        if not hasattr(self, '_tm'): self._tm = {v[0] & ~1 for k, v in self.sym.items() if k in ('Task_HandleScrollingMultichoiceInput', 'Task_HandleMultichoiceInput', 'Task_HandleYesNoInput', 'ListMenuDummyTask')}
        a = self.addr('gTasks'); b = self.rb(a, 16*40)
        return any(b[i*40+4] and struct.unpack_from('<I', b, i*40)[0] & ~1 in self._tm for i in range(16))
    def noter(self):
        """relève les demandes de mise en scène faites depuis la dernière fois"""
        a = self.addr('gGenesis3DScenes'); s = self.r8(a)
        if self.serie is None: self.serie = s
        while self.serie != s:
            self.serie = (self.serie+1) % 256; k = a+4+2*(self.serie % 8); self.demandes.append((SCENES[self.r8(k)], self.r8(k+1)))
    def jouer(self, choix=(), maxi=900, images=True, combat='A'):
        """joue une scène ; choix : réponses successives aux menus ; relève tous les textes affichés"""
        self.textes, self.demandes, choix, n, dernier, arret, avant = [], [], list(choix), 0, None, 0, None
        for i in range(maxi):
            self.noter(); n = n+1 if self.est_libre() else 0
            if n >= 4: return i
            e = (self.r32(self.addr('sGlobalScriptContext')+8), dernier, self.cb2(), self.pos()); arret = arret+1 if e == avant else 0; avant = e
            if arret > (45 if self.cb2() == 'CB2_Overworld' else 400): self.bloque(); return -1
            if n: self.run(12); continue
            if self.cb2() != 'CB2_Overworld': self.tap(combat, hold=3, wait=15); continue
            t = self.texte(self.addr('gStringVar4'), 900).replace('·', ' ')
            if t != dernier and t.strip(): self.textes.append(t); dernier = t; neuf = True
            if self.menu():
                self.run(10); q = choix.pop(0) if choix else 0
                if images: self.vue(f'choix {q}')
                self.tap('DOWN', hold=3, wait=8, times=q); self.tap('A', hold=3, wait=20); continue
            self.run(22)
            if images and dernier and i % 2 == 0: self.vue(f'{i}')
            self.tap('A', hold=3, wait=8)
        return -1
    def bloque(self):
        """dit où le script s'est arrêté"""
        a = self.r32(self.addr('sGlobalScriptContext')+8); print(f'    script arrêté en {self.nom_script(a)}, état {self.r8("sGlobalScriptContextStatus")}, attente {self.nom(self.r32(self.addr("sGlobalScriptContext")+4))}'); del self.vues[:-16]; del self.noms[:-16]
    def nom_script(self, a):
        import bisect
        t = sorted((v[0], k) for k, v in self.sym.items() if v[0] >= 0x8000000); i = bisect.bisect_right(t, (a, '~'))-1; return f'{t[i][1]}+{a-t[i][0]:#x}'
    def dit(self, debut):
        return any(debut in t for t in self.textes)
    def ici(self, qui):
        """position d'un personnage de la carte courante (un voisin peut porter le même numéro)"""
        a = self.addr('gObjectEvents'); t = self.sym['gObjectEvents'][1]//16; g, n = self.carte()
        for i in range(16):
            b = a+i*t
            if self.r8(b) & 1 and self.r8(b+8) == qui and self.r8(b+9) == n and self.r8(b+10) == g: return self.r16(b+16)-7, self.r16(b+18)-7
    def nez_a_nez(self, qui, pres=None, **k):
        """va à pied devant un personnage présent et lui parle ; pres : où aller d'abord s'il est trop loin pour être chargé"""
        for _ in range(5):
            p = self.ici(qui)
            if p is None:
                if not pres or not self.marcher(*pres): return -3
                continue
            if not self.marcher(*p, adjacent=True): self.run(20); continue
            x, y = self.pos(); p = self.ici(qui); self.run(3, 'LEFT' if x > p[0] else 'RIGHT' if x < p[0] else 'UP' if y > p[1] else 'DOWN'); self.run(14); self.tap('A', wait=12)
            if not self.est_libre(): return self.jouer(**k)
        return -2
    def lire(self, x, y, face='UP', **k):
        """se place à pied devant une case à lire"""
        dx, dy = dict(UP=(0, 1), DOWN=(0, -1), LEFT=(1, 0), RIGHT=(-1, 0))[face]
        if not self.marcher(x+dx, y+dy): return -4
        self.run(3, face); self.run(14); self.tap('A', wait=12); return self.jouer(**k)
    def id(self, nom): return self.const_carte(nom)
    def const_carte(self, nom):
        import re
        if not hasattr(self, '_ids'):
            self._ids = {}
            import glob
            for f in glob.glob(self.B+'/include/constants/map_event_ids.h')+glob.glob(self.B+'/**/map_event_ids.h', recursive=True): self._ids.update({m[1]: int(m[2]) for m in re.finditer(r'#define\s+(LOCALID_\w+)\s+(\d+)', open(f).read())})
        return self._ids[nom]
    def suivre(self, *points):
        """marche de point en point ; un point peut changer de carte en sortant par un bord : ('E'|'O'|'N'|'S', pas)"""
        for p in points:
            if isinstance(p[0], str): self.pas(dict(E='RIGHT', O='LEFT', N='UP', S='DOWN')[p[0]], p[1]); self.run(8)
            elif not self.marcher(*p): return p
            if not self.est_libre(): return p
        return True
ET = []
def et(nom):
    def f(g): ET.append((nom, g)); return g
    return f
def vrai(c, quoi):
    if not c: raise AssertionError(quoi)
@et('Départ : maman, Seko, le PokéNav')
def _(j):
    from campagne import debut
    debut(j); vrai(j.drapeau('FLAG_SYS_POKENAV_GET'), 'PokéNav'); vrai(j.drapeau('FLAG_SYS_POKEDEX_GET'), 'Pokédex'); vrai(j.var('VAR_GENESIS_PROLOGUE') == 0, 'prologue')
@et('Prologue : la dame au bord du sentier')
def _(j):
    j.marcher(6, 12) or j.marcher(7, 12); j.run(60, 'DOWN'); j.libre(600); vrai(j.nom_carte() == 'MAP_LITTLEROOT_TOWN', j.nom_carte()); vrai(j.var('VAR_GENESIS_PROLOGUE') == 1, 'elle attend'); j.vue('sortie du labo')
    j.marcher(11, 14); j.vue('au loin'); j.marcher(11, 12); j.run(20); r = j.jouer([1]); vrai(r > 0, f'scène {r}'); vrai(j.var('VAR_GENESIS_PROLOGUE') == 2 and j.var('VAR_GENESIS_VERA') == 1 and j.drapeau('FLAG_GENESIS_CARNET'), 'états')
    vrai(j.var('VAR_GENESIS_QUESTIONS') == 2, f"question {j.var('VAR_GENESIS_QUESTIONS')}"); vrai(j.ici(j.id('LOCALID_BOURG_VERA')) is None, 'elle est partie'); vrai(('CAMERA', 1) in j.demandes and ('NOTE', 1) in j.demandes, j.demandes); print('   ', j.demandes)
@et("Acte I : l'arrivée")
def _(j):
    r = j.lire(14, 12, 'RIGHT'); vrai(r > 0, f'poussière {r}')
    r = j.suivre((18, 10), ('E', 4), (6, 8), (14, 8), (24, 8)); j.run(20); r = j.jouer(); vrai(j.drapeau('FLAG_RECIT_ARRIVEE') and j.var('VAR_GENESIS_ACTE') == 1, f"arrivée {r} {j.pos()} {j.nom_carte()}"); print('   ', j.pos(), j.demandes); vrai(('CARTON', 1) in j.demandes, j.demandes)
@et('Acte I : la nappe')
def _(j):
    r = j.nez_a_nez(j.id('LOCALID_VALAURORE_PHILOMENE'), (38, 14), choix=[1, 0, 0]); vrai(r > 0, f'Philomène {r}'); vrai(j.drapeau('FLAG_RECIT_NAPPE') and j.drapeau('FLAG_RECIT_GARDE_NOM'), 'drapeaux'); vrai(('IMAGE', 1) in j.demandes, j.demandes)
    r = j.lire(35, 18, 'UP') if j.marcher(35, 19) else j.lire(35, 18, 'DOWN'); vrai(r > 0, f'aiguille {r}'); j.nez_a_nez(j.id('LOCALID_VALAURORE_PHILOMENE'))
@et('Acte I : la fille au cerf-volant')
def _(j):
    r = j.suivre((44, 7), (44, 1), ('N', 4), (44, 38), (43, 33), (37, 31), (36, 26), (34, 20)); j.vue('avant'); vrai(r is True, f'chemin {r} {j.nom_carte()} {j.pos()}'); j.suivre((34, 16)); j.run(20); r = j.jouer()
    vrai(j.var('VAR_GENESIS_CERFVOLANT') == 1, f"cerf-volant {j.var('VAR_GENESIS_CERFVOLANT')} {r} {j.pos()}"); j.vue('après')
    r = j.nez_a_nez(j.id('LOCALID_CRETES_OREE')); vrai(r > 0, f'rappel {r}')
@et('Acte I : le Cornèbre')
def _(j):
    j.combats_rapides(anims=False); j.ordre('vider'); j.ordre('pokemon', 'SPECIES_BLAZIKEN', 40)
    r = j.suivre((34, 20), (43, 33), (46, 27), (46, 14), (44, 8), (39, 7)); vrai(r is True, f'chemin {r} {j.pos()}'); j.vue('Cornèbre')
    j.ordre('attaque', 0, 'MOVE_THUNDERBOLT'); j.ordre('attaque', 1, 'MOVE_THUNDERBOLT'); r = j.nez_a_nez(j.id('LOCALID_CRETES_CORNEBRE'), maxi=1500); j.vue('fini'); vrai(j.var('VAR_GENESIS_CERFVOLANT') == 2, f"bobine {j.var('VAR_GENESIS_CERFVOLANT')} {r}")
@et('Acte I : le cerf-volant rendu')
def _(j):
    r = j.suivre((44, 8), (46, 14), (46, 27), (43, 33), (37, 31), (36, 26), (34, 20), (34, 16)); r = j.nez_a_nez(j.id('LOCALID_CRETES_OREE'), choix=[1]); vrai(j.var('VAR_GENESIS_CERFVOLANT') == 3, f'rendu {r}'); vrai(j.nez_a_nez(j.id('LOCALID_CRETES_OREE')) > 0, 'invitation')
@et('Acte I : trois assiettes')
def _(j):
    r = j.suivre((34, 20), (36, 26), (37, 31), (43, 33), (44, 38), ('S', 5)); vrai(j.nom_carte() == 'MAP_VALAURORE', (r, j.nom_carte(), j.pos())); r = j.suivre((44, 7), (47, 25)); j.vue('moulin'); j.run(30, 'UP'); j.libre(300); j.run(30); r = j.jouer([1])
    vrai(j.nom_carte() == 'MAP_VALAURORE_MOULIN', j.nom_carte()); vrai(j.var('VAR_GENESIS_CERFVOLANT') == 4, f"souper {r} {j.var('VAR_GENESIS_CERFVOLANT')}"); vrai(j.drapeau('FLAG_GENESIS_HEURE_FIGEE'), 'heure'); j.vue('après le repas'); print('   ', j.objets(), j.pos())
@et('Acte I : la photo, la berceuse, le rire')
def _(j):
    vrai(j.nez_a_nez(j.id('LOCALID_MOULIN_OREE')) > 0, 'Orée dort'); r = j.lire(3, 1, 'UP'); vrai(j.drapeau('FLAG_RECIT_PHOTO'), f'photo {r}'); r = j.nez_a_nez(j.id('LOCALID_MOULIN_BASILE'), choix=[0, 0]); vrai(j.var('VAR_GENESIS_CERFVOLANT') == 5, f"nuit {r} {j.var('VAR_GENESIS_CERFVOLANT')}")
    vrai(j.drapeau('FLAG_RECIT_BASILE_SAIT') and j.drapeau('FLAG_RECIT_BERCEUSE') and j.drapeau('FLAG_RECIT_RIRE'), 'drapeaux'); j.vue('la nuit'); vrai(j.nez_a_nez(j.id('LOCALID_MOULIN_OREE')) > 0, 'Orée debout'); vrai(j.nez_a_nez(j.id('LOCALID_MOULIN_BASILE')) > 0, 'Basile dort')
@et('Acte I : la lumière du lac')
def _(j):
    j.marcher(4, 6); j.run(40, 'DOWN'); j.libre(400); vrai(j.nom_carte() == 'MAP_VALAURORE', j.nom_carte()); j.vue('dehors'); j.suivre((34, 27), (28, 27)); j.run(20); r = j.jouer(); vrai(j.drapeau('FLAG_RECIT_LAC'), f'lac {r} {j.pos()}'); vrai(('LUEUR', 1) in j.demandes, j.demandes)
    vrai(j.nom_carte() == 'MAP_VALAURORE_MOULIN' and j.var('VAR_GENESIS_CERFVOLANT') == 7, (j.nom_carte(), j.var('VAR_GENESIS_CERFVOLANT'), j.pos())); vrai(not j.drapeau('FLAG_GENESIS_HEURE_FIGEE'), 'heure figée')
@et('Acte I : le rival')
def _(j):
    j.marcher(4, 6); j.run(40, 'DOWN'); j.libre(300); j.run(20); r = j.jouer([0, 0]); vrai(j.var('VAR_GENESIS_CERFVOLANT') == 8, f"rival {r} {j.var('VAR_GENESIS_CERFVOLANT')} {j.pos()}"); vrai(j.drapeau('FLAG_RECIT_SAC_SEKO') and j.var('VAR_GENESIS_RIVAL_VALLEE') == 1, 'états'); j.vue('il repart'); r = j.nez_a_nez(j.id('LOCALID_VALAURORE_RIVAL')); vrai(r > 0, f'reparler {r}')
@et('Vagues et appel du rival')
def _(j):
    j.aller('MAP_ROUTE101', 10, 10)
    for n in range(1, 9):
        j.ordre('drapeau', f'FLAG_BADGE0{n}_GET', 1)
        for _ in range(60):
            if not j.est_libre(): r = j.jouer(); print('   ', n, r, j.demandes, '|', [t[:40] for t in j.textes])
            if j.var('VAR_GENESIS_VAGUES') == n and j.drapeau('FLAG_RECIT_APPEL_RIVAL'): break
            j.pas('LEFT'); j.pas('RIGHT')
        vrai(j.var('VAR_GENESIS_VAGUES') == n, f"vague {n} {j.var('VAR_GENESIS_VAGUES')}")
    vrai(j.drapeau('FLAG_RECIT_APPEL_RIVAL') and j.var('VAR_GENESIS_ACTE') == 2, 'appel')
def tours(j):
    """tout ce qui se lit ou se dit dans la vallée en dehors des scènes : chaque script parle, puis rend la main"""
    P = [('MAP_VALAURORE', s) for s in ('Fillette', 'Pecheur', 'GardienPont', 'Garcon', 'Promeneuse')]+[('MAP_CRETES_EOLE', s) for s in ('Berger', 'Berger', 'MangriffSeviper', 'Institutrice')]+[('MAP_VALAURORE_MAISON2', 'Conteur'), ('MAP_VALAURORE_MAISON2', 'Conteur'), ('MAP_VALAURORE_MAISON1', 'Herboriste'), ('MAP_VALAURORE_MAISON1', 'Herboriste'), ('MAP_VALAURORE_MAISON3', 'Collectionneur'), ('MAP_COTE_EMBRUNS', 'Peintre'), ('MAP_COTE_EMBRUNS', 'Baigneur'), ('MAP_COTE_EMBRUNS_PHARE', 'Gardien'), ('MAP_COTE_EMBRUNS_PHARE', 'Gardien'), ('MAP_GRAND_PONT', 'Marin'), ('MAP_VALAURORE_CENTRE_POKEMON_RDC', 'Visiteur'), ('MAP_VALAURORE_CENTRE_POKEMON_RDC', 'Cliente'), ('MAP_VALAURORE_BOUTIQUE', 'Client'), ('MAP_LITTLEROOT_TOWN', 'FatMan'), ('MAP_LITTLEROOT_TOWN', 'EventScript_Boy'), ('MAP_LITTLEROOT_TOWN', 'EventScript_Twin')]
    L = [('MAP_CRETES_EOLE', 34, 11, 'UP'), ('MAP_VALAURORE', 32, 18, 'DOWN'), ('MAP_VALAURORE', 40, 9, 'UP'), ('MAP_VALAURORE', 36, 12, 'UP'), ('MAP_COTE_EMBRUNS', 36, 18, 'UP'), ('MAP_GRAND_PONT', 8, 10, 'UP'), ('MAP_VALAURORE_MAISON2', 0, 0, None), ('MAP_GRAND_PONT', 8, 10, 'UP'), ('MAP_LITTLEROOT_TOWN', 14, 12, 'RIGHT')]
    rate = []
    for carte, s in P:
        d = j.donnees(carte); n = [i for i, e in enumerate(d['object_events']) if e['script'].endswith(s)][0]; o = d['object_events'][n]
        l, _, blocs = j.sol(carte)
        for a, b, _ in j.abords(carte, o['x'], o['y'], {(e['x'], e['y']) for e in d['object_events']}):
            if blocs[b*l+a] >> 12 == o['elevation'] or carte == 'MAP_GRAND_PONT': j.aller(carte, a, b); break
        else: j.aller(carte, a, b)
        j.textes = []; r = j.nez_a_nez(n+1); j.vue(s[:18])
        if r <= 0 or not j.textes: rate.append((carte, s, r))
        print('   ', s, r, [t.strip()[:50] for t in j.textes[-2:]])
    for carte, x, y, face in L:
        if not face: j.ordre('drapeau', 'FLAG_RECIT_ALPHABET', 1); j.ordre('drapeau', 'FLAG_RECIT_PARAPET', 0); continue
        dx, dy = dict(UP=(0, 1), DOWN=(0, -1), LEFT=(1, 0), RIGHT=(-1, 0))[face]; j.aller(carte, x+dx, y+dy); j.textes = []; r = j.lire(x, y, face); j.vue(f'{carte[4:16]} {x},{y}')
        if r <= 0 or not j.textes: rate.append((carte, x, y, r))
        print('   ', carte, x, y, r, [t.strip()[:50] for t in j.textes[-2:]])
    vrai(not rate, rate)
ET.append(('La vallée, porte à porte', tours))
if __name__ == '__main__':
    d = int(sys.argv[2]) if len(sys.argv) > 2 else 0; fin = int(sys.argv[3]) if len(sys.argv) > 3 else len(ET); im = sys.argv[4] if len(sys.argv) > 4 else G+'/work/recit.png'
    os.makedirs(G+'/work/etats', exist_ok=True); t = time.time(); j = Recit(G)
    # un état n'est valable que pour le jeu compilé qui l'a produit : sinon on rejoue depuis le dernier encore bon
    bon = lambda n: n == 0 or os.path.exists(f'{G}/work/etats/recit{n}.ss') and os.path.getmtime(f'{G}/work/etats/recit{n}.ss') > os.path.getmtime(j.B+'/pokeemerald.gba')
    voulu = d
    while not bon(d): d -= 1
    if d: j.load_state(f'{G}/work/etats/recit{d}.ss')
    for n in range(d, fin):
        nom, f = ET[n]
        if n == voulu: j.vues, j.noms = [], []
        try: f(j); bon = True
        except Exception as e: bon = False; print(f'ÉCHEC {n} {nom} : {type(e).__name__} {e}'); print('    textes :', [x[:70] for x in j.textes][-6:]); print('    demandes :', j.demandes, j.nom_carte(), j.pos(), 'libre', j.est_libre(), j.cb2())
        j.vue('FIN '+nom[:18])
        if not bon: break
        j.save_state(f'{G}/work/etats/recit{n+1}.ss'); print(f'OK  {n} {nom} ({time.time()-t:.0f} s), fautes {j.faults()}', flush=True)
    print('\n'.join(j.fautes(3))); j.planche(im, 8); j.close()
