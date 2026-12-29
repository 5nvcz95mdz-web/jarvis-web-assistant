"""Vérifie les équipes adaptées : Champions aux trois paliers, Dresseurs d'arène, Dresseurs des routes, Ligue."""
import sys, os
G = sys.argv[1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jeu import Jeu
j = Jeu(G, etat=G+'/work/etats/ep0.ss'); aff = lambda e: ', '.join(f'{n} {l}' for n, l, _ in e)
C = 'ROXANNE BRAWLY WATTSON FLANNERY NORMAN WINONA TATE_AND_LIZA JUAN'.split()
for badges in (0, 2, 4, 7, 8):
    for b in range(8): j.ordre('drapeau', f'FLAG_BADGE0{b+1}_GET', int(b < badges))
    print(f'--- {badges} Badges')
    if badges in (0, 4, 7):
        for c in C: print(f'  {c:14}', aff(j.equipe_dresseur(f'TRAINER_{c}_1')))
    j.aller('MAP_SOOTOPOLIS_CITY_GYM_1F', 8, 24); print('  Dresseurs de l’Arène d’Atalanopolis :', ' | '.join(aff(j.equipe_dresseur('TRAINER_'+t)) for t in ('ANDREA', 'CRISSY', 'BRIANNA')))
    j.aller('MAP_ROUTE101', 10, 12); print('  Dresseurs des routes :', ' | '.join(t+' '+aff(j.equipe_dresseur('TRAINER_'+t)) for t in ('CALVIN_1', 'WINSTON_1', 'GRUNT_MUSEUM_1', 'ISAAC_1', 'ALBERT', 'MAXIE_MAGMA_HIDEOUT')))
print('  Ligue :', ' | '.join(aff(j.equipe_dresseur('TRAINER_'+t)) for t in ('SIDNEY', 'PHOEBE', 'GLACIA', 'DRAKE', 'WALLACE')))
print('  Revanches :', ' | '.join(aff(j.equipe_dresseur('TRAINER_ROXANNE_'+t)) for t in '25')); print('fautes', j.faults()); j.close()
