"""Acte II, joué dans le jeu compilé, à partir du dernier état de recit.py (acte I fini, appel du rival reçu).
usage : recit2.py <G> [groupe…]   groupes : vera copistes cle savoir recits absents1 absents2 ; plusieurs peuvent tourner ensemble"""
import sys, os, time
from recit import Recit, vrai
G = sys.argv[1]; GR = {}
def gr(f): GR[f.__name__] = f; return f
def aller(j, carte, x, y): j.aller(carte, x, y); j.libre(300); j.textes = []; j.demandes = []
def dit(j, debut): vrai(any(debut in t.replace('\n', ' ') for t in j.textes), (debut, [t[:60] for t in j.textes][-5:]))
def essai(j, choix=(), maxi=1500):
    j.run(20); r = j.jouer(list(choix), maxi=maxi); return r
def parle(j, script, choix=(), maxi=1500):
    import json
    n = [c for c in os.listdir(G+'/work/genesis/data/maps') if c.isidentifier() and os.path.exists(f'{G}/work/genesis/data/maps/{c}/map.json') and json.load(open(f'{G}/work/genesis/data/maps/{c}/map.json'))['id'] == j.nom_carte()][0]
    O = json.load(open(f'{G}/work/genesis/data/maps/{n}/map.json'))['object_events']; i = next(k for k, o in enumerate(O) if o['script'].endswith(script)); return j.nez_a_nez(i+1, choix=list(choix), maxi=maxi)
@gr
def vera(j):
    j.ordre('variable', 'VAR_GENESIS_VERA', 1); aller(j, 'MAP_OLDALE_TOWN_POKEMON_CENTER_1F', 7, 7); j.vue('elle est là'); j.marcher(8, 5); r = essai(j, [2]); vrai(j.var('VAR_GENESIS_VERA') == 2, f'rencontre 2 : {r}'); dit(j, 'un trou dans l'); dit(j, 'il a mille ans'); j.vue('partie')
    vrai(j.var('VAR_GENESIS_QUESTIONS') >> 2 & 3 == 3, j.var('VAR_GENESIS_QUESTIONS')); vrai(('NOTE', 15) in j.demandes, j.demandes)
    aller(j, 'MAP_SOOTOPOLIS_CITY_POKEMON_CENTER_1F', 7, 7); j.marcher(6, 5); r = essai(j, [0, 0]); vrai(j.var('VAR_GENESIS_VERA') == 3 and j.drapeau('FLAG_RECIT_VERA_BOUT'), f'rencontre 3 : {r}'); dit(j, 'Garde-le pour moi'); vrai(j.var('VAR_GENESIS_QUESTIONS') >> 4 & 3 == 1, 'question 3')
    aller(j, 'MAP_LAVARIDGE_TOWN_POKEMON_CENTER_1F', 7, 7); j.marcher(9, 5); j.run(40); vrai(not j.textes, 'elle ne revient pas'); j.vue('personne')
@gr
def copistes(j):
    j.combats_rapides(anims=False); j.ordre('vider'); j.ordre('pokemon', 'SPECIES_BLAZIKEN', 90); [j.ordre('attaque', n, 'MOVE_THUNDERBOLT') for n in range(4)]; aller(j, 'MAP_PETALBURG_CITY', 14, 23); j.vue('au loin'); j.marcher(15, 21); r = essai(j, [1], 3000); vrai(j.var('VAR_GENESIS_LAVIS') == 1, f"Copistes {r} {j.pos()} {j.var('VAR_GENESIS_LAVIS')}")
    dit(j, 'CLÉMENTI-VILLE, voilà'); dit(j, 'Personne ne sait'); dit(j, 'Deux cent douze portes'); j.vue('partis'); j.marcher(17, 21); j.marcher(15, 20); j.run(30); vrai(j.est_libre(), 'la scène ne recommence pas')
@gr
def cle(j):
    j.ordre('variable', 'VAR_GENESIS_LAVIS', 1); j.ordre('drapeau', 'FLAG_INDICE_LISON', 0); aller(j, 'MAP_OLDALE_TOWN', 10, 14); j.vue('Rosyères'); r = parle(j, 'LavisRosyeres'); dit(j, 'une serrure, ça n’attend pas'); vrai(j.var('VAR_GENESIS_LAVIS') == 1, r)
    j.ordre('drapeau', 'FLAG_INDICE_LISON', 1); j.save_state(G+'/work/etats/cle.ss'); j.textes = []; r = parle(j, 'LavisRosyeres', [0, 1]); vrai(j.var('VAR_GENESIS_LAVIS') == 2 and j.var('VAR_GENESIS_ABSENTS') & 2, f"refus {r}"); dit(j, 'Verte'); aller(j, 'MAP_VALAURORE_MAISON1', 6, 6); parle(j, 'Herboriste'); dit(j, 'Tu as promis')
    j.load_state(G+'/work/etats/cle.ss'); j.textes = []; r = parle(j, 'LavisRosyeres', [0, 0]); j.libre(600); r = r if j.var('VAR_GENESIS_LAVIS') == 3 else essai(j); vrai(j.nom_carte() == 'MAP_VALAURORE_MAISON1' and j.var('VAR_GENESIS_LAVIS') == 3, (r, j.nom_carte(), j.var('VAR_GENESIS_LAVIS'))); dit(j, 'Essuie tes pieds'); j.vue('chez elle'); j.textes = []; parle(j, 'LavisMaison'); dit(j, 'traits de crayon'); parle(j, 'Herboriste'); dit(j, 'où sont les tasses')
    j.marcher(4, 7); j.run(40, 'DOWN'); j.libre(300); vrai(j.nom_carte() == 'MAP_VALAURORE', (j.nom_carte(), j.pos()))
