#!/usr/bin/env bash
# Publica o site no GitHub Pages (branch gh-pages): gera o dist/ com o Vite e envia só ele.
# Uso: ./publicar.sh   (não depende de commit na main; o gh-pages recebe apenas o site pronto)
set -euo pipefail
cd "$(dirname "$0")"
REMOTO="$(git remote get-url origin)"
npm run build
touch dist/.nojekyll
TMP="$(mktemp -d)"
cp -R dist/. "$TMP/"
cd "$TMP"
git init -q -b gh-pages
git add -A
git commit -qm "Publica o site ($(date +%Y-%m-%d))"
git push -f "$REMOTO" gh-pages:gh-pages
cd - >/dev/null
rm -rf "$TMP"
echo "Publicado: https://ebasantos.github.io/sabores-atlantico-website/"
