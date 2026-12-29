#include "global.h"
#include "caps.h"
#include "data.h"
#include "event_data.h"
#include "fieldmap.h"
#include "genesis_monde.h"
#include "pokemon.h"
#include "random.h"
#include "constants/map_types.h"
#include "constants/moves.h"
#include "constants/opponents.h"

// =====================================================================
// Monde ouvert : les niveaux suivent le nombre de Badges, jamais l'ordre
// des visites. Chaque zone garde son caractère : une zone dangereuse le
// reste, une zone paisible aussi, mais plus rien n'est injouable ni
// insignifiant.
// =====================================================================

#define PALIERS (NUM_BADGES + 2) // 0 à 8 Badges, puis Maître

u16 Genesis_NombreBadges(void)
{
    u32 badges = 0;

    for (u32 i = 0; i < NUM_BADGES; i++)
        badges += FlagGet(FLAG_BADGE01_GET + i);
    return badges;
}

static u32 GetPalier(void)
{
    return FlagGet(FLAG_IS_CHAMPION) ? PALIERS - 1 : Genesis_NombreBadges();
}

// Au-delà des bornes, l'écart est divisé par quatre au lieu d'être supprimé.
static u32 Resserrer(u32 niveau, u32 bas, u32 haut)
{
    if (niveau > haut)
        niveau = haut + (niveau - haut) / 4;
    else if (niveau < bas)
        niveau = bas - (bas - niveau) / 4;

    return min(max(niveau, MIN_LEVEL), MAX_LEVEL);
}

u32 Genesis_NiveauSauvage(u32 niveau)
{
    static const u8 sBas[PALIERS]  = { 2,  6, 10, 14, 19, 24, 29, 34, 40, 48};
    static const u8 sHaut[PALIERS] = {17, 22, 27, 32, 37, 42, 47, 52, 60, 70};
    u32 palier = GetPalier();

    return Resserrer(niveau, sBas[palier], sHaut[palier]);
}

// Donne à l'espèce le stade qui convient à son niveau : un niveau abaissé ramène
// à la pré-évolution, un niveau relevé fait évoluer (chanceEvolution sur 100).
enum Species Genesis_EspecePourNiveau(enum Species species, u32 niveau, u32 chanceEvolution)
{
    const struct Evolution *evolutions;
    bool32 change;

    do
    {
        enum Species pre = GetSpeciesPreEvolution(species);

        change = FALSE;
        if (pre == SPECIES_NONE)
            break;
        evolutions = GetSpeciesEvolutions(pre);
        for (u32 i = 0; evolutions != NULL && evolutions[i].method != EVOLUTIONS_END; i++)
        {
            if (evolutions[i].method == EVO_LEVEL && evolutions[i].targetSpecies == species && evolutions[i].param > niveau)
            {
                species = pre;
                change = TRUE;
                break;
            }
        }
    } while (change);

    if (chanceEvolution == 0)
        return species;

    do
    {
        change = FALSE;
        evolutions = GetSpeciesEvolutions(species);
        for (u32 i = 0; evolutions != NULL && evolutions[i].method != EVOLUTIONS_END; i++)
        {
            if (evolutions[i].method == EVO_LEVEL
             && evolutions[i].param != 0
             && evolutions[i].params == NULL
             && evolutions[i].param + 3 <= niveau
             && Random() % 100 < chanceEvolution)
            {
                species = evolutions[i].targetSpecies;
                change = TRUE;
                break;
            }
        }
    } while (change);

    return species;
}

// ---------------------------------------------------------------------
// Champions d'Arène : trois équipes chacun (0-2, 3-5 puis 6-7 Badges).
// ---------------------------------------------------------------------
static const u16 sChampions[NUM_BADGES][3] =
{
    {TRAINER_ROXANNE_1,       TRAINER_ROXANNE_2,       TRAINER_ROXANNE_3},
    {TRAINER_BRAWLY_1,        TRAINER_BRAWLY_2,        TRAINER_BRAWLY_3},
    {TRAINER_WATTSON_1,       TRAINER_WATTSON_2,       TRAINER_WATTSON_3},
    {TRAINER_FLANNERY_1,      TRAINER_FLANNERY_2,      TRAINER_FLANNERY_3},
    {TRAINER_NORMAN_1,        TRAINER_NORMAN_2,        TRAINER_NORMAN_3},
    {TRAINER_WINONA_1,        TRAINER_WINONA_2,        TRAINER_WINONA_3},
    {TRAINER_TATE_AND_LIZA_1, TRAINER_TATE_AND_LIZA_2, TRAINER_TATE_AND_LIZA_3},
    {TRAINER_JUAN_1,          TRAINER_JUAN_2,          TRAINER_JUAN_3},
};

