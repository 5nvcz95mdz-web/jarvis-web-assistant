// Fichier écrit par pokemon-genesis/outils/art/export.py : ne pas modifier à la main.
static const u16 sPalettes_Genesis[][16] =
{
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/00.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/01.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/02.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/03.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/04.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/05.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/06.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/07.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/08.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/09.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/10.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/11.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/12.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/13.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/14.pal", ".gbapal"),
    INCGFX_U16("data/tilesets/secondary/genesis/palettes/15.pal", ".gbapal"),
};

static const u16 sAnimations_Genesis_Hauteurs[] = INCBIN_U16("data/tilesets/secondary/genesis_hauteurs/animations.bin");
static const struct AnimationTuiles sPlages_Genesis_Hauteurs[] =
{
    {sAnimations_Genesis_Hauteurs + 0, 720, 512, 10},
    {sAnimations_Genesis_Hauteurs + 160, 720, 522, 2},
    {sAnimations_Genesis_Hauteurs + 192, 720, 524, 2},
    {sAnimations_Genesis_Hauteurs + 224, 720, 526, 2},
    {sAnimations_Genesis_Hauteurs + 256, 720, 529, 6},
    {sAnimations_Genesis_Hauteurs + 352, 720, 535, 4},
    {sAnimations_Genesis_Hauteurs + 416, 720, 528, 1},
    {sAnimations_Genesis_Hauteurs + 432, 720, 539, 1},
    {sAnimations_Genesis_Hauteurs + 448, 720, 540, 17},
    {}
};

static const u32 sTuiles_Genesis_Hauteurs[] = INCGFX_U32("data/tilesets/secondary/genesis_hauteurs/tiles.png", ".4bpp.fastSmol", "-num_tiles 482 -Wnum_tiles");
static const u16 sMetatuiles_Genesis_Hauteurs[] = INCBIN_U16("data/tilesets/secondary/genesis_hauteurs/metatiles.bin");
static const u16 sCoucheHaute_Genesis_Hauteurs[] = INCBIN_U16("data/tilesets/secondary/genesis_hauteurs/couche_haute.bin");
static const u16 sAttributs_Genesis_Hauteurs[] = INCBIN_U16("data/tilesets/secondary/genesis_hauteurs/metatile_attributes.bin");
const struct Tileset gTileset_Genesis_Hauteurs =
{
    .isCompressed = TRUE,
    .isSecondary = TRUE,
    .tiles = sTuiles_Genesis_Hauteurs,
    .palettes = sPalettes_Genesis,
    .metatiles = sMetatuiles_Genesis_Hauteurs,
    .metatileAttributes = sAttributs_Genesis_Hauteurs,
    .callback = InitTilesetAnim_Genesis,
    .coucheHaute = sCoucheHaute_Genesis_Hauteurs,
    .animations = sPlages_Genesis_Hauteurs,
};

static const u16 sAnimations_Genesis_Valaurore[] = INCBIN_U16("data/tilesets/secondary/genesis_valaurore/animations.bin");
static const struct AnimationTuiles sPlages_Genesis_Valaurore[] =
{
    {sAnimations_Genesis_Valaurore + 0, 432, 512, 10},
    {sAnimations_Genesis_Valaurore + 160, 432, 522, 2},
    {sAnimations_Genesis_Valaurore + 192, 432, 524, 2},
    {sAnimations_Genesis_Valaurore + 224, 432, 526, 2},
    {sAnimations_Genesis_Valaurore + 256, 432, 528, 1},
    {sAnimations_Genesis_Valaurore + 272, 432, 529, 6},
    {sAnimations_Genesis_Valaurore + 368, 432, 535, 4},
    {}
};

static const u32 sTuiles_Genesis_Valaurore[] = INCGFX_U32("data/tilesets/secondary/genesis_valaurore/tiles.png", ".4bpp.fastSmol", "-num_tiles 499 -Wnum_tiles");
static const u16 sMetatuiles_Genesis_Valaurore[] = INCBIN_U16("data/tilesets/secondary/genesis_valaurore/metatiles.bin");
static const u16 sCoucheHaute_Genesis_Valaurore[] = INCBIN_U16("data/tilesets/secondary/genesis_valaurore/couche_haute.bin");
static const u16 sAttributs_Genesis_Valaurore[] = INCBIN_U16("data/tilesets/secondary/genesis_valaurore/metatile_attributes.bin");
const struct Tileset gTileset_Genesis_Valaurore =
{
    .isCompressed = TRUE,
    .isSecondary = TRUE,
    .tiles = sTuiles_Genesis_Valaurore,
    .palettes = sPalettes_Genesis,
    .metatiles = sMetatuiles_Genesis_Valaurore,
    .metatileAttributes = sAttributs_Genesis_Valaurore,
    .callback = InitTilesetAnim_Genesis,
    .coucheHaute = sCoucheHaute_Genesis_Valaurore,
    .animations = sPlages_Genesis_Valaurore,
};

