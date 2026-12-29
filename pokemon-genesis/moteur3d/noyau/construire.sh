#!/bin/bash
# Fabrique noyau.wasm + noyau.js : construire.sh <dossier de travail>
# Sources de libmgba 0.10.2 (MPL 2.0) prises dans l'archive publique d'Ubuntu, empreinte vérifiée.
set -e
ICI=$(cd "$(dirname "$0")" && pwd); T=${1:?dossier de travail}; mkdir -p "$T"; cd "$T"
F=mgba_0.10.2+dfsg.orig.tar.xz; SHA=8cbfce12c7e2f1dc682df8aacc74e6608cf40e146c926cc978358466df22425c
[ -f $F ] || curl -sSfLO http://archive.ubuntu.com/ubuntu/pool/universe/m/mgba/$F
echo "$SHA  $F" | sha256sum -c --quiet
[ -d src ] || { mkdir src; tar -xJf $F -C src --strip-components=1; }
D="-DM_CORE_GBA -DDISABLE_THREADING -DMINIMAL_CORE=2 -DMGBA_STANDALONE -DHAVE_STRDUP -DHAVE_STRNDUP -DHAVE_STRLCPY -DHAVE_LOCALTIME_R -DHAVE_SETLOCALE -DHAVE_LOCALE -DHAVE_STRTOF_L -DHAVE_SNPRINTF_L_NON -D_GNU_SOURCE -DENABLE_VFS"
cat > version.c <<V
#include <mgba/core/version.h>
MGBA_EXPORT const char* const gitCommit = "0.10.2"; MGBA_EXPORT const char* const gitCommitShort = "0.10.2"; MGBA_EXPORT const char* const gitBranch = ""; MGBA_EXPORT const int gitRevision = 0;
MGBA_EXPORT const char* const binaryName = "mgba"; MGBA_EXPORT const char* const projectName = "mGBA"; MGBA_EXPORT const char* const projectVersion = "0.10.2";
struct VFile; struct VFile* VFileOpenFD(const char* p, int f) { (void) p; (void) f; return 0; } /* aucun fichier dans une page */
struct VDir; struct VDir* VDirOpen(const char* p) { (void) p; return 0; }
V
# inih a été retiré de l'archive d'Ubuntu ; aucun fichier de réglages n'est lu ici : une ébauche suffit
mkdir -p compl/third-party/inih; cat > compl/third-party/inih/ini.h <<V
typedef int (*ini_handler)(void*, const char*, const char*, const char*); typedef char* (*ini_reader)(char*, int, void*);
static inline int ini_parse_stream(ini_reader r, void* s, ini_handler h, void* u) { (void) r; (void) s; (void) h; (void) u; return 0; }
static inline int ini_parse(const char* n, ini_handler h, void* u) { (void) n; (void) h; (void) u; return -1; }
V
C="src/src/arm/arm.c src/src/arm/decoder-arm.c src/src/arm/decoder.c src/src/arm/decoder-thumb.c src/src/arm/isa-arm.c src/src/arm/isa-thumb.c
$(for f in cheats config core input interface log map-cache cache-set directories bitmap-cache tile-cache mem-search rewind serialize sync timing; do echo src/src/core/$f.c; done)
$(for f in circle-buffer configuration crc32 formatting gbk-table hash string table vfs memory patch patch-fast patch-ips patch-ups; do echo src/src/util/$f.c; done) src/src/util/vfs/vfs-mem.c
src/src/gb/audio.c $(cd src/src/gba; for f in audio bios cart/ereader cart/gpio cart/matrix cart/vfame cheats cheats/codebreaker cheats/gameshark cheats/parv3 core dma gba hle-bios input io memory overrides renderers/cache-set renderers/common renderers/software-bg renderers/software-mode0 renderers/software-obj renderers/video-software savedata serialize sharkport sio sio/gbp sio/joybus timer video extra/proxy extra/battlechip; do echo src/src/gba/$f.c; done)
src/src/third-party/blip_buf/blip_buf.c"
mkdir -p obj; K=""; for c in $C $ICI/noyau.c version.c; do [ -f $c ] || { echo "absent : $c"; continue; }; K="$K $c"; done
compiler() { o=obj/$(echo "$1" | tr '/' '_').o; [ "$o" -nt "$1" ] || emcc -O3 -std=gnu11 -w $D -Isrc/include -Isrc/src -Isrc/src/third-party/blip_buf -Icompl -c "$1" -o "$o" || { echo "ÉCHEC $1"; exit 1; }; }
export -f compiler; export D
echo $K | tr ' ' '\n' | xargs -P 4 -I{} bash -c 'compiler {}'
emcc -O3 $(for c in $K; do echo obj/$(echo "$c" | tr '/' '_').o; done) -o noyau.js -s MODULARIZE=1 -s EXPORT_NAME=creerNoyau -s EXPORT_ES6=1 -s ENVIRONMENT=web -s SINGLE_FILE=0 -s ALLOW_MEMORY_GROWTH=1 -s INITIAL_MEMORY=100663296 -s FILESYSTEM=0 -s EXPORTED_FUNCTIONS=_malloc,_free -s EXPORTED_RUNTIME_METHODS=UTF8ToString --no-entry
# noyau de secours : le même en JavaScript pur, pour les aperçus qui interdisent WebAssembly
emcc -O3 $(for c in $K; do echo obj/$(echo "$c" | tr '/' '_').o; done) -o noyau_secours.js -s WASM=0 -s MODULARIZE=1 -s EXPORT_NAME=creerNoyau -s EXPORT_ES6=1 -s ENVIRONMENT=web -s ALLOW_MEMORY_GROWTH=1 -s INITIAL_MEMORY=100663296 -s FILESYSTEM=0 -s EXPORTED_FUNCTIONS=_malloc,_free -s EXPORTED_RUNTIME_METHODS=UTF8ToString --memory-init-file 0 --no-entry
ls -la noyau.js noyau.wasm noyau_secours.js