// Vrai si l'équipe est écrite à la main pour ce niveau : ses attaques ne sont jamais remplacées.
bool32 Genesis_EstChampion(u32 trainerNum)
{
    for (u32 i = 0; i < NUM_BADGES; i++)
    {
        if (sChampions[i][0] == trainerNum)
            return TRUE;
    }
    return FALSE;
}

// Revanches des Champions (Match Call) : numéros consécutifs, quatre par Champion.
static bool32 EstRevanche(u32 trainerNum)
{
    return trainerNum >= TRAINER_ROXANNE_2 && trainerNum <= TRAINER_JUAN_5;
}

u32 Genesis_EquipeSelonPalier(u32 trainerNum)
{
    u32 badges = Genesis_NombreBadges();

    if (EstRevanche(trainerNum)) // l'équipe complète du Champion
        return sChampions[(trainerNum - TRAINER_ROXANNE_2) / 4][2];

    for (u32 i = 0; i < NUM_BADGES; i++)
    {
        if (sChampions[i][0] == trainerNum)
            return sChampions[i][badges >= 6 ? 2 : badges >= 3 ? 1 : 0];
    }
    return trainerNum;
}

static bool32 EstNiveauFixe(u32 trainerNum)
{
    switch (trainerNum)
    {
    case TRAINER_SIDNEY:
    case TRAINER_PHOEBE:
    case TRAINER_GLACIA:
    case TRAINER_DRAKE:
    case TRAINER_WALLACE:
    case TRAINER_STEVEN:
        return TRUE;
    default:
        return FALSE;
    }
}

// Écart à ajouter à tous les niveaux de l'équipe pour l'accorder aux Badges du joueur.
s32 Genesis_DecalageNiveauDresseur(u32 trainerNum, const struct Trainer *trainer)
{
    static const u8 sBas[PALIERS]  = { 4, 10, 15, 20, 25, 30, 35, 41, 48, 58};
    static const u8 sHaut[PALIERS] = {14, 19, 24, 29, 34, 39, 44, 49, 58, 75};
    static const u8 sAsChampion[NUM_BADGES + 1] = {15, 20, 25, 30, 35, 40, 45, 50, 60};
    u32 palier = GetPalier();
    u32 as = 0;

    if (EstNiveauFixe(trainerNum))
        return 0;

    for (u32 i = 0; i < trainer->partySize; i++)
        as = max(as, trainer->party[i].lvl);

    if (Genesis_EstChampion(trainerNum))
        return (s32)sAsChampion[min(palier, NUM_BADGES)] - (s32)as;
    if (EstRevanche(trainerNum)) // 64, 68, 72 puis 76
        return 64 + 4 * ((trainerNum - TRAINER_ROXANNE_2) % 4) - (s32)as;
    if (gMapHeader.battleType == MAP_BATTLE_SCENE_GYM) // Dresseurs d'Arène : toujours juste en dessous du Champion
        return (s32)sAsChampion[min(palier, NUM_BADGES)] - 4 + (s32)(trainerNum % 3) - (s32)as;

    return (s32)Resserrer(as, sBas[palier], sHaut[palier]) - (s32)as;
}

void Genesis_AdapterPokemonDresseur(struct TrainerMon *mon, s32 decalage, bool32 garderAttaques)
{
    s32 niveau = (s32)mon->lvl + decalage;
    enum Species species;

    mon->lvl = min(max(niveau, MIN_LEVEL), MAX_LEVEL);
    if (garderAttaques)
        return;

    species = Genesis_EspecePourNiveau(mon->species, mon->lvl, decalage > 0 ? 100 : 0);
    if (species != mon->species)
    {
        mon->species = species;
        mon->ability = ABILITY_NONE;
    }
    // Loin du niveau prévu, les attaques imposées n'ont plus de sens : celles du niveau les remplacent.
    if (decalage >= 5 || decalage <= -5)
    {
        for (u32 i = 0; i < MAX_MON_MOVES; i++)
            mon->moves[i] = MOVE_NONE;
    }
}

// Niveau du dernier Pokémon de l'équipe réellement affrontée : sert au calcul de l'argent gagné.
u32 Genesis_NiveauPourArgent(u32 trainerNum)
{
    const struct Trainer *trainer = GetTrainerStructFromId(Genesis_EquipeSelonPalier(trainerNum));
    s32 niveau = (s32)trainer->party[trainer->partySize - 1].lvl + Genesis_DecalageNiveauDresseur(trainerNum, trainer);

    return min(max(niveau, MIN_LEVEL), MAX_LEVEL);
}
