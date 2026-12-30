// Liaison avec le moteur 3D : voir include/genesis_3d.h
#include "global.h"
#include "genesis_3d.h"
#include "battle.h"
#include "battle_main.h"
#include "event_object_movement.h"
#include "field_effect_helpers.h"
#include "field_camera.h"
#include "field_player_avatar.h"
#include "field_weather.h"
#include "fieldmap.h"
#include "main.h"
#include "overworld.h"
#include "palette.h"
#include "region_map.h"
#include "rtc.h"
#include "script.h"
#include "sprite.h"
#include "string_util.h"
#include "task.h"
#include "constants/event_objects.h"
#include "constants/field_effects.h"
#include "constants/region_map_sections.h"

extern const struct SpriteTemplate *const gFieldEffectObjectTemplatePointers[];
extern const struct MapHeader *const *const gMapGroups[];
extern const struct ObjectEventGraphicsInfo *const gObjectEventGraphicsInfoPointers[];
extern const struct SpritePalette sObjectEventSpritePalettes[];

EWRAM_DATA struct Genesis3DCliche gGenesis3DCliche = {0};
EWRAM_DATA u8 gGenesis3DActif = 0;
EWRAM_DATA struct Genesis3DScenes gGenesis3DScenes = {0};
static EWRAM_DATA struct { u8 sprite, premier, nombre; } sListe[G3D_SPRITES_MAX] = {0};
static EWRAM_DATA u8 sNombre = 0;

// ---- Construction de la liste, pendant BuildOamBuffer ----
void Genesis3D_Debuter(void)
{
    sNombre = 0;
}

bool32 Genesis3D_Noter(u32 sprite, u32 premier, u32 suivant)
{
    if (gGenesis3DActif && suivant > premier && sNombre < G3D_SPRITES_MAX)
    {
        sListe[sNombre].sprite = sprite;
        sListe[sNombre].premier = premier;
        sListe[sNombre].nombre = suivant - premier;
        sNombre++;
    }
    return FALSE;
}

static s32 DecalageCamera(s32 v)
{
    // la position de la carte change au début du pas ; le défilement suit pendant 16 pixels
    return v > 0 ? 16 - v : v < 0 ? -16 - v : 0;
}

// ---- Publication : appelée juste après l'envoi de l'OAM, donc accordée à l'image affichée ----
void Genesis3D_Publier(void)
{
    struct Genesis3DCliche *c = &gGenesis3DCliche;
    u8 objets[MAX_SPRITES + 1];
    s32 cx, cy;
    u32 i;

    if (!gGenesis3DActif)
        return;
    memset(objets, 0, sizeof(objets));
    for (i = 0; i < OBJECT_EVENTS_COUNT; i++)
        if (gObjectEvents[i].active && gObjectEvents[i].spriteId < MAX_SPRITES)
            objets[gObjectEvents[i].spriteId] = i + 1;

    cx = gSaveBlock1Ptr->pos.x * 16 - DecalageCamera(gFieldCamera.x);
    cy = gSaveBlock1Ptr->pos.y * 16 - DecalageCamera(gFieldCamera.y);
    c->cameraX = cx;
    c->cameraY = cy;
    c->ecran = gMain.callback2;
    c->vblank = gMain.vblankCallback;
    c->groupe = gSaveBlock1Ptr->location.mapGroup;
    c->numero = gSaveBlock1Ptr->location.mapNum;
    c->avatar = gPlayerAvatar.flags;
    c->joueur = gPlayerAvatar.spriteId + 1;
    c->meteo = gWeatherPtr->currWeather;
    c->fondu = gPaletteFade.y;
    c->couleurFondu = gPaletteFade.blendColor;
    c->obscurite = gSaveBlock1Ptr->flashLevel;
    c->heure = gLocalTime.hours;
    c->minute = gLocalTime.minutes;
    c->enCombat = gMain.inBattle;
    c->verrou = ArePlayerFieldControlsLocked();
    c->transition = Genesis3D_CombatArrive();

    for (i = 0; i < sNombre; i++)
    {
        struct Genesis3DSprite *d = &c->sprites[i];
        const struct Sprite *s = &gSprites[sListe[i].sprite];
        u32 o = objets[sListe[i].sprite];

        d->modele = s->template;
        d->fonction = s->callback;
        d->x = s->x;
        d->y = s->y;
        d->x2 = s->x2;
        d->y2 = s->y2;
        d->coinX = s->centerToCornerVecX;
        d->coinY = s->centerToCornerVecY;
        d->premier = sListe[i].premier;
        d->nombre = sListe[i].nombre;
        d->objet = o;
        d->drapeaux = 0;
        d->altitude = 0;
        d->direction = 0;
        if (s->coordOffsetEnabled)
        {
            d->x += gTotalCameraPixelOffsetX + cx;
            d->y += gTotalCameraPixelOffsetY + cy;
            d->drapeaux |= G3D_ATTACHE;
        }
        if (s->oam.affineMode != ST_OAM_AFFINE_OFF)
            d->drapeaux |= G3D_AFFINE;
        if (o)
        {
            const struct ObjectEvent *e = &gObjectEvents[o - 1];
            d->altitude = e->currentElevation;
            d->direction = e->facingDirection;
            if (e->isPlayer)
                d->drapeaux |= G3D_JOUEUR;
            if (e->inanimate)
                d->drapeaux |= G3D_FIGE;
        }
    }
    c->nombre = sNombre;
    c->image++;
}

