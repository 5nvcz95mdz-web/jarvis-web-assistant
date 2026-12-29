// Headless GBA runner: line protocol on stdin/stdout, built on libmgba.
#include <mgba/flags.h>
#include <mgba/core/core.h>
#include <mgba/core/log.h>
#include <mgba/core/serialize.h>
#include <mgba/core/config.h>
#include <mgba/gba/interface.h>
#include <mgba/internal/gba/gba.h>
#include <mgba/internal/arm/arm.h>
#include <mgba-util/vfs.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <fcntl.h>

static struct mCore* core;
static color_t* fb;
static unsigned W, H;
static FILE* logf_;
static unsigned long crashes;

static void logger(struct mLogger* l, int cat, enum mLogLevel lvl, const char* fmt, va_list a) {
    char buf[1024];
    vsnprintf(buf, sizeof buf, fmt, a);
    const char* id = mLogCategoryId(cat);
    if (!id) id = "?";
    // Keep the game's own debug prints and any emulator warning that signals a real fault.
    int game = strstr(id, "debug") != NULL;
    int bad = (lvl & (mLOG_FATAL | mLOG_ERROR)) || strstr(buf, "Bad memory") || strstr(buf, "Jumped to invalid") || strstr(buf, "Illegal opcode") || strstr(buf, "Hit illegal");
    if (bad && !game) crashes++;
    if (logf_ && (game || bad)) {
        fprintf(logf_, "[%s:%d] %s", id, lvl, buf);
        if (bad && !game && core && core->cpu) { // d'où vient la faute : compteur de programme, adresse de retour, pile
            struct ARMCore* cpu = core->cpu;
            fprintf(logf_, " pc=%08x lr=%08x r0=%08x r1=%08x pile:", cpu->gprs[15], cpu->gprs[14], cpu->gprs[0], cpu->gprs[1]);
            uint32_t sp = cpu->gprs[13];
            for (int i = 0; i < 48; i++) {
                uint32_t v = 0;
                if (sp + i * 4 >= 0x03000000 && sp + i * 4 < 0x03008000) v = ((uint32_t*) ((struct GBA*) core->board)->memory.iwram)[(sp + i * 4 - 0x03000000) / 4];
                if ((v >> 24) == 8 || (v >> 24) == 9) fprintf(logf_, " %08x", v);
            }
        }
        fputc('\n', logf_); fflush(logf_);
    }
}
static struct mLogger L = { .log = logger };

static void shot(const char* path) {
    FILE* f = fopen(path, "wb");
    if (!f) { puts("ERR open"); return; }
    fprintf(f, "P6\n%u %u\n255\n", W, H);
    for (unsigned y = 0; y < H; y++) for (unsigned x = 0; x < W; x++) {
        color_t c = fb[y * W + x];
        unsigned char p[3] = { c & 0xFF, (c >> 8) & 0xFF, (c >> 16) & 0xFF };
        fwrite(p, 1, 3, f);
    }
    fclose(f);
}

