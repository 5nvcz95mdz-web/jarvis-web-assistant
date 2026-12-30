#!/usr/bin/env bash
# Reconstruit tout l'environnement de travail à partir d'un conteneur vierge.
#   outils/amorcer.sh <archive.zip de la ROM> [dossier de travail]
# La ROM reste sur la machine : elle ne sert qu'à récupérer les textes français officiels.
set -euo pipefail
ZIP=${1:?archive ZIP de Pokémon Version Émeraude (France) attendue}
ICI=$(cd "$(dirname "$0")/.." && pwd); G=${2:-$HOME/genesis-travail}
export PRET=${PRET:-$([ -d /home/user/pret ] && echo /home/user/pret || echo "$HOME/pret")}; RHH=${RHH:-$([ -d /home/user/rh-hideout ] && echo /home/user/rh-hideout || echo "$HOME/rh-hideout")}
MOTEUR=11a7f5518c92964cc3b6151d7b080c2e19b31882      # pokeemerald-expansion 1.18.0 + correctifs
VANILLA=d2e25d26edb99e4341377c8c42af1c41e452a635      # pret/pokeemerald
mkdir -p "$G"/{original,rom,align,pokeapi,work}
echo "== paquets"; if ! command -v arm-none-eabi-gcc >/dev/null || [ ! -e /usr/include/mgba/core/core.h ] || [ ! -e /usr/share/dict/french ]; then
  apt-get update -qq; DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends gcc-arm-none-eabi binutils-arm-none-eabi libnewlib-arm-none-eabi libmgba-dev mgba-sdl libpng-dev zlib1g-dev wfrench >/dev/null; fi
