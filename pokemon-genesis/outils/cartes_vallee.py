"""Cartes de la Vallée Genesis dans le jeu : en-têtes, connexions, passages, PNJ, rencontres. Relançable sans dommage. python3 cartes_vallee.py <G>"""
import sys, os, json, struct
G = sys.argv[1]; R = G+'/work/genesis/'; D = R+'data/maps/'
lire = lambda f: json.load(open(R+f)); 
def ecrire(f, d): os.makedirs(os.path.dirname(R+f), exist_ok=True); open(R+f, 'w').write(json.dumps(d, ensure_ascii=False, indent=2)+'\n')
# --- le Grand Pont : 32 x 24 cases de mer entre Valaurore et Poivressel, tablier aux rangées 11 et 12 -----------------
LP, HP = 32, 24; mer = 0x170 | 1 << 12; g = [mer]*(LP*HP)
for x in range(LP): g[11*LP+x] = 0x1AB | 15 << 12; g[12*LP+x] = 0x1B9 | 15 << 12
os.makedirs(R+'data/layouts/Genesis_GrandPont', exist_ok=True); open(R+'data/layouts/Genesis_GrandPont/map.bin', 'wb').write(struct.pack(f'<{len(g)}H', *g)); open(R+'data/layouts/Genesis_GrandPont/border.bin', 'wb').write(struct.pack('<4H', *[mer]*4))
L = lire('data/layouts/layouts.json'); l = next((x for x in L['layouts'] if x.get('id') == 'LAYOUT_GRAND_PONT'), None)
if not l: l = {}; L['layouts'].append(l)
l.update(id='LAYOUT_GRAND_PONT', name='GrandPont_Layout', width=LP, height=HP, primary_tileset='gTileset_General', secondary_tileset='gTileset_Slateport', border_filepath='data/layouts/Genesis_GrandPont/border.bin', blockdata_filepath='data/layouts/Genesis_GrandPont/map.bin', layout_version='emerald'); ecrire('data/layouts/layouts.json', L)
f = R+'data/layouts/genesis_retouches.json'; r = json.load(open(f)); r['data/layouts/SlateportCity/map.bin'] = [[x, y, v | 15 << 12] for y, v in ((27, 0x1AB), (28, 0x1B9)) for x in (0, 1)]; json.dump(r, open(f, 'w'))
# --- noms de lieux sur la carte de la région ---------------------------------------------------------------------
s = lire('src/data/region_map/region_map_sections.json'); S = s['map_sections']
for i, n, x, y, w, h in (('MAPSEC_CRETES_EOLE', "Crêtes d'Éole", 5, 9, 2, 2), ('MAPSEC_VALAURORE', 'Valaurore', 6, 11, 1, 1), ('MAPSEC_COTE_EMBRUNS', 'Côte des Embruns', 5, 12, 2, 2), ('MAPSEC_GRAND_PONT', 'Grand Pont', 7, 11, 1, 1)):
    e = next((q for q in S if q['id'] == i), None)
    if not e: e = {}; S.append(e)
    e.update(id=i, name=n, x=x, y=y, width=w, height=h)
ecrire('src/data/region_map/region_map_sections.json', s)
# --- cartes ----------------------------------------------------------------------------------------------------------
def pnj(gfx, x, y, script, mouv='FACE_DOWN', rx=0, ry=0, drapeau='0', alt=3, id=None, **k):
    d = dict(graphics_id=gfx if gfx.startswith('OBJ') else 'OBJ_EVENT_GFX_'+gfx, x=x, y=y, elevation=alt, movement_type='MOVEMENT_TYPE_'+mouv, movement_range_x=rx, movement_range_y=ry, trainer_type='TRAINER_TYPE_NONE', trainer_sight_or_berry_tree_id='0', script=script, flag=drapeau); d.update(k)
    return ({'local_id': id} if id else {}) | d
