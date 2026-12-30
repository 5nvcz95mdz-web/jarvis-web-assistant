// Le récit « Le Vœu d'oubli » (pokemon-genesis/narration/ARCHITECTURE.md).
// Le jeu décide de l'histoire, le moteur 3D la montre : rien ici ne dépend de lui.
#include "global.h"
#include "genesis_recit.h"
#include "event_data.h"
#include "event_object_movement.h"
#include "event_scripts.h"
#include "fieldmap.h"
#include "malloc.h"
#include "metatile_behavior.h"
#include "fake_rtc.h"
#include "field_player_avatar.h"
#include "genesis_3d.h"
#include "genesis_monde.h"
#include "overworld.h"
#include "pokemon.h"
#include "rtc.h"
#include "script.h"
#include "script_movement.h"
#include "wild_encounter.h"
#include "script_pokemon_util.h"
#include "string_util.h"
#include "constants/characters.h"
#include "constants/event_object_movement.h"
#include "constants/event_objects.h"
#include "constants/items.h"
#include "constants/flags.h"
#include "constants/map_types.h"
#include "constants/map_event_ids.h"
#include "constants/maps.h"
#include "constants/vars.h"

#define PAS_ENTRE_SCENES 12 // on ne se fait pas interrompre deux fois de suite

extern const u8 Genesis_EventScript_Vague[];
extern const u8 Genesis_EventScript_AppelRival[];
extern const u8 Genesis_EventScript_CarnetTrouve[];
extern const u8 Valaurore_EventScript_Arrivee[];
extern const u8 Valaurore_EventScript_Lac[];
extern const u8 Valaurore_EventScript_RivalArrive[];
extern const u8 CretesEole_EventScript_OreeVoitVenir[];
extern const u8 LittlerootTown_EventScript_Vera[];
extern const u8 Common_Movement_ExclamationMark[];
extern const u8 Genesis_EventScript_VeraCentre[];
extern const u8 Genesis_EventScript_Copistes[];
extern const u8 Genesis_EventScript_LavisPorte[];

// ---------------------------------------------------------------------
// Scènes liées à un endroit : une ligne par scène
// ---------------------------------------------------------------------
struct SceneIci
{
    u16 carte;
    s16 x0, y0, x1, y1;
    u16 variable;     // la scène attend que sa valeur soit celle-ci
    u8 valeur;
    bool8 rive;       // seulement au bord de l'eau ; VAR_0x8004 reçoit la direction de l'eau
    const u8 *script;
    u16 cache;        // facultatif : pas de scène tant que ce drapeau cache les personnages
};

static const struct SceneIci sScenesIci[] =
{
    {MAP_LITTLEROOT_TOWN, 9, 8, 17, 14, VAR_GENESIS_PROLOGUE, PROLOGUE_VERA_ATTEND, FALSE, LittlerootTown_EventScript_Vera},
    {MAP_CRETES_EOLE, 29, 13, 41, 16, VAR_GENESIS_CERFVOLANT, CERFVOLANT_RIEN, FALSE, CretesEole_EventScript_OreeVoitVenir},
    {MAP_VALAURORE, 3, 14, 30, 33, VAR_GENESIS_CERFVOLANT, CERFVOLANT_NUIT, TRUE, Valaurore_EventScript_Lac},
    {MAP_VALAURORE, 34, 18, 54, 31, VAR_GENESIS_CERFVOLANT, CERFVOLANT_MATIN, FALSE, Valaurore_EventScript_RivalArrive},
    {MAP_PETALBURG_CITY, 11, 13, 23, 22, VAR_GENESIS_LAVIS, LAVIS_INCONNUE, FALSE, Genesis_EventScript_Copistes, FLAG_CACHE_COPISTES},
    {MAP_VALAURORE_MAISON1, 0, 0, 9, 8, VAR_GENESIS_LAVIS, LAVIS_EN_CHEMIN, FALSE, Genesis_EventScript_LavisPorte},
};

static EWRAM_DATA struct { s16 x, y; u16 carte; u16 pas; } sMarche = {0};

static u32 GetCarte(void)
{
    return gSaveBlock1Ptr->location.mapGroup << 8 | gSaveBlock1Ptr->location.mapNum;
}

bool32 Genesis_DansLaVallee(void)
{
    u32 groupe = gSaveBlock1Ptr->location.mapGroup;

    return groupe == MAP_GROUP(MAP_VALAURORE) || groupe == MAP_GROUP(MAP_VALAURORE_MOULIN);
}

