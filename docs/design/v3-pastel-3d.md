# v3 — Sabores do Atlântico com pastel de nata 3D (18/12/2026)

Substitui as versões anteriores (o site v2 está no histórico do git). Mantém-se: marca (`docs/brand/brief.md`), regras de SEO (`docs/seo/`), decisões do cliente (memória: ilustrações no lugar de fotos; nada de "Pastéis de Belém"; não inventar dados).

## A ideia
**O pastel é o anfitrião, e a página é a travessia do Atlântico.** Um pastel de nata **3D de verdade** (Three.js, procedural, sem modelo externo) pousa no vão do nome gigante "Atlântico", atravessa a página inteira preso à rolagem e, no fim, assenta na caixa de 6 do rodapé. Em volta dele, as ilustrações da marca flutuam em profundidade.

Referência de estrutura e de movimento: o prompt "Hazel" do cliente (em `/private/tmp/claude-501/s/421461332905/scratchpad/referencia-hazel.md`, **não copiar para o repositório, que é público**). Usamos os mesmos números de movimento dele; o conteúdo e a marca são da Sabores.

## Stack
Vite 8.4.1 sem framework, HTML/CSS/JS puros, GSAP 3.15.1, Lenis 1.3.30, Three.js 0.187.0 (já instalados, versões travadas). `vite.config.js` com `base: './'` e um plugin `secoes` que troca `<!-- @secao nome -->` do `index.html` por `src/sections/nome.html`. CSS numa folha só por `<link rel="stylesheet" href="/src/styles/site.css">` (fontes, base e seções por `@import`), nunca importado pelo JS. Fontes DynaPuff e Montserrat pelo Google Fonts (CDN). Assets em `public/assets/` (caminhos no JS sempre com `import.meta.env.BASE_URL`).

Estrutura:
```
index.html, vite.config.js
src/main.js                 orquestra: carga, abertura, caminho do pastel, módulos
src/gl/palco.js             o pastel 3D (renderer, cena, luzes, API)
src/gl/massa.js, creme.js   geometria e texturas procedurais
src/gl/vapor.js             fitas de vapor
src/motion/*.js             rolagem, ar, manifesto, letreiro, travessia, carta, adesivos, frase, topo, gestos, scrollbar
src/sections/*.html|css     topo, hero, manifesto, letreiro, travessia, carta, revenda, adesivos, onde, faq, frase, rodape
src/styles/site.css, base.css, fontes.css
public/assets/              brand/, ilustra/, ar/ (peças flutuantes), adesivos/
```

## Cores (papéis em `src/styles/base.css`, nunca hex solto nas seções)
`--fundo` #F7EFDD (nata) · `--tinta` #152C6B (cobalto escuro: letras, traço) · `--cobalto` #1E3F8F · `--cobalto-noite` #0F1F4D · `--caramelo` #C98A2E · `--caramelo-texto` #8A5A14 · `--bordo` #6B1E2E · `--azeite` #8A5A14 · `--vazio` #E9DFC6 (o nome antes de encher) · `--creme` #E7B537.
Proporção da marca: 50% nata, 30% cobalto, 15% caramelo, 5% bordô.
`?tema=cobalto` inverte o hero (fundo cobalto, nome nata).

## O pastel 3D (ver "Contrato do palco")
Pastel de nata inteiro: massa folhada em forma de copinho (base menor que a boca), parede com as camadas de folhado em espiral visíveis por fora e uma borda irregular e crocante; o creme por dentro, levemente abaulado, com as manchas queimadas características (caramelizado quase preto nas bolhas), pontinhos de canela, brilho úmido. Vapor em três fitas. Sombra de contato. Tem que **dar fome**: comparar sempre com `docs/design/ref/pastel-inteiro-ref.webp` e `pastel-trio-ref.jpg`.

