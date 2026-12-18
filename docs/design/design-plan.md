# Plano de design — landing Sabores do Atlântico

Autor: designer-web. Base: `docs/brand/brief.md`, fotos em `src/assets/img/`, logo em `src/assets/brand/`.
Tokens: `src/css/tokens.css` (todas as cores, tamanhos, durações e easings citados aqui existem lá).
Stack: HTML + CSS + JS vanilla, GSAP 3 + ScrollTrigger (+ MotionPathPlugin) e Lenis via CDN.

---

## 1. Conceito central: "o fio de creme"

**A página é comer um pastel de nata, e o creme que escorre dele vira o caminho pelo oceano.** O scroll leva o pastel de inteiro a mordido, partido e escorrendo; a gota que cai dele não para: vira um fio de creme que atravessa o Atlântico na história, liga Brasil e Portugal e termina pingando no rodapé, onde está a logo.

Isso dá à página um único fio condutor visual (literalmente uma linha cor de creme, `--foto-creme`) em vez de efeitos soltos por seção, e amarra as duas metades do posicionamento: desejo (o creme) e origem (a travessia).

Ritmo de fundo: as seções alternam **cobalto (o mar)** e **nata (o creme)**. A troca entre elas nunca é um corte reto: é uma onda de nata que sobe sobre o cobalto, como creme enchendo a forma, ou uma onda de cobalto que desce sobre a nata, como a maré.

Ordem das fotos ao longo da página segue a narrativa de comer:
`nata-inteira` (hero) → `nata-inteira` → `nata-mordida` → `nata-escorrendo` → `nata-cortada` (momento-assinatura) → `nata-cortada` (fecho da história) → `nata-trio` (produtos) → `nata-mordida` (onde comprar).

---

## 2. Paleta, tipografia, princípios (resumo)

| Nome | Hex | Papel nesta página |
|---|---|---|
| Nata | #F7EFDD | fundo de 50% da página: momento-assinatura, produtos, rodapé |
| Cobalto escuro | #152C6B | fundo do hero, da travessia e do revendedor (o mar à noite) |
| Cobalto | #1E3F8F | títulos sobre nata, faixa Salgados, links |
| Caramelo | #C98A2E | botão primário (texto tinta), ícones, migalhas. Nunca texto sobre nata |
| Caramelo claro (derivado) | #E0A955 | anos da linha do tempo e destaques sobre cobalto, anel de foco |
| Bordô | #6B1E2E | só a faixa Vinhos |
| Creme de foto (ilustração) | #E7B537 | só o fio/gota de creme em SVG, amostrado da foto |

- **DynaPuff** (700/600) para H1, títulos e palavras sensoriais gigantes. A forma redonda e "inchada" dela é a forma do creme: usamos isso, com palavras curtas em corpo enorme.
- **Montserrat** (400/500/600) para corpo, botões, rótulos, formulário. Nunca caixa alta.
- Alinhamento: texto à esquerda em todo o corpo. Centralizado só nas palavras sensoriais e no fecho da história (equação).
- Princípios:
  1. A foto é a protagonista; texto fica curto e ao lado dela, nunca em cima do creme.
  2. Um único momento ousado (a mordida). O resto é calmo e funcional.
  3. Movimento sempre a serviço do apetite: girar, aproximar, quebrar, escorrer, fumegar. Nada de fade-up genérico em cada bloco.
  4. Sombra é quente (marrom do topo queimado), nunca cinza.

---

## 3. Elementos globais

### Header flutuante
- Pílula nata (`--raio-pilula`, `--sombra-header`), `top: 16px; left/right: var(--gutter)`, altura `--header-h` (72px).
- Esquerda: `logo-horizontal.webp` com **200px de largura** (mínimo da marca; só sobre nata, por isso o header é nata mesmo sobre o hero cobalto). Área de proteção: padding mínimo de 14px em volta (metade da altura do símbolo nesse tamanho).
- Centro/direita (desktop ≥1024): links "A história", "Produtos", "Onde comprar", e botão primário "Quero revender".
- Mobile: logo + botão de menu (ícone SVG, `aria-label="Abrir menu"`, 44×44). Menu abre como folha nata de cima para baixo, 280ms `--ease-saida`.
- Comportamento: some ao rolar para baixo (yPercent -130, 280ms) e volta ao rolar para cima (`ScrollTrigger.create({ onUpdate: self => self.direction })`). Sempre visível nos primeiros 100vh.

### Barra fixa de CTAs (só < 768px)
- Altura `--barra-mobile-h` (64px), fundo cobalto escuro, dois botões 50/50: "Onde comprar" (secundário, contorno nata) e "Quero revender" (primário caramelo, texto tinta).
- Aparece depois do hero (`start: "bottom top"` do hero), slide de baixo 280ms. Esconde ao entrar no rodapé. `padding-bottom: env(safe-area-inset-bottom)`.
- O `body` recebe `padding-bottom: var(--barra-mobile-h)` no mobile para não esconder conteúdo.

### Lenis
- `new Lenis({ lerp: 0.1, smoothWheel: true })`, `syncTouch: false` (rolagem nativa no toque).
- Integrar: `lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)`.
- Links âncora usam `lenis.scrollTo(alvo, { offset: -88 })`.
- Não iniciar Lenis com movimento reduzido.

### Divisores em onda
- SVG `preserveAspectRatio="none"`, 120px de altura no desktop, 64px no mobile, cor da seção seguinte, posicionado no topo da seção seguinte com `margin-top: -1px` (sem fresta).
- A onda nunca muda a altura do layout; anima só `transform`.