static void CompterPas(void)
{
    u32 carte = GetCarte();

    if (gSaveBlock1Ptr->pos.x == sMarche.x && gSaveBlock1Ptr->pos.y == sMarche.y && carte == sMarche.carte)
        return;
    sMarche.x = gSaveBlock1Ptr->pos.x;
    sMarche.y = gSaveBlock1Ptr->pos.y;
    sMarche.carte = carte;
    if (sMarche.pas < 0xFFFF)
        sMarche.pas++;
}

// Direction de l'eau la plus proche, à deux pas au plus
static u32 ChercherRive(void)
{
    static const s8 sDx[] = {[DIR_SOUTH] = 0, [DIR_NORTH] = 0, [DIR_WEST] = -1, [DIR_EAST] = 1};
    static const s8 sDy[] = {[DIR_SOUTH] = 1, [DIR_NORTH] = -1, [DIR_WEST] = 0, [DIR_EAST] = 0};

    for (s32 pas = 1; pas <= 2; pas++)
    {
        for (u32 d = DIR_SOUTH; d <= DIR_EAST; d++)
        {
            if (MetatileBehavior_IsSurfableWaterOrUnderwater(MapGridGetMetatileBehaviorAt(
                    sMarche.x + MAP_OFFSET + sDx[d] * pas, sMarche.y + MAP_OFFSET + sDy[d] * pas)))
                return d;
        }
    }
    return DIR_NONE;
}

static const u8 *ChercherSceneIci(void)
{
    u32 carte = GetCarte();

    for (u32 i = 0; i < ARRAY_COUNT(sScenesIci); i++)
    {
        const struct SceneIci *s = &sScenesIci[i];
        u32 rive;

        if (s->carte != carte || sMarche.x < s->x0 || sMarche.x > s->x1 || sMarche.y < s->y0 || sMarche.y > s->y1)
            continue;
        if (VarGet(s->variable) != s->valeur || (s->cache != 0 && FlagGet(s->cache)))
            continue;
        if (s->rive)
        {
            rive = ChercherRive();
            if (rive == DIR_NONE)
                continue;
            gSpecialVar_0x8004 = rive;
        }
        return s->script;
    }
    return NULL;
}

// Première visite à Valaurore : le premier habitant qui aperçoit le joueur donne l'alerte
static const u8 *ChercherTemoin(void)
{
    u32 meilleur = 0xFFFF, temoin = LOCALID_NONE;

    if (GetCarte() != MAP_VALAURORE || FlagGet(FLAG_RECIT_ARRIVEE))
        return NULL;
    for (u32 i = 0; i < OBJECT_EVENTS_COUNT; i++)
    {
        const struct ObjectEvent *o = &gObjectEvents[i];
        s32 dx, dy;

        if (!o->active || o->isPlayer || o->inanimate || o->invisible || o->localId >= OBJ_EVENT_ID_FOLLOWER || o->localId == LOCALID_VALAURORE_PHILOMENE)
            continue;
        dx = abs(o->currentCoords.x - MAP_OFFSET - sMarche.x);
        dy = abs(o->currentCoords.y - MAP_OFFSET - sMarche.y);
        if (dx > 6 || dy > 4 || dx + dy >= meilleur)
            continue;
        meilleur = dx + dy;
        temoin = o->localId;
        gSelectedObjectEvent = i; // celui que « lock » attendra
    }
    if (temoin == LOCALID_NONE)
        return NULL;
    gSpecialVar_0x8004 = temoin;
    gSpecialVar_0x8005 = sMarche.x < 26; // par l'ouest
    return Valaurore_EventScript_Arrivee;
}

// ---------------------------------------------------------------------
// Acte II : Véra dans les Centres Pokémon, au deuxième puis au quatrième Badge
// ---------------------------------------------------------------------
static bool32 VeraAttendAuCentre(void)
{
    u32 badges = Genesis_NombreBadges(), rencontres = VarGet(VAR_GENESIS_VERA);

    return (rencontres <= 1 && badges >= 2) || (rencontres == 2 && badges >= 4);
}

static void Montrer(u32 drapeau, bool32 present)
{
    if (present)
        FlagClear(drapeau);
    else
        FlagSet(drapeau);
}

