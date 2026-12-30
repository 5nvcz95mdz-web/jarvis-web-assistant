#ifndef GUARD_CONSTANTS_GENESIS_H
#define GUARD_CONSTANTS_GENESIS_H

// ---------------------------------------------------------------------------
// Pokémon Genesis : drapeaux et variables propres au projet.
// Tous sont pris parmi ceux que l'Émeraude n'utilise pas.
// ---------------------------------------------------------------------------

// Système (0x020 - 0x02F)
#define FLAG_GENESIS_SANS_SUIVEUR           0x20  // le premier Pokémon reste dans sa Ball
#define FLAG_GENESIS_HEURE_FIGEE            0x21  // le temps ne s'écoule plus (scènes)
#define FLAG_GENESIS_VOL_CARTE              0x22  // Vol depuis la carte (bouton R)
#define FLAG_GENESIS_NAVIDEX                0x23  // le Navidex apparaît dans le menu
#define FLAG_GENESIS_NAVIDEX_RECHERCHE      0x24
#define FLAG_GENESIS_NAVIDEX_DETECTEUR      0x25
#define FLAG_GENESIS_MULTI_EXP              0x26  // Multi Exp actif pour toute l'équipe
#define FLAG_GENESIS_CARNET                 0x27  // le carnet de quêtes apparaît dans le menu

// Objets à ramasser et cadeaux de la Vallée Genesis (0x028 - 0x04F)
#define FLAG_GENESIS_OBJET_1                   0x28
#define FLAG_GENESIS_OBJET_2                   0x29
#define FLAG_GENESIS_OBJET_3                   0x2a
#define FLAG_GENESIS_OBJET_4                   0x2b
#define FLAG_GENESIS_OBJET_5                   0x2c
#define FLAG_GENESIS_OBJET_6                   0x2d
#define FLAG_GENESIS_OBJET_7                   0x2e
#define FLAG_GENESIS_OBJET_8                   0x2f
#define FLAG_GENESIS_OBJET_9                   0x30
#define FLAG_GENESIS_OBJET_10                  0x31
#define FLAG_GENESIS_OBJET_11                  0x32
#define FLAG_GENESIS_OBJET_12                  0x33
#define FLAG_GENESIS_OBJET_13                  0x34
#define FLAG_GENESIS_OBJET_14                  0x35
#define FLAG_GENESIS_OBJET_15                  0x36
#define FLAG_GENESIS_OBJET_16                  0x37
#define FLAG_GENESIS_CADEAU_HERBORISTE      0x38

// Variables
#define VAR_GENESIS_NAVIDEX_ESPECE          0x404E
#define VAR_GENESIS_NAVIDEX_PAS             0x4083
#define VAR_GENESIS_DERNIER_REPOUSSE        0x408B

// Fil de l'histoire : un seul compteur, indépendant de l'exploration et de l'ordre des Arènes
#define VAR_GENESIS_HISTOIRE      0x40F7

#define HISTOIRE_DEPART           0
#define HISTOIRE_BOIS             1  // Bois Clémenti : le chercheur de Devon
#define HISTOIRE_VOL              2  // Mérouville : le colis volé
#define HISTOIRE_TUNNEL           3  // Tunnel Mérazon : Pico
#define HISTOIRE_LIVRAISON        4  // Poivressel : livrer le colis
#define HISTOIRE_METEORITE        5  // Site Météore
#define HISTOIRE_CHIMNEE          6  // Mont Chimnée
#define HISTOIRE_INSTITUT         7  // Centre Météo
#define HISTOIRE_MEMORIA          8  // Mont Mémoria
#define HISTOIRE_MAGMA            9  // Planque Magma
#define HISTOIRE_SOUS_MARIN       10 // Port de Poivressel
#define HISTOIRE_AQUA             11 // Planque Aqua
#define HISTOIRE_ESPACE           12 // Centre Spatial d'Algatia
#define HISTOIRE_ABYSSES          13 // Caverne Fondmer
#define HISTOIRE_CIEUX            14 // Atalanopolis et Pilier Céleste
#define HISTOIRE_LIGUE            15 // la voie est libre pour la Ligue
#define HISTOIRE_MAITRE           16

