// Portes des cartes de Genesis (fichier écrit par pokemon-genesis/outils/art/export.py).
static const u8 sPorteGenesis0[] = INCBIN_U8("graphics/door_anims/genesis_0.bin");
static const u8 sPalettesPorteGenesis_12_12_12_12_12_12_12_12_12_12_12_12[] = {12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12};
static const u8 sPorteGenesis1[] = INCBIN_U8("graphics/door_anims/genesis_1.bin");
static const u8 sPorteGenesis2[] = INCBIN_U8("graphics/door_anims/genesis_2.bin");
static const u8 sPalettesPorteGenesis_9_9_12_12_12_12_12_12_12_12_12_12[] = {9, 9, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12};
static const u8 sPorteGenesis3[] = INCBIN_U8("graphics/door_anims/genesis_3.bin");
static const u8 sPorteGenesis4[] = INCBIN_U8("graphics/door_anims/genesis_4.bin");
static const u8 sPorteGenesis5[] = INCBIN_U8("graphics/door_anims/genesis_5.bin");
static const u8 sPorteGenesis6[] = INCBIN_U8("graphics/door_anims/genesis_6.bin");

#define PORTES_GENESIS \
    { .metatileNum = 662, .tileset = &gTileset_Genesis_Valaurore, .sound = DOOR_SOUND_NORMAL, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis0, .palettes = sPalettesPorteGenesis_12_12_12_12_12_12_12_12_12_12_12_12 }, \
    { .metatileNum = 662, .tileset = &gTileset_Genesis_Valaurore, .sound = DOOR_SOUND_NORMAL, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis1, .palettes = sPalettesPorteGenesis_12_12_12_12_12_12_12_12_12_12_12_12 }, \
    { .metatileNum = 623, .tileset = &gTileset_Genesis_Valaurore, .sound = DOOR_SOUND_NORMAL, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis2, .palettes = sPalettesPorteGenesis_9_9_12_12_12_12_12_12_12_12_12_12 }, \
    { .metatileNum = 623, .tileset = &gTileset_Genesis_Cote, .sound = DOOR_SOUND_NORMAL, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis3, .palettes = sPalettesPorteGenesis_12_12_12_12_12_12_12_12_12_12_12_12 }, \
    { .metatileNum = 662, .tileset = &gTileset_Genesis_Rosyeres, .sound = DOOR_SOUND_NORMAL, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis1, .palettes = sPalettesPorteGenesis_12_12_12_12_12_12_12_12_12_12_12_12 }, \
    { .metatileNum = 662, .tileset = &gTileset_Genesis_Rosyeres, .sound = DOOR_SOUND_NORMAL, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis0, .palettes = sPalettesPorteGenesis_12_12_12_12_12_12_12_12_12_12_12_12 }, \
    { .metatileNum = 571, .tileset = &gTileset_Genesis_BourgEnVol, .sound = DOOR_SOUND_NORMAL, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis4, .palettes = sPalettesPorteGenesis_12_12_12_12_12_12_12_12_12_12_12_12 }, \
    { .metatileNum = 749, .tileset = &gTileset_Genesis_BourgEnVol, .sound = DOOR_SOUND_NORMAL, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis5, .palettes = sPalettesPorteGenesis_12_12_12_12_12_12_12_12_12_12_12_12 }, \
    { .metatileNum = 764, .tileset = &gTileset_Genesis_BourgEnVol, .sound = DOOR_SOUND_SLIDING, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis6, .palettes = sPalettesPorteGenesis_12_12_12_12_12_12_12_12_12_12_12_12 },