static const u16 sAnimations_Genesis_Cote[] = INCBIN_U16("data/tilesets/secondary/genesis_cote/animations.bin");
static const struct AnimationTuiles sPlages_Genesis_Cote[] =
{
    {sAnimations_Genesis_Cote + 0, 256, 528, 1},
    {sAnimations_Genesis_Cote + 16, 256, 535, 4},
    {sAnimations_Genesis_Cote + 80, 256, 526, 2},
    {sAnimations_Genesis_Cote + 112, 256, 512, 9},
    {}
};

static const u32 sTuiles_Genesis_Cote[] = INCGFX_U32("data/tilesets/secondary/genesis_cote/tiles.png", ".4bpp.fastSmol", "-num_tiles 406 -Wnum_tiles");
static const u16 sMetatuiles_Genesis_Cote[] = INCBIN_U16("data/tilesets/secondary/genesis_cote/metatiles.bin");
static const u16 sCoucheHaute_Genesis_Cote[] = INCBIN_U16("data/tilesets/secondary/genesis_cote/couche_haute.bin");
static const u16 sAttributs_Genesis_Cote[] = INCBIN_U16("data/tilesets/secondary/genesis_cote/metatile_attributes.bin");
const struct Tileset gTileset_Genesis_Cote =
{
    .isCompressed = TRUE,
    .isSecondary = TRUE,
    .tiles = sTuiles_Genesis_Cote,
    .palettes = sPalettes_Genesis,
    .metatiles = sMetatuiles_Genesis_Cote,
    .metatileAttributes = sAttributs_Genesis_Cote,
    .callback = InitTilesetAnim_Genesis,
    .coucheHaute = sCoucheHaute_Genesis_Cote,
    .animations = sPlages_Genesis_Cote,
};

static const u16 sAnimations_Genesis_Rosyeres[] = INCBIN_U16("data/tilesets/secondary/genesis_rosyeres/animations.bin");
static const struct AnimationTuiles sPlages_Genesis_Rosyeres[] =
{
    {sAnimations_Genesis_Rosyeres + 0, 384, 512, 10},
    {sAnimations_Genesis_Rosyeres + 160, 384, 522, 2},
    {sAnimations_Genesis_Rosyeres + 192, 384, 524, 2},
    {sAnimations_Genesis_Rosyeres + 224, 384, 526, 2},
    {sAnimations_Genesis_Rosyeres + 256, 384, 528, 1},
    {sAnimations_Genesis_Rosyeres + 272, 384, 539, 1},
    {sAnimations_Genesis_Rosyeres + 288, 384, 529, 2},
    {sAnimations_Genesis_Rosyeres + 320, 384, 531, 4},
    {}
};

static const u32 sTuiles_Genesis_Rosyeres[] = INCGFX_U32("data/tilesets/secondary/genesis_rosyeres/tiles.png", ".4bpp.fastSmol", "-num_tiles 318 -Wnum_tiles");
static const u16 sMetatuiles_Genesis_Rosyeres[] = INCBIN_U16("data/tilesets/secondary/genesis_rosyeres/metatiles.bin");
static const u16 sCoucheHaute_Genesis_Rosyeres[] = INCBIN_U16("data/tilesets/secondary/genesis_rosyeres/couche_haute.bin");
static const u16 sAttributs_Genesis_Rosyeres[] = INCBIN_U16("data/tilesets/secondary/genesis_rosyeres/metatile_attributes.bin");
const struct Tileset gTileset_Genesis_Rosyeres =
{
    .isCompressed = TRUE,
    .isSecondary = TRUE,
    .tiles = sTuiles_Genesis_Rosyeres,
    .palettes = sPalettes_Genesis,
    .metatiles = sMetatuiles_Genesis_Rosyeres,
    .metatileAttributes = sAttributs_Genesis_Rosyeres,
    .callback = InitTilesetAnim_Genesis,
    .coucheHaute = sCoucheHaute_Genesis_Rosyeres,
    .animations = sPlages_Genesis_Rosyeres,
};