---

## 4. Mapa de seções

Ordem: Hero → A mordida (assinatura) → A travessia (história) → Nossos sabores (4 linhas) → Onde provar (consumidor) → Para revender (kit + CTA) → Rodapé.

---

### 4.1 Hero — "o pastel saindo do forno"

**Objetivo:** em 2 segundos a pessoa vê um pastel enorme, dourado, fumegando, girando devagar sobre o azul, e lê o slogan. Dois caminhos claros: comprar ou revender.

**Fundo:** `--cor-cobalto-escuro` + `--luz-forno` (brilho caramelo atrás do pastel). Cobalto faz o dourado do pastel saltar (como o brief pede).

**Foto:** `nata-inteira.webp` (LCP).

**Copy:**
- H1 (DynaPuff 700, `--fs-3xl`, nata, 3 linhas no desktop): "Portugal e Brasil no mesmo sabor."
- Lead (Montserrat 500, `--fs-md`, `--cor-nata-suave`, máx `--medida-lead`): "Pastel de nata de massa folhada que estala e creme de gemas que derrete. Do forno para você."
- Botão primário: "Onde comprar" (âncora para 4.5).
- Botão secundário (contorno nata): "Quero revender" (âncora para 4.6).
- Palavra flutuante ao lado do vapor (DynaPuff 600, `--fs-lg`, `--cor-caramelo-claro`): "quentinho". Decorativa: `aria-hidden="true"`.
- Indicador de rolagem: ícone SVG de gota (24px, `--foto-creme`) com texto "Role para dar a primeira mordida" (`--fs-sm`, nata-suave).

**Wireframe desktop (1440)**
```
+--------------------------------------------------------------------------------+
|  ( [logo-horizontal 200px]      A história  Produtos  Onde comprar [Quero rev.]) |
|                                                                                  |
|                                              ~  ~   vapor (3 fios SVG)          |
|  Portugal e                                 ~ ~  ~      quentinho                |
|  Brasil no                       .-""""""""""""""""""-.                          |
|  mesmo sabor.                  /   nata-inteira.webp    \   <- gira -4..4 graus  |
|                               |    ~760px, luz de forno  |     e flutua 8px      |
|  Pastel de nata de massa       \    brilho varre a cada /                        |
|  folhada que estala...          '-.______6s_________.-'                          |
|                                       (sombra elíptica no chão)                  |
|  [ Onde comprar ] ( Quero revender )                                             |
|                                                                                  |
|  (gota) Role para dar a primeira mordida                                         |
|~~~~~~~~~~~~~~~~~~ onda nata (sobe com o scroll) ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~|
+--------------------------------------------------------------------------------+
grid: 12 colunas, texto col 1-5, foto col 5-12 (sobrepõe 1 coluna, a foto "invade" o texto por trás)
```

**Mobile (375):** foto primeiro (largura 92vw, centrada, `margin-top: 96px`), H1 abaixo em 2–3 linhas `--fs-3xl` (39px), lead, botões empilhados largura total (altura 52px). Vapor com 2 fios. Palavra "quentinho" oculta. Altura `min-height: 100svh`.

**Coreografia**

A. Entrada (timeline GSAP ao carregar; roda em `DOMContentLoaded`, não espera fontes por mais de 600ms):
| t (s) | Alvo | De → para | Duração | Ease |
|---|---|---|---|---|
| 0.00 | pastel | scale 1.08, rotate -10 → scale 1, rotate 0 (**sem opacity**: é o LCP e já está pintado) | 1.2 | expo.out |
| 0.00 | luz de forno | opacity 0.4 → 1 | 1.6 | sine.inOut |
| 0.15 | linhas do H1 (cada linha em `span` com `overflow: hidden` no pai) | yPercent 110 → 0 | 0.9, stagger 0.08 | expo.out |
| 0.55 | lead, botões | y 16 → 0, opacity 0 → 1 | 0.6, stagger 0.06 | expo.out |
| 0.80 | vapor | inicia loop CSS (classe `is-ready`) | — | — |
| 1.00 | indicador de gota | opacity 0 → 1, depois loop y 0 → 6 (yoyo, 1.2s) | 0.6 | sine.inOut |

O H1 começa visível no HTML/CSS; o JS só aplica o estado inicial (`gsap.set`) se o JS carregar. Sem JS = página estática correta.

B. Loops (depois da entrada):
- Giro "câmera em volta": `gsap.to(pastel, { rotate: 4, duration: 7, ease: "sine.inOut", yoyo: true, repeat: -1 })` partindo de -4. Ao mesmo tempo `y: -8` com duração 3.5 yoyo (períodos diferentes evitam padrão mecânico). A sombra de chão faz o inverso: `scaleX 1 → 0.9`, `opacity 0.35 → 0.25` sincronizada com o y.
- Ilusão de órbita: um segundo `scaleX` muito sutil `1 → 0.97 → 1` em 7s fora de fase com o rotate. A combinação rotate + achatamento + brilho que passa dá a sensação de a câmera girar em volta.
- Brilho especular: pseudo-elemento sobre a foto com `background: var(--brilho-especular)`, `mask-image: url(nata-inteira.webp); mask-size: contain` (o brilho só aparece no pastel), `mix-blend-mode: soft-light`. Animação CSS `translateX(-60% → 60%)` em 1.4s, `--ease-suave`, repetindo a cada `--dur-brilho` (6s; keyframes com pausa de 0% a 77%).
- Vapor: 3 `path` SVG em S verticais (stroke nata, 3px, `stroke-linecap: round`, opacity máx 0.45, `filter: blur(2px)`). Keyframes por fio: `stroke-dashoffset` 120 → 0, `translateY 0 → -40px`, opacity `0 → .45 → 0`, `--dur-vapor`, delays 0 / 1.3s / 2.6s.

