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

#endif // GUARD_CONSTANTS_GENESIS_H