int main(int argc, char** argv) {
    static char line[1 << 16];
    logf_ = argc > 1 ? fopen(argv[1], "a") : NULL;
    mLogSetDefaultLogger(&L);
    core = mCoreCreate(mPLATFORM_GBA);
    core->init(core);
    mCoreInitConfig(core, NULL);
    mCoreConfigSetDefaultValue(&core->config, "idleOptimization", "detect");
    mCoreConfigSetDefaultIntValue(&core->config, "useBios", 0);
    mCoreConfigSetDefaultIntValue(&core->config, "skipBios", 1);
    core->desiredVideoDimensions(core, &W, &H);
    fb = calloc(W * H, sizeof(color_t));
    core->setVideoBuffer(core, fb, W);
    mCoreLoadConfig(core);
    while (fgets(line, sizeof line, stdin)) {
        line[strcspn(line, "\r\n")] = 0;
        char c[32]; int off = 0;
        if (sscanf(line, "%31s %n", c, &off) < 1) continue;
        char* a = line + off;
        if (!strcmp(c, "load")) {
            struct VFile* vf = VFileOpen(a, O_RDONLY);
            if (!vf || !core->loadROM(core, vf)) { puts("ERR rom"); fflush(stdout); continue; }
            core->rtc.override = RTC_FAKE_EPOCH; core->rtc.value = 1782900000000LL;
            struct VFile* sv = VFileMemChunk(NULL, 131072);
            void* p = sv->map(sv, 131072, MAP_WRITE); memset(p, 0xFF, 131072); sv->unmap(sv, p, 131072);
            core->loadSave(core, sv);
            core->reset(core);
            puts("OK");
        } else if (!strcmp(c, "run")) {
            unsigned n = 1, k = 0; sscanf(a, "%u %x", &n, &k);
            core->setKeys(core, k);
            for (unsigned i = 0; i < n; i++) core->runFrame(core);
            printf("OK %u\n", core->frameCounter(core));
        } else if (!strcmp(c, "shot")) { shot(a); puts("OK");
        } else if (!strcmp(c, "r8")) { printf("%u\n", core->busRead8(core, strtoul(a, 0, 0)));
        } else if (!strcmp(c, "r16")) { printf("%u\n", core->busRead16(core, strtoul(a, 0, 0)));
        } else if (!strcmp(c, "r32")) { printf("%u\n", core->busRead32(core, strtoul(a, 0, 0)));
        } else if (!strcmp(c, "rb")) {
            unsigned ad = 0, n = 0; sscanf(a, "%i %u", (int*)&ad, &n);
            for (unsigned i = 0; i < n; i++) printf("%02x", core->busRead8(core, ad + i) & 0xFF);
            puts("");
        } else if (!strcmp(c, "w8")) { unsigned ad, v; sscanf(a, "%i %i", (int*)&ad, (int*)&v); core->busWrite8(core, ad, v); puts("OK");
        } else if (!strcmp(c, "w16")) { unsigned ad, v; sscanf(a, "%i %i", (int*)&ad, (int*)&v); core->busWrite16(core, ad, v); puts("OK");
        } else if (!strcmp(c, "w32")) { unsigned ad, v; sscanf(a, "%i %i", (int*)&ad, (int*)&v); core->busWrite32(core, ad, v); puts("OK");
        } else if (!strcmp(c, "wb")) {
            unsigned ad; int o2 = 0; sscanf(a, "%i %n", (int*)&ad, &o2);
            for (char* h = a + o2; h[0] && h[1]; h += 2) { char t[3] = { h[0], h[1], 0 }; core->busWrite8(core, ad++, strtoul(t, 0, 16)); }
            puts("OK");
        } else if (!strcmp(c, "reg")) { uint32_t v = 0; core->readRegister(core, a, &v); printf("%u\n", v);
        } else if (!strcmp(c, "ss")) { struct VFile* vf = VFileOpen(a, O_CREAT | O_TRUNC | O_RDWR); int ok = vf && mCoreSaveStateNamed(core, vf, SAVESTATE_SAVEDATA | SAVESTATE_RTC); if (vf) vf->close(vf); puts(ok ? "OK" : "ERR ss");
        } else if (!strcmp(c, "ls")) { struct VFile* vf = VFileOpen(a, O_RDONLY); int ok = vf && mCoreLoadStateNamed(core, vf, SAVESTATE_SAVEDATA | SAVESTATE_RTC); if (vf) vf->close(vf); puts(ok ? "OK" : "ERR ls");
        } else if (!strcmp(c, "savout")) { void* s = NULL; size_t n = core->savedataClone(core, &s); FILE* f = fopen(a, "wb"); if (f) { fwrite(s, 1, n, f); fclose(f); } free(s); printf("OK %zu\n", n);
        } else if (!strcmp(c, "savin")) { FILE* f = fopen(a, "rb"); static unsigned char b[131072]; size_t n = f ? fread(b, 1, sizeof b, f) : 0; if (f) fclose(f); printf("%s\n", core->savedataRestore(core, b, n, true) ? "OK" : "ERR savin");
        } else if (!strcmp(c, "rtc")) { core->rtc.override = RTC_FAKE_EPOCH; core->rtc.value = strtoll(a, 0, 0) * 1000LL; puts("OK");
        } else if (!strcmp(c, "reset")) { core->reset(core); puts("OK");
        } else if (!strcmp(c, "faults")) { printf("%lu\n", crashes);
        } else if (!strcmp(c, "frame")) { printf("%u\n", core->frameCounter(core));
        } else if (!strcmp(c, "layer")) { unsigned id, e; sscanf(a, "%u %u", &id, &e); core->enableVideoLayer(core, id, e); puts("OK");
        } else if (!strcmp(c, "quit")) break;
        else puts("ERR cmd");
        fflush(stdout);
    }
    return 0;
}
