#ifndef GUARD_GENESIS_MONDE_H
#define GUARD_GENESIS_MONDE_H

struct TrainerMon;
struct Trainer;

u16 Genesis_NombreBadges(void);
u32 Genesis_NiveauSauvage(u32 niveau);
enum Species Genesis_EspecePourNiveau(enum Species species, u32 niveau, u32 chanceEvolution);
u32 Genesis_EquipeSelonPalier(u32 trainerNum);
s32 Genesis_DecalageNiveauDresseur(u32 trainerNum, const struct Trainer *trainer);
void Genesis_AdapterPokemonDresseur(struct TrainerMon *mon, s32 decalage, bool32 garderAttaques);
bool32 Genesis_EstChampion(u32 trainerNum);
u32 Genesis_NiveauPourArgent(u32 trainerNum);

#endif // GUARD_GENESIS_MONDE_H