void Genesis3D_Porte(u32 x, u32 y, u32 etat)
{
    struct Genesis3DCliche *c = &gGenesis3DCliche;
    struct Genesis3DPorte *p = &c->porte[++c->portes % G3D_PORTES_MAX];

    p->x = x;
    p->y = y;
    p->etat = etat;
    p->serie = c->portes;
}

void Genesis3D_Scene(u32 scene, u32 argument)
{
    u32 n = (gGenesis3DScenes.serie + 1) % G3D_SCENES_MAX;

    gGenesis3DScenes.file[n] = (scene & 0xFF) | (argument & 0xFF) << 8;
    gGenesis3DScenes.serie++;
}

// Nom du lieu : affiché par le moteur 3D quand il montre la carte, sinon par le jeu
bool32 Genesis3D_Annoncer(void)
{
    gGenesis3DCliche.annonce++;
    return (gGenesis3DActif & G3D_MONDE) != 0;
}

// ---- Annuaire : le moteur 3D cherche « GENESIS3D » dans la ROM et y trouve toutes les adresses utiles.
// L'ordre est recopié dans moteur3d/src/jeu.js : n'ajouter qu'à la fin.
#define A(x) ((u32)(x))
struct Genesis3DAnnuaire
{
    char marque[12];
    u32 version;
    u32 nombre;
    const void *adresses[48];
    u16 mesures[40];
};

__attribute__((used, section(".text.consts"))) const struct Genesis3DAnnuaire gGenesis3DAnnuaire =
{
    .marque = "GENESIS3D\0\0",
    .version = G3D_VERSION,
    .nombre = 48,
    .adresses =
    {
        &gGenesis3DCliche, &gGenesis3DActif, gMapGroups, &gBackupMapLayout, &gSaveBlock1Ptr, &gSaveBlock2Ptr, &gMain,
        gObjectEvents, gSprites, gObjectEventGraphicsInfoPointers, gFieldEffectObjectTemplatePointers,
        CB2_Overworld, BattleMainCB2, gPlttBufferUnfaded, gPlttBufferFaded, &gMapHeader, gRegionMapEntries,
        &gWeatherPtr, &gPlayerAvatar, UpdateShadowFieldEffect, sObjectEventSpritePalettes,
        gBattlerSpriteIds, &gBattlersCount, &gBattleEnvironment, gHealthboxSpriteIds, gBattlerPositions, &gBattleTypeFlags,
        gStringVar4, gDisplayedStringBattle, gSpeciesInfo, gBattleMons, gTasks,
        &gGenesis3DScenes,
    },
    .mesures =
    {
        sizeof(struct Genesis3DSprite), offsetof(struct Genesis3DCliche, sprites), offsetof(struct Genesis3DCliche, porte),
        sizeof(struct ObjectEvent), OBJECT_EVENTS_COUNT, sizeof(struct ObjectEventTemplate),
        offsetof(struct SaveBlock1, flags), offsetof(struct SaveBlock1, vars), offsetof(struct SaveBlock1, pos),
        sizeof(struct Sprite), sizeof(struct Tileset), sizeof(struct MapLayout), MAPSEC_COUNT, FLDEFFOBJ_SHINY_SPARKLE + 1,
        offsetof(struct SaveBlock2, playerName), offsetof(struct SaveBlock2, playerGender), OBJ_EVENT_ID_FOLLOWER,
        sizeof(struct SpeciesInfo), sizeof(struct BattlePokemon), offsetof(struct BattlePokemon, species), offsetof(struct SpeciesInfo, speciesName),
        offsetof(struct BattlePokemon, hp), offsetof(struct BattlePokemon, maxHP), offsetof(struct BattlePokemon, level),
    },
};
