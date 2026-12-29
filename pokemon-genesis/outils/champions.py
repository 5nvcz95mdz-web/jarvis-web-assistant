"""Équipes des huit Champions, par palier de Badges (A : 0-2, B : 3-5, C : 6-7).
   python3 champions.py <G> : contrôle les attaques (niveau, CT, tuteurs, œufs) puis réécrit src/data/trainers.party"""
import sys, re, json, glob
G = sys.argv[1]; W = G+'/work/genesis/'
EQUIPES = '''
ROXANNE A
Geodude 12 : Rock Throw, Tackle, Defense Curl, Bulldoze
Roggenrola 13 : Smack Down, Headbutt, Sand Attack, Harden
Nosepass 15 @ Oran Berry : Rock Tomb, Tackle, Thunder Wave, Harden
ROXANNE B
Graveler 27 : Stealth Rock, Rock Blast, Bulldoze, Rollout
Relicanth 28 : Ancient Power, Water Pulse, Yawn, Take Down
Lileep 28 : Giga Drain, Ancient Power, Confuse Ray, Ingrain
Boldore 28 : Power Gem, Iron Defense, Mud Slap, Headbutt
Probopass 30 @ Sitrus Berry : Rock Tomb, Spark, Body Slam, Thunder Wave
ROXANNE C
Golem 43 | Sturdy : Stealth Rock, Earthquake, Rock Blast, Explosion
Aerodactyl 43 : Rock Slide, Crunch, Wing Attack, Tailwind
Cradily 43 @ Leftovers : Giga Drain, Ancient Power, Recover, Confuse Ray
Armaldo 44 : X Scissor, Rock Slide, Aqua Jet, Swords Dance
Tyrantrum 44 : Dragon Claw, Rock Slide, Crunch, Dragon Dance
Probopass 45 @ Sitrus Berry : Power Gem, Earth Power, Discharge, Thunder Wave
BRAWLY A
Machop 12 : Low Kick, Rock Smash, Leer, Focus Energy
Meditite 13 : Confusion, Force Palm, Detect, Swift
Makuhita 15 @ Oran Berry : Arm Thrust, Fake Out, Sand Attack, Bulk Up
BRAWLY B
Machoke 27 : Vital Throw, Low Sweep, Rock Tomb, Bulk Up
Hitmontop 28 : Triple Kick, Quick Attack, Rapid Spin, Counter
Medicham 28 : Force Palm, Psychic, Fire Punch, Detect
Breloom 28 : Mach Punch, Mega Drain, Stun Spore, Headbutt
Hariyama 30 @ Sitrus Berry : Force Palm, Knock Off, Fake Out, Bulk Up
BRAWLY C
Heracross 43 : Megahorn, Close Combat, Rock Slide, Earthquake
Medicham 43 : High Jump Kick, Psychic, Fake Out, Thunder Punch
Toxicroak 43 : Poison Jab, Drain Punch, Sucker Punch, Swords Dance
Breloom 44 : Spore, Mach Punch, Seed Bomb, Swords Dance
Lucario 44 : Close Combat, Meteor Mash, Extreme Speed, Swords Dance
Hariyama 45 @ Sitrus Berry | Thick Fat : Close Combat, Knock Off, Bullet Punch, Bulk Up
WATTSON A
Voltorb 12 : Spark, Swift, Screech, Tackle
Electrike 13 : Shock Wave, Quick Attack, Howl, Leer
Magnemite 15 @ Oran Berry : Shock Wave, Tackle, Supersonic, Thunder Wave
WATTSON B
Electrode 27 : Shock Wave, Light Screen, Swift, Self Destruct
Flaaffy 27 : Shock Wave, Cotton Spore, Power Gem, Confuse Ray
Lanturn 28 : Bubble Beam, Shock Wave, Confuse Ray, Take Down
Manectric 28 : Shock Wave, Bite, Quick Attack, Howl
Magneton 30 @ Sitrus Berry : Shock Wave, Tri Attack, Flash Cannon, Thunder Wave
WATTSON C
Electrode 43 : Thunderbolt, Light Screen, Thunder Wave, Explosion
Lanturn 43 | Volt Absorb : Surf, Thunderbolt, Ice Beam, Confuse Ray
Ampharos 44 : Thunderbolt, Power Gem, Cotton Guard, Confuse Ray
Electivire 44 | Motor Drive : Thunder Punch, Ice Punch, Low Kick, Quick Attack
Manectric 44 | Lightning Rod : Thunderbolt, Overheat, Crunch, Quick Attack
Magnezone 45 @ Air Balloon | Sturdy : Thunderbolt, Flash Cannon, Tri Attack, Thunder Wave
FLANNERY A
Numel 12 : Ember, Mud Slap, Focus Energy, Tackle
Slugma 13 : Ember, Rock Throw, Yawn, Harden
Torkoal 15 @ Oran Berry : Ember, Smog, Rapid Spin, Curse
FLANNERY B
Slugma 27 : Lava Plume, Ancient Power, Yawn, Recover
Ninetales 28 : Will O Wisp, Fire Spin, Confuse Ray, Extrasensory
Houndoom 28 : Fire Fang, Bite, Smog, Howl
Camerupt 28 : Lava Plume, Rock Slide, Take Down, Amnesia
Torkoal 30 @ White Herb : Overheat, Body Slam, Yawn, Protect
FLANNERY C
Ninetales 43 @ Heat Rock | Drought : Flamethrower, Solar Beam, Will O Wisp, Confuse Ray
Camerupt 43 | Solid Rock : Earth Power, Lava Plume, Rock Slide, Yawn
Arcanine 44 | Intimidate : Flare Blitz, Extreme Speed, Crunch, Close Combat
Houndoom 44 : Flamethrower, Foul Play, Solar Beam, Nasty Plot
Chandelure 44 : Shadow Ball, Flamethrower, Solar Beam, Confuse Ray
Torkoal 45 @ White Herb : Overheat, Shell Smash, Solar Beam, Body Slam
NORMAN A
Spinda 12 : Psybeam, Tackle, Copycat, Teeter Dance
Slakoth 13 : Yawn, Encore, Scratch, Slack Off
Zangoose 15 @ Oran Berry : Quick Attack, Fury Cutter, Swords Dance, Scratch
NORMAN B
Vigoroth 27 : Slash, Encore, Facade, Focus Energy
Linoone 28 : Headbutt, Belly Drum, Facade, Sand Attack
Kecleon 28 : Psybeam, Shadow Claw, Fury Swipes, Thief
Zangoose 29 : Crush Claw, Facade, X Scissor, Swords Dance
Slaking 30 @ Sitrus Berry : Facade, Yawn, Counter, Slash
NORMAN C
Swellow 43 @ Flame Orb | Guts : Facade, Brave Bird, Quick Attack, Steel Wing
Exploud 43 : Hyper Voice, Flamethrower, Ice Beam, Crunch
Porygon2 44 @ Eviolite : Tri Attack, Thunderbolt, Ice Beam, Recover
Zangoose 44 @ Toxic Orb | Toxic Boost : Facade, Close Combat, Night Slash, Swords Dance
Snorlax 44 @ Leftovers | Thick Fat : Body Slam, Crunch, Curse, Rest
Slaking 45 @ Sitrus Berry : Facade, Earthquake, Night Slash, Slack Off
WINONA A
Swablu 12 : Peck, Disarming Voice, Sing, Fury Attack
Wingull 13 : Water Gun, Wing Attack, Supersonic, Quick Attack
Tropius 15 @ Oran Berry : Aerial Ace, Razor Leaf, Growth, Gust
WINONA B
Swellow 27 : Aerial Ace, Quick Attack, Double Team, Endeavor
Pelipper 28 : Water Pulse, Aerial Ace, Protect, Supersonic
Skarmory 28 : Steel Wing, Aerial Ace, Spikes, Sand Attack
Tropius 28 : Magical Leaf, Aerial Ace, Sunny Day, Synthesis
Altaria 30 @ Sitrus Berry : Dragon Breath, Aerial Ace, Cotton Guard, Sing
WINONA C
Pelipper 43 @ Damp Rock | Drizzle : Hurricane, Surf, Roost, Tailwind
Skarmory 43 | Sturdy : Spikes, Drill Peck, Steel Wing, Whirlwind
Crobat 44 : Cross Poison, Brave Bird, Confuse Ray, Giga Drain
Noivern 44 : Hurricane, Dragon Pulse, Super Fang, Roost
Swellow 44 @ Life Orb | Scrappy : Boomburst, Air Slash, Hurricane, Quick Attack
Altaria 45 @ Sitrus Berry | Natural Cure : Dragon Pulse, Moonblast, Ice Beam, Cotton Guard
TATE_AND_LIZA A
Baltoy 13 : Psybeam, Mud Slap, Rapid Spin, Rock Tomb
Lunatone 15 : Confusion, Rock Throw, Hypnosis, Harden
Solrock 15 @ Oran Berry : Confusion, Rock Throw, Sunny Day, Harden
TATE_AND_LIZA B
Xatu 27 : Tailwind, Psychic, Night Shade, Confuse Ray
Girafarig 28 : Psybeam, Stomp, Agility, Calm Mind
Lunatone 30 @ Sitrus Berry : Psychic, Rock Tomb, Hypnosis, Calm Mind
Solrock 30 @ Sitrus Berry : Psychic, Rock Slide, Reflect, Sunny Day
TATE_AND_LIZA C
Claydol 43 @ Light Clay | Levitate : Earthquake, Psychic, Reflect, Light Screen
Xatu 43 | Magic Bounce : Tailwind, Psychic, Drill Peck, Confuse Ray
Chimecho 43 @ Leftovers | Levitate : Extrasensory, Yawn, Heal Pulse, Safeguard
Bronzong 44 | Levitate : Earthquake, Gyro Ball, Hypnosis, Extrasensory
Lunatone 45 @ Sitrus Berry | Levitate : Psychic, Ice Beam, Calm Mind, Hypnosis
Solrock 45 @ Sitrus Berry | Levitate : Rock Slide, Psychic, Flamethrower, Earthquake
JUAN A
Luvdisc 12 : Water Gun, Charm, Agility, Tackle
Spheal 13 : Powder Snow, Encore, Water Gun, Defense Curl
Horsea 15 @ Oran Berry : Water Pulse, Twister, Smokescreen, Leer
JUAN B
Luvdisc 27 : Water Pulse, Sweet Kiss, Take Down, Agility
Quagsire 28 : Water Pulse, Mud Shot, Yawn, Amnesia
Lombre 28 : Water Pulse, Mega Drain, Fake Out, Fury Swipes
Starmie 29 : Water Pulse, Psychic, Recover, Swift
Kingdra 30 @ Chesto Berry : Water Pulse, Dragon Breath, Smokescreen, Rest
JUAN C
Politoed 43 @ Damp Rock | Drizzle : Surf, Hypnosis, Ice Beam, Body Slam
Ludicolo 43 | Swift Swim : Giga Drain, Surf, Fake Out, Ice Beam
Whiscash 43 : Earthquake, Waterfall, Dragon Dance, Zen Headbutt
Walrein 44 | Thick Fat : Ice Beam, Surf, Encore, Body Slam
Milotic 44 @ Leftovers : Surf, Ice Beam, Recover, Dragon Pulse
Kingdra 45 @ Mystic Water | Swift Swim : Surf, Dragon Pulse, Ice Beam, Focus Energy
'''
FICHE = {'A': ('Potion / Potion', 'Basic Trainer / Ace Pokemon', 18), 'B': ('Super Potion / Super Potion', 'Basic Trainer / Smart Mon Choices / Ace Pokemon', 25), 'C': ('Hyper Potion / Hyper Potion', 'Basic Trainer / Smart Switching / Ace Pokemon', 31)}
c = lambda s: 'MOVE_'+re.sub(r'[^A-Z0-9]+', '_', s.upper()).strip('_')
# --- attaques possibles par espèce -------------------------------------------------------
sp = ''.join(open(p).read() for p in glob.glob(W+'src/data/pokemon/species_info/*.h')+[W+'src/data/pokemon/species_info.h'])
niv = open(W+'src/data/pokemon/level_up_learnsets/gen_9.h').read() # table retenue par le moteur (P_LVL_UP_LEARNSETS)
app = open(W+'src/data/pokemon/teachable_learnsets.h').read() if glob.glob(W+'src/data/pokemon/teachable_learnsets.h') else open(G+'/work/build/src/data/pokemon/teachable_learnsets.h').read()
oeuf = open(W+'src/data/pokemon/egg_moves.h').read(); connus = set(re.findall(r'\b(MOVE_\w+)', open(W+'include/constants/moves.h').read()))
def table(src, nom): 
    m = re.search(r'\b'+nom+r'\[\]\s*=\s*\{(.*?)\};', src, re.S); return set(re.findall(r'MOVE_\w+', m.group(1))) if m else set()