ESPECE = lambda n: f'OBJ_EVENT_GFX_SPECIES({n})'
porte = lambda x, y, carte, n=0, alt=0: dict(x=x, y=y, elevation=alt, dest_map='MAP_'+carte, dest_warp_id=str(n))
panneau = lambda x, y, script, sens='ANY': dict(type='sign', x=x, y=y, elevation=0, player_facing_dir='BG_EVENT_PLAYER_FACING_'+sens, script=script)
cache = lambda x, y, objet, drapeau, alt=3: dict(type='hidden_item', x=x, y=y, elevation=alt, item=objet, flag=drapeau)
lien = lambda carte, sens, dec=0: dict(map='MAP_'+carte, offset=dec, direction=sens)
def carte(nom, id, layout, sec, musique, genre, liens=None, objets=(), passages=(), declencheurs=(), panneaux=(), dedans=False, meteo='WEATHER_SUNNY'):
    m = dict(id='MAP_'+id, name=nom, layout=layout, music=musique, region='REGION_HOENN', region_map_section=sec, requires_flash=False, weather='WEATHER_NONE' if dedans else meteo, map_type='MAP_TYPE_INDOOR' if dedans else genre, allow_cycling=not dedans, allow_escaping=False, allow_running=not dedans, show_map_name=not dedans, battle_scene='MAP_BATTLE_SCENE_NORMAL', connections=liens, object_events=list(objets), warp_events=list(passages), coord_events=list(declencheurs), bg_events=list(panneaux)); ecrire(f'data/maps/{nom}/map.json', m); return nom
PASSAGE_EST = [y for y in range(28) if y not in (2, 5, 6, 7, 8)] # colonne 18 de Bourg-en-Vol, cases libres
DORT = 'FLAG_CACHE_VILLAGE_NUIT'
V, C, K = 'Valaurore_EventScript_', 'CoteEmbruns_EventScript_', 'CretesEole_EventScript_'
cartes = [
 carte('CretesEole', 'CRETES_EOLE', 'LAYOUT_CRETES_EOLE', 'MAPSEC_CRETES_EOLE', 'MUS_ROUTE113', 'MAP_TYPE_ROUTE', [lien('OLDALE_TOWN', 'left', 0), lien('ROUTE101', 'left', 20), lien('LITTLEROOT_TOWN', 'left', 40), lien('ROUTE103', 'up', -20), lien('VALAURORE', 'down', 0)],
    [pnj('GENESIS_OREE', 35, 12, K+'Oree', 'FACE_UP', drapeau='FLAG_CACHE_OREE_CRETES', alt=9, id='LOCALID_CRETES_OREE'), pnj(ESPECE('MURKROW'), 37, 6, K+'Cornebre', drapeau='FLAG_CACHE_CORNEBRE', alt=5, id='LOCALID_CRETES_CORNEBRE'),
     pnj('HIKER', 20, 36, K+'Berger', 'LOOK_AROUND'), pnj(ESPECE('ZANGOOSE'), 23, 32, K+'MangriffSeviper', 'FACE_LEFT', alt=5), pnj(ESPECE('SEVIPER'), 24, 32, K+'MangriffSeviper', 'FACE_RIGHT', alt=5), pnj('WOMAN_2', 38, 15, K+'Institutrice', 'FACE_UP', alt=9), pnj('ITEM_BALL', 26, 13, K+'ObjetPierreSoleil', drapeau='FLAG_GENESIS_OBJET_1', alt=7), pnj('ITEM_BALL', 13, 24, K+'ObjetSuperBall', drapeau='FLAG_GENESIS_OBJET_2', alt=5)],
    panneaux=[panneau(17, 36, K+'Panneau')]+[panneau(x, y, K+'PierreDressee') for x, y in ((32, 10), (30, 12), (32, 14), (34, 11), (36, 13), (38, 10), (40, 12), (38, 14))]),
 carte('Valaurore', 'VALAURORE', 'LAYOUT_VALAURORE', 'MAPSEC_VALAURORE', 'MUS_VERDANTURF', 'MAP_TYPE_TOWN', [lien('CRETES_EOLE', 'up', 0), lien('LITTLEROOT_TOWN', 'left', -2), lien('COTE_EMBRUNS', 'down', 0), lien('GRAND_PONT', 'right', -8)],
    [pnj('GENESIS_PHILOMENE', 36, 18, V+'Philomene', 'FACE_LEFT', id='LOCALID_VALAURORE_PHILOMENE'), pnj('OBJ_EVENT_GFX_VAR_0', 39, 12, V+'Rival', 'LOOK_AROUND', drapeau='FLAG_CACHE_RIVAL_VALLEE', id='LOCALID_VALAURORE_RIVAL'), pnj('LITTLE_GIRL', 41, 27, V+'Fillette', 'WANDER_AROUND', 2, 1, drapeau=DORT), pnj('GENESIS_BASILE', 45, 25, V+'Basile', 'LOOK_AROUND', drapeau='FLAG_CACHE_BASILE_CHAMP', id='LOCALID_VALAURORE_BASILE'), pnj('FISHERMAN', 26, 28, V+'Pecheur', 'FACE_LEFT', drapeau=DORT), pnj('MAN_3', 48, 5, V+'GardienPont', 'FACE_LEFT'), pnj('BOY_1', 34, 9, V+'Garcon', 'WANDER_LEFT_AND_RIGHT', 2, 0, drapeau=DORT), pnj('WOMAN_2', 14, 7, V+'Promeneuse', 'WALK_LEFT_AND_RIGHT', 4, 0, drapeau=DORT), pnj('ITEM_BALL', 18, 22, V+'ObjetIlot', drapeau='FLAG_GENESIS_OBJET_3')],
    [porte(32, 5, 'VALAURORE_CENTRE_POKEMON_RDC'), porte(39, 5, 'VALAURORE_BOUTIQUE'), porte(33, 15, 'VALAURORE_MAISON1'), porte(45, 15, 'VALAURORE_MAISON2'), porte(31, 23, 'VALAURORE_MAISON3'), porte(47, 23, 'VALAURORE_MOULIN')],
    panneaux=[panneau(33, 5, 'Common_EventScript_ShowPokemonCenterSign', 'NORTH'), panneau(34, 5, 'Common_EventScript_ShowPokemonCenterSign', 'NORTH'), panneau(40, 5, 'Common_EventScript_ShowPokemartSign', 'NORTH'), panneau(41, 5, 'Common_EventScript_ShowPokemartSign', 'NORTH'), panneau(40, 9, V+'Puits'), panneau(36, 12, V+'PanneauVillage')]+[panneau(x, 18, V+('TableAiguille' if x == 35 else 'Table')) for x in range(30, 36)]),
 carte('CoteEmbruns', 'COTE_EMBRUNS', 'LAYOUT_COTE_EMBRUNS', 'MAPSEC_COTE_EMBRUNS', 'MUS_ROUTE104', 'MAP_TYPE_ROUTE', [lien('VALAURORE', 'up', 0), lien('ROUTE109', 'right', 0), lien('ROUTE108', 'down', 0)],
    [pnj('WOMAN_4', 33, 18, C+'Peintre', 'FACE_DOWN'), pnj('TUBER_M', 28, 23, C+'Baigneur', 'WANDER_AROUND', 2, 1), pnj('ITEM_BALL', 45, 16, C+'ObjetPlage', drapeau='FLAG_GENESIS_OBJET_4')], [porte(41, 13, 'COTE_EMBRUNS_PHARE')], panneaux=[panneau(36, 18, C+'PanneauPhare')]),
 carte('GrandPont', 'GRAND_PONT', 'LAYOUT_GRAND_PONT', 'MAPSEC_GRAND_PONT', 'MUS_ROUTE104', 'MAP_TYPE_OCEAN_ROUTE', [lien('VALAURORE', 'left', 8), lien('SLATEPORT_CITY', 'right', -16)], [pnj('SAILOR', 15, 11, 'GrandPont_EventScript_Marin', 'FACE_DOWN')], panneaux=[panneau(x, 10, 'GrandPont_EventScript_Parapet') for x in (7, 8, 9)])]
