# Sabores do Atlântico — site

Landing page da Sabores do Atlântico (Maringá-PR): pastel de nata, salgados, vinhos e azeites portugueses.

## Rodar localmente
Vite (sem framework) + GSAP + Lenis + Three.js:

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Site publicado
https://ebasantos.github.io/sabores-atlantico-website/

Para atualizar: `./publicar.sh` (roda o build e envia o `dist/` para a branch `gh-pages`).

## Estrutura
- `index.html` — o `<head>` (SEO) e a ordem das seções.
- `src/sections/` — uma seção por arquivo (HTML + CSS).
- `src/gl/` — o pastel de nata em 3D, gerado em código (`pastel.js`), e o palco Three.js (`palco.js`).
- `src/motion/` — animações presas à rolagem.
- `public/` — fontes, ilustrações, marca, robots e sitemap.
- `docs/brand/` — branding book e brief da marca.
- `docs/design/` — plano de design e revisões do cliente.
- `docs/seo/` — palavras-chave, head e dados estruturados.
- `.claude/` — agentes e skills usados para construir o site (ver `CLAUDE.md`).

## Pendências do cliente
Placeholders `[WHATSAPP]`, `[ENDEREÇO]`, `[INSTAGRAM]`, `[DOMINIO]`, `[FORM_ENDPOINT]` etc. estão marcados no HTML e listados em `docs/seo/keywords.md`.
