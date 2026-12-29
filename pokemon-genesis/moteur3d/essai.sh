#!/usr/bin/env bash
# Assemble la page d'essai du décor : essai.sh <dossier de sortie> <dossier contenant node_modules>
set -e; ICI=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; NODE_PATH="$2/node_modules" "$2/node_modules/.bin/esbuild" "$ICI/src/essai_decor.js" --bundle --format=iife --loader:.png=dataurl --outfile="$1/decor.js" --log-level=warning
echo '<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:#000}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script src=decor.js></script>' > "$1/decor.html"
