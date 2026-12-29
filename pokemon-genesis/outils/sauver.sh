#!/usr/bin/env bash
# Point de contrôle : exporte les changements du moteur, contrôle ce qui sera public, enregistre et pousse.
#   outils/sauver.sh <dossier de travail> "message"
set -euo pipefail
G=$1; MSG=$2; ICI=$(cd "$(dirname "$0")/.." && pwd); T="$G/work/genesis"; BASE=11a7f5518c92964cc3b6151d7b080c2e19b31882
if [ -d "$T/.git" ]; then
  git -C "$T" add -A; git -C "$T" commit -q -m "$MSG" || true
  git -C "$T" diff --binary -U1 --no-renames --diff-filter=MD $BASE HEAD > "$ICI/correctifs/moteur.patch"
  rm -rf "$ICI/ajouts"; mkdir -p "$ICI/ajouts"
  git -C "$T" diff --name-only --no-renames --diff-filter=A $BASE HEAD | (cd "$T" && while read -r f; do mkdir -p "$ICI/ajouts/$(dirname "$f")"; cp "$f" "$ICI/ajouts/$f"; done)
fi
python3 "$ICI/outils/controle_publication.py" "$G" "$ICI"
cd "$ICI/.."; git add -A pokemon-genesis CLAUDE.md
git diff --cached --quiet && { echo "rien à enregistrer"; exit 0; }
git commit -q -m "$MSG" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_012p7fbvwEAjhsi2zQsyDyGG"
B=$(git branch --show-current); for i in 2 4 8 16 0; do git push -q -u origin "$B" && break; [ $i = 0 ] && exit 1; sleep $i; done
git log -1 --oneline
