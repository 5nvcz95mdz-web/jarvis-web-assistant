# Architecture technique

## Source fournie
Pokémon Version Émeraude (France), 16 Mio, code `BPEF`, v1.0, SHA-1 `ca666651374d89ca439007bed54d839eb7bd14d0`, sauvegarde Flash 1 Mbit, horloge RTC, moteur sonore MP2K. L'archive ne contient que la ROM (aucune source). Copie de sécurité en lecture seule : `original/source.zip`.

## Chaîne de fabrication
1. `amorcer.sh` : paquets, sources publiques épinglées, compilation de l'original à l'identique (`make compare`), alignement.
2. `align_fr.py` : compare fonctions et pointeurs entre l'original recompilé et la ROM française → adresse française de 48 053 symboles.
3. `fr_dict.py` : décode les textes (`gen3text.py`) → `align/fr_dict.json` (`by_label`, `by_us`) et `align/fr_tables.json` (espèces, attaques, objets, Dresseurs…).
4. `typo_fr.py` : accents, casse moderne, anciens noms → noms officiels actuels.
5. `construire.py` : `work/genesis` (sources) → injection → `work/build` → `make`.
6. `sauver.sh` : exporte `correctifs/moteur.patch` (fichiers modifiés) et `ajouts/` (fichiers créés), contrôle de publication, commit, push.

## Moteur
- `pokeemerald-expansion` commit `11a7f5518c92964cc3b6151d7b080c2e19b31882`, compilateur `arm-none-eabi-gcc` 13.2.
- Mémoire au départ : ROM 27,1 Mo sur 32 (environ 5 Mo libres), EWRAM 86,6 %, IWRAM 85,4 %.
- Carte : (largeur+15)×(hauteur+14) ≤ 10 240 métatuiles.
- Longueurs maximales : espèce 12, attaque 16, talent 16, objet 20, Dresseur 10, joueur 7, type 8.
- Réglages : `include/config/*.h` (`overworld.h`, `wild_encounter.h`, `general.h`, `caps.h`, `name_box.h`, `dexnav.h`…).
- Jour/nuit : palettes teintées par l'heure ; lampes = objets `OBJ_EVENT_GFX_LIGHT_SPRITE` avec type de lumière ; `.pla` = couleurs éclairées la nuit ; `SWAP_PAL(n)` = palettes de nuit.
- Pokémon visibles : comportement par espèce `.overworldEncounterBehavior`, rencontres manuelles `TRAINER_TYPE_OW_WILD_ENCOUNTER`.

## Banc d'essai (`banc/`)
`runner.c` pilote mGBA sans écran (environ 3 800 images/s). `emu.py` : `Emu(rom, elf)`, `run`, `tap`, `r8/r16/r32/rb`, `w8…`, `save_state/load_state`, `rtc`, `shot`, `faults`, planche `sheet`.

## Voie A et voie B
| | A : GBA natif (choisie) | B : refonte moderne |
|---|---|---|
| Atouts | combat complet déjà testé, jouable partout, 100 % vérifiable ici | vraie haute définition, éclairage libre, sons modernes |
| Limites | 240×160, 16 palettes de 16 couleurs, 32 Mo, 4 plans | tout à recréer (combat, 9 générations, cartes), des mois de travail |
