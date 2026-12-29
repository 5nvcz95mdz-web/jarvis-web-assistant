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

// Variables
#define VAR_GENESIS_NAVIDEX_ESPECE          0x404E
#define VAR_GENESIS_NAVIDEX_PAS             0x4083
#define VAR_GENESIS_DERNIER_REPOUSSE        0x408B

#endif // GUARD_CONSTANTS_GENESIS_H