void Genesis_PreparerPresences(void)
{
    u32 lavis = VarGet(VAR_GENESIS_LAVIS);

    Montrer(FLAG_CACHE_VERA_CENTRE, VeraAttendAuCentre());
    Montrer(FLAG_CACHE_COPISTES, VarGet(VAR_GENESIS_ACTE) >= 2 && lavis == LAVIS_INCONNUE);
    Montrer(FLAG_CACHE_LAVIS_ROSYERES, lavis == LAVIS_CROISEE);
    Montrer(FLAG_CACHE_LAVIS_MAISON, lavis >= LAVIS_RENTREE);
}

static const struct ObjectEvent *TrouverVera(void)
{
    for (u32 i = 0; i < OBJECT_EVENTS_COUNT; i++)
    {
        const struct ObjectEvent *o = &gObjectEvents[i];

        if (o->active && !o->isPlayer && !o->invisible && o->graphicsId == OBJ_EVENT_GFX_GENESIS_VERA)
            return o;
    }
    return NULL;
}

static const u8 *ChercherVeraAuCentre(void)
{
    const struct ObjectEvent *vera;

    if (gMapHeader.mapType != MAP_TYPE_INDOOR || FlagGet(FLAG_CACHE_VERA_CENTRE) || Genesis_DansLaVallee())
        return NULL;
    vera = TrouverVera();
    if (vera == NULL || abs(vera->currentCoords.x - MAP_OFFSET - sMarche.x) + abs(vera->currentCoords.y - MAP_OFFSET - sMarche.y) > 6)
        return NULL;
    return Genesis_EventScript_VeraCentre;
}

// Sa table est contre un mur : le joueur vient du côté de la salle
void Genesis_PlaceVera(void)
{
    const struct ObjectEvent *vera = TrouverVera();

    if (vera == NULL)
        return;
    gSpecialVar_0x8009 = vera->localId;
    gSpecialVar_0x800A = vera->currentCoords.x - MAP_OFFSET + (vera->currentCoords.x - MAP_OFFSET > 7 ? -1 : 1);
    gSpecialVar_0x800B = vera->currentCoords.y - MAP_OFFSET;
}

// Dans une scène où l'on n'a parlé à personne, désigne l'adversaire du combat qui suit
void Genesis_Adversaire(void)
{
    u32 id = GetObjectEventIdByLocalId(gSpecialVar_0x8004);

    if (id >= OBJECT_EVENTS_COUNT)
        return;
    gSelectedObjectEvent = id;
    gSpecialVar_LastTalked = gSpecialVar_0x8004;
}

u16 Genesis_AbsentReconnu(void)
{
    return VarGet(VAR_GENESIS_ABSENTS) >> gSpecialVar_0x8008 & 1;
}

void Genesis_ReconnaitreAbsent(void)
{
    VarSet(VAR_GENESIS_ABSENTS, VarGet(VAR_GENESIS_ABSENTS) | 1 << gSpecialVar_0x8008);
}

u16 Genesis_VersionsLues(void)
{
    u32 n = 0;

    for (u32 f = FLAG_VERSION_METEORE; f <= FLAG_VERSION_PACIFIVILLE; f++)
        n += FlagGet(f) != 0;
    return n;
}

// Ce qui peut arriver n'importe où, dehors
static const u8 *ChercherScenePartout(void)
{
    u32 badges = Genesis_NombreBadges(), rival = VarGet(VAR_GENESIS_RIVAL_VALLEE);

    if (!IsMapTypeOutdoors(gMapHeader.mapType) || gMapHeader.mapType == MAP_TYPE_UNDERWATER || !FlagGet(FLAG_SYS_POKEDEX_GET))
        return NULL;
    // partie commencée avant l'arrivée du récit : le Carnet rattrape le joueur
    if (VarGet(VAR_GENESIS_PROLOGUE) == PROLOGUE_RIEN && GetCarte() != MAP_LITTLEROOT_TOWN)
        return Genesis_EventScript_CarnetTrouve;
    if (badges > VarGet(VAR_GENESIS_VAGUES) && !Genesis_DansLaVallee()) // le vœu ne touche pas la vallée
        return Genesis_EventScript_Vague;
    if (rival != 0 && badges >= rival && !FlagGet(FLAG_RECIT_APPEL_RIVAL) && !Genesis_DansLaVallee())
        return Genesis_EventScript_AppelRival;
    return NULL;
}

