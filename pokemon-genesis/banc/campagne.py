"""Joue toute l'histoire à la suite et vérifie que chaque épisode déclenche le suivant.
   python3 campagne.py <G> [épisode de départ] ; un état est gardé avant chaque épisode dans work/etats/"""
import sys, os, time
G = sys.argv[1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jeu import Jeu
def debut(j):
    j.run(420)
    for _ in range(12):
        j.tap('SELECT', wait=30)
        if j.cb2() in ('CB2_NewGame', 'CB2_Overworld', 'CB2_LoadMap'): break
    j.run(60); j.scene(); assert j.pos() == (14, 10) or j.pos() == (5, 10), j.pos()
    j.marcher(11, 1); j.run(30); j.scene(); j.marcher(11, 0)
    for _ in range(4): j.run(8, 'UP'); j.run(8)
    j.run(40); j.scene(); j.marcher(7, 14, adjacent=True); x, y = j.pos()
    j.run(3, 'LEFT' if x > 7 else 'RIGHT' if x < 7 else 'DOWN' if y < 14 else 'UP'); j.run(12); j.tap('A', wait=150); j.tap('A', wait=60); j.tap('A', wait=200)
    r = j.scene(600); assert j.var('VAR_BIRCH_LAB_STATE') == 5, (r, j.carte(), j.pos(), j.var('VAR_BIRCH_LAB_STATE'))
def renfort(j):
    j.sans_recit(); j.combats_rapides(anims=False)
    j.ordre('vider'); j.ordre('pokemon', 'SPECIES_RAYQUAZA', 100); j.ordre('pokemon', 'SPECIES_KYOGRE', 100)
    j.ordre('attaque', 0, 'MOVE_HYPER_VOICE'); j.ordre('attaque', 1, 'MOVE_SURF')
    for cs in ('CUT', 'FLY', 'SURF', 'STRENGTH', 'FLASH', 'ROCK_SMASH', 'WATERFALL', 'DIVE'): j.ordre('objet', 'ITEM_HM_'+cs, 1)
    j.ordre('objet', 'ITEM_MAX_REPEL', 50)
E = []
def ep(nom, attendu):
    def f(g): E.append((nom, attendu, g)); return g
    return f
@ep('Bois Clémenti', 'HISTOIRE_VOL')
def _(j): return j.declencher('MAP_PETALBURG_WOODS', 'DevonResearcherLeft', chaque=12)
@ep('Mérouville : le vol', 'HISTOIRE_TUNNEL')
def _(j): return j.declencher('MAP_RUSTBORO_CITY', 'StolenGoodsTrigger0', chaque=12), j.declencher('MAP_RUSTBORO_CITY', 'HelpGetGoodsTrigger0', chaque=12)
@ep('Tunnel Mérazon et Devon', 'HISTOIRE_LIVRAISON')
def _(j): return j.parler_a('MAP_RUSTURF_TUNNEL', 'EventScript_Grunt', chaque=12), j.declencher('MAP_RUSTBORO_CITY', 'ReturnGoodsTrigger0', chaque=12)
@ep('Poivressel : la livraison', 'HISTOIRE_METEORITE')
def _(j): return j.parler_a('MAP_SLATEPORT_CITY_STERNS_SHIPYARD_1F', 'EventScript_Dock', chaque=12), j.parler_a('MAP_SLATEPORT_CITY_OCEANIC_MUSEUM_2F', 'CaptStern', chaque=12)
@ep('Site Météore', 'HISTOIRE_CHIMNEE')
def _(j): return j.declencher('MAP_METEOR_FALLS_1F_1R', 'MagmaStealsMeteoriteScene', chaque=12)
@ep('Mont Chimnée', 'HISTOIRE_INSTITUT')
def _(j): return j.parler_a('MAP_MT_CHIMNEY', 'EventScript_Maxie', chaque=12)
@ep('Centre Météo', 'HISTOIRE_MEMORIA')
def _(j): return j.parler_a('MAP_ROUTE119_WEATHER_INSTITUTE_2F', 'EventScript_Shelly', chaque=12)
@ep('Mont Mémoria', 'HISTOIRE_MAGMA')
def _(j): return j.declencher('MAP_MT_PYRE_SUMMIT', 'TeamAquaTrigger0', chaque=12)
@ep('Planque Magma', 'HISTOIRE_SOUS_MARIN')
def _(j): return j.declencher('MAP_JAGGED_PASS', 'OpenMagmaHideout', chaque=12), j.parler_a('MAP_MAGMA_HIDEOUT_4F', 'EventScript_Maxie', chaque=12)
@ep('Port de Poivressel', 'HISTOIRE_AQUA')
def _(j):
    j.aller('MAP_SLATEPORT_CITY', 20, 15, attendre=60); j.scene(); r = j.parler_a('MAP_SLATEPORT_CITY', 'EventScript_CaptStern', chaque=12); return r, j.declencher('MAP_SLATEPORT_CITY_HARBOR', 'AquaEscapeTrigger0', chaque=12)
@ep('Planque Aqua', 'HISTOIRE_ESPACE')
def _(j): return j.parler_a('MAP_AQUA_HIDEOUT_B2F', 'EventScript_Matt', chaque=12)
@ep("Centre Spatial d'Algatia", 'HISTOIRE_ABYSSES')
def _(j):
    r = [j.declencher('MAP_MOSSDEEP_CITY', 'TeamMagmaEnterSpaceCenter', chaque=12)]
    j.aller('MAP_MOSSDEEP_CITY_SPACE_CENTER_2F', 13, 2, attendre=60); r.append(j.scene(700, chaque=12))
    r.append(j.parler_a('MAP_MOSSDEEP_CITY_SPACE_CENTER_2F', 'EventScript_Steven', chaque=12)); r.append(j.parler_a('MAP_MOSSDEEP_CITY_SPACE_CENTER_2F', 'EventScript_Steven', teleport=False, chaque=12, equipe=2, maxi=700))
    j.aller('MAP_MOSSDEEP_CITY_STEVENS_HOUSE', 3, 6, attendre=60); r.append(j.scene(chaque=12)); return r
@ep('Caverne Fondmer', 'HISTOIRE_CIEUX')
def _(j): return j.declencher('MAP_SEAFLOOR_CAVERN_ROOM9', 'ArchieAwakenKyogre', chaque=12, maxi=900)
@ep('Atalanopolis et Pilier Céleste', 'HISTOIRE_LIGUE')
def _(j):
    j.aller('MAP_SOOTOPOLIS_CITY', 43, 32, attendre=60); r = [j.scene(900, chaque=20)]
    r.append(j.parler_a('MAP_SOOTOPOLIS_CITY', 'EventScript_Steven', chaque=12)); r.append(j.parler_a('MAP_CAVE_OF_ORIGIN_B1F', 'EventScript_Wallace', chaque=12, touche=['DOWN', 'DOWN', 'A']))
    j.aller('MAP_SKY_PILLAR_OUTSIDE', 14, 9, attendre=60); r.append(j.scene(chaque=12)); r.append(j.declencher('MAP_SKY_PILLAR_TOP', 'AwakenRayquaza', chaque=12))
    j.aller('MAP_SOOTOPOLIS_CITY', 43, 32, attendre=60); r.append(j.scene(900, chaque=20)); r += [j.parler_a('MAP_SOOTOPOLIS_CITY', 'EventScript_Maxie', chaque=12), j.parler_a('MAP_SOOTOPOLIS_CITY', 'EventScript_Archie', chaque=12)]; return r
def ligue(j):
    """la Ligue ne s'ouvre qu'avec huit Badges ET la crise terminée"""
    r = []
    for badges, histoire in ((0, 'HISTOIRE_LIGUE'), (5, 'HISTOIRE_LIGUE'), (8, 'HISTOIRE_ESPACE'), (8, 'HISTOIRE_LIGUE')):
        for b in range(8): j.ordre('drapeau', f'FLAG_BADGE0{b+1}_GET', int(b < badges))
        j.ordre('drapeau', 'FLAG_ENTERED_ELITE_FOUR', 0); j.ordre('variable', 'VAR_GENESIS_HISTOIRE', histoire)
        n = j.parler_a('MAP_EVER_GRANDE_CITY_POKEMON_LEAGUE_1F', 'EventScript_DoorGuard', chaque=5); r.append((badges, histoire, 'ouverte' if j.drapeau('FLAG_ENTERED_ELITE_FOUR') else 'fermée', n))
    return r
if __name__ == '__main__':
    d = int(sys.argv[2]) if len(sys.argv) > 2 else 0; fin = int(sys.argv[3]) if len(sys.argv) > 3 else len(E)
    os.makedirs(G+'/work/etats', exist_ok=True); t = time.time(); j = Jeu(G)
    if d: j.load_state(f'{G}/work/etats/ep{d}.ss')
    else: debut(j); renfort(j); j.save_state(G+'/work/etats/ep0.ss'); print(f'début joué, {time.time()-t:.0f} s')
    ok = 0
    for n in range(d, fin):
        nom, attendu, f = E[n]; j.ordre('soigner'); r = f(j); j.libre(600); h = j.var('VAR_GENESIS_HISTOIRE'); bon = h == j.const(attendu); ok += bon
        print(f'{"OK " if bon else "ÉCHEC"} {n} {nom} : appuis {r}, histoire {h}/{j.const(attendu)}, {j.nom_carte()} {j.pos()}, fautes {j.faults()}', flush=True); j.vue('FIN '+nom)
        if not bon: break
        j.save_state(f'{G}/work/etats/ep{n+1}.ss')
    if d+ok == len(E): print('Ligue :', ligue(j))
    print(f'{ok} épisodes, {time.time()-t:.0f} s'); print('\n'.join(j.fautes(3))); j.planche(G+'/work/campagne.png', 10); j.close()