## O movimento (números da referência)
- **Primeira pintura**: a página nasce no nata com o nome "Atlântico" no lugar, vazio (tom sobre tom). Se o JS não subir em 6 s, a trava cai e a página aparece inteira, sem o pastel.
- **A carga**: o nome enche de cobalto de baixo para cima pelo progresso real (70% a construção do pastel: geometria + texturas procedurais; 30% as imagens do hero), nunca em menos de 1,3 s; rolagem parada. Se passar de 12 s, a página abre sem o pastel, que chega depois.
- **A abertura**: cheio o nome, o pastel cai do alto (1,5 s, power3.out) dando meia volta (2,1 s), endireita a inclinação (1,8 s, a partir de 0,1 s), o vapor sobe (1,8 s, a partir de 1,1 s), o flutuar começa (2,5 s, a partir de 1,2 s); as ilustrações sobem do pé da tela girando a partir de 0,55 s; o topo aparece a partir de 0,75 s (0,9 s).
- **O caminho do pastel** (preso à rolagem, sem tempo): cada parada é uma âncora `data-palco` no HTML (o pastel vai para onde a âncora está, no tamanho dela, com a pose dela em `data-pose`).
  hero: de frente, levemente inclinado mostrando o topo → manifesto: deitado à direita mostrando o creme quase de cima, balançando com a rolagem → letreiro: visto de cima, passando sobre a faixa → travessia: à esquerda, uma volta inteira ao longo dos 4 painéis → cardápio: de pé no centro (de lado, como uma roda, mostrando o topo para a tela), balançando de leve → sai pelo alto com o cardápio → volta de baixo com a frase e para na altura do pouso → a caixa sobe com o rodapé e ele assenta num dos 6 nichos, com a sombra de contato aparecendo no fim.
- **Gestos**: inclina para o cursor numa mola com embalo; arrastar o do hero (mouse, ou dedo na horizontal) gira no próprio eixo e fica onde foi solto, com embalo curto.
- **Ilustrações no ar** (`motion/ar.js`): cada peça com `data-z` (~0,5 longe: menor, desfocada, atrás do canvas; 1 no plano; ~1,4 perto: maior, na frente do canvas); balançam sozinhas; paralaxe com mouse e rolagem (as de perto mais); o cursor empurra (75% da velocidade da mão, gira se tocada fora do centro) e volta numa mola subamortecida (passa do lugar uma vez, assenta em ~2 s). No toque, um toque perto empurra.
- **Manifesto**: preso ~1,4 tela, o parágrafo acende palavra por palavra com a rolagem.
- **Letreiro**: faixa corre sozinha para a esquerda, sem fim; a rolagem dá um empurrão que se desfaz.
- **Travessia**: 4 painéis, uma tela por painel; o seguinte sobe do pé por cima do anterior; o coberto sobe 20% enquanto é coberto.
- **Cardápio**: preso por 2,7 telas (0,9 tela por troca, 3 trocas, 4 faces). Cada linha é um **prisma de 4 faces** que gira 90° por troca, em onda (a última começa 24% da troca depois da primeira), devagar perto de cada categoria e depressa no meio (escada 0,82). A categoria que chega enche de cor de baixo para cima no pé, a que sai esvazia. Teto de velocidade 0,9 troca/s, aceleração 6 trocas/s²: rolando depressa as trocas chegam depois, sem pular nenhuma. Clicar numa categoria leva a rolagem até a face dela (1 a 2,4 s).
- **Adesivos**: arrastar e jogar com física (atrito, um arremesso forte anda ~1 s, giram, batem nas bordas e uns nos outros, param onde ficarem); clique sem arrasto dá um peteleco. Nada anda sozinho.
- **Frase**: "Portugal e Brasil / no mesmo sabor." rola por cima do pastel parado e as duas linhas se afastam em volta dele em função da distância.
- **Rolagem**: Lenis só na roda (lerp 0,07), com freio (alvo nunca mais de 0,46 tela à frente); no toque, nativa. Barra de rolagem própria só com mouse.
- **Topo**: transparente no hero; some descendo e volta subindo, com fundo nata e sombra.
- **Movimento reduzido**: sem Lenis, pastel já pousado (sem abertura nem flutuar), ilustrações paradas, trocas do cardápio em corte seco, frase parada.