// ---------------------------------------------------------------------------
// Le récit : « Le Vœu d'oubli » (pokemon-genesis/narration). Indépendant des 14 épisodes ci-dessus ;
// il compte les Badges sans jamais regarder lesquels.
// ---------------------------------------------------------------------------
#define VAR_GENESIS_VALLEE        0x40DC  // jour où la vallée a été découverte (réservé)
#define VAR_GENESIS_PROLOGUE      0x40E5  // 0 rien, 1 Véra attend au bord du sentier, 2 Carnet reçu
#define VAR_GENESIS_ACTE          0x40F8  // 0 prologue, 1 à 5, 6 épilogue
#define VAR_GENESIS_VAGUES        0x40F9  // vagues d'oubli déjà vues (rattrape le nombre de Badges)
#define VAR_GENESIS_RIVAL_VALLEE  0x40FA  // 0 jamais venu, sinon 1 + Badges du joueur ce jour-là
#define VAR_GENESIS_VERA          0x40FB  // rencontres avec Véra
#define VAR_GENESIS_QUESTIONS     0x40FC  // question posée à chaque rencontre : 2 bits par rencontre
#define VAR_GENESIS_CERFVOLANT    0x40FD
#define VAR_GENESIS_ABSENTS       0x40FE  // absents reconnus : 1 bit par personne
#define VAR_GENESIS_LAVIS         0x40FF  // 0 inconnue, 1 rencontrée, 2 refus respecté, 3 rentrée chez elle

#define PROLOGUE_RIEN             0
#define PROLOGUE_VERA_ATTEND      1
#define PROLOGUE_FINI             2

#define CERFVOLANT_RIEN           0  // Orée tient le fil, au sommet des Crêtes
#define CERFVOLANT_VOLE           1  // un Cornèbre a pris la bobine
#define CERFVOLANT_REPRIS         2  // le joueur tient le fil
#define CERFVOLANT_RENDU          3  // Orée a dit son prénom, invitation à souper
#define CERFVOLANT_SOUPER         4  // la soirée au moulin, jusqu'à la berceuse
#define CERFVOLANT_NUIT           5  // le rire du grenier, la lumière du lac
#define CERFVOLANT_REVEIL         6  // le joueur se réveille au moulin
#define CERFVOLANT_MATIN          7  // le rival va arriver
#define CERFVOLANT_FINI           8

// Scènes vues, choix (0x264 - 0x27F)
#define FLAG_RECIT_ARRIVEE        0x264
#define FLAG_RECIT_NAPPE          0x265
#define FLAG_RECIT_GARDE_NOM      0x266  // le joueur a répondu « Je garde le tien »
#define FLAG_RECIT_PHOTO          0x267
#define FLAG_RECIT_LAC            0x268  // la lueur sous l'eau
#define FLAG_RECIT_BASILE_SAIT    0x269  // on lui a parlé de la femme au manteau brun
#define FLAG_RECIT_BASILE_TU      0x26A  // on s'est tu
#define FLAG_RECIT_SAC_SEKO       0x26B
#define FLAG_RECIT_ALPHABET       0x26C
#define FLAG_RECIT_PARAPET        0x26D
#define FLAG_RECIT_APPEL_RIVAL    0x26E
#define FLAG_RECIT_VISITEUR       0x26F
#define FLAG_RECIT_MANGRIFF       0x270
#define FLAG_RECIT_LAMPE          0x271
#define FLAG_RECIT_RIRE           0x272
#define FLAG_RECIT_POTEAU         0x273
#define FLAG_RECIT_BERCEUSE       0x274
#define FLAG_RECIT_PIERRES        0x275
#define FLAG_RECIT_MAMAN          0x276
#define FLAG_RECIT_COURRIER       0x277
#define FLAG_RECIT_GARDIEN_PHARE  0x278
#define FLAG_RECIT_CORNEBRE_PRIS  0x279  // capturé plutôt que chassé

