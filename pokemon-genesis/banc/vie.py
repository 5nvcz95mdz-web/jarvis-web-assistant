"""La vie de la vallée, dans le vrai jeu : habitants à défier, indices du Carnet, Pokémon sauvages de chaque lieu selon l'heure.
   python3 vie.py <G> defis|sauvages [image.png]   (après campagne.py, qui crée l'état de départ)"""
import sys, os, collections
G, quoi = sys.argv[1:3]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recit import Recit
j = Recit(G); j.load_state(G+'/work/etats/ep0.ss'); rate = []
def calme(): j.sans_recit(); j.ordre('drapeau', 'FLAG_RECIT_ARRIVEE', 1); j.ordre('drapeau', 'FLAG_RECIT_NAPPE', 1); j.ordre('variable', 'VAR_GENESIS_ACTE', 1); j.ordre('variable', 'VAR_GENESIS_CERFVOLANT', 8)
calme(); j.combats_rapides(anims=False)
def comportements(j):
    e = j.r32(j.addr('gMapHeader')); at = [j.r32(j.r32(e+o)+0x10) for o in (0x10, 0x14)]; w, h, m = j.grille()
    return {(x-7, y-7): j.r16(at[c >= 512]+2*(c % 512)) & 255 for y in range(7, h-7) for x in range(7, w-8) for c in [m[y*w+x] & 1023] if not m[y*w+x] >> 10 & 3}
def devant(carte, script):
    d = j.donnees(carte); n = next(i for i, e in enumerate(d['object_events']) if e['script'].endswith(script)); o = d['object_events'][n]; l, _, blocs = j.sol(carte)
    for a, b, _ in j.abords(carte, o['x'], o['y'], {(e['x'], e['y']) for e in d['object_events']}):
        if blocs[b*l+a] >> 12 == o['elevation'] or carte == 'MAP_GRAND_PONT': break
    j.aller(carte, a, b); return n+1
if quoi == 'defis':
    j.ordre('vider'); j.ordre('pokemon', 'SPECIES_BLAZIKEN', 60); j.ordre('attaque', 0, 'MOVE_AERIAL_ACE')
    for carte, s, dr in (('MAP_VALAURORE', 'Pecheur', 'AMBROISE'), ('MAP_CRETES_EOLE', 'Berger', 'SYLVERE'), ('MAP_COTE_EMBRUNS', 'Baigneur', 'PETIT_TOM'), ('MAP_GRAND_PONT', 'Marin', 'YVON'), ('MAP_VALAURORE_MAISON3', 'Collectionneur', 'OCTAVE'), ('MAP_COTE_EMBRUNS_PHARE', 'Gardien', 'JOSSE')):
        n = devant(carte, s); fois = 2 if s in ('Berger', 'Gardien') else 1; j.ordre('attaque', 0, 'MOVE_AERIAL_ACE')
        for _ in range(fois-1): j.nez_a_nez(n)
        r0 = j.nez_a_nez(n, choix=[1]); refus = [t for t in j.textes]; r = j.nez_a_nez(n, choix=[0], maxi=1500); gagne = j.drapeau(f'TRAINER_FLAGS_START+TRAINER_VALLEE_{dr}'); T = [t.strip()[:60] for t in j.textes[-3:]]; j.vue(dr)
        r2 = j.nez_a_nez(n, choix=[1]); ok = gagne and r > 0 and r2 > 0 and len(j.textes) < len(refus)+1; rate += [] if ok else [dr]
        print('OK ' if ok else 'NON', dr, 'refus', r0, 'combat', r, 'ensuite', r2, T, '| équipe', [(a, b) for a, b, *_ in j.equipe_dresseur(f'TRAINER_VALLEE_{dr}')], flush=True); print('   fautes', j.faults())
    j.aller('MAP_VALAURORE_CENTRE_POKEMON_RDC', 11, 8); r = j.lire(11, 7, 'UP'); print('sacoche', r, [t.strip()[:60] for t in j.textes]); rate += [] if r > 0 and j.drapeau('FLAG_INDICE_THEODULE') and ('NOTE', 12) in j.demandes else ['sacoche']
    for carte, s, d in (('MAP_VALAURORE', 'Fillette', 'MATHURIN'), ('MAP_VALAURORE', 'Garcon', 'GASPARD'), ('MAP_VALAURORE', 'Promeneuse', 'YSOLINE'), ('MAP_VALAURORE', 'GardienPont', 'GARANCE'), ('MAP_COTE_EMBRUNS', 'Peintre', 'BLANDINE'), ('MAP_VALAURORE_MAISON1', 'Herboriste', 'LISON')):
        r = j.nez_a_nez(devant(carte, s)); ok = r > 0 and j.drapeau('FLAG_INDICE_'+d); rate += [] if ok else [d]; print('OK ' if ok else 'NON', 'indice', d, r)
    print('indices posés aussi :', [d for d in ('COLETTE', 'HIPPOLYTE') if j.drapeau('FLAG_INDICE_'+d)])
else:
    j.ordre('vider'); j.ordre('pokemon', 'SPECIES_ZIGZAGOON', 50)
    for carte, dep in (('MAP_VALAURORE', (12, 8)), ('MAP_CRETES_EOLE', (17, 37)), ('MAP_COTE_EMBRUNS', (30, 18))):
        j.aller(carte, *dep); C = comportements(j); H = [p for p, b in C.items() if b == 2]; paires = [(p, (p[0]+1, p[1])) for p in H if (p[0]+1, p[1]) in H]
        if not paires: rate.append(carte); print('NON', carte, 'aucune herbe haute'); continue
        for h in (7, 13, 19, 22):
            j.ordre('heure', h, 0); vus = collections.Counter(); niv = set(); p = paires[len(paires)//2][0]; j.aller(carte, *p)
            for _ in range(200):
                j.pas('RIGHT'); j.pas('LEFT')
                if not j.est_libre():
                    for _ in range(80):
                        if j.cb2() == 'BattleMainCB2': break
                        j.run(10)
                    if j.cb2() != 'BattleMainCB2': break
                    T = j.const('sizeof(struct BattlePokemon)'); A = j.addr('gBattleMons')+T
                    for _ in range(60):
                        if j.r8(A+j.const('offsetof(struct BattlePokemon, level)')): break
                        j.run(10)
                    vus[j.nom_espece(j.r16(A))] += 1; niv.add(j.r8(A+j.const('offsetof(struct BattlePokemon, level)')))
                    if sum(vus.values()) == 1 and h in (13, 22): j.run(200); j.vue(f'{carte[4:14]} {h} h')
                    j.aller(carte, *p) if j.est_libre() else j.load_state(G+'/work/etats/ep0.ss'); calme(); j.ordre('vider'); j.ordre('pokemon', 'SPECIES_ZIGZAGOON', 50); j.ordre('heure', h, 0); j.aller(carte, *p); j.run(7*sum(vus.values()))
                    if sum(vus.values()) >= 4: break
            ok = bool(vus); rate += [] if ok else [(carte, h)]; print('OK ' if ok else 'NON', carte, f'{h} h', dict(vus), 'niveaux', sorted(niv), flush=True)
print('\n'.join(j.fautes(4))); print('fautes', j.faults(), '| ratés :', rate); j.planche(sys.argv[3] if len(sys.argv) > 3 else f'{G}/work/vie_{quoi}.png', 6); j.close()