sortie = lambda c, n, y, xs=(3, 4): [porte(x, y, c, n) for x in xs]
I = [
 carte('Valaurore_CentrePokemon_RDC', 'VALAURORE_CENTRE_POKEMON_RDC', 'LAYOUT_POKEMON_CENTER_1F', 'MAPSEC_VALAURORE', 'MUS_POKE_CENTER', '', None, [pnj('NURSE', 7, 2, 'Valaurore_CentrePokemon_RDC_EventScript_Infirmiere', id='LOCALID_VALAURORE_INFIRMIERE'), pnj('HIKER', 4, 5, 'Valaurore_CentrePokemon_RDC_EventScript_Visiteur', 'FACE_RIGHT'), pnj('WOMAN_1', 10, 6, 'Valaurore_CentrePokemon_RDC_EventScript_Cliente')], [porte(7, 8, 'VALAURORE', 0, 3), porte(6, 8, 'VALAURORE', 0, 3), porte(1, 6, 'VALAURORE_CENTRE_POKEMON_ETAGE', 0, 4)], panneaux=[panneau(11, 7, 'Valaurore_CentrePokemon_RDC_EventScript_Sacoche')], dedans=True),
 carte('Valaurore_CentrePokemon_Etage', 'VALAURORE_CENTRE_POKEMON_ETAGE', 'LAYOUT_POKEMON_CENTER_2F', 'MAPSEC_VALAURORE', 'MUS_POKE_CENTER', '', None, lire('data/maps/OldaleTown_PokemonCenter_2F/map.json')['object_events'], [porte(1, 6, 'VALAURORE_CENTRE_POKEMON_RDC', 2, 4), porte(5, 1, 'UNION_ROOM', 0, 3), porte(9, 1, 'TRADE_CENTER', 0, 3)], dedans=True),
 carte('Valaurore_Boutique', 'VALAURORE_BOUTIQUE', 'LAYOUT_MART', 'MAPSEC_VALAURORE', 'MUS_POKE_MART', '', None, [pnj('MART_EMPLOYEE', 1, 3, 'Valaurore_Boutique_EventScript_Vendeur', 'FACE_RIGHT'), pnj('MAN_1', 8, 4, 'Valaurore_Boutique_EventScript_Client', 'FACE_UP')], sortie('VALAURORE', 1, 7), dedans=True),
 carte('Valaurore_Maison1', 'VALAURORE_MAISON1', 'LAYOUT_HOUSE1', 'MAPSEC_VALAURORE', 'MUS_VERDANTURF', '', None, [pnj('WOMAN_5', 6, 4, 'Valaurore_Maison1_EventScript_Herboriste', 'WANDER_AROUND', 1, 1)], sortie('VALAURORE', 2, 8), dedans=True),
 carte('Valaurore_Maison2', 'VALAURORE_MAISON2', 'LAYOUT_HOUSE2', 'MAPSEC_VALAURORE', 'MUS_VERDANTURF', '', None, [pnj('EXPERT_M', 4, 5, 'Valaurore_Maison2_EventScript_Conteur', 'FACE_RIGHT')], sortie('VALAURORE', 3, 7), dedans=True),
 carte('Valaurore_Maison3', 'VALAURORE_MAISON3', 'LAYOUT_HOUSE1', 'MAPSEC_VALAURORE', 'MUS_VERDANTURF', '', None, [pnj('POKEFAN_M', 6, 4, 'Valaurore_Maison3_EventScript_Collectionneur')], sortie('VALAURORE', 4, 8), dedans=True),
 carte('Valaurore_Moulin', 'VALAURORE_MOULIN', 'LAYOUT_HOUSE2', 'MAPSEC_VALAURORE', 'MUS_VERDANTURF', '', None, [pnj('GENESIS_BASILE', 8, 3, 'Valaurore_Moulin_EventScript_Basile', 'FACE_UP', drapeau='FLAG_CACHE_BASILE_MOULIN', id='LOCALID_MOULIN_BASILE'), pnj('GENESIS_OREE', 2, 5, 'Valaurore_Moulin_EventScript_Oree', 'LOOK_AROUND', drapeau='FLAG_CACHE_OREE_MOULIN', id='LOCALID_MOULIN_OREE')], sortie('VALAURORE', 5, 7), panneaux=[panneau(3, 1, 'Valaurore_Moulin_EventScript_Photo')]+[panneau(x, y, 'Valaurore_Moulin_EventScript_Table') for y in (4, 5) for x in (5, 6)], dedans=True),
 carte('CoteEmbruns_Phare', 'COTE_EMBRUNS_PHARE', 'LAYOUT_HOUSE2', 'MAPSEC_COTE_EMBRUNS', 'MUS_ROUTE104', '', None, [pnj('EXPERT_M', 5, 3, 'CoteEmbruns_Phare_EventScript_Gardien')], sortie('COTE_EMBRUNS', 0, 7), dedans=True)]
