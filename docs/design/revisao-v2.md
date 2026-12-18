# Revisão v2 — feedback do cliente (18/12/2026)

Esta revisão **tem prioridade** sobre `design-plan.md` onde houver conflito. Mantém-se: marca (cores, fontes, logo, tom), tokens, SEO/head, header, FAQ, revendedor, acessibilidade e reduced-motion.

## O que o cliente disse
1. "Tem muito pastel." A marca tem **quatro linhas** (doces, salgados, vinhos, azeites) e o site parece só de pastel de nata.
2. Quer imagens de **vinhos e azeites** (e salgados), não só pastel.
3. Quer movimento como o da landing "Scoopie" (profitize.com.br/build/landing-pages/scoopie). **Inspiração de técnica, não cópia**: nada de textos, layout exato ou assets dela.

## Técnicas observadas na referência (a reproduzir com a nossa marca)
- **Objeto que viaja**: o produto do hero, no fim da dobra, desce a página girando conforme o scroll e "pousa" na seção seguinte.
- **Hero com arco**: título gigante, fundo de uma cor que termina numa curva/onda grande, revelando a cor da seção seguinte.
- **Mural (scrapbook)**: cartões, polaroides e bilhetes espalhados e inclinados, com parallax em velocidades diferentes e leve tilt no hover.
- **Vitrine fixada por produto** (o coração da página): seção com pin; o produto fica no centro; a cada passo do scroll **trocam juntos**: cor de fundo inteira, palavra gigante atrás do produto, o produto (sai girando, entra girando) e um texto curto à esquerda com botão. Lateral direita: miniaturas verticais dos produtos (indicam o passo atual, clicáveis). Um **selo circular com texto girando** ("pedir agora · pedir agora ·"). Cartões de foto inclinados flutuando em volta do produto.
- **Faixa de texto gigante** atravessando a tela na horizontal (ligada ao scroll), com imagens arredondadas entre as palavras e produtos flutuando.
- **Rodapé grande**: título gigante, produtos empilhados, ícones sociais em círculos.

