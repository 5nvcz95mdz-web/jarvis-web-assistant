"""Acte II : place dans les cartes de Hoenn les Copistes, Véra, Lavis et les absents. Relançable. usage : acte2.py <G>"""
import sys, json, struct, re, os
G = sys.argv[1]; E = G+'/work/genesis/'; GFX = open(E+'include/constants/event_objects.h').read()
LAY = {l['id']: l for l in json.load(open(E+'data/layouts/layouts.json'))['layouts'] if 'id' in l}
P = [ # carte, x, y, image, regard, script, drapeau, nom local
 ('SlateportCity', 30, 39, 'SAILOR', 'DOWN', 'Anselme'), ('MauvilleCity', 20, 5, 'COOK', 'DOWN', 'Colette'), ('LilycoveCity', 29, 20, 'GENTLEMAN', 'DOWN', 'Theodule'), ('FortreeCity', 20, 11, 'WOMAN_2', 'DOWN', 'Ysoline'),
 ('RusturfTunnel', 19, 15, 'HIKER', 'RIGHT', 'Gaspard'), ('SootopolisCity', 31, 35, 'BEAUTY', 'DOWN', 'Blandine'), ('MossdeepCity', 23, 16, 'MANIAC', 'DOWN', 'Hippolyte'), ('Route104', 17, 42, 'OLD_MAN', 'DOWN', 'Mathurin'),
 ('MeteorFalls_1F_1R', 17, 17, 'GENESIS_COPISTE', 'UP', 'VersionMeteore'), ('AbandonedShip_CaptainsOffice', 5, 2, 'GENESIS_COPISTE', 'UP', 'VersionEpave'), ('GraniteCave_StevensRoom', 5, 6, 'GENESIS_COPISTE', 'UP', 'VersionGranite'), ('PacifidlogTown', 3, 14, 'EXPERT_F', 'DOWN', 'VersionPacifiville'),
 ('Route119_WeatherInstitute_2F', 11, 3, 'SCIENTIST_1', 'UP', 'Institut', 'FLAG_HIDE_WEATHER_INSTITUTE_2F_WORKERS'),
 ('PetalburgCity', 17, 17, 'GENESIS_COPISTE', 'UP', 'Copistes', 'FLAG_CACHE_COPISTES', 'CLEMENTI_COPISTE'), ('PetalburgCity', 19, 18, 'GENESIS_FUSAIN', 'RIGHT', 'Copistes', 'FLAG_CACHE_COPISTES', 'CLEMENTI_FUSAIN'), ('PetalburgCity', 15, 17, 'GENESIS_LAVIS', 'RIGHT', 'Copistes', 'FLAG_CACHE_COPISTES', 'CLEMENTI_LAVIS'),
 ('OldaleTown', 10, 12, 'GENESIS_LAVIS', 'DOWN', 'LavisRosyeres', 'FLAG_CACHE_LAVIS_ROSYERES', 'ROSYERES_LAVIS'), ('Valaurore_Maison1', 3, 6, 'GENESIS_LAVIS', 'UP', 'LavisMaison', 'FLAG_CACHE_LAVIS_MAISON', 'MAISON1_LAVIS')]
P += [(v+'_PokemonCenter_1F', 3 if v == 'SootopolisCity' else 12, 5, 'GENESIS_VERA', 'DOWN', 'VeraCentre', 'FLAG_CACHE_VERA_CENTRE') for v in 'SlateportCity FallarborTown LavaridgeTown PacifidlogTown RustboroCity MossdeepCity PetalburgCity SootopolisCity LilycoveCity MauvilleCity VerdanturfTown OldaleTown FortreeCity DewfordTown'.split()]
cartes = {}
for p in P: cartes.setdefault(p[0], []).append(p)
for n, L in cartes.items():
    f = E+f'data/maps/{n}/map.json'; m = json.load(open(f)); l = LAY[m['layout']]; w = l['width']; b = struct.unpack(f"<{w*l['height']}H", open(E+l['blockdata_filepath'], 'rb').read()[:w*l['height']*2])
    noms = {'Genesis_EventScript_'+p[5] for p in L}; m['object_events'] = [o for o in m['object_events'] if o.get('script') not in noms]
    if n == 'Valaurore_Maison1': m['object_events'][0] = {'local_id': 'LOCALID_MAISON1_HERBORISTE', **{k: v for k, v in m['object_events'][0].items() if k != 'local_id'}}
    for _, x, y, g, sens, script, *r in L:
        v = b[y*w+x]; assert not v >> 10 & 3, (n, x, y, 'mur'); assert re.search(rf'\bOBJ_EVENT_GFX_{g}\b', GFX), g; assert (x, y) not in {(o['x'], o['y']) for o in m['object_events']}, (n, x, y, 'occupé')
        o = {'local_id': 'LOCALID_'+r[1]} if len(r) > 1 else {}
        m['object_events'].append({**o, 'graphics_id': 'OBJ_EVENT_GFX_'+g, 'x': x, 'y': y, 'elevation': v >> 12, 'movement_type': 'MOVEMENT_TYPE_FACE_'+sens, 'movement_range_x': 0, 'movement_range_y': 0, 'trainer_type': 'TRAINER_TYPE_NONE', 'trainer_sight_or_berry_tree_id': '0', 'script': 'Genesis_EventScript_'+script, 'flag': r[0] if r else '0'})
    assert len(m['object_events']) <= 64, n; t = json.dumps(m, ensure_ascii=False, indent=2)+'\n'
    if open(f).read() != t: open(f, 'w').write(t)
print(len(P), 'personnages placés dans', len(cartes), 'cartes')
