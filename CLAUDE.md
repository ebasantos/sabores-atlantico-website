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
- Stack: site estático sem build — HTML + CSS próprio (tokens em `src/css/tokens.css`) + JS vanilla. Animações com GSAP + ScrollTrigger e Lenis via CDN.
- Nunca escrever "Pastéis de Belém" (marca registrada). Usar "pastel de nata".
- Idioma do site: português (pt-BR).
- Dados reais do negócio (endereço, telefone, horários, cardápio) nunca são inventados: usar placeholders `[ASSIM]`.
