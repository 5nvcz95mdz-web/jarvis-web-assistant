#ifndef GUARD_GENESIS_RECIT_H
#define GUARD_GENESIS_RECIT_H

// Le récit « Le Vœu d'oubli » : état, planificateur de scènes, petits services pour les scripts.
bool32 Genesis_SceneGenerale(void);   // lance au plus une scène ; TRUE si un script démarre
bool32 Genesis_DansLaVallee(void);

// Appelables par les scripts (special), arguments dans VAR_0x8004 et VAR_0x8005
void Genesis_MettreEnScene(void);     // scène SCENE_*, argument
void Genesis_SeRegarder(void);        // deux personnages se tournent l'un vers l'autre
void Genesis_SeTourner(void);         // qui, direction
void Genesis_ReglerHeure(void);       // heure, minute : jamais en arrière, le jour suit
u16 Genesis_NiveauScene(void);        // niveau du chapitre 0 -> niveau adapté aux Badges
void Genesis_NoterQuestion(void);     // question posée à Véra, 1 à 3
u16 Genesis_CompagnonPresent(void);   // surnom dans STR_VAR_1 ; TRUE s'il marche derrière le joueur
void Genesis_TrouverChemin(void);     // qui, x, y, allure (0 marche, 1 course) -> gGenesisChemin, à donner à applymovement
void Genesis_AutresSursautent(void);  // tous les habitants visibles sauf VAR_0x8008
void Genesis_JoursDuCerfVolant(void); // STR_VAR_1
void Genesis_PreparerCombat(void);    // espèce, niveau du chapitre : adversaire adapté aux Badges
void Genesis_PlaceVera(void);         // Véra assise dans un Centre : qui, x, y dans VAR_0x8009 à VAR_0x800B
void Genesis_Adversaire(void);        // VAR_0x8004 : à appeler avant un combat dans une scène où l'on n'a parlé à personne
u16 Genesis_AbsentReconnu(void);      // VAR_0x8008 : rang sur la nappe
void Genesis_ReconnaitreAbsent(void);
u16 Genesis_VersionsLues(void);       // 0 à 4

void Genesis_PreparerPresences(void); // avant chaque carte : qui est là, selon l'état du récit

extern u8 gGenesisChemin[];

#endif // GUARD_GENESIS_RECIT_H
