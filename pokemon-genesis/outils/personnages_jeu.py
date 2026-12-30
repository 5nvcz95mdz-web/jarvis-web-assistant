"""Inscrit dans le jeu les personnages dessinés par art/personnages.py : images, palettes, numéros d'objets. Relançable sans dommage.
usage : personnages_jeu.py <G>"""
import sys, os, subprocess
G = sys.argv[1]; R = G+'/work/genesis/'; ici = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ici+'/art')
from personnages import PERSONNAGES
D = 'graphics/object_events/pics/people/genesis'; subprocess.run([sys.executable, '-W', 'ignore', ici+'/art/personnages.py', R+D], check=True)
N = list(PERSONNAGES); C = [n.capitalize() for n in N]
def ecrire(f, t):
    if not os.path.exists(R+f) or open(R+f).read() != t: open(R+f, 'w').write(t)
def poser(f, avant, ajout, apres=False):
    s = open(R+f).read()
    if ajout in s: return
    assert s.count(avant) == 1, (f, avant, s.count(avant)); open(R+f, 'w').write(s.replace(avant, avant+ajout if apres else ajout+avant))
def bloc(f, avant, contenu): # l'assembleur du jeu ne sait pas lire un #include au milieu d'une énumération : les noms y sont écrits en place
    import re
    s = open(R+f).read(); d, z = '    // Genesis : personnages du récit (outils/personnages_jeu.py)\n', '    // Genesis : fin\n'
    t = re.sub(re.escape(d)+'.*?'+re.escape(z), '', s, flags=re.S).replace('#include "constants/genesis_personnages.h"\n', ''); assert t.count(avant) == 1, (f, avant); t = t.replace(avant, d+contenu+z+avant)
    if t != s: open(R+f, 'w').write(t)
T = '// Fichier produit par outils/personnages_jeu.py\n'
ecrire('src/data/object_events/genesis_personnages_images.h', T+''.join(f'const u32 gObjectEventPic_Genesis{c}[] = INCGFX_U32("{D}/{n}.png", ".4bpp", "-mwidth 2 -mheight 4");\nconst u16 gObjectEventPal_Genesis{c}[] = INCGFX_U16("{D}/{n}.png", ".gbapal");\n' for n, c in zip(N, C)))
ecrire('src/data/object_events/genesis_personnages_infos.h', T+''.join(f'''static const struct SpriteFrameImage sPicTable_Genesis{c}[] = {{
    overworld_ascending_frames(gObjectEventPic_Genesis{c}, 2, 4),
}};

const struct ObjectEventGraphicsInfo gObjectEventGraphicsInfo_Genesis{c} = {{
    .tileTag = TAG_NONE,
    .paletteTag = OBJ_EVENT_PAL_TAG_GENESIS_{n.upper()},
    .reflectionPaletteTag = OBJ_EVENT_PAL_TAG_NONE,
    .size = 256,
    .width = 16,
    .height = 32,
    .paletteSlot = PALSLOT_NPC_SPECIAL,
    .shadowSize = SHADOW_SIZE_M,
    .inanimate = FALSE,
    .tracks = TRACKS_FOOT,
    .compressionMode = OBJECT_EVENT_COMPRESSION_NONE,
    .oam = &gObjectEventBaseOam_16x32,
    .subspriteTables = sOamTables_16x32,
    .anims = sAnimTable_Standard,
    .images = sPicTable_Genesis{c},
}};

''' for n, c in zip(N, C)))
bloc('include/constants/event_objects.h', '    NUM_OBJ_EVENT_GFX,\n', ''.join(f'    OBJ_EVENT_GFX_GENESIS_{n.upper()},\n' for n in N))
poser('include/constants/event_objects.h', '#define OBJ_EVENT_PAL_TAG_SUBSTITUTE ', '\n'.join(f'#define OBJ_EVENT_PAL_TAG_GENESIS_{n.upper()} {0x1180+i:#x}' for i, n in enumerate(N))+'\n')
poser('src/data/object_events/object_event_graphics.h', 'const u16 gObjectEventPal_Npc1[] =', '#include "genesis_personnages_images.h"\n')
poser('src/data/object_events/object_event_graphics_info.h', 'const struct ObjectEventGraphicsInfo gObjectEventGraphicsInfo_Nurse = {', '#include "genesis_personnages_infos.h"\n')
poser('src/data/object_events/object_event_graphics_info_pointers.h', 'extern const struct ObjectEventGraphicsInfo gObjectEventGraphicsInfo_Nurse;\n', ''.join(f'extern const struct ObjectEventGraphicsInfo gObjectEventGraphicsInfo_Genesis{c};\n' for c in C))
poser('src/data/object_events/object_event_graphics_info_pointers.h', '    [OBJ_EVENT_GFX_NURSE] =', ''.join(f'    [OBJ_EVENT_GFX_GENESIS_{n.upper()}] = &gObjectEventGraphicsInfo_Genesis{c},\n' for n, c in zip(N, C)))
poser('src/event_object_movement.c', '    {gObjectEventPal_Npc1,                  OBJ_EVENT_PAL_TAG_NPC_1},\n', ''.join(f'    {{gObjectEventPal_Genesis{c}, OBJ_EVENT_PAL_TAG_GENESIS_{n.upper()}}},\n' for n, c in zip(N, C)))
print(len(N), 'personnages inscrits')
