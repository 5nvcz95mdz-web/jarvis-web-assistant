"""La vie de la vallée : Pokémon sauvages selon le lieu et l'heure, habitants à défier. Relançable. usage : vie_vallee.py <G>"""
import sys, json, re
G = sys.argv[1]; E = G+'/work/genesis/'
# --- rencontres : douze places à terre (20 20 10 10 10 10 5 5 4 4 1 1 %), cinq sur l'eau, dix à la canne (2, 3 puis 5) ------------
# Les prairies le jour ; la nuit, tout ce qui brille. Les Crêtes : le vent. La côte : ceux que la mer ramène.
TERRE = {
 'VALAURORE': {'Morning': 'COMBEE SKWOVET FLABEBE WOOLOO CUTIEFLY LEDYBA CHERUBI SUNKERN TEDDIURSA PICHU RALTS EEVEE',
               'Day': 'SKWOVET WOOLOO CUTIEFLY COMBEE FLABEBE COTTONEE CHERUBI SUNKERN MINCCINO PICHU RALTS EEVEE',
               'Evening': 'WOOLOO SPINARAK HOOTHOOT PUMPKABOO TEDDIURSA SKWOVET LEDYBA COTTONEE MINCCINO RALTS EEVEE EEVEE',
               'Night': 'HOOTHOOT VOLBEAT ILLUMISE MORELULL SPINARAK CLEFFA PUMPKABOO MORELULL CLEFFA RALTS EEVEE EEVEE'},
 'CRETES_EOLE': {'Morning': 'SWABLU MAREEP STARLY ROCKRUFF MUDBRAY NATU MAREEP STARLY NOSEPASS SHINX RIOLU ABSOL',
                 'Day': 'MAREEP SWABLU ROCKRUFF STARLY MUDBRAY SHINX NATU NOSEPASS SHINX TAILLOW RIOLU ABSOL',
                 'Evening': 'DRIFLOON MAREEP ROCKRUFF NATU SWABLU SHINX MURKROW NOSEPASS NATU SHINX RIOLU ABSOL',
                 'Night': 'MURKROW DRIFLOON SHINX ROCKRUFF NATU LUNATONE SOLROCK MURKROW LUNATONE SOLROCK RIOLU ABSOL'},
 'COTE_EMBRUNS': {'Morning': 'WINGULL SHELLOS_EAST KRABBY PYUKUMUKU WIMPOD DUCKLETT WINGULL SHELLOS_EAST CORPHISH SANDYGAST DITTO DITTO',
                  'Day': 'KRABBY WINGULL SHELLOS_EAST DUCKLETT PYUKUMUKU WIMPOD CORPHISH KRABBY SANDYGAST CORPHISH DITTO DITTO',
                  'Evening': 'SANDYGAST KRABBY WINGULL WIMPOD SHELLOS_EAST CORPHISH PYUKUMUKU SANDYGAST CORPHISH DUCKLETT DITTO DITTO',
                  'Night': 'SANDYGAST STARYU KRABBY WIMPOD CORPHISH PYUKUMUKU STARYU SANDYGAST STARYU SHELLOS_EAST DITTO DITTO'}}
EAU = {'VALAURORE': ('MARILL GOLDEEN SURSKIT MARILL STARYU', 'STARYU CHINCHOU STARYU CHINCHOU STARYU'), 'COTE_EMBRUNS': ('TENTACOOL WINGULL MANTYKE BUIZEL WAILMER', 'TENTACOOL FINNEON CHINCHOU STARYU WAILMER'), 'GRAND_PONT': ('BUIZEL WINGULL MANTYKE WAILMER LAPRAS', 'FINNEON TENTACOOL CHINCHOU WAILMER LAPRAS')}
PECHE = {'VALAURORE': 'MAGIKARP GOLDEEN MAGIKARP GOLDEEN BARBOACH GOLDEEN BARBOACH FEEBAS FEEBAS DRATINI', 'COTE_EMBRUNS': 'MAGIKARP TENTACOOL MAGIKARP REMORAID HORSEA HORSEA REMORAID LUVDISC CORSOLA CLAMPERL', 'GRAND_PONT': 'MAGIKARP TENTACOOL FINNEON CARVANHA REMORAID CARVANHA WAILMER HORSEA REMORAID RELICANTH'}
BASE = {'VALAURORE': 4, 'CRETES_EOLE': 7, 'COTE_EMBRUNS': 7, 'GRAND_PONT': 9}
NOM = {'VALAURORE': 'gValaurore', 'CRETES_EOLE': 'gCretesEole', 'COTE_EMBRUNS': 'gCoteEmbruns', 'GRAND_PONT': 'gGrandPont'}
connues = set(re.findall(r'\bSPECIES_(\w+)\b', open(E+'include/constants/species.h').read()))
def mons(t, b, ecart=(0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 2, 2)):
    r = []
    for i, n in enumerate(t.split()): assert n in connues, n; r.append(dict(min_level=b+ecart[i % 12], max_level=b+ecart[i % 12]+2, species='SPECIES_'+n))
    return r