C. Saída com scroll (sem pin):
- `ScrollTrigger({ trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 })`
- pastel: `scale 1 → 1.5`, `yPercent 0 → 35`, `rotate +10` (ele "cai" em direção à próxima seção).
- coluna de texto: `y 0 → -80`, `opacity 1 → 0.15`.
- onda nata no fundo do hero: `yPercent 0 → -60` (o creme sobe e cobre o azul).
- Os loops de giro continuam (os scrubs mexem em um wrapper; os loops na imagem interna, para não brigarem).

---

### 4.2 A mordida — momento-assinatura (pin + scrub)

**Objetivo:** food porn puro. Em um único palco fixo, o scroll come o pastel: inteiro, close no folhado, mordida com migalhas voando, creme escorrendo em macro, as duas metades se abrindo. É aqui que a pessoa fica com vontade.

**Fundo:** `--cor-nata`. O creme e o dourado ficam quentes sobre o creme claro; as palavras em cobalto dão contraste máximo.

**Fotos:** `nata-inteira`, `nata-mordida`, `nata-escorrendo`, `nata-cortada` empilhadas no mesmo palco (`position: absolute; inset: 0; margin: auto`), mesma largura base. `loading="eager"` para inteira, `decoding="async"` e `fetchpriority="low"` para as outras, com `width`/`height` no HTML.

**Copy (palavras sensoriais, DynaPuff 700, `--fs-4xl`, cobalto; uma de cada vez):**
1. "Crocante."
2. "Mil camadas de folhado."
3. "Uma mordida…"
4. "Cremoso."
5. "Ainda morno."
6. Fecho (aparece entre as duas metades): título DynaPuff `--fs-2xl` cobalto escuro "Massa que estala. Creme que derrete." e linha Montserrat `--fs-md` tinta: "Gemas, açúcar e massa folhada. Do forno para você."

Acessibilidade: as palavras ficam também numa `<p class="sr-only">` com o texto completo; as palavras animadas levam `aria-hidden="true"`. Título da seção (para leitor de tela e SEO): `<h2 class="sr-only">Como é o nosso pastel de nata</h2>`.

**Estrutura**
```
<section id="mordida">            altura natural 100vh; o pin adiciona o espaço
  .palco (100vh, sticky pelo pin)
     .foto-wrap   (scale/origin animados aqui)
        img.inteira / img.mordida / img.escorrendo
        .cortada-esq  (img cortada, clip-path: inset(0 50% 0 0))
        .cortada-dir  (img cortada, clip-path: inset(0 0 0 50%))
     .migalhas  (12 spans absolutos, caramelo, 4–9px, border-radius irregular)
     .vapor     (mesmo SVG do hero, stroke cobalto 0.25 de opacidade)
     svg.fio    (path do fio de creme + circle gota)
     .palavra x5 (absolutas, alternando esquerda/direita da foto)
     .fecho
```

**Wireframe desktop**
```
+--------------------------------------------------------------------------------+
|                                                                                |
|   Crocante.                     .-"""""""""""-.                                 |
|                                /  foto-wrap    \     (palavras alternam lados:  |
|                               |   520px base    |     esq: 1,3,5  dir: 2,4)    |
|                                \               /                               |
|                                 '-.________.-'                                 |
|                                       |  <- fio de creme (SVG) desce da gota   |
|                                       |     até sair pela base do palco        |
|                                       o                                         |
| [progresso: 5 pontinhos verticais na borda direita, cobalto, ativo = caramelo]  |
+--------------------------------------------------------------------------------+
Fase final:
|      [metade esq]    Massa que estala.      [metade dir]                         |
|      <- 14vw          Creme que derrete.          14vw ->                        |
```

**Coreografia (uma timeline, `scrollTrigger: { trigger: "#mordida", start: "top top", end: "+=350%", pin: ".palco", scrub: 1, anticipatePin: 1 }`; no mobile `end: "+=250%"`).**
Durações em unidades da timeline (total 100). Todo tween com `ease: "none"` exceto onde indicado.