## Nova estrutura (ordem)
1. **Header** (mantém).
2. **Hero** — cobalto, termina em uma onda grande cor nata (o Atlântico). H1 (mesmo texto já definido). Pastel `nata-inteira` na base, parcialmente cortado pela dobra. **Ao rolar, ele é o objeto que viaja**: desce girando (rotate ~ -25° → 15°, scale 1 → 0.7) e pousa num espaço do mural.
3. **Mural "À mesa portuguesa"** (fundo nata): 6–8 cartões espalhados: ilustração do vinho com taça, do azeite, dos bolinhos de bacalhau, um azulejo (padrão SVG), um bilhete escrito à mão em DynaPuff ("Chegou fresquinho."), um cartão "De Portugal para o Brasil" com o selo, e o espaço onde pousa o pastel. Parallax por cartão (data-speed), rotações diferentes, tilt no hover (só pointer: fine).
4. **Vitrine** (pin, 4 passos; no mobile vira scroll vertical com snap ou 4 blocos empilhados):
   | Passo | Fundo | Palavra gigante | Produto | Texto curto |
   |---|---|---|---|---|
   | Doces | caramelo #C98A2E | NATA | foto `nata-escorrendo.webp` | Pastel de nata: folhado que estala, creme que escorre. |
   | Salgados | cobalto #1E3F8F | BACALHAU | `ilustra/bacalhau.svg` | Bolinho de bacalhau crocante por fora, macio por dentro. |
   | Vinhos | bordô #6B1E2E | VINHO | `ilustra/vinho.svg` | Vinhos portugueses selecionados para a mesa. |
   | Azeites | azeite #8A5A14 | AZEITE | `ilustra/azeite.svg` | Azeite português, do lagar para o seu pão. |
   Palavra gigante em DynaPuff, cor da palavra = tom mais claro/escuro do fundo (contraste decorativo, `aria-hidden`; o nome real do produto vai num h3). Texto sobre os fundos: usar nata (caramelo #C98A2E com texto tinta #0F1F4D, nunca nata sobre caramelo — ver tokens).
5. **Faixa gigante**: "do forno · do mar · da adega · do lagar" em DynaPuff enorme, corre na horizontal com o scroll (xPercent), com pílulas de imagem entre as palavras (pastel, bolinho, vinho, azeite) e sentido alternado numa segunda linha.
6. **Origem / travessia** (mantém o conteúdo e a lógica; **remover a foto do pastel** da equação — trocar pelas ilustrações `ilustra/cana.svg` e `ilustra/gemas.svg` lado a lado com "+").
7. **Revendedor** (mantém).
8. **FAQ** (mantém).
9. **Rodapé grande**: slogan gigante, pilha de produtos (foto `nata-trio.webp` + `vinho.svg` + `azeite.svg` + `bacalhau.svg` sobrepostos), selo, ícones sociais em círculos (SVG), créditos.

**Sai**: a seção "Mordida" inteira (pin longo só de pastel) e a imagem de pastel de "Onde comprar" (a seção "Onde comprar" vira um bloco compacto, sem foto, dentro do passo Doces da vitrine ou antes do revendedor).
**Contagem de pastel**: no máximo hero (viaja e pousa), vitrine/Doces, rodapé, e uma pílula na faixa.

## Ilustrações (feitas pelo designer-web em `src/assets/ilustra/`)
Estilo das ilustrações do branding book (págs. 6, 11): traço contínuo cobalto escuro #152C6B, cantos arredondados, preenchimentos chapados na paleta, brilhos simples em nata, simpático e "desenhado à mão", sem gradientes complexos. Cores próprias do produto são permitidas (vinho rubi, azeite dourado-esverdeado, massa dourada).
| Arquivo | viewBox | Conteúdo |
|---|---|---|
| `vinho.svg` | 0 0 400 800 | garrafa de vinho tinto (vidro escuro), rótulo nata com mini caravela, taça com vinho ao lado à direita, cabendo no quadro |
| `azeite.svg` | 0 0 400 800 | garrafa alta de azeite dourado, rótulo nata com ramo de oliveira, 3 azeitonas na base |
| `bacalhau.svg` | 0 0 800 600 | 3 bolinhos de bacalhau ovais dourados, um partido mostrando lascas, rodela de limão |
| `taca.svg` | 0 0 300 500 | taça de vinho tinto (para mural e faixa) |
| `azulejo.svg` | 0 0 200 200 | azulejo português cobalto sobre nata (padrão repetível) |
| `cana.svg` | 0 0 300 300 | cana-de-açúcar e cubos de açúcar |
| `gemas.svg` | 0 0 300 300 | tigela com gemas |
Sem texto dentro dos SVGs. Sem marcas reais. Cada SVG com `role="img"` e `<title>` em pt-BR.

## Movimento — regras
- GSAP + ScrollTrigger + Lenis (como já definido). Vitrine: uma timeline com pin e `scrub: 1`, `snap` aos 4 passos. Troca de fundo animando `backgroundColor` no container (aceitável aqui) ou camadas com opacity.
- Produto saindo: `rotation: -20, yPercent: -40, autoAlpha: 0`; entrando: de `rotation: 20, yPercent: 40`. Palavra gigante: letras sobem (split simples em spans).
- Selo giratório: `rotation: 360` infinito, 12s, linear; pausa com reduced-motion.
- Reduced motion / sem JS: hero estático, mural sem parallax, vitrine vira 4 blocos empilhados cada um com sua cor, faixa estática.

## Ajuste v2.1 — cliente (18/12/2026): "não misturar desenho com foto"
- **Foto real do pastel só no hero.** Todo o resto do site usa **ilustrações** (`src/assets/ilustra/`).
- Novas ilustrações: `pastel-nata.svg` (0 0 400 300, pastel inteiro com folhado em espiral e topo queimado) e `pastel-mordido.svg` (0 0 400 300, pastel mordido com creme escorrendo — a versão "food porn" em desenho).
- Substituições: vitrine/Doces → `pastel-mordido.svg`; mural (espaço do pastel) → `pastel-nata.svg`; faixa gigante → `pastel-nata.svg`; rodapé (pilha) → `pastel-nata.svg` no lugar de `nata-trio.webp`; og-image pode continuar com foto.
- **Objeto que viaja**: deixa de ser a foto. O pastel da foto fica no hero (gira, aproxima e sai com o hero). O objeto que viaja passa a ser o **pastel ilustrado** `pastel-nata.svg`, que sai do mural, desce girando e vira o produto do passo Doces da vitrine.
- As fotos `nata-*.webp` além de `nata-inteira` deixam de ser usadas no HTML (podem ficar na pasta).
