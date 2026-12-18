# Sabores do Atlântico — site

Landing page da Sabores do Atlântico (Maringá-PR): pastel de nata, salgados, vinhos e azeites portugueses.

## Rodar localmente
Site estático, sem build:

```bash
cd src && python3 -m http.server 8790
# abrir http://localhost:8790
```

## Site publicado
https://ebasantos.github.io/sabores-atlantico-website/

Para atualizar depois de commitar na `main`: `./publicar.sh` (envia a pasta `src/` para a branch `gh-pages`).

## Estrutura
- `src/` — site publicado (HTML, CSS, JS, assets). A raiz do deploy é `src/`.
- `docs/brand/` — branding book e brief da marca.
- `docs/design/` — plano de design e revisões do cliente.
- `docs/seo/` — palavras-chave, head e dados estruturados.
- `.claude/` — agentes e skills usados para construir o site (ver `CLAUDE.md`).

## Pendências do cliente
Placeholders `[WHATSAPP]`, `[ENDEREÇO]`, `[INSTAGRAM]`, `[DOMINIO]`, `[FORM_ENDPOINT]` etc. estão marcados no HTML e listados em `docs/seo/keywords.md`.