bool32 Genesis_SceneGenerale(void)
{
    const u8 *script;

    CompterPas();
    // la nuit du lac ne suit pas le joueur hors de la vallée
    if ((VarGet(VAR_GENESIS_CERFVOLANT) == CERFVOLANT_SOUPER || VarGet(VAR_GENESIS_CERFVOLANT) == CERFVOLANT_NUIT) && !Genesis_DansLaVallee())
    {
        VarSet(VAR_GENESIS_CERFVOLANT, CERFVOLANT_MATIN);
        FlagClear(FLAG_GENESIS_HEURE_FIGEE);
    }

    script = ChercherSceneIci();
    if (script == NULL)
        script = ChercherTemoin();
    if (script == NULL)
        script = ChercherVeraAuCentre();
    if (script == NULL && sMarche.pas >= PAS_ENTRE_SCENES)
        script = ChercherScenePartout();
    if (script == NULL)
        return FALSE;

    sMarche.pas = 0;
    ScriptContext_SetupScript(script);
    return TRUE;
}

// ---------------------------------------------------------------------
// Services pour les scripts
// ---------------------------------------------------------------------
void Genesis_MettreEnScene(void)
{
    Genesis3D_Scene(gSpecialVar_0x8004, gSpecialVar_0x8005);
}

void Genesis_SeRegarder(void)
{
    u32 a = GetObjectEventIdByLocalId(gSpecialVar_0x8004), b = GetObjectEventIdByLocalId(gSpecialVar_0x8005);
    enum Direction direction;

    if (a >= OBJECT_EVENTS_COUNT || b >= OBJECT_EVENTS_COUNT)
        return;
    direction = GetDirectionToFace(gObjectEvents[a].currentCoords.x, gObjectEvents[a].currentCoords.y,
                                   gObjectEvents[b].currentCoords.x, gObjectEvents[b].currentCoords.y);
    ObjectEventTurn(&gObjectEvents[a], direction);
    ObjectEventTurn(&gObjectEvents[b], GetOppositeDirection(direction));
}

void Genesis_SeTourner(void)
{
    u32 id = GetObjectEventIdByLocalId(gSpecialVar_0x8004);

    if (id < OBJECT_EVENTS_COUNT)
        ObjectEventTurn(&gObjectEvents[id], gSpecialVar_0x8005);
}

void Genesis_ReglerHeure(void)
{
    FakeRtc_ForwardTimeTo(gSpecialVar_0x8004, gSpecialVar_0x8005, 0);
    UpdateTimeOfDay(TRUE);
}

u16 Genesis_NiveauScene(void)
{
    return Genesis_NiveauSauvage(gSpecialVar_0x8004);
}

void Genesis_NoterQuestion(void)
{
    u32 rencontre = min(VarGet(VAR_GENESIS_VERA), 7);

    VarSet(VAR_GENESIS_QUESTIONS, VarGet(VAR_GENESIS_QUESTIONS) | (gSpecialVar_0x8004 & 3) << (rencontre * 2));
}

u16 Genesis_CompagnonPresent(void)
{
    struct Pokemon *mon = GetFirstLiveMon();
    const struct ObjectEvent *suiveur = GetFollowerObject();

    if (mon == NULL)
        return FALSE;
    GetMonData(mon, MON_DATA_NICKNAME, gStringVar1);
    return suiveur != NULL && !suiveur->invisible;
}

// ---------------------------------------------------------------------
// Déplacements : plus court chemin d'un personnage vers une case, comme s'il marchait
// ---------------------------------------------------------------------
#define RAYON_CHEMIN   14
#define COTE_CHEMIN    (2 * RAYON_CHEMIN + 1)
#define LONGUEUR_CHEMIN 40

EWRAM_DATA u8 gGenesisChemin[LONGUEUR_CHEMIN + 2] = {0};

static const s8 sPasX[] = {0, 0, -1, 1};
static const s8 sPasY[] = {1, -1, 0, 0};

static bool32 PeutPasser(const struct ObjectEvent *qui, s32 x, s32 y, s32 nx, s32 ny, u32 sens)
{
    u32 ici = MapGridGetElevationAt(x, y), la = MapGridGetElevationAt(nx, ny);
    u32 objet;

    if (MapGridGetCollisionAt(nx, ny) != 0 || MetatileBehavior_IsSurfableWaterOrUnderwater(MapGridGetMetatileBehaviorAt(nx, ny)))
        return FALSE;
    if (ici != la && ici != 0 && la != 0 && ici != 15 && la != 15)
        return FALSE;
    objet = GetObjectEventIdByXY(nx, ny);
    return objet >= OBJECT_EVENTS_COUNT || &gObjectEvents[objet] == qui || gObjectEvents[objet].localId == OBJ_EVENT_ID_FOLLOWER;
}