for i in I: # portes de sortie : même case que dans le modèle d'intérieur
    m = lire(f'data/maps/{i}/map.json'); lay = next(x for x in L['layouts'] if x.get('id') == m['layout'])
    if 'CentrePokemon' not in i:
        mod = {'LAYOUT_HOUSE1': 'OldaleTown_House1', 'LAYOUT_HOUSE2': 'OldaleTown_House2', 'LAYOUT_MART': 'OldaleTown_Mart'}[m['layout']]; q = lire(f'data/maps/{mod}/map.json')['warp_events']
        m['warp_events'] = [w | dict(x=o['x'], y=o['y'], elevation=o['elevation']) for w, o in zip(m['warp_events'], q)]; ecrire(f'data/maps/{i}/map.json', m)
g = lire('data/maps/map_groups.json')
for n, c in (('gMapGroup_GenesisVallee', cartes), ('gMapGroup_GenesisValleeInterieurs', I)):
    if n not in g['group_order']: g['group_order'].append(n)
    g[n] = c
ecrire('data/maps/map_groups.json', g)
# --- cartes voisines : connexions, événements déplacés -----------------------------------------------------------
def voisin(nom, *liens):
    m = lire(f'data/maps/{nom}/map.json'); m['connections'] = [c for c in m['connections'] or [] if not any(c['map'] == l['map'] for l in liens)]+list(liens); return m
