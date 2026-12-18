#!/usr/bin/env bash
# Publica a pasta src/ no GitHub Pages (branch gh-pages).
# Uso: ./publicar.sh   (depois de commitar as mudanças na main)
set -euo pipefail
cd "$(dirname "$0")"
git subtree split --prefix src -b gh-pages-tmp >/dev/null
git push -f origin gh-pages-tmp:gh-pages
git branch -D gh-pages-tmp >/dev/null
echo "Publicado: https://ebasantos.github.io/sabores-atlantico-website/"