f = E+'src/data/wild_encounters.json'; d = json.load(open(f)); L = d['wild_encounter_groups'][0]['encounters']; L[:] = [e for e in L if not any(e['base_label'].startswith(n) for n in NOM.values())]
for c, nom in NOM.items():
    for h in ('Morning', 'Day', 'Evening', 'Night'):
        e = dict(map='MAP_'+c, base_label=f'{nom}_{h}')
        if c in TERRE: t = TERRE[c][h]; assert len(t.split()) == 12, (c, h); e['land_mons'] = dict(encounter_rate=16, mons=mons(t, BASE[c]))
        if c in EAU: t = EAU[c][h in ('Evening', 'Night')]; assert len(t.split()) == 5; e['water_mons'] = dict(encounter_rate=4, mons=mons(t, BASE[c]+4)); p = PECHE[c]; assert len(p.split()) == 10; e['fishing_mons'] = dict(encounter_rate=30, mons=mons(p, BASE[c]+1, (0, 0, 3, 3, 4, 8, 8, 9, 9, 10)))
        L.append(e)
open(f, 'w').write(json.dumps(d, indent=2)+'\n')
# --- habitants à défier : numéros neufs, équipes ramenées au niveau du joueur par le jeu -----------------------------------------
DRESSEURS = [ # constante, nom, classe, image, genre, équipe
 ('AMBROISE', 'Ambroise', 'Fisherman', 'Fisherman', 'Male', 'Goldeen 9, Marill 9, Staryu 10'), ('SYLVERE', 'Sylvère', 'Hiker', 'Hiker', 'Male', 'Wooloo 10, Rockruff 10, Mareep 11'), ('PETIT_TOM', 'Tom', 'Tuber M', 'Tuber M', 'Male', 'Krabby 9, Shellos East 10'),
 ('YVON', 'Yvon', 'Sailor', 'Sailor', 'Male', 'Buizel 11, Machop 11, Wingull 11'), ('OCTAVE', 'Octave', 'Collector', 'Collector', 'Male', 'Drifloon 11, Swablu 11, Natu 12'), ('JOSSE', 'Josse', 'Expert', 'Expert M', 'Male', 'Volbeat 12, Chinchou 12, Mareep 13'), ('LAVIS', 'Lavis', 'Lass', 'Lass', 'Female', 'Marill 13, Kecleon 13, Roselia 14')]
f = E+'include/constants/opponents.h'; s = open(f).read(); d0, z0 = '// Genesis : gens de la vallée\n', '// Genesis : fin\n'; s = re.sub(re.escape(d0)+'.*?'+re.escape(z0), '', s, flags=re.S)
n0 = int(re.search(r'#define TRAINER_MAY_PLACEHOLDER\s+(\d+)', s)[1])+1; p = s.index('#define TRAINERS_COUNT_EMERALD'); s = s[:p]+d0+''.join(f'#define TRAINER_VALLEE_{c}{" "*(20-len(c))}{n0+i}\n' for i, (c, *_) in enumerate(DRESSEURS))+z0+re.sub(r'(#define TRAINERS_COUNT_EMERALD\s+)\d+', lambda m: m[1]+str(n0+len(DRESSEURS)), s[p:]); assert n0+len(DRESSEURS) <= 864
if open(f).read() != s: open(f, 'w').write(s)
f = E+'src/data/trainers.party'; s = open(f).read(); d1 = '/*Genesis : gens de la vallée*/\n'; s = s.split(d1)[0].rstrip('\n')+'\n\n'+d1
for c, nom, cl, im, ge, eq in DRESSEURS:
    s += f'\n=== TRAINER_VALLEE_{c} ===\nName: {nom}\nClass: {cl}\nPic: {im}\nGender: {ge}\nMusic: {ge}\nDouble Battle: No\nAI: Check Bad Move / Try To Faint / Check Viability\n'
    for m in eq.split(', '): e, n = m.rsplit(' ', 1); s += f'\n{e}\nLevel: {n}\nIVs: 10 HP / 10 Atk / 10 Def / 10 SpA / 10 SpD / 10 Spe\n'
open(f, 'w').write(s); print(len(L), 'tables de rencontres,', len(DRESSEURS), 'habitants à défier')
