# Sabores do Atlântico — Site

## Estrutura do projeto

```
.claude/
  agents/            # subagentes do projeto
    designer-web.md      → direção visual, plano de design, tokens
    dev-frontend.md      → implementação das páginas
    especialista-seo.md  → palavras-chave, meta tags, schema, sitemap
    revisor-qa.md        → auditoria (somente leitura)
  skills/            # skills carregadas pelos agentes
    frontend-design/     → direção estética distinta, anti-templates
    ui-ux-pro-max/       → regras de UI/UX, acessibilidade, checklist
    ui-design-system/    → design tokens e handoff
    seo-optimizer/       → SEO on-page, técnico e local
docs/
  design/            # design-plan.md, tokens.css/json (gerados pelo designer-web)
  seo/               # keywords.md (gerado pelo especialista-seo)
src/                 # código do site
```

## Fluxo de trabalho para criar/alterar uma página

1. **designer-web** → plano de design + tokens em `docs/design/`
2. **especialista-seo** → palavras-chave, title e meta da página em `docs/seo/`
3. **dev-frontend** → implementa em `src/` usando os tokens e os dados de SEO
4. **revisor-qa** → audita; se reprovar, volta para o dev-frontend

Etapas 1 e 2 podem rodar em paralelo.

## Convenções
- Brief da marca: `docs/brand/brief.md` (resumo do `branding-book.pdf`). Ler antes de qualquer tarefa.
- Stack (v4, tradicional): Vite sem framework, sem 3D. `index.html` tem o head e a ordem das seções (`<!-- @secao nome -->`); cada seção em `src/sections/nome.html|.css`; cores e componentes (título chapéu + palavra manuscrita, botão, festão, moldura) em `src/styles/base.css`; `src/main.js` só faz menu, surgir ao rolar e vídeos. Fotos e vídeos do pastel em `public/assets/foto` e `public/assets/video` (da Pura Nata, que a Sabores revende, com autorização). A versão 3D anterior está no branch `v3-3d`. Build exige Node ≥ 20 (`PATH=/opt/homebrew/opt/node@24/bin:$PATH`). Publicar: `./publicar.sh` (build + gh-pages).
- Caminhos de imagem nas seções sempre relativos (`assets/...`), nunca `/assets/...`: o site roda numa subpasta no GitHub Pages.
- O código-base veio de um template pago (`site-template/`, fora do git): nunca commitar o template nem o prompt dele.
- Nunca escrever "Pastéis de Belém" (marca registrada). Usar "pastel de nata".
- Idioma do site: português (pt-BR).
- Dados reais do negócio (endereço, telefone, horários, cardápio) nunca são inventados: usar placeholders `[ASSIM]`.