def possibles(e):
    cle = e.upper().replace(' ', '_'); m = re.search(r'\[SPECIES_'+cle+r'\]\s*=\s*\{(.*?)\n    \},', sp, re.S)
    if not m: return None
    b = m.group(1); r = set(); pre = None
    for ch, src in (('levelUpLearnset', niv), ('teachableLearnset', app), ('eggMoveLearnset', oeuf)):
        t = re.search(r'\.'+ch+r'\s*=\s*(\w+)', b)
        if t: r |= table(src, t.group(1))
    return r
lignees = {}
for m in re.finditer(r'\[SPECIES_(\w+)\]\s*=\s*\{(.*?)\n    \},', sp, re.S):
    for t in re.findall(r'SPECIES_(\w+)', (re.search(r'\.evolutions\s*=\s*EVOLUTION\((.*)', m.group(2)) or [None, ''])[1]): lignees[t] = m.group(1)
if '--voir' in sys.argv:
    for e in sys.argv[sys.argv.index('--voir')+1:]:
        p = possibles(e) or set(); x = e.upper().replace(' ', '_')
        while x in lignees: x = lignees[x]; p = p | (possibles(x) or set())
        print(e, ':', ', '.join(sorted(a[5:].title().replace('_', ' ') for a in p)))
    sys.exit()