// Ce que l'on sait des absents, un par un : le Carnet en garde l'indice (0x290 - 0x299)
// Acte II : ce que l'on a compris
#define FLAG_RECIT_SEKO_LU        0x27A  // le Prof. Seko a reconnu son écriture
#define FLAG_RECIT_CAHIER         0x27B  // le cahier de Norman
#define FLAG_RECIT_INSTITUT       0x27C  // les cadrans tournés vers Éternara
#define FLAG_RECIT_VERA_BOUT      0x27D  // « J'irai au bout », dit à Véra
#define FLAG_RECIT_BASILE_ALLER   0x27E  // « Ne t'arrête pas pour nous »
#define FLAG_CACHE_VERA_CENTRE    0x289
#define FLAG_CACHE_COPISTES       0x28A
#define FLAG_CACHE_LAVIS_ROSYERES 0x28B
#define FLAG_CACHE_LAVIS_MAISON   0x28C
#define FLAG_VERSION_METEORE      0x29A  // quatre récits de la même bataille
#define FLAG_VERSION_EPAVE        0x29B
#define FLAG_VERSION_GRANITE      0x29C
#define FLAG_VERSION_PACIFIVILLE  0x29D
#define FLAG_VERSION_TOUTES       0x29E

#define LAVIS_INCONNUE   0
#define LAVIS_CROISEE    1
#define LAVIS_ATTEND     2  // on a respecté son refus
#define LAVIS_RENTREE    3
#define LAVIS_EN_CHEMIN  4  // le temps d'ouvrir la porte

#define FLAG_INDICE_LISON         0x290
#define FLAG_INDICE_GARANCE       0x291
#define FLAG_INDICE_ANSELME       0x292
#define FLAG_INDICE_COLETTE       0x293
#define FLAG_INDICE_THEODULE      0x294
#define FLAG_INDICE_YSOLINE       0x295
#define FLAG_INDICE_GASPARD       0x296
#define FLAG_INDICE_BLANDINE      0x297
#define FLAG_INDICE_HIPPOLYTE     0x298
#define FLAG_INDICE_MATHURIN      0x299

// Présence des personnages, recalculée à chaque entrée dans la carte (0x280 - 0x28D)
#define FLAG_CACHE_VERA_BOURG     0x280
#define FLAG_CACHE_OREE_CRETES    0x281
#define FLAG_CACHE_OREE_MOULIN    0x282
#define FLAG_CACHE_CORNEBRE       0x283
#define FLAG_CACHE_BASILE_CHAMP   0x284
#define FLAG_CACHE_BASILE_MOULIN  0x285
#define FLAG_CACHE_RIVAL_VALLEE   0x286
#define FLAG_CACHE_VILLAGE_NUIT   0x288  // les habitants qui rentrent chez eux la nuit
#define FLAG_CACHE_VISITEUR       0x287

// Mise en scène demandée au moteur 3D (genesis_3d.c) : le jeu décide, la page montre
#define SCENE_CARTON              1  // argument : acte
#define SCENE_VAGUE               2  // argument : force, 1 à 8
#define SCENE_CAMERA              3  // argument : vue enregistrée, 0 = rendre la caméra
#define SCENE_BANDES              4  // argument : 1 poser les bandes de cinéma, 0 les retirer
#define SCENE_LUEUR               5  // argument : 1 allumer le lac, 0 l'éteindre
#define SCENE_CARNET              6  // ouvrir le Carnet
#define SCENE_NOTE                7  // argument : page du Carnet qui vient de changer
#define SCENE_IMAGE               8  // argument : planche à montrer, 0 = la ranger

#endif // GUARD_CONSTANTS_GENESIS_H
