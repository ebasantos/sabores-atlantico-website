# Brief — site Sabores do Atlântico

Fonte: `docs/brand/branding-book.pdf` (Rebranding 2026). Este arquivo é o resumo que todos os agentes leem.

## O negócio
- Sabores do Atlântico, Maringá-PR. Produz e distribui **pastel de nata** e produtos portugueses.
- Posicionamento: "O jeito mais fácil de levar Portugal autêntico para qualquer ponto de venda do Brasil."
- Deixa de ser só distribuidora e vira marca: o consumidor reconhece, o revendedor recebe tudo pronto.
- **Dois públicos**:
  1. Consumidor final: precisa sentir vontade de provar e saber onde comprar.
  2. Revendedor (padarias, cafés, empórios): recebe produto, embalagem, expositor e material de divulgação.

## Objetivo do site
1. **Despertar desejo** pelo pastel de nata com técnicas de food porn: close extremo, creme escorrendo, massa folhada crocante, topo caramelizado, sensação de "acabou de sair do forno".
2. Prender o usuário com movimento: animações ligadas ao scroll, imagens que se movem, um momento de abertura marcante.
3. Converter: (a) consumidor → "onde comprar" / pedir; (b) revendedor → "quero revender" (WhatsApp/formulário).

## Regras obrigatórias
- **Nunca escrever "Pastéis de Belém"**: é marca registrada da confeitaria de Lisboa. Usar sempre **"pastel de nata"**.
- Não inventar endereço, telefone, WhatsApp, preços, @ do Instagram, depoimentos ou números de revendedores. Usar placeholders `[WHATSAPP]`, `[ENDEREÇO]`, `[INSTAGRAM]`.
- Não distorcer, recolorir, sombrear nem reorganizar a logo. Área de proteção = metade da altura do símbolo. Selo mínimo 120px na tela, horizontal mínimo 200px.

## Identidade
**Cores** (proporção 50% nata · 30% cobalto · 15% caramelo · 5% bordô; verde e amarelo só na bandeirola da logo):
| Nome | Hex | Papel |
|---|---|---|
| Azul cobalto | #1E3F8F | principal, confiança, mar do Atlântico. Contrasta com o dourado do pastel |
| Nata | #F7EFDD | fundo, cor do recheio e da massa |
| Caramelo | #C98A2E | destaque: topo queimado, filetes, selos, preços |
| Bordô | #6B1E2E | apoio, só para a linha de vinhos |
| Cobalto escuro (do anel do selo) | #152C6B aprox. | profundidade |

**Tipografia** (Google Fonts):
- DynaPuff (Medium, SemiBold, Bold): nome, títulos, frases de destaque.
- Montserrat (Regular, Medium, SemiBold): textos, rótulos, preços.

**Tom de voz**: "um bom anfitrião português: caloroso, simples e orgulhoso da origem". Personalidade: autêntica (sem caricatura), acolhedora, confiável, prática.

**Slogans**:
- Principal: "A receita é ser original." (antes: "Portugal e Brasil no mesmo sabor.", trocado em dez/2026)
- Revendedores: "Portugal, na medida certa."
- Selo/embalagens: "De Portugal para o Brasil."
- Redes/doces: "Tradição portuguesa, do forno para você."

## História (seção de origem — é uma sequência real, pode ser numerada/linha do tempo)
1. Séc. XVI · Brasil — O açúcar: depois de 1500, o açúcar da cana brasileira substitui o mel nas receitas de Portugal.
2. Séc. XVIII · Portugal — As gemas: os conventos usavam as claras para engomar e fazer hóstias; das gemas com açúcar nasceram os doces conventuais.
3. 1837 · Lisboa — O pastel: com os conventos fechados, a receita do Mosteiro dos Jerónimos vai para uma refinaria de açúcar, com um empresário vindo do Brasil.
4. Hoje · Maringá — A volta: a Sabores do Atlântico traz o pastel de nata de volta à terra do açúcar.
Fecho: "Açúcar do Brasil + gemas de Portugal = pastel de nata. Cada pastel nosso atravessa esse oceano."

## Linhas de produto
Doces (pastel de nata, carro-chefe · cor caramelo) · Salgados (bolinho de bacalhau e salgados portugueses · cobalto) · Vinhos (portugueses selecionados · bordô) · Azeites (portugueses · caramelo escuro #8A5A14).

## Kit do revendedor
1. Manual de uso da logo · 2. Expositor de balcão (azul cobalto, padrão de caravelas, selo) · 3. Embalagens padronizadas (caixinha de 6, sacola, lacre) · 4. Adesivo de vitrine "Revendedor Oficial" · 5. Artes prontas para Instagram com espaço para o endereço.

## Fotografia
Luz natural e quente, close no topo caramelizado e na massa, bastidores do preparo (prova de artesanal), produto real sem edição exagerada.

## Assets disponíveis (`src/assets/`)
Fotos recortadas com fundo transparente (WebP, 1200px no maior lado):
- `img/nata-escorrendo.webp` (1200×1078) — pastel partido, creme amarelo escorrendo em fio. **A foto mais food porn.**
- `img/nata-mordida.webp` (1200×1067) — pastel mordido, creme saindo, canela no topo.
- `img/nata-cortada.webp` (1200×579) — pastel cortado ao meio, duas metades, textura do creme.
- `img/nata-trio.webp` (1200×955) — três pastéis com canela.
- `img/nata-inteira.webp` (1200×969) — pastel inteiro, folhado bem visível, canela.

Marca:
- `brand/selo.webp` / `selo.png` (1106×1106, recorte circular) — logo principal, funciona sobre cobalto e sobre nata.
- `brand/selo-512.png`, `brand/favicon-32.png`, `brand/favicon-180.png`.
- `brand/logo-horizontal.webp` (1575×448) — **só sobre fundo nata** (texto "Atlântico" em cobalto escuro, miolos das letras em nata).

Não há vídeos. O movimento deve vir de animação das fotos recortadas (parallax, rotação, zoom, escorrer, revelar com scroll).

## Referências do cliente
Reels do Instagram (não acessíveis sem login): conteúdo de food porn em movimento — closes, creme escorrendo, câmera que gira em volta do produto.