python3 -c 'import elftools, PIL, numpy' 2>/dev/null || pip install -q pyelftools pillow numpy
echo "== ROM"; [ -e "$G/original/source.zip" ] || { cp "$ZIP" "$G/original/source.zip"; chmod 444 "$G/original/source.zip"; }
python3 -I - "$G" <<'PY'
import sys, zipfile, hashlib, os
G=sys.argv[1]; z=zipfile.ZipFile(G+'/original/source.zip'); n=[i for i in z.infolist() if i.filename.lower().endswith('.gba')][0]
d=z.read(n); assert hashlib.sha1(d).hexdigest()=='ca666651374d89ca439007bed54d839eb7bd14d0', 'ROM différente de celle auditée'
p=G+'/rom/emeraude_fr.gba'
if not os.path.exists(p): open(p,'wb').write(d); os.chmod(p,0o444)
print('ROM conforme')
PY
echo "== sources publiques"; mkdir -p "$PRET" "$RHH"
[ -d "$PRET/agbcc" ] || git clone -q --depth 1 https://github.com/pret/agbcc "$PRET/agbcc"
[ -d "$PRET/pokeemerald" ] || git clone -q https://github.com/pret/pokeemerald "$PRET/pokeemerald"
[ -d "$RHH/pokeemerald-expansion" ] || { git clone -q --depth 200 https://github.com/rh-hideout/pokeemerald-expansion "$RHH/pokeemerald-expansion"; git -C "$RHH/pokeemerald-expansion" cat-file -e $MOTEUR 2>/dev/null || git -C "$RHH/pokeemerald-expansion" fetch -q origin $MOTEUR; }
[ -x "$PRET/agbcc/agbcc" ] || (cd "$PRET/agbcc" && ./build.sh >/dev/null 2>&1)
[ -d "$PRET/pokeemerald/tools/agbcc" ] || (cd "$PRET/agbcc" && ./install.sh ../pokeemerald >/dev/null)
echo "== reconstruction de l'original (référence d'alignement)"; (cd "$PRET/pokeemerald" && { git checkout -q $VANILLA 2>/dev/null || true; } && make -s -j"$(nproc)" compare | tail -1)
if [ ! -e "$G/align/fr_tables.json" ]; then
  printf 'include Makefile\nprintobjs:\n\t@echo $(OBJS_REL)\n' > "$G/align/print.mk"
  (cd "$PRET/pokeemerald" && make -s -f "$G/align/print.mk" printobjs NODEP=1 2>/dev/null | tail -1 > "$G/align/objs.txt" && cd build/emerald && arm-none-eabi-ld --emit-relocs -T ../../ld_script.ld -o "$G/align/us_relocs.elf" $(cat "$G/align/objs.txt") -L ../../tools/agbcc/lib -lgcc -lc -L../../libagbsyscall -lagbsyscall 2>/dev/null; cp ../../pokeemerald.gba "$G/align/us.gba")
  python3 "$ICI/outils/align_fr.py" "$G/align/us_relocs.elf" "$G/align/us.gba" "$G/rom/emeraude_fr.gba" "$G/align/fr_syms.json"
  python3 "$ICI/outils/fr_dict.py" "$G" "$PRET/pokeemerald"; fi
echo "== noms officiels (PokéAPI)"; q(){ [ -s "$G/pokeapi/$1" ] || curl -sS --max-time 120 -A romhack-localisation-script -H 'Content-Type: application/json' -o "$G/pokeapi/$1" -d "$2" https://graphql.pokeapi.co/v1beta2; }
L(){ printf 'fr: %s(where:{language:{name:{_eq:\\"fr\\"}}}) { %s } en: %s(where:{language:{name:{_eq:\\"en\\"}}}) { %s }' "$1" "$2" "$1" "$2"; }
F(){ printf 'fl: %s(where:{language:{name:{_eq:\\"fr\\"}}}, order_by:{%s:desc}, limit:%s) { %s }' "$1" "$2" "$3" "$4"; }
q species.json   "{\"query\":\"{ pokemonspecies(order_by:{id:asc}) { id name $(L pokemonspeciesnames 'name genus') $(F pokemonspeciesflavortexts version_id 4 'flavor_text version_id') } }\"}"
q moves.json     "{\"query\":\"{ move(order_by:{id:asc}) { id name $(L movenames name) $(F moveflavortexts version_group_id 1 flavor_text) } }\"}"
q abilities.json "{\"query\":\"{ ability(order_by:{id:asc}) { id name $(L abilitynames name) $(F abilityflavortexts version_group_id 1 flavor_text) } }\"}"
q items.json     "{\"query\":\"{ item(order_by:{id:asc}) { id name $(L itemnames name) $(F itemflavortexts version_group_id 1 flavor_text) } }\"}"
echo "== arbre de travail"; ln -sfn "$ICI/outils" "$G/tools"; ln -sfn "$ICI/banc" "$G/harness"; ln -sfn "$ICI/l10n" "$G/l10n"
if [ ! -d "$G/work/genesis" ]; then
  cp -r "$RHH/pokeemerald-expansion" "$G/work/genesis"; cd "$G/work/genesis"; git checkout -q -B genesis $MOTEUR
  [ -s "$ICI/correctifs/moteur.patch" ] && git apply --whitespace=nowarn "$ICI/correctifs/moteur.patch"
  [ -d "$ICI/ajouts" ] && cp -r "$ICI/ajouts/." .
  git add -A; git commit -q -m "Pokémon Genesis : reprise depuis le dépôt" || true; fi
echo "== textes et images de la ROM fournie"; O="$ICI/outils"
[ -s "$G/align/messages_combat.json" ] || { python3 -W ignore "$O/inventory.py" "$G" "$RHH/pokeemerald-expansion" | sed -n 1p; python3 -W ignore "$O/messages_combat.py" "$G"; }
[ -d "$G/align/images_fr" ] || { python3 -W ignore "$O/graphismes_fr.py" "$G" | grep comparés; python3 -W ignore "$O/images_vers_png.py" "$G" | tail -2; }
[ -s "$G/align/noms_tables.json" ] || { python3 -W ignore "$O/construire.py" "$G" --sans-make; python3 -W ignore "$O/noms_tables.py" "$G" | sed -n 1p; }
echo "== page 3D"; [ -d "$G/m3d/node_modules/three" ] || { mkdir -p "$G/m3d"; (cd "$G/m3d" && npm init -y >/dev/null && V3=0.188.0 VE=0.28.2 && npm install --silent --no-audit --no-fund "esbuild@$VE" "three@$V3"); }
echo "== banc d'essai"; (cd "$ICI/banc" && gcc -O2 -w -o runner runner.c -lmgba)
cat <<FIN
Prêt.
  le jeu  : python3 -W ignore $ICI/outils/construire.py $G --livraison
  la page : (cd $ICI/moteur3d && NODE_PATH=$G/m3d/node_modules node construire.mjs <dossier de sortie> --rom $G/work/build/pokeemerald-release.gba)
FIN
