#ifndef GUARD_CONFIG_GENESIS_H
#define GUARD_CONFIG_GENESIS_H

// Banc d'essai : boîte de commandes en mémoire, utilisée seulement par l'émulateur de test.
// Absent de la version à distribuer (« construire.py --livraison », qui compile avec RELEASE).
#ifndef GENESIS_BANC
#ifdef RELEASE
#define GENESIS_BANC            FALSE
#else
#define GENESIS_BANC            TRUE
#endif
#endif

#endif // GUARD_CONFIG_GENESIS_H
