/* Noyau de Pokémon Genesis 3D.
 *
 * Exécute le jeu (la ROM fabriquée depuis le projet) dans la page et donne au moteur 3D
 * un accès direct à la mémoire, aux sprites et au calque de texte. Aucun rendu du monde
 * n'est fait ici : le monde est affiché en 3D par le moteur (dossier ../src).
 *
 * S'appuie sur libmgba (MPL 2.0, https://mgba.io), non modifiée.
 */
#include <mgba/core/core.h>
#include <mgba/core/config.h>
#include <mgba/core/log.h>
#include <mgba/core/serialize.h>
#include <mgba/core/blip_buf.h>
#include <mgba/internal/gba/gba.h>
#include <mgba-util/vfs.h>
#include <emscripten.h>
#include <stdlib.h>
#include <string.h>

#define API EMSCRIPTEN_KEEPALIVE

static struct mCore* coeur;
static color_t image[256 * 160];
static uint32_t fautes;
static char derniere_faute[256];

static void journal(struct mLogger* l, int cat, enum mLogLevel niveau, const char* format, va_list a) {
    (void) l; (void) cat;
    if (!(niveau & (mLOG_FATAL | mLOG_ERROR)) && !strstr(format, "Jumped to invalid") && !strstr(format, "Illegal opcode")) return;
    ++fautes;
    vsnprintf(derniere_faute, sizeof derniere_faute, format, a);
}
static struct mLogger journaliste = { .log = journal };

static struct GBA* gba(void) { return coeur->board; }

API int n_demarrer(void) {
    if (coeur) return 1;
    mLogSetDefaultLogger(&journaliste);
    coeur = mCoreCreate(mPLATFORM_GBA);
    if (!coeur || !coeur->init(coeur)) return 0;
    mCoreInitConfig(coeur, NULL);
    mCoreConfigSetDefaultValue(&coeur->config, "idleOptimization", "detect");
    mCoreConfigSetDefaultIntValue(&coeur->config, "useBios", 0);
    mCoreConfigSetDefaultIntValue(&coeur->config, "skipBios", 1);
    mCoreConfigSetDefaultIntValue(&coeur->config, "volume", 0x100);
    coeur->setVideoBuffer(coeur, image, 256);
    coeur->setAudioBufferSize(coeur, 2048);
    mCoreLoadConfig(coeur);
    return 1;
}

/* La mémoire de la ROM et de la sauvegarde appartient à l'appelant et reste en place. */
API int n_charger(void* rom, uint32_t taille, void* sauvegarde, uint32_t taille_sauvegarde) {
    struct VFile* f = VFileFromMemory(rom, taille);
    if (!f || !coeur->loadROM(coeur, f)) return 0;
    struct VFile* s = VFileMemChunk(NULL, 131072);
    uint8_t* p = s->map(s, 131072, MAP_WRITE);
    memset(p, 0xFF, 131072);
    if (sauvegarde && taille_sauvegarde) memcpy(p, sauvegarde, taille_sauvegarde < 131072 ? taille_sauvegarde : 131072);
    s->unmap(s, p, 131072);
    coeur->loadSave(coeur, s);
    coeur->reset(coeur);
    return 1;
}

API void n_horloge(double secondes) { coeur->rtc.override = RTC_FAKE_EPOCH; coeur->rtc.value = (int64_t) (secondes * 1000.0); }
API void n_image(uint32_t touches) { coeur->setKeys(coeur, touches); coeur->runFrame(coeur); }
API uint32_t n_numero(void) { return coeur->frameCounter(coeur); }
API void n_calque(int n, int actif) { coeur->enableVideoLayer(coeur, n, actif); }
API uint32_t n_fautes(void) { return fautes; }
API const char* n_derniere_faute(void) { return derniere_faute; }