static const u16 sAnimations_Genesis_Route101[] = INCBIN_U16("data/tilesets/secondary/genesis_route_101/animations.bin");
static const struct AnimationTuiles sPlages_Genesis_Route101[] =
{
    {sAnimations_Genesis_Route101 + 0, 304, 512, 10},
    {sAnimations_Genesis_Route101 + 160, 304, 522, 2},
    {sAnimations_Genesis_Route101 + 192, 304, 524, 2},
    {sAnimations_Genesis_Route101 + 224, 304, 528, 1},
    {sAnimations_Genesis_Route101 + 240, 304, 529, 2},
    {sAnimations_Genesis_Route101 + 272, 304, 526, 2},
    {}
};

static const u32 sTuiles_Genesis_Route101[] = INCGFX_U32("data/tilesets/secondary/genesis_route_101/tiles.png", ".4bpp.fastSmol", "-num_tiles 321 -Wnum_tiles");
static const u16 sMetatuiles_Genesis_Route101[] = INCBIN_U16("data/tilesets/secondary/genesis_route_101/metatiles.bin");
static const u16 sCoucheHaute_Genesis_Route101[] = INCBIN_U16("data/tilesets/secondary/genesis_route_101/couche_haute.bin");
static const u16 sAttributs_Genesis_Route101[] = INCBIN_U16("data/tilesets/secondary/genesis_route_101/metatile_attributes.bin");
const struct Tileset gTileset_Genesis_Route101 =
{
    .isCompressed = TRUE,
    .isSecondary = TRUE,
    .tiles = sTuiles_Genesis_Route101,
    .palettes = sPalettes_Genesis,
    .metatiles = sMetatuiles_Genesis_Route101,
    .metatileAttributes = sAttributs_Genesis_Route101,
    .callback = InitTilesetAnim_Genesis,
    .coucheHaute = sCoucheHaute_Genesis_Route101,
    .animations = sPlages_Genesis_Route101,
};

static const u16 sAnimations_Genesis_BourgEnVol[] = INCBIN_U16("data/tilesets/secondary/genesis_bourg_en_vol/animations.bin");
static const struct AnimationTuiles sPlages_Genesis_BourgEnVol[] =
{
    {sAnimations_Genesis_BourgEnVol + 0, 384, 512, 10},
    {sAnimations_Genesis_BourgEnVol + 160, 384, 522, 2},
    {sAnimations_Genesis_BourgEnVol + 192, 384, 524, 2},
    {sAnimations_Genesis_BourgEnVol + 224, 384, 528, 1},
    {sAnimations_Genesis_BourgEnVol + 240, 384, 529, 6},
    {sAnimations_Genesis_BourgEnVol + 336, 384, 526, 2},
    {sAnimations_Genesis_BourgEnVol + 368, 384, 535, 1},
    {}
};

static const u32 sTuiles_Genesis_BourgEnVol[] = INCGFX_U32("data/tilesets/secondary/genesis_bourg_en_vol/tiles.png", ".4bpp.fastSmol", "-num_tiles 398 -Wnum_tiles");
static const u16 sMetatuiles_Genesis_BourgEnVol[] = INCBIN_U16("data/tilesets/secondary/genesis_bourg_en_vol/metatiles.bin");
static const u16 sCoucheHaute_Genesis_BourgEnVol[] = INCBIN_U16("data/tilesets/secondary/genesis_bourg_en_vol/couche_haute.bin");
static const u16 sAttributs_Genesis_BourgEnVol[] = INCBIN_U16("data/tilesets/secondary/genesis_bourg_en_vol/metatile_attributes.bin");
const struct Tileset gTileset_Genesis_BourgEnVol =
{
    .isCompressed = TRUE,
    .isSecondary = TRUE,
    .tiles = sTuiles_Genesis_BourgEnVol,
    .palettes = sPalettes_Genesis,
    .metatiles = sMetatuiles_Genesis_BourgEnVol,
    .metatileAttributes = sAttributs_Genesis_BourgEnVol,
    .callback = InitTilesetAnim_Genesis,
    .coucheHaute = sCoucheHaute_Genesis_BourgEnVol,
    .animations = sPlages_Genesis_BourgEnVol,
};