| Posição | O quê | Detalhe |
|---|---|---|
| 0 → 10 | Aterrissagem | `.foto-wrap` scale 1.25 → 1, rotate 8 → 0, ease "power2.out" (o pastel que caiu do hero pousa). |
| 4 → 10 | "Crocante." entra | x -60 → 0, opacity 0 → 1, ease "power3.out" |
| 10 → 26 | Macro no folhado | `.foto-wrap` scale 1 → 2.2, `transformOrigin: "14% 48%"` (borda esquerda do folhado). "Crocante." sai (opacity → 0, x -40) em 14–18. "Mil camadas de folhado." entra pela direita em 16–22. |
| 26 → 30 | Respiro | nada se move: a pessoa vê a textura parada. |
| 30 → 42 | A mordida | crossfade `inteira` opacity 1 → 0 e `mordida` 0 → 1 (30–34). scale 2.2 → 1.1, origin vai para "50% 50%". Em 32: **migalhas** disparam: cada uma `x: random(-140,140)`, `y: random(60,220)`, `rotate: random(-180,180)`, opacity 1 → 0, ease "power2.out", duração 8, partindo do ponto "50% 78%" da foto. "Uma mordida…" entra à esquerda em 33–38. |
| 42 → 46 | Troca para o creme | crossfade `mordida` → `escorrendo` (42–46). Palavra anterior sai. |
| 46 → 68 | Macro no creme escorrendo | scale 1.1 → 2.3 (**teto: `--zoom-max-desktop`**; mobile 1.8), `transformOrigin: "30% 80%"` (onde a gota pende). "Cremoso." entra à direita em 48–53, sai 58–60. "Ainda morno." entra 60–64. Vapor sobe opacidade 0 → 1 em 58–64. |
| 50 → 70 | **O fio de creme nasce** | `svg.fio path`: `strokeDashoffset` de comprimento total → 0 (ease "none"), descendo da ponta da gota da foto até a borda inferior do palco. A `circle` gota: `scale 0 → 1` em 50–54, depois acompanha a ponta do traço (`motionPath` com `align` no path, `start 0 → end 1`, ease "power2.in": acelera como gota caindo). Traço: `--foto-creme`, 10px no início afinando (usar 2 paths sobrepostos: 10px até 30% do comprimento, 6px no resto) com `stroke-linecap: round`, e um path paralelo 2px `--foto-creme-brilho` deslocado 2px à esquerda como reflexo. |
| 68 → 80 | Abre o pastel | zoom out 2.3 → 0.9, origin "50% 50%". Crossfade `escorrendo` → `.cortada-esq` + `.cortada-dir` (68–72). |
| 74 → 90 | As metades se afastam | `.cortada-esq` x 0 → -14vw, rotate 0 → -6; `.cortada-dir` x 0 → 14vw, rotate 0 → 6; ease "power2.inOut". Entre elas, `.fecho` y 40 → 0, opacity 0 → 1 em 80–88. |
| 90 → 100 | Segura | tudo parado; o fio de creme continua visível descendo para a próxima seção. |

Indicador de progresso: 5 pontos (8px, cobalto 40%) na borda direita; o ativo fica caramelo e 12px. Atualizado por `onUpdate` (progress → índice). `aria-hidden`.

Mobile: palco 100svh, foto 86vw de largura base, palavras sempre **abaixo** da foto, centralizadas, `--fs-3xl` (não `4xl`) para caberem. Metades se afastam só ±6vw e o fecho aparece **abaixo** delas (não entre). Migalhas: 8 em vez de 12.

---

### 4.3 A travessia — a história (pin horizontal no desktop)

**Objetivo:** contar a origem em 4 marcos reais e mostrar que o pastel de nata nasceu do açúcar do Brasil. O fio de creme vira a rota no mar: sai do Brasil, vai a Portugal, chega a Lisboa e volta para Maringá.

**Fundo:** `--cor-cobalto-escuro` com 3 camadas de ondas SVG (linhas nata, opacidade 0.06 / 0.10 / 0.14) que deslizam em velocidades diferentes. Entrada: onda cobalto desce sobre a nata (`yPercent -100 → 0` scrub no fim da 4.2).

**Copy**
- H2 (DynaPuff 700, `--fs-2xl`, nata): "Cada pastel nosso atravessa o oceano."
- Lead (nata-suave): "Antes de ser português, ele precisou do Brasil. Esta é a viagem."
- Marcos (ano em DynaPuff 700 `--fs-3xl` `--cor-caramelo-claro`; lugar Montserrat 600 `--fs-md` nata; texto Montserrat 400 `--fs-base` nata-suave, máx 34ch):
  1. **Séc. XVI** · Brasil — "O açúcar. Depois de 1500, o açúcar da cana brasileira toma o lugar do mel nas receitas de Portugal."
  2. **Séc. XVIII** · Portugal — "As gemas. Os conventos usavam as claras para engomar roupas e fazer hóstias. Das gemas que sobravam, com açúcar, nasceram os doces conventuais."
  3. **1837** · Lisboa — "O pastel. Com os conventos fechados, a receita do Mosteiro dos Jerónimos vai parar numa refinaria de açúcar, nas mãos de um empresário vindo do Brasil."
  4. **Hoje** · Maringá — "A volta. A Sabores do Atlântico traz o pastel de nata de volta à terra do açúcar."
- Fecho (painel final, centralizado): equação em DynaPuff `--fs-2xl`: "Açúcar do Brasil + gemas de Portugal = pastel de nata." e abaixo, Montserrat `--fs-md` caramelo-claro: "Cada pastel nosso atravessa esse oceano." Foto `nata-cortada.webp` (largura 560px) sob a equação.

Os anos são o marcador da sequência (não usar "01/02/03"): a numeração é o próprio tempo.

Semântica: `<ol>` com 4 `<li>`; cada ano em `<time>` quando cabível (1837) ou texto simples.

**Wireframe desktop (trilho horizontal 5 painéis × 100vw, pin)**
```
 viewport ->|                                                                        
+-----------+------------------+------------------+------------------+--------------+
| H2 +lead  |  Séc. XVI        |  Séc. XVIII      |  1837            |  Hoje        | ...fecho
| Cada      |  Brasil          |  Portugal        |  Lisboa          |  Maringá     |  Açúcar do
| pastel    |  O açúcar...     |  As gemas...     |  O pastel...     |  A volta...  |  Brasil + ...
| nosso...  |                  |                  |                  |              |  [cortada]
|           |                  |                  |                  |              |
| o~~~~~~~~~~~~~~~~~~*~~~~~~~~~~~~~~~~~~*~~~~~~~~~~~~~~~~~~~*~~~~~~~~~~~~~~~~~~*~~~~~~~~~o |
|   fio de creme (rota)   cada * = marco: círculo 20px que enche de creme quando a gota passa  |
|  ~ ~ ~ ~ ~ ~ ~ ondas em 3 camadas com parallax ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ |
+-----------+------------------+------------------+------------------+--------------+
O path sobe e desce suavemente (curva de onda), e no trecho Lisboa -> Maringá faz uma curva de retorno ("a volta").
```