/* 0 image, 1 EWRAM, 2 IWRAM, 3 VRAM, 4 OAM, 5 palettes, 6 registres, 7 ROM */
API void* n_adresse(int quoi) {
    struct GBA* g = gba();
    switch (quoi) {
    case 0: return image;
    case 1: return g->memory.wram;
    case 2: return g->memory.iwram;
    case 3: return g->video.vram;
    case 4: return g->video.oam.raw;
    case 5: return g->video.palette;
    case 6: return g->memory.io;
    case 7: return g->memory.rom;
    }
    return NULL;
}

/* ---- Son : échantillons stéréo entrelacés, à la fréquence demandée ---- */
API void n_frequence(double hz) {
    double base = coeur->frequency(coeur);
    double rapport = 1.0; /* 60 images de page pour 59,7275 images de jeu : corrigé par l'appelant */
    blip_set_rates(coeur->getAudioChannel(coeur, 0), base * rapport, hz);
    blip_set_rates(coeur->getAudioChannel(coeur, 1), base * rapport, hz);
}
API int n_son(int16_t* sortie, int maxi) {
    blip_t* g = coeur->getAudioChannel(coeur, 0); blip_t* d = coeur->getAudioChannel(coeur, 1);
    int n = blip_samples_avail(g); if (n > maxi) n = maxi;
    blip_read_samples(g, sortie, n, 1); blip_read_samples(d, sortie + 1, n, 1);
    return n;
}

/* ---- Sauvegardes ---- */
API uint32_t n_sauvegarde(uint8_t* sortie) {
    void* s = NULL; size_t n = coeur->savedataClone(coeur, &s);
    if (n > 131072) n = 131072;
    if (s) { memcpy(sortie, s, n); free(s); }
    return n;
}
API uint32_t n_etat_taille(void) { return coeur->stateSize(coeur) + 131072 + 4096; }
API uint32_t n_etat_garder(uint8_t* sortie) {
    struct VFile* f = VFileMemChunk(NULL, 0);
    if (!mCoreSaveStateNamed(coeur, f, SAVESTATE_SAVEDATA | SAVESTATE_RTC)) { f->close(f); return 0; }
    uint32_t n = f->size(f); f->seek(f, 0, SEEK_SET); f->read(f, sortie, n); f->close(f);
    return n;
}
API int n_etat_reprendre(const uint8_t* entree, uint32_t n) {
    struct VFile* f = VFileFromConstMemory(entree, n);
    int ok = mCoreLoadStateNamed(coeur, f, SAVESTATE_SAVEDATA | SAVESTATE_RTC);
    f->close(f);
    return ok;
}

/* ---- Images pour le moteur 3D ---- */
static inline uint32_t couleur(uint16_t c) { /* BGR555 -> RGBA8 */
    uint32_t r = c & 31, v = (c >> 5) & 31, b = (c >> 10) & 31;
    return (r << 3 | r >> 2) | (v << 3 | v >> 2) << 8 | (b << 3 | b >> 2) << 16 | 0xFF000000u;
}

/* Sprite matériel n : image L x H, transparente hors du dessin. Renvoie L | H << 8, ou 0 s'il est éteint.
 * brut = 1 : couleurs de base (sans fondu) fournies par l'appelant dans pal (256 couleurs), sinon palette affichée. */