ecrire('data/maps/Route101/map.json', voisin('Route101', lien('CRETES_EOLE', 'right', -20))); ecrire('data/maps/Route103/map.json', voisin('Route103', lien('CRETES_EOLE', 'down', 20)))
ecrire('data/maps/Route109/map.json', voisin('Route109', lien('COTE_EMBRUNS', 'left', 0))); ecrire('data/maps/Route108/map.json', voisin('Route108', lien('COTE_EMBRUNS', 'up', 0))); ecrire('data/maps/SlateportCity/map.json', voisin('SlateportCity', lien('GRAND_PONT', 'left', 16)))
m = voisin('OldaleTown', lien('CRETES_EOLE', 'right', 0)); w = m['warp_events']; w[1].update(x=6, y=16); w[2].update(x=14, y=16)
for b in m['bg_events']:
    if b['script'] == 'Common_EventScript_ShowPokemonCenterSign': b['x'] = 15 if b['x'] in (7, 15) else 16
ecrire('data/maps/OldaleTown/map.json', m); h = lire('src/data/heal_locations.json'); H = h['heal_locations'] if 'heal_locations' in h else h[next(iter(h))]
for e in H:
    if e['id'] == 'HEAL_LOCATION_OLDALE_TOWN': e.update(x=14, y=17)
if not any(e['id'] == 'HEAL_LOCATION_VALAURORE' for e in H): H.append(dict(id='HEAL_LOCATION_VALAURORE', map='MAP_VALAURORE', x=32, y=6, respawn_map='MAP_VALAURORE_CENTRE_POKEMON_RDC', respawn_npc='LOCALID_VALAURORE_INFIRMIERE'))
ecrire('src/data/heal_locations.json', h)
m = voisin('LittlerootTown', lien('CRETES_EOLE', 'right', -40), lien('VALAURORE', 'right', 2)); E = m['coord_events']; m['coord_events'] = [e for e in E if e['script'] != 'LittlerootTown_EventScript_SansPokemonEst']+[dict(type='trigger', x=18, y=y, elevation=3, var='VAR_LITTLEROOT_TOWN_STATE', var_value=str(v), script='LittlerootTown_EventScript_SansPokemonEst') for v in range(4) for y in PASSAGE_EST]
B = 'LittlerootTown_EventScript_'; m['object_events'] = [e for e in m['object_events'] if e.get('local_id') not in ('LOCALID_BOURG_VERA', 'LOCALID_BOURG_QUEULORIOR')]+[pnj('GENESIS_VERA', 13, 12, B+'Vera', 'FACE_RIGHT', drapeau='FLAG_CACHE_VERA_BOURG', id='LOCALID_BOURG_VERA'), pnj(ESPECE('SMEARGLE'), 14, 12, B+'Vera', 'FACE_RIGHT', drapeau='FLAG_CACHE_VERA_BOURG', id='LOCALID_BOURG_QUEULORIOR')]
for e in m['object_events']:
    if e['script'] == B+'FatMan': e.update(x=13, y=19)
m['bg_events'] = [e for e in m['bg_events'] if e.get('script') != B+'DessinPoussiere']+[panneau(14, 12, B+'DessinPoussiere')]
ecrire('data/maps/LittlerootTown/map.json', m)
# --- scripts inclus ---------------------------------------------------------------------------------------------------
f = R+'data/event_scripts.s'; s = open(f).read()
for n in cartes+I:
    x = f'\t.include "data/maps/{n}/scripts.inc"\n'
    if x not in s: s = s.replace('\t.include "data/scripts/genesis.inc"\n', x+'\t.include "data/scripts/genesis.inc"\n')
    if not os.path.exists(R+f'data/maps/{n}/scripts.inc'): open(R+f'data/maps/{n}/scripts.inc', 'w').write(f'{n}_MapScripts::\n\t.byte 0\n')
open(f, 'w').write(s); print(len(cartes), 'cartes,', len(I), 'intérieurs')