**Coreografia desktop (≥1024px)**
- `const distancia = trilho.scrollWidth - innerWidth;`
- Tween principal: `gsap.to(trilho, { x: -distancia, ease: "none", scrollTrigger: { trigger: "#travessia", start: "top top", end: () => "+=" + distancia, pin: true, scrub: 1, invalidateOnRefresh: true } })`. Guardar como `trilhoTween`.
- Rota: `path.rota` dentro do trilho (SVG com largura do trilho). `strokeDashoffset` total → 0 com o mesmo scrollTrigger (ou `containerAnimation: trilhoTween`, start "left left", end "right right"). Stroke `--foto-creme` 6px + reflexo 2px `--foto-creme-brilho`.
- Gota viajante: `circle` 14px `--foto-creme` com `motionPath: { path: ".rota", align: ".rota", alignOrigin: [0.5, 0.5] }` sincronizada ao mesmo progresso; fica sempre um pouco à frente do centro da tela.
- Cada marco (`containerAnimation: trilhoTween`, `start: "left 70%"`, `end: "left 40%"`, scrub):
  - círculo do marco: fill `transparent → --foto-creme`, scale 0.6 → 1, ease "back.out(1.7)".
  - ano: `y 40 → 0`, `opacity 0.2 → 1`.
  - texto: `opacity 0 → 1`, `y 20 → 0` (atrasado 20% do trecho).
- Ondas: camada 1 `x: distancia * 0.15`, camada 2 `* 0.3`, camada 3 `* 0.5` (todas ease "none", mesmo scrollTrigger), mais um loop CSS de ondulação vertical 6s.
- Fecho: a equação monta em 3 partes por `containerAnimation` (`start: "left 60%"`): "Açúcar do Brasil" → "+ gemas de Portugal" → "= pastel de nata." cada uma `y 30 → 0, opacity 0 → 1`, stagger 0.15 do trecho. `nata-cortada` sobe `y 80 → 0` com scale 0.9 → 1.

**Mobile e tablet (<1024px):** sem pin horizontal. Lista vertical; a rota vira uma linha vertical à esquerda (x = 24px), desenhada com `scaleY 0 → 1` (`transformOrigin: top`, scrub 0.5, start "top 70%", end "bottom 70%"). Cada marco: círculo enche e texto aparece **uma vez** (`toggleActions: "play none none none"`, 0.6s expo.out). Ondas: só 1 camada estática.

---

### 4.4 Nossos sabores — as 4 linhas

**Objetivo:** mostrar que além do pastel há salgados, vinhos e azeites, com o pastel como carro-chefe claro. Hierarquia, não 4 cartões iguais.

**Fundo:** nata. Entrada: onda nata sobe sobre o cobalto da travessia (scrub).

