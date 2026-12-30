"""Vérifie en jeu les capacités de terrain utilisées comme outils : sans badge, sans les apprendre."""
import sys, os, json, struct, glob
G = sys.argv[1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jeu import Jeu
W = G+'/work/genesis/'
j = Jeu(G, etat=G+'/work/etats/ep0.ss')
CS = ('CUT', 'FLY', 'SURF', 'STRENGTH', 'FLASH', 'ROCK_SMASH', 'WATERFALL', 'DIVE')
def objet(script, prefixe='MAP_'):
    """premier objet portant ce script, loin de tout Dresseur"""
    for p in sorted(glob.glob(W+'data/maps/*/map.json')):
        d = json.load(open(p)); obs = d.get('object_events') or []
        if not d['id'].startswith(prefixe) or '_Frlg' in p: continue
        for o in obs:
            if o.get('script') != script or any(t.get('trainer_type', 'TRAINER_TYPE_NONE') != 'TRAINER_TYPE_NONE' and abs(t['x']-o['x'])+abs(t['y']-o['y']) < 10 for t in obs): continue
            a = j.abords(d['id'], o['x'], o['y'], {(e['x'], e['y']) for e in obs})
            if a: return d['id'], (o['x'], o['y']), a[0]
def equipe(espece, avec_cs=True, attaque=None):
    j.ordre('vider'); j.ordre('pokemon', espece, 20)
    for n in range(4): j.ordre('attaque', n, attaque if n == 0 and attaque else 'MOVE_GROWL' if n == 0 else 'MOVE_NONE')
    for c in CS: j.ordre('objet', 'ITEM_HM_'+c, 1)
def essai(nom, carte, case, face, controle, appuis=26):
    j.aller(carte, *case); j.run(3, face); j.run(14); j.tap('A', wait=30); j.vue(nom); j.scene(appuis*6); j.run(30); j.vue('→'); r = controle(); print(('OK   ' if r else 'ÉCHEC'), nom, carte, j.pos()); return r
badges = sum(j.drapeau(f'FLAG_BADGE0{n}_GET') for n in range(1, 9)); print('badges', badges)
surf = lambda: bool(j.r8('gPlayerAvatar') & 8)
# cases d'eau : on les cherche dans les données de la carte
def comportements(carte):
    import re
    d = j.donnees(carte); j.sol(carte); l = j._lay[d['layout']]; w, h, b = j.sol(carte); att = []
    for t in (l['primary_tileset'], l['secondary_tileset']):
        n = re.sub(r'(?<!^)(?=[A-Z0-9])', '_', t.replace('gTileset_', '')).lower(); c = [p for p in glob.glob(W+'data/tilesets/*/*/metatile_attributes.bin') if p.split('/')[-2].replace('_', '') == n.replace('_', '')]
        a = open(c[0], 'rb').read(); att.append(struct.unpack(f'<{len(a)//2}H', a))
    f = lambda m: (att[0][m] if m < 512 else att[1][m-512] if m-512 < len(att[1]) else 0) & 0xFF
    return w, h, b, [f(x & 0x3FF) for x in b]
def bord(carte, valeurs, sol=lambda v: v == 0):
    w, h, b, c = comportements(carte); r = []
    for y in range(1, h-1):
        for x in range(1, w-1):
            if sol(c[y*w+x]) and not b[y*w+x] >> 10 & 3 and b[y*w+x] >> 12 == 3:
                for dx, dy, f in ((0, -1, 'UP'), (0, 1, 'DOWN'), (-1, 0, 'LEFT'), (1, 0, 'RIGHT')):
                    if c[(y+dy)*w+x+dx] in valeurs and not b[(y+dy)*w+x+dx] >> 10 & 3: r.append(((x, y), f))
    return r
EAU = {16, 17, 18, 21} # étang, eau profonde intérieure, océan
b = bord('MAP_ROUTE103', EAU); print('rives', len(b)); equipe('SPECIES_MARILL'); essai('Surf', 'MAP_ROUTE103', *b[len(b)//2], surf)
for nom, script, espece in (('Coupe', 'EventScript_CutTree', 'SPECIES_TREECKO'), ('Éclate-Roc', 'EventScript_RockSmash', 'SPECIES_MACHOP')):
    c, o, a = objet(script); equipe(espece, attaque='MOVE_AERIAL_ACE'); essai(nom, c, a[:2], a[2], lambda: o not in j.objets().values()); j.scene(300) # un rocher brisé peut cacher un Pokémon sauvage
c, o, a = objet('EventScript_StrengthBoulder'); equipe('SPECIES_MACHOP'); essai('Force', c, a[:2], a[2], lambda: j.drapeau('FLAG_SYS_USE_STRENGTH'))
equipe('SPECIES_MARILL')
# Cascade et Plongée : on surfe d'abord jusqu'à la bonne case, puis on appuie sur A (ou on lance la capacité depuis l'eau)
def eau_vers(carte, comp):
    """case d'eau au pied d'une cascade (ou d'eau profonde) : (case, direction)"""
    w, h, b, c = comportements(carte)
    for y in range(1, h-1):
        for x in range(1, w-1):
            if comp == 'cascade' and c[y*w+x] in EAU and c[(y-1)*w+x] == 19: return (x, y), 'UP'
            if comp == 'profond' and c[y*w+x] == 18 and all(c[(y+d)*w+x+e] == 18 for d in (-1, 0, 1) for e in (-1, 0, 1)): return (x, y), 'UP'
for nom, carte, comp, bon in (('Cascade', 'MAP_ROUTE119', 'cascade', lambda y0: j.pos()[1] < y0-1), ('Plongée', 'MAP_ROUTE124', 'profond', lambda y0: 'UNDERWATER' in (j.nom_carte() or ''))):
    r = eau_vers(carte, comp)
    if not r: print('introuvable', nom); continue
    (x, y), f = r; essai(nom, carte, (x, y), f, lambda: bon(y)); print('   ', j.nom_carte(), j.pos())
def noir(): return j.r8(j.r32('gSaveBlock1Ptr')+j.const('offsetof(struct SaveBlock1, flashLevel)'))
entree = [(w['x'], w['y']) for w in j.donnees('MAP_GRANITE_CAVE_B1F')['warp_events']][0]
equipe('SPECIES_MAGIKARP'); j.aller('MAP_GRANITE_CAVE_B1F', *entree); n = noir(); print('OK   ' if n else 'ÉCHEC', 'sans Pokémon compatible, la grotte reste sombre :', n); j.vue('sans Flash')
equipe('SPECIES_PIKACHU'); j.aller('MAP_GRANITE_CAVE_B1F', *entree); n = noir(); print('OK   ' if n <= 1 else 'ÉCHEC', 'Flash automatique (1 = éclairé) :', n); j.vue('Flash')
j.planche(G+'/work/outils.png', 6); print('\n'.join(j.fautes(3))); j.close()