API uint32_t n_sprite(int n, uint32_t* sortie, int pas, const uint16_t* pal) {
    static const uint8_t L[3][4] = { { 8, 16, 32, 64 }, { 16, 32, 32, 64 }, { 8, 8, 16, 32 } };
    static const uint8_t H[3][4] = { { 8, 16, 32, 64 }, { 8, 8, 16, 32 }, { 16, 32, 32, 64 } };
    struct GBA* g = gba();
    const uint16_t* o = &g->video.oam.raw[n * 4];
    int forme = o[0] >> 14, affine = (o[0] >> 8) & 1;
    if (forme == 3 || (!affine && (o[0] & 0x200))) return 0;
    int l = L[forme][o[1] >> 14], h = H[forme][o[1] >> 14], pleine = (o[0] >> 13) & 1;
    int mh = !affine && (o[1] & 0x1000), mv = !affine && (o[1] & 0x2000);
    int tuile = o[2] & 0x3FF, bande = (o[2] >> 12) * 16, unidim = (g->memory.io[0] >> 6) & 1;
    const uint8_t* v = (const uint8_t*) g->video.vram + 0x10000;
    if (!pal) pal = g->video.palette + 256;
    int large = pleine ? 2 : 1;
    for (int ty = 0; ty < h / 8; ++ty) for (int tx = 0; tx < l / 8; ++tx) {
        int t = (tuile + (unidim ? (ty * (l / 8) + tx) * large : ty * 32 + tx * large)) & 0x3FF;
        const uint8_t* s = v + t * 32;
        for (int y = 0; y < 8; ++y) for (int x = 0; x < 8; ++x) {
            int c = pleine ? s[y * 8 + x] : (s[y * 4 + (x >> 1)] >> ((x & 1) * 4)) & 15;
            int dx = tx * 8 + x, dy = ty * 8 + y;
            if (mh) dx = l - 1 - dx;
            if (mv) dy = h - 1 - dy;
            sortie[dy * pas + dx] = c ? couleur(pal[pleine ? c : bande + c]) : 0;
        }
    }
    return l | h << 8;
}

/* Calque de décor en mode texte (0 à 3), 240 x 160, avec transparence. */
API int n_fond(int n, uint32_t* sortie, int seulement_fenetres) {
    struct GBA* g = gba();
    const uint16_t* io = g->memory.io;
    memset(sortie, 0, 240 * 160 * 4);
    if (!(io[0] & (0x100 << n)) || (io[0] & 0x80)) return 0;
    uint16_t c = io[(0x08 >> 1) + n];
    int ox = io[(0x10 >> 1) + n * 2] & 511, oy = io[(0x12 >> 1) + n * 2] & 511;
    const uint8_t* v = (const uint8_t*) g->video.vram; const uint8_t* tuiles = v + ((c >> 2) & 3) * 0x4000;
    const uint16_t* plan = (const uint16_t*) (v + ((c >> 8) & 31) * 0x800);
    int taille = c >> 14, pleine = (c >> 7) & 1, trouve = 0;
    int lm = (taille & 1) ? 511 : 255, hm = (taille & 2) ? 511 : 255;
    (void) seulement_fenetres;
    for (int y = 0; y < 160; ++y) {
        int py = (y + oy) & hm;
        for (int x = 0; x < 240; ++x) {
            int px = (x + ox) & lm;
            int bloc = (px >> 8) + ((py >> 8) << (taille == 3 ? 1 : 0));
            uint16_t e = plan[bloc * 1024 + ((py >> 3) & 31) * 32 + ((px >> 3) & 31)];
            int fx = px & 7, fy = py & 7;
            if (e & 0x400) fx = 7 - fx;
            if (e & 0x800) fy = 7 - fy;
            const uint8_t* s = tuiles + (e & 0x3FF) * (pleine ? 64 : 32);
            int i = pleine ? s[fy * 8 + fx] : (s[fy * 4 + (fx >> 1)] >> ((fx & 1) * 4)) & 15;
            if (!i) continue;
            sortie[y * 240 + x] = couleur(g->video.palette[pleine ? i : (e >> 12) * 16 + i]);
            ++trouve;
        }
    }
    return trouve;
}

/* LZ77 du BIOS : décompresse les tuiles d'origine que le moteur 3D utilise comme textures. */
API uint32_t n_lz77(const uint8_t* s, uint8_t* d, uint32_t maxi) {
    if ((s[0] & 0xF0) != 0x10) return 0;
    uint32_t n = s[1] | s[2] << 8 | s[3] << 16, i = 0; s += 4;
    if (n > maxi) return 0;
    while (i < n) {
        uint8_t f = *s++;
        for (int b = 7; b >= 0 && i < n; --b) {
            if (f >> b & 1) {
                int l = (s[0] >> 4) + 3, r = ((s[0] & 15) << 8 | s[1]) + 1; s += 2;
                while (l-- && i < n) { d[i] = d[i - r]; ++i; }
            } else d[i++] = *s++;
        }
    }
    return n;
}
