#ifndef GUARD_GENESIS_3D_H
#define GUARD_GENESIS_3D_H

// Liaison avec le moteur 3D (pokemon-genesis/moteur3d).
// Le jeu reste complet et jouable seul en 2D ; quand le moteur 3D l'exécute, il lit ici, une fois par image,
// tout ce qu'il faut pour afficher la même scène en 3D. Rien de la 3D n'est calculé par la GBA.

#define G3D_VERSION      1
#define G3D_SPRITES_MAX  72
#define G3D_PORTES_MAX   4

#define G3D_ATTACHE      1   // suit la carte (sinon : élément d'interface, fixe à l'écran)
#define G3D_JOUEUR       2
#define G3D_AFFINE       4
#define G3D_FIGE         8   // objet du décor (Poké Ball, rocher…), sans jambes

struct Genesis3DSprite
{
    const void *modele;      // sprite->template
    const void *fonction;    // sprite->callback
    s16 x, y;                // centre, en pixels, repère de la carte (marge de 7 cases comprise) ou de l'écran
    s16 x2, y2;              // décalage d'animation : saut, tremblement
    s8 coinX, coinY;
    u8 premier, nombre;      // entrées d'OAM
    u8 objet;                // numéro d'ObjectEvent + 1
    u8 drapeaux;
    u8 altitude;
    u8 direction;
};

struct Genesis3DPorte
{
    s16 x, y;
    u8 etat;                 // 0 fermée, 1 s'ouvre, 2 ouverte, 3 se ferme
    u8 serie;
    u16 vide;
};

struct Genesis3DCliche
{
    u32 image;               // augmente à chaque image affichée
    const void *ecran;       // gMain.callback2
    const void *vblank;      // gMain.vblankCallback
    s16 cameraX, cameraY;    // coin haut gauche de l'écran, en pixels, repère de la carte
    u8 groupe, numero;
    u8 nombre;               // sprites transmis
    u8 joueur;               // numéro de sprite du joueur + 1
    u8 avatar;               // gPlayerAvatar.flags
    u8 meteo;
    u8 fondu;                // 0 (visible) à 16 (couleur unie)
    u8 obscurite;            // grottes : 0 clair, plus = cercle plus petit
    u16 couleurFondu;
    u8 heure, minute;
    u8 enCombat;
    u8 verrou;               // commandes du joueur bloquées
    u8 portes;               // numéro de série de la dernière porte
    u8 transition;           // un combat est sur le point de commencer
    u8 annonce;              // change quand le nom du lieu doit s'afficher
    u8 vide[3];
    struct Genesis3DPorte porte[G3D_PORTES_MAX];
    struct Genesis3DSprite sprites[G3D_SPRITES_MAX];
};

extern struct Genesis3DCliche gGenesis3DCliche;
#define G3D_LIRE    1        // le moteur 3D lit le cliché
#define G3D_MONDE   2        // la carte courante est affichée en 3D : ombres et reflets 2D inutiles
extern u8 gGenesis3DActif;   // écrit par le moteur 3D

// Mise en scène demandée par les scripts (constantes SCENE_*) : les huit dernières demandes
#define G3D_SCENES_MAX   8
struct Genesis3DScenes
{
    u8 serie; // nombre de demandes depuis le démarrage ; la dernière est à la place serie % G3D_SCENES_MAX
    u8 vide[3];
    u16 file[G3D_SCENES_MAX]; // scène | argument << 8 (deux octets par demande : une structure en prendrait quatre)
};
extern struct Genesis3DScenes gGenesis3DScenes;

void Genesis3D_Scene(u32 scene, u32 argument);
void Genesis3D_Debuter(void);
bool32 Genesis3D_Noter(u32 sprite, u32 premier, u32 suivant);
void Genesis3D_Publier(void);
void Genesis3D_Porte(u32 x, u32 y, u32 etat);
bool32 Genesis3D_CombatArrive(void);
bool32 Genesis3D_Annoncer(void);

#endif // GUARD_GENESIS_3D_H