equipes = {}; cur = None; ko = 0
for l in EQUIPES.strip().split('\n'):
    if ':' not in l: cur = tuple(l.split()); equipes[cur] = []; continue
    g, att = l.split(' : '); att = [a.strip() for a in att.split(',')]; m = re.match(r'(.+?) (\d+)(?: @ ([^|]+?))?(?: \| (.+))?$', g.strip()); e, n, obj, tal = m.groups()
    p = possibles(e); x = e.upper().replace(' ', '_')
    if p is None: print('espèce inconnue', e); ko += 1; continue
    while x in lignees: x = lignees[x]; p = p | (possibles(x) or set())
    for a in att:
        if c(a) not in connus: print('attaque inconnue', e, a); ko += 1
        elif c(a) not in p: print('attaque impossible', cur, e, a); ko += 1
    equipes[cur].append((e, int(n), obj, tal, att))
if ko: sys.exit(f'{ko} erreurs')
f = W+'src/data/trainers.party'; s = open(f, encoding='utf-8').read()
for (nom, pal), eq in equipes.items():
    num = 'ABC'.index(pal)+1; tete = f'=== TRAINER_{nom}_{num} ==='; i = s.index(tete); k = s.find('\n=== ', i+5); bloc = s[i:k]; objets, ia, iv = FICHE[pal]
    ent = bloc.split('\n\n')[0]; ent = re.sub(r'\nItems:.*', '\nItems: '+objets, ent); ent = re.sub(r'\nAI:.*', '\nAI: '+(ia if nom != 'TATE_AND_LIZA' else ia.replace('Ace Pokemon', 'Double Ace Pokemon') if pal != 'A' else 'Basic Trainer'), ent)
    corps = []
    for e, n, obj, tal, att in eq:
        corps.append(e+(f' @ {obj}' if obj else '')+(f'\nAbility: {tal}' if tal else '')+f'\nLevel: {n}\nIVs: '+' / '.join(f'{iv} {x}' for x in ('HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'))+'\n'+'\n'.join('- '+re.sub(r'^Mud Slap$', 'Mud-Slap', a) for a in att))
    s = s[:i]+ent+'\n\n'+'\n\n'.join(corps)+'\n'+s[k:]
open(f, 'w', encoding='utf-8').write(s); print(len(equipes), 'équipes de Champions écrites')