**Copy**
- H2 (DynaPuff, cobalto escuro): "Da nossa mesa portuguesa para a sua."
- Painel Doces (grande, `--fundo-claro-alt`, `--raio-lg`): título DynaPuff `--fs-xl` "Doces"; rótulo pequeno Montserrat 600 `--cor-caramelo-texto` "O carro-chefe"; texto: "O pastel de nata e outros doces da tradição portuguesa. Folhado dourado, creme de gemas, canela por cima." Foto `nata-trio.webp` transbordando o painel pela direita e por cima.
- Faixa Salgados (fundo cobalto, texto nata): "Salgados" — "Bolinho de bacalhau e outros salgados portugueses."
- Faixa Vinhos (fundo bordô, texto nata): "Vinhos" — "Vinhos portugueses selecionados."
- Faixa Azeites (fundo azeite #8A5A14, texto nata): "Azeites" — "Azeites portugueses."
- Cada faixa tem um ícone SVG de traço (2px, nata, 32px): bolinho (oval com textura), garrafa, gota de azeite. Doces usa um ícone de pastel visto de cima (círculo com ondulação).
- Sem preços, sem lista de itens além do brief. Se o cliente mandar cardápio: placeholder `[CARDÁPIO]`.

**Wireframe desktop**
```
+--------------------------------------------------------------------------------+
| Da nossa mesa portuguesa para a sua.                                           |
|                                                                                |
| +-------------------------------------------+   +---------------------------+  |
| | O carro-chefe                         .-""""""-.  Salgados   (icone)      |  |
| | Doces                                /  nata-   \ Bolinho de bacalhau...    |  |
| | O pastel de nata e outros doces...  |   trio     |-------------------------+  |
| |                                      \  (sai do / Vinhos     (icone)      |  |
| |                                       '-painel)'  Vinhos portugueses...   |  |
| |                                           |   +---------------------------+  |
| |                                           |   | Azeites    (icone)        |  |
| +-------------------------------------------+   +---------------------------+  |
+--------------------------------------------------------------------------------+
grid: Doces col 1-7 (altura = soma das 3 faixas), faixas col 8-12. Gap 16px.
```

**Coreografia**
- Foto do trio: parallax scrub (`start: "top bottom", end: "bottom top"`): `y 60 → -60`, `rotate -4 → 3`. Sem pin.
- Faixas: revelação única quando a grade entra (`start: "top 75%"`, `once: true`): `clipPath: inset(0 0 0 100% round 32px) → inset(0 0 0 0% round 32px)`, 0.9s, expo.out, stagger 0.12. É a única revelação "de entrada" da página fora do hero.
- Hover/foco nas faixas (se forem links para `[CARDÁPIO]`): ícone `translateX(4px)` e sublinhado do título, 160ms. Nada de escala.

**Mobile:** Doces vira bloco no topo com a foto saindo por cima (margin-top negativa -64px), faixas empilhadas largura total, altura mínima 96px.

---

### 4.5 Onde provar — consumidor

**Objetivo:** transformar vontade em ação: onde comprar e como pedir.

**Fundo:** `--fundo-claro-alt` (nata profunda) para separar das linhas de produto sem trocar de família de cor.

**Foto:** `nata-mordida.webp` com vapor (mesmo componente do hero, stroke cobalto 25%).

**Copy**
- H2 (DynaPuff): "Bateu a vontade? A gente te diz onde."
- Texto: "Nosso pastel de nata está em padarias, cafés e empórios parceiros. Procure o selo de Revendedor Oficial na vitrine."
- Lista de pontos de venda: `[PONTOS DE VENDA: nome, bairro, cidade]` — renderizar como lista; se vazia, mostrar o estado vazio: "Estamos chegando a novos pontos. Fale com a gente e descubra o mais perto de você."
- Botão primário: "Pedir pelo WhatsApp" → `https://wa.me/[WHATSAPP]?text=Olá! Quero pedir pastel de nata.` Ícone SVG do WhatsApp (Simple Icons) à esquerda.
- Link secundário: "Ver no Instagram" → `[INSTAGRAM]`.
- Endereço/retirada, se existir: `[ENDEREÇO]` e `[HORÁRIOS]`.

**Wireframe desktop**
```
+--------------------------------------------------------------------------------+
|        ~ ~ vapor                  | Bateu a vontade? A gente te diz onde.       |
|    .-"""""""""-.                  | Nosso pastel de nata está em padarias...    |
|   /  nata-       \                |                                             |
|  |   mordida      |  gira 0->6 com |  - [PONTO DE VENDA 1]                      |
|   \  560px       /   scroll        |  - [PONTO DE VENDA 2]                      |
|    '-.______.-'                    |                                             |
|                                   | [ (wa) Pedir pelo WhatsApp ]  Ver no Instagram |
+--------------------------------------------------------------------------------+
foto col 1-6, texto col 7-12, alinhado ao topo da foto
```

**Coreografia:** foto com scrub leve (`start: "top bottom", end: "bottom top"`): `rotate -6 → 6`, `y 40 → -40`. Vapor em loop CSS. Nada mais. **Mobile:** foto 70vw acima do texto; botão largura total.

---

### 4.6 Para revender — kit do revendedor

**Objetivo:** convencer padarias, cafés e empórios de que é fácil: recebem tudo pronto. Converter em "Quero revender".

**Fundo:** cobalto escuro; onda cobalto desce sobre a nata profunda.

**Copy**
- H2 (DynaPuff, nata): "Portugal, na medida certa."
- Lead (nata-suave): "Você vende. A gente entrega tudo pronto: o produto, a embalagem, o expositor e a divulgação."
- Subtítulo da lista (Montserrat 600, caramelo-claro): "O que vem no kit do revendedor"
- Itens (lista `<ul>`, não numerada: não é sequência). Cada um com ícone SVG de traço 2px caramelo-claro, 32px:
  - **Expositor de balcão** — "Azul cobalto, com padrão de caravelas e o selo da marca."
  - **Embalagens padronizadas** — "Caixinha para 6, sacola e lacre."
  - **Adesivo de vitrine** — "Revendedor Oficial: o cliente reconhece de longe."
  - **Artes prontas para o Instagram** — "Com espaço para o seu endereço."
  - **Manual de uso da logo** — "Para usar a marca do jeito certo."
  (Ordem pensada para o revendedor: o que ele vê no balcão primeiro, o manual por último.)
- Selo (`selo.webp`, **160px**, acima do mínimo de 120px) com legenda "Revendedor Oficial".
- CTA primário: "Quero revender" → WhatsApp `https://wa.me/[WHATSAPP]?text=Olá! Quero revender os produtos da Sabores do Atlântico.`
- Formulário alternativo (labels visíveis, Montserrat, campos nata com texto tinta, altura 48px, `--raio-sm`):
  - "Seu nome" · "Nome do estabelecimento" · "Cidade" · "WhatsApp"
  - Botão: "Quero revender". Envio para `[FORM_ENDPOINT]`.
  - Sucesso: "Recebemos seu contato. Vamos falar com você pelo WhatsApp." Erro por campo, abaixo do campo, ex.: "Informe um WhatsApp com DDD."
  - Botão fica desabilitado com texto "Enviando…" durante o envio.

**Wireframe desktop**
```
+--------------------------------------------------------------------------------+
| Portugal, na medida certa.                          +-------------------------+ |
| Você vende. A gente entrega tudo pronto...          |  Quero revender         | |
|                                                     |  [Seu nome          ]   | |
| O que vem no kit do revendedor                      |  [Estabelecimento   ]   | |
|  (ic) Expositor de balcão — Azul cobalto...         |  [Cidade            ]   | |
|  (ic) Embalagens padronizadas — Caixinha...         |  [WhatsApp          ]   | |
|  (ic) Adesivo de vitrine — Revendedor Oficial...    |  [ Quero revender ]     | |
|  (ic) Artes prontas para o Instagram — ...          |  ou (wa) chamar no      | |
|  (ic) Manual de uso da logo — ...                   |      WhatsApp           | |
|                                         ( SELO )    +-------------------------+ |
|                                    Revendedor Oficial                           |
+--------------------------------------------------------------------------------+
lista col 1-7, formulário col 8-12 (painel nata, raio 32px, sombra quente)
```

**Coreografia: "montando o kit"**
- `ScrollTrigger({ trigger: ".kit-lista", start: "top 75%", end: "bottom 55%", scrub: 0.5 })`: cada ícone desenha o traço (`strokeDashoffset` → 0) e o item vai de `opacity 0.35 → 1` em sequência (como itens sendo colocados na caixa). Não é fade-up: o texto já está no lugar, só "acende".
- Selo carimba quando a lista termina (`start: "bottom 60%"`, `once: true`): `scale 1.6 → 1`, `opacity 0 → 1`, 0.5s `back.out(1.7)`, seguido de um anel caramelo-claro que expande e some (pseudo-elemento, `scale 1 → 1.5`, `opacity .6 → 0`, 0.6s). **O selo só escala; nunca rotacionar, recolorir nem aplicar sombra na logo.**
- Painel do formulário: sem animação de entrada (formulário precisa estar estável).

**Mobile:** lista, selo centralizado, formulário abaixo largura total.

---

### 4.7 Rodapé

**Fundo:** nata (o logo horizontal só funciona sobre nata).

**Copy/conteúdo**
- `logo-horizontal.webp`, 240px de largura, área de proteção respeitada.
- Slogan DynaPuff `--fs-lg` cobalto: "De Portugal para o Brasil."
- Colunas: "Navegue" (âncoras), "Fale com a gente" (`[WHATSAPP]`, `[EMAIL]`, `[INSTAGRAM]`), "Onde estamos" (`[ENDEREÇO]`, Maringá-PR).
- Linha legal (`--fs-sm`, tinta 100%, 13.86:1; não usar opacidade reduzida): "© 2026 Sabores do Atlântico. CNPJ [CNPJ]".

**Coreografia (fecho do fio):** a última gota de creme cai do topo do rodapé até logo acima do logo (`start: "top 80%"`, `end: "top 40%"`, scrub): `y -120 → 0`, ease "power2.in" mapeado no scrub; ao chegar, um respingo (3 círculos pequenos `--foto-creme` que se abrem 12px e somem, 0.4s, disparado em `onLeave`). Sutil, uma vez.

---

## 5. Técnicas de food porn usadas

| Técnica | Onde | Como |
|---|---|---|
| Macro zoom ("câmera entra no pastel") | 4.2 | scale até 2.3 com `transformOrigin` apontado para o folhado e para o creme; respiro parado depois do zoom |
| Câmera orbitando | hero, 4.5 | rotate lento em loop + achatamento scaleX fora de fase + sombra de chão que responde |
| Gotejamento | 4.2 → 4.3 → rodapé | fio de creme SVG com cor amostrada da foto, gota acelerando (power2.in), reflexo de 2px |
| Brilho especular | hero (e opcional na mordida) | gradiente claro mascarado pelo recorte da foto varrendo a cada 6s: o caramelizado "brilha" |
| Vapor / quentinho | hero, 4.2, 4.5 | 3 fios SVG com dashoffset + translateY + blur, loop 4.2s defasado |
| Quebra / crocância | 4.2 | migalhas caramelo voando no instante da mordida |
| Revelação do interior | 4.2 | as duas metades de `nata-cortada` se afastam, mostrando o creme por dentro |
| Palavras sensoriais curtas e enormes | 4.2, hero | "Crocante." "Cremoso." "Ainda morno." "quentinho": DynaPuff gigante, uma de cada vez |
| Luz de forno | hero | radial caramelo atrás do pastel sobre cobalto: dourado contra azul |
| Sombra quente | todas as fotos | drop-shadow marrom queimado, nunca cinza (`--sombra-foto-*`) |
| Ritmo tensão/respiro | 4.2 | zoom → parada → mordida: o scroll "segura" o apetite antes de entregar |

---

## 6. Acessibilidade e performance

**prefers-reduced-motion: reduce** (o JS checa `matchMedia` antes de criar qualquer coisa):
- Lenis não inicia; nenhum pin, nenhum scrub, nenhum loop (vapor e brilho ficam ocultos ou estáticos).
- Hero: tudo no estado final.
- A mordida: vira uma sequência estática legível: grade de 2×2 com `inteira`, `mordida`, `escorrendo`, `cortada` (cada uma com legenda: "Crocante.", "Uma mordida…", "Cremoso.", "Massa que estala. Creme que derrete."). O fio de creme aparece desenhado, parado.
- Travessia: lista vertical (a versão mobile), linha desenhada por completo.
- Kit: todos os itens acesos, selo visível.
- Implementação: classe `.motion-ok` no `<html>` só quando o JS confirmar que pode animar; o CSS padrão (sem a classe) já é a versão estática. Assim sem JS também funciona.

**Contraste:** todas as combinações de texto estão verificadas em `tokens.css`. Regras rígidas: caramelo puro nunca é texto sobre nata (2.56:1); nata nunca é texto sobre caramelo; botão primário = caramelo + tinta (5.41:1). Palavras sensoriais ficam ao lado da foto, nunca sobre o creme (fotos têm contraste imprevisível).

**Foco e toque:** anel `--foco-largura` 3px com offset 3px, cobalto sobre fundos claros, caramelo-claro sobre cobalto; `:focus-visible`. Todos os alvos ≥ 44×44 (botões 52px de altura). Durante pins, os links da seção continuam alcançáveis no teclado; ao focar um elemento dentro de um pin, usar `lenis.scrollTo` para trazê-lo à vista. Link "Pular para o conteúdo" como primeiro elemento.

**LCP (hero):**
- `nata-inteira.webp` com `<link rel="preload" as="image" fetchpriority="high">` e `fetchpriority="high"` na `<img>`; `width="1200" height="969"`. Servir versões 800w e 1200w via `srcset`/`sizes` (o dev gera a 800w). 283 KB no 1200w; meta < 180 KB no 800w.
- Nunca animar `opacity` da imagem do hero a partir de 0.
- DynaPuff 700 preload (woff2), `font-display: swap`; fallback com `size-adjust` para reduzir salto.
- GSAP/ScrollTrigger/Lenis com `defer`; o hero não depende deles para aparecer.

**Sem layout shift (CLS ≈ 0):**
- Toda `<img>` com `width`/`height` (ou `aspect-ratio`).
- Pin com `pinSpacing: true` (padrão) e `anticipatePin: 1`; chamar `ScrollTrigger.refresh()` depois de `document.fonts.ready` e do `load` das imagens.
- Ondas, vapor, migalhas e fio são `position: absolute` e animam só `transform`, `opacity`, `stroke-dashoffset`, `clip-path`.
- Header e barra mobile são `position: fixed` com espaço reservado (`scroll-padding-top: 96px`).

**Peso e fluidez:**
- Fotos da mordida (inteira já carregada; mordida 355 KB, escorrendo 271 KB, cortada 193 KB) carregam com `loading="lazy"` desativado, mas só são requisitadas após o `load` do hero (o JS troca `data-src` → `src` em `requestIdleCallback`). Na versão estática, carregam lazy normalmente.
- `will-change: transform` só no `.foto-wrap` e no trilho, e só enquanto o pin está ativo (`onToggle`).
- Recomendação ao cliente: versões 2000px de `nata-escorrendo` e `nata-inteira` para o macro zoom ficar nítido em telas retina; até lá o teto de zoom é 2.3 (desktop) / 1.8 (mobile).
- Testar em 375, 768, 1024, 1440. Sem rolagem horizontal fora do pin.

---

## 7. Revisão do plano contra o brief (o que mudei e por quê)

1. **Primeira versão:** hero com fundo nata, foto à direita e H1 à esquerda, seções com fade-up em cada bloco. **Mudei:** fundo cobalto escuro com luz de forno no hero. Nata + título grande + foto é exatamente o "fundo creme quente com display e acento terroso" que qualquer padaria genérica recebe; o brief diz que o cobalto existe para contrastar com o dourado, e é isso que faz a foto saltar no primeiro segundo. Os fade-ups foram cortados: só o hero tem entrada e só os produtos têm uma revelação.
2. **Primeira versão:** história como 4 cartões numerados "01 02 03 04" em grade. **Mudei:** trilho horizontal com a rota de creme cruzando o mar, e os anos como marcadores. A história é literalmente uma travessia Brasil → Portugal → Brasil; mover na horizontal é o gesto da própria narrativa, e o fio de creme liga a história ao momento food porn em vez de ser uma seção solta.
3. **Primeira versão:** 4 linhas de produto em 4 cartões iguais com a mesma sombra. **Mudei:** painel Doces dominante com a foto transbordando + 3 faixas de cor da própria linha (cobalto, bordô, azeite), porque o brief define o pastel como carro-chefe e dá uma cor por linha. Cartões iguais apagariam as duas informações.
4. **Primeira versão:** palavras sensoriais sobre a foto com sombra de texto. **Mudei:** ao lado da foto, uma por vez, em cobalto sobre nata. Texto em cima do creme brigaria com a coisa mais apetitosa da página e reprovaria contraste.
5. **Primeira versão:** sombras `rgba(0,0,0,.1)`. **Mudei:** sombras em marrom queimado (`#5A3208`), tiradas do topo caramelizado, e drop-shadow que respeita o recorte.
6. **Cortei** rótulos em caixa alta acima de cada título, numeração na lista do kit (não é sequência) e setas "→" em botões. Os rótulos que sobraram ("O carro-chefe", "O que vem no kit do revendedor") informam algo.
7. **Mantido de propósito:** slogans oficiais sem reescrever, logo horizontal só sobre nata (por isso o header é uma pílula nata mesmo sobre o hero azul), selo ≥ 120px e sem rotação na animação, "pastel de nata" em todo lugar.

---

## 8. Pendências para o cliente (placeholders)

`[WHATSAPP]`, `[INSTAGRAM]`, `[EMAIL]`, `[ENDEREÇO]`, `[HORÁRIOS]`, `[PONTOS DE VENDA]`, `[CARDÁPIO]`, `[CNPJ]`, `[FORM_ENDPOINT]`. Fotos em 2000px para o macro zoom (opcional, melhora nitidez). Nota para o especialista-seo: o H1 é o slogan; "pastel de nata" aparece no lead do hero e no H2 oculto da seção 4.2, ajuste se precisar.