static const u16 sAnimations_Genesis_Route102[] = INCBIN_U16("data/tilesets/secondary/genesis_route_102/animations.bin");
static const struct AnimationTuiles sPlages_Genesis_Route102[] =
{
    {sAnimations_Genesis_Route102 + 0, 288, 512, 10},
    {sAnimations_Genesis_Route102 + 160, 288, 522, 2},
    {sAnimations_Genesis_Route102 + 192, 288, 529, 2},
    {sAnimations_Genesis_Route102 + 224, 288, 531, 4},
    {}
};

static const u32 sTuiles_Genesis_Route102[] = INCGFX_U32("data/tilesets/secondary/genesis_route_102/tiles.png", ".4bpp.fastSmol", "-num_tiles 294 -Wnum_tiles");
static const u16 sMetatuiles_Genesis_Route102[] = INCBIN_U16("data/tilesets/secondary/genesis_route_102/metatiles.bin");
static const u16 sCoucheHaute_Genesis_Route102[] = INCBIN_U16("data/tilesets/secondary/genesis_route_102/couche_haute.bin");
static const u16 sAttributs_Genesis_Route102[] = INCBIN_U16("data/tilesets/secondary/genesis_route_102/metatile_attributes.bin");
const struct Tileset gTileset_Genesis_Route102 =
{
    .isCompressed = TRUE,
    .isSecondary = TRUE,
    .tiles = sTuiles_Genesis_Route102,
    .palettes = sPalettes_Genesis,
    .metatiles = sMetatuiles_Genesis_Route102,
    .metatileAttributes = sAttributs_Genesis_Route102,
    .callback = InitTilesetAnim_Genesis,
    .coucheHaute = sCoucheHaute_Genesis_Route102,
    .animations = sPlages_Genesis_Route102,
};

static const u16 sAnimations_Genesis_Route103[] = INCBIN_U16("data/tilesets/secondary/genesis_route_103/animations.bin");
static const struct AnimationTuiles sPlages_Genesis_Route103[] =
{
    {sAnimations_Genesis_Route103 + 0, 208, 512, 10},
    {sAnimations_Genesis_Route103 + 160, 208, 526, 2},
    {sAnimations_Genesis_Route103 + 192, 208, 539, 1},
    {}
};

static const u32 sTuiles_Genesis_Route103[] = INCGFX_U32("data/tilesets/secondary/genesis_route_103/tiles.png", ".4bpp.fastSmol", "-num_tiles 319 -Wnum_tiles");
static const u16 sMetatuiles_Genesis_Route103[] = INCBIN_U16("data/tilesets/secondary/genesis_route_103/metatiles.bin");
static const u16 sCoucheHaute_Genesis_Route103[] = INCBIN_U16("data/tilesets/secondary/genesis_route_103/couche_haute.bin");
static const u16 sAttributs_Genesis_Route103[] = INCBIN_U16("data/tilesets/secondary/genesis_route_103/metatile_attributes.bin");
const struct Tileset gTileset_Genesis_Route103 =
{
    .isCompressed = TRUE,
    .isSecondary = TRUE,
    .tiles = sTuiles_Genesis_Route103,
    .palettes = sPalettes_Genesis,
    .metatiles = sMetatuiles_Genesis_Route103,
    .metatileAttributes = sAttributs_Genesis_Route103,
    .callback = InitTilesetAnim_Genesis,
    .coucheHaute = sCoucheHaute_Genesis_Route103,
    .animations = sPlages_Genesis_Route103,
};

static const u32 sTuiles_Genesis_Clementi[] = INCGFX_U32("data/tilesets/secondary/genesis_clementi/tiles.png", ".4bpp.fastSmol", "-num_tiles 218 -Wnum_tiles");
static const u16 sMetatuiles_Genesis_Clementi[] = INCBIN_U16("data/tilesets/secondary/genesis_clementi/metatiles.bin");
static const u16 sCoucheHaute_Genesis_Clementi[] = INCBIN_U16("data/tilesets/secondary/genesis_clementi/couche_haute.bin");
static const u16 sAttributs_Genesis_Clementi[] = INCBIN_U16("data/tilesets/secondary/genesis_clementi/metatile_attributes.bin");
const struct Tileset gTileset_Genesis_Clementi =
{
    .isCompressed = TRUE,
    .isSecondary = TRUE,
    .tiles = sTuiles_Genesis_Clementi,
    .palettes = sPalettes_Genesis,
    .metatiles = sMetatuiles_Genesis_Clementi,
    .metatileAttributes = sAttributs_Genesis_Clementi,
    .callback = InitTilesetAnim_Genesis,
    .coucheHaute = sCoucheHaute_Genesis_Clementi,
    .animations = NULL,
};
