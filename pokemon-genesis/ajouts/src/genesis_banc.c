// Banc d'essai de Pokémon Genesis : l'émulateur de test dépose une commande dans gBancCommande,
// le jeu l'exécute à la prochaine image où le joueur est libre, puis remet la commande à zéro.
#include "global.h"
#include "genesis_banc.h"

#if GENESIS_BANC
#include "battle_setup.h"
#include "event_data.h"
#include "fake_rtc.h"
#include "field_player_avatar.h"
#include "field_screen_effect.h"
#include "item.h"
#include "main.h"
#include "overworld.h"
#include "palette.h"
#include "pokemon.h"
#include "script.h"
#include "script_pokemon_util.h"
#include "task.h"
#include "constants/flags.h"
#include "constants/items.h"

enum {
    BANC_RIEN,
    BANC_TELEPORTER,     // groupe, numéro, x, y
    BANC_DRAPEAU,        // drapeau, valeur
    BANC_VARIABLE,       // variable, valeur
    BANC_POKEMON,        // espèce, niveau
    BANC_COMBAT_SAUVAGE, // espèce, niveau
    BANC_HEURE,          // heure, minute
    BANC_OBJET,          // objet, quantité
    BANC_SCRIPT,         // adresse du script
    BANC_VIDER_EQUIPE,
    BANC_SOIGNER,
    BANC_ATTAQUE,        // emplacement (0 à 3), attaque : premier Pokémon de l'équipe
    BANC_EQUIPE,         // Dresseur : son équipe adaptée est écrite dans gBancListe
};

EWRAM_DATA u32 gBancCommande[8] = {0};
EWRAM_DATA u32 gBancResultat = 0;
EWRAM_DATA u16 gBancListe[PARTY_SIZE][8] = {0};

void GenesisBanc_Executer(void)
{
    u32 *c = gBancCommande;

    if (c[0] == BANC_RIEN || gPaletteFade.active || ArePlayerFieldControlsLocked() || ScriptContext_IsEnabled())
        return;

    gBancResultat = 1;
    switch (c[0])
    {
    case BANC_TELEPORTER:
        SetWarpDestination(c[1], c[2], WARP_ID_NONE, c[3], c[4]);
        DoWarp();
        ResetInitialPlayerAvatarState();
        break;
    case BANC_DRAPEAU:
        if (c[2])
            FlagSet(c[1]);
        else
            FlagClear(c[1]);
        break;
    case BANC_VARIABLE:
        VarSet(c[1], c[2]);
        break;
    case BANC_POKEMON:
        gBancResultat = 0x100 + ScriptGiveMon(c[1], c[2], ITEM_NONE);
        FlagSet(FLAG_SYS_POKEMON_GET);
        for (u32 i = 0, rencontre = 5; i < PARTY_SIZE; i++) // toujours obéissants
            SetMonData(&gParties[B_TRAINER_PLAYER][i], MON_DATA_MET_LEVEL, &rencontre);
        break;
    case BANC_COMBAT_SAUVAGE:
        CreateScriptedWildMon(c[1], c[2], ITEM_NONE);
        BattleSetup_StartScriptedWildBattle();
        break;
    case BANC_HEURE:
        FakeRtc_ManuallySetTime(1, c[1], c[2], 0);
        UpdateTimeOfDay(TRUE);
        break;
    case BANC_OBJET:
        gBancResultat = 0x100 + AddBagItem(c[1], c[2]);
        break;
    case BANC_SCRIPT:
        ScriptContext_SetupScript((const u8 *)c[1]);
        break;
    case BANC_VIDER_EQUIPE:
        ZeroPlayerPartyMons();
        break;
    case BANC_SOIGNER:
        HealPlayerParty();
        break;
    case BANC_EQUIPE:
        CreateNPCTrainerParty(gParties[B_TRAINER_OPPONENT_A], c[1]);
        for (u32 i = 0; i < PARTY_SIZE; i++)
        {
            struct Pokemon *mon = &gParties[B_TRAINER_OPPONENT_A][i];
            gBancListe[i][0] = GetMonData(mon, MON_DATA_SPECIES);
            gBancListe[i][1] = GetMonData(mon, MON_DATA_LEVEL);
            gBancListe[i][2] = GetMonData(mon, MON_DATA_HELD_ITEM);
            gBancListe[i][3] = GetMonAbility(mon);
            for (u32 k = 0; k < MAX_MON_MOVES; k++)
                gBancListe[i][4 + k] = GetMonData(mon, MON_DATA_MOVE1 + k);
        }
        break;
    case BANC_ATTAQUE:
        SetMonMoveSlot(&gParties[B_TRAINER_PLAYER][0], c[2], c[1]);
        break;
    }
    c[0] = BANC_RIEN;
}
#endif // GENESIS_BANC