@gr
def savoir(j):
    aller(j, 'MAP_LITTLEROOT_TOWN_PROFESSOR_BIRCHS_LAB', 6, 7); r = parle(j, 'EventScript_Birch'); vrai(j.drapeau('FLAG_RECIT_SEKO_LU'), f'Seko {r}'); dit(j, 'Quatre printemps'); j.vue('Seko'); j.textes = []; parle(j, 'EventScript_Birch'); vrai(j.textes, 'Seko répond encore')
    aller(j, 'MAP_PETALBURG_CITY_GYM', 4, 109); r = parle(j, 'EventScript_Norman', [1]); vrai(j.drapeau('FLAG_RECIT_CAHIER'), f'Norman {r}'); dit(j, 'Cent douze lignes'); dit(j, 'tous ceux qui gagnent'); j.vue('Norman')
    j.ordre('drapeau', 'FLAG_HIDE_WEATHER_INSTITUTE_2F_WORKERS', 0); j.ordre('drapeau', 'FLAG_HIDE_ROUTE_119_TEAM_AQUA', 1); aller(j, 'MAP_ROUTE119_WEATHER_INSTITUTE_2F', 11, 5); r = parle(j, 'Institut', [0]); vrai(j.drapeau('FLAG_RECIT_INSTITUT'), f'Institut {r}'); dit(j, 'au jour près'); j.vue('Institut')
    aller(j, 'MAP_VALAURORE', 38, 20); j.ordre('variable', 'VAR_GENESIS_ABSENTS', 8); r = parle(j, 'EventScript_Philomene'); dit(j, 'Il en faut huit'); dit(j, 'une assiette'); r = parle(j, 'EventScript_Basile'); vrai(j.drapeau('FLAG_RECIT_BASILE_ALLER'), f'Basile {r}')
@gr
def recits(j):
    for n, (c, x, y, s, mot) in enumerate((('MAP_METEOR_FALLS_1F_1R', 17, 19, 'VersionMeteore', 'La mer a tout noyé'), ('MAP_ABANDONED_SHIP_CAPTAINS_OFFICE', 5, 5, 'VersionEpave', 'La terre a tout brûlé'), ('MAP_GRANITE_CAVE_STEVENS_ROOM', 5, 9, 'VersionGranite', 'deux petites silhouettes'), ('MAP_PACIFIDLOG_TOWN', 3, 15, 'VersionPacifiville', 'la, la, la'))):
        aller(j, c, x, y); j.vue(s); r = parle(j, s); dit(j, mot); vrai(j.drapeau('FLAG_VERSION_TOUTES') == (n == 3), (s, r)); vrai(('NOTE', 14) in j.demandes, (s, j.demandes))
def absents(j, L):
    for c, x, y, s, rang, bon, mot in L:
        aller(j, c, x, y); j.vue(s); r = parle(j, s, [0, (bon+1) % 4]); dit(j, 'Mais ce n’est pas à moi'); vrai(not j.var('VAR_GENESIS_ABSENTS') >> rang & 1, 'mauvais prénom'); r = parle(j, s, [0, bon]); vrai(j.var('VAR_GENESIS_ABSENTS') >> rang & 1, f'{s} {r}'); dit(j, mot); vrai(('NOTE', 13) in j.demandes, j.demandes); j.textes = []; parle(j, s); vrai(j.textes, s+' reparle'); print('   ', s, j.textes[-1][:50].replace('\n', ' '))
@gr
def absents1(j): absents(j, [('MAP_SLATEPORT_CITY', 30, 41, 'Anselme', 3, 1, 'une sœur'), ('MAP_MAUVILLE_CITY', 20, 7, 'Colette', 4, 3, 'tartelette'), ('MAP_LILYCOVE_CITY', 29, 22, 'Theodule', 5, 0, 'recommandés'), ('MAP_FORTREE_CITY', 20, 13, 'Ysoline', 6, 2, 'deux branches')])
@gr
def absents2(j): absents(j, [('MAP_RUSTURF_TUNNEL', 21, 15, 'Gaspard', 7, 3, 'dans la bague'), ('MAP_SOOTOPOLIS_CITY', 31, 36, 'Blandine', 8, 0, 'vaisselle'), ('MAP_MOSSDEEP_CITY', 23, 18, 'Hippolyte', 9, 2, 'bout du fil'), ('MAP_ROUTE104', 17, 44, 'Mathurin', 10, 1, 'Un noyau par personne')])
if __name__ == '__main__':
    L = sys.argv[2:] or list(GR); mal = 0
    for n in L:
        t = time.time(); j = Recit(G); j.load_state(f'{G}/work/etats/recit13.ss'); j.vues, j.noms = [], []
        try: GR[n](j); print(f'OK  {n} ({time.time()-t:.0f} s), fautes {j.faults()}', flush=True)
        except Exception as e: mal = 1; print(f'ÉCHEC {n} : {type(e).__name__} {e}'); print('    textes :', [x[:60] for x in j.textes][-5:], '\n    ', j.demandes, j.nom_carte(), j.pos(), j.est_libre()); j.vue('ÉCHEC')
        j.planche(f'{G}/work/a2_{n}.png', 6); j.close()
    sys.exit(mal)