void Genesis_TrouverChemin(void)
{
    u32 id = GetObjectEventIdByLocalId(gSpecialVar_0x8004);
    s32 butX = gSpecialVar_0x8005 + MAP_OFFSET, butY = gSpecialVar_0x8006 + MAP_OFFSET;
    u32 premier = gSpecialVar_0x8007 ? MOVEMENT_ACTION_WALK_FAST_DOWN : MOVEMENT_ACTION_WALK_NORMAL_DOWN;
    const struct ObjectEvent *qui;
    struct { u8 venu[COTE_CHEMIN * COTE_CHEMIN]; u16 file[COTE_CHEMIN * COTE_CHEMIN]; } *t;
    s32 x0, y0, but, n;
    u32 lu = 0, ecrit = 0;

    gGenesisChemin[0] = MOVEMENT_ACTION_STEP_END;
    if (id >= OBJECT_EVENTS_COUNT)
        return;
    qui = &gObjectEvents[id];
    x0 = qui->currentCoords.x - RAYON_CHEMIN;
    y0 = qui->currentCoords.y - RAYON_CHEMIN;
    if (butX < x0 || butY < y0 || butX >= x0 + COTE_CHEMIN || butY >= y0 + COTE_CHEMIN)
        return;
    t = AllocZeroed(sizeof(*t));
    if (t == NULL)
        return;

    but = (butY - y0) * COTE_CHEMIN + butX - x0;
    t->file[ecrit++] = RAYON_CHEMIN * COTE_CHEMIN + RAYON_CHEMIN;
    t->venu[t->file[0]] = 5; // départ
    while (lu < ecrit && t->venu[but] == 0)
    {
        u32 c = t->file[lu++];
        s32 cx = c % COTE_CHEMIN, cy = c / COTE_CHEMIN;

        for (u32 s = 0; s < 4; s++)
        {
            s32 nx = cx + sPasX[s], ny = cy + sPasY[s];

            if (nx < 0 || ny < 0 || nx >= COTE_CHEMIN || ny >= COTE_CHEMIN || t->venu[ny * COTE_CHEMIN + nx] != 0)
                continue;
            if (!PeutPasser(qui, x0 + cx, y0 + cy, x0 + nx, y0 + ny, s))
                continue;
            t->venu[ny * COTE_CHEMIN + nx] = s + 1;
            t->file[ecrit++] = ny * COTE_CHEMIN + nx;
        }
    }

    if (t->venu[but] != 0)
    {
        n = 0;
        for (s32 c = but; t->venu[c] != 5; n++)
            c -= sPasY[t->venu[c] - 1] * COTE_CHEMIN + sPasX[t->venu[c] - 1];
        if (n <= LONGUEUR_CHEMIN)
        {
            gGenesisChemin[n] = MOVEMENT_ACTION_STEP_END;
            for (s32 c = but; t->venu[c] != 5; )
            {
                u32 s = t->venu[c] - 1;

                gGenesisChemin[--n] = premier + s;
                c -= sPasY[s] * COTE_CHEMIN + sPasX[s];
            }
        }
    }
    Free(t);
}

void Genesis_AutresSursautent(void)
{
    for (u32 i = 0; i < OBJECT_EVENTS_COUNT; i++)
    {
        const struct ObjectEvent *o = &gObjectEvents[i];

        if (!o->active || o->isPlayer || o->inanimate || o->invisible || o->singleMovementActive || o->localId >= OBJ_EVENT_ID_FOLLOWER
         || o->localId == gSpecialVar_0x8008 || o->mapNum != gSaveBlock1Ptr->location.mapNum)
            continue;
        ScriptMovement_StartObjectMovementScript(o->localId, o->mapNum, o->mapGroup, Common_Movement_ExclamationMark);
    }
}

void Genesis_JoursDuCerfVolant(void)
{
    u32 jours = 1430 + 3 * Genesis_NombreBadges() + VarGet(VAR_GENESIS_ACTE);
    u8 *fin;

    jours = min(jours, 1460);
    fin = ConvertIntToDecimalStringN(gStringVar1, jours / 1000, STR_CONV_MODE_LEFT_ALIGN, 1);
    *fin++ = CHAR_SPACE;
    ConvertIntToDecimalStringN(fin, jours % 1000, STR_CONV_MODE_LEADING_ZEROS, 3);
}

void Genesis_PreparerCombat(void)
{
    CreateScriptedWildMon(gSpecialVar_0x8004, Genesis_NiveauSauvage(gSpecialVar_0x8005), ITEM_NONE);
}