## Seções (ordem e conteúdo)
Tom: anfitrião português, caloroso, frases curtas. Pt-BR. Nunca "Pastéis de Belém". Dado não fornecido = `[preencher]` (preço, endereço, horário, telefone, links).
1. **Topo**: logo horizontal (sobre nata) à esquerda; "A travessia", "Cardápio", "Revenda" e botão "Onde comprar" à direita.
2. **Hero**: H1 (texto real para SEO): "Sabores do Atlântico: pastel de nata em Maringá" — visualmente, "Sabores do" pequeno no alto à esquerda e **"Atlântico" gigante de margem a margem no pé** (DynaPuff 700, medido pela largura da tinta), a mesma margem embaixo e dos lados. O pastel pousa no vão acima de "ân" (entre o "l" e o "t"), sem cobrir letra. Uma linha curta de apoio no alto: "Pastel de nata de verdade, quentinho, aqui em Maringá." Ilustrações flutuando em volta.
3. **Manifesto**: "A Sabores do Atlântico não é só um pastel. É açúcar do Brasil, gemas de Portugal e um forno que não tem pressa. Cada pastel nosso atravessa esse oceano." — acendendo; pastel deitado à direita.
4. **Letreiro**: faixa caramelo: Pastel de nata · Bolinho de bacalhau · Vinho tinto · Azeite · Caixa com 6 · De Portugal para o Brasil, separados por ícones de traço (caravela, gota, azeitona, taça).
5. **A travessia** (4 painéis da história, conteúdo do brief): Séc. XVI · Brasil "O açúcar." / Séc. XVIII · Portugal "As gemas." / 1837 · Lisboa "O pastel." / Hoje · Maringá "A volta." — cada um com duas linhas do brief e o marcador gigante (XVI, XVIII, 1837, Hoje) tom sobre tom à direita. Cores do painel: nata → caramelo claro → cobalto → cobalto-noite (o mar ficando fundo).
6. **Cardápio** (4 faces): Doces · Salgados · Vinhos · Azeites. Três linhas por face, nome + preço `[preencher]` + uma linha de descrição:
   - Doces: Pastel de nata (a unidade) · Caixa com 6 pastéis de nata · Doces e biscoitos portugueses
   - Salgados: Bolinho de bacalhau · Salgados portugueses · Porção para a mesa
   - Vinhos: Tintos portugueses selecionados · Brancos e verdes · Para presentear
   - Azeites: Azeite português · Azeite para presente · Para molhar o pão
   Em volta do pastel, as ilustrações da categoria (doces: gemas, cana; salgados: bacalhau, limão; vinhos: vinho, taça; azeites: azeite, azeitonas).
7. **Revenda**: mosaico de cantos redondos: o selo no nata; o selo "Revendedor oficial" no cobalto; o kit em 5 itens (do brief); CTA "Quero revender" (WhatsApp `[preencher]`) e formulário curto com labels (envio em JS com aviso, sem backend).
8. **Adesivos**: faixa cobalto com 12 adesivos para arrastar e jogar.
9. **Onde comprar**: cartão nata "Passa para um pastel." com `[ENDEREÇO]`, `[HORÁRIOS]`, "Como chegar" e "WhatsApp"; lista de pontos de venda `[preencher]`.
10. **FAQ**: o mesmo texto da FAQ do JSON-LD (`docs/seo/head.html`), `<details>`.
11. **Frase**: "Portugal e Brasil / no mesmo sabor." gigante e centrada.
12. **Rodapé**: "Até o próximo pastel." no alto à esquerda; Instagram, WhatsApp, Onde comprar à direita; a caixa de 6 aberta (ilustração cobalto com o selo) onde o pastel pousa, na frente de "Atlântico" gigante saindo pelo pé; crédito "Desenvolvido por EBS Tecnologia" → https://ebstech.net.

## Interações e celular
Igual à referência: hover só em `(hover: hover)`, foco visível, botões afundam 1–2 px; cursor seta/mão/agarrar. Pílulas: preenchimento sobe de baixo no hover. "Pular a abertura" no primeiro Tab. Celular em pé (`max-aspect-ratio: 3/4`): topo com logo + "Onde comprar"; hero com o pastel sobre a palavra; manifesto com pastel no alto; travessia com pastel no alto; cardápio em uma coluna sem descrições (tablet: duas colunas com elas); adesivos com arrasto só na horizontal; nada rola para o lado de 430×932 a 360×640.

## Contrato do palco (entre `src/gl/` e `src/main.js`)
```js
import { criarPalco } from './gl/palco.js'
const palco = await criarPalco({ canvas, onProgress: (p) => {} /* 0..1 real */, reduzido: false })
palco.set({ x, y, tamanho, rx, ry, rz, vapor, sombra, flutuar })
//   x, y: centro em px CSS da viewport; tamanho: largura do pastel em px CSS (diâmetro da boca)
//   rx, ry, rz: radianos (rx>0 inclina o topo para a tela); vapor, sombra, flutuar: 0..1
palco.ponteiro(nx, ny)        // -1..1, mola de inclinação interna
palco.girar(dvx)              // impulso de giro (arrasto), com embalo
palco.hit(clientX, clientY)   // true se o ponto está sobre o pastel (para o arrasto/cursor)
palco.resize(); palco.dispose()
palco.esmalte?                // n/a
```
O canvas é fixo, tela cheia, `pointer-events: none`, z-index entre as ilustrações de longe e as de perto. O palco roda o próprio loop (pausa com a aba oculta) e só desenha quando algo mudou ou está animando.
