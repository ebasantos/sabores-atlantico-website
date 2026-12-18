# SEO — Landing Sabores do Atlântico

Página única: `https://[DOMINIO]/` · idioma pt-BR · foco em SEO local (Maringá-PR) e na busca B2B de revenda no Brasil todo.

> **Nota de marca:** existe volume de busca para "Pastéis de Belém" (muita gente usa o nome como sinônimo do doce). **Não usamos esse termo** em nenhum texto, title, meta, alt ou schema: é marca registrada da confeitaria de Lisboa. O termo correto e genérico é **pastel de nata**, e é ele que trabalhamos.

> **Sobre volumes:** não há acesso a ferramenta de volume (Keyword Planner/Ahrefs) neste projeto. A priorização abaixo vem de intenção de busca e relevância. Validar no Google Search Console 4–8 semanas após o lançamento.

---

## 1. Palavra-chave primária

**pastel de nata Maringá**
- Intenção: transacional/local (quer comprar e provar perto de casa).
- Por que: une o produto carro-chefe à cidade; concorrência local baixa; casa com Google Business Profile.
- Onde entra: `<title>`, H1 (ou H1 + subtítulo), primeiro parágrafo do hero, meta description, alt da foto principal, schema `Bakery`.

## 2. Palavras-chave secundárias

### Consumidor final
| Palavra-chave | Intenção | Seção |
|---|---|---|
| pastel de nata | informacional / transacional | hero, food porn, FAQ |
| pastel de nata artesanal | comercial | hero, food porn |
| pastel de nata quentinho / saído do forno | comercial (emocional) | food porn |
| onde comprar pastel de nata em Maringá | transacional/local | onde comprar |
| doces portugueses Maringá | comercial/local | produtos |
| produtos portugueses Maringá | comercial/local | produtos |
| bolinho de bacalhau Maringá | transacional/local | produtos (salgados) |
| vinho português / azeite português Maringá | comercial/local | produtos |
| o que é pastel de nata | informacional | origem, FAQ |
| história do pastel de nata | informacional | origem |
| como aquecer pastel de nata | informacional | FAQ |

### Revendedor (B2B)
| Palavra-chave | Intenção | Seção |
|---|---|---|
| revender pastel de nata | transacional B2B | revendedor |
| fornecedor de pastel de nata | transacional B2B | revendedor |
| distribuidora de pastel de nata | transacional B2B | revendedor |
| pastel de nata para padaria / café / cafeteria | comercial B2B | revendedor |
| pastel de nata atacado | transacional B2B | revendedor |
| fornecedor de produtos portugueses | comercial B2B | revendedor, produtos |
| distribuidora de produtos portugueses Paraná | comercial B2B/local | revendedor |

### Termos semânticos (usar naturalmente no texto e nos alts)
massa folhada, folhado crocante, creme de ovos, gemas, topo caramelizado, canela, doce conventual, Mosteiro dos Jerónimos, Lisboa, receita portuguesa, Portugal, caixinha de 6, expositor de balcão, revendedor oficial.

### Evitar
- "Pastéis de Belém" (marca registrada; ver nota acima).
- Repetir "pastel de nata Maringá" em todo H2 (keyword stuffing). Uma vez no H1/hero, uma no "onde comprar", uma no rodapé/NAP basta.

---

## 3. Mapeamento por seção (H1/H2 sugeridos)

Tom: anfitrião português, caloroso, simples, orgulhoso da origem. Só **um H1** na página.

| Seção | Heading | Sugestão de texto | Keywords da seção |
|---|---|---|---|
| Hero | **H1** | "Pastel de nata de verdade, aqui em Maringá." | pastel de nata Maringá |
| | subtítulo (p) | "Massa folhada que estala, creme que derrete e o topo queimadinho no ponto. Portugal e Brasil no mesmo sabor." | pastel de nata artesanal |
| Food porn | H2 | "Repara no estalo da massa." (alternativas: "Crocante por fora, cremoso por dentro." / "Acabou de sair do forno.") | folhado crocante, creme de ovos, topo caramelizado |
| Origem | H2 | "Uma receita que atravessou o oceano." | história do pastel de nata, doce conventual |
| | H3 (×4, linha do tempo) | "Séc. XVI · O açúcar do Brasil" · "Séc. XVIII · As gemas dos conventos" · "1837 · O pastel nasce em Lisboa" · "Hoje · De volta à terra do açúcar" | Mosteiro dos Jerónimos, Lisboa |
| Produtos | H2 | "Mais sabores de Portugal na nossa mesa." | produtos portugueses Maringá, doces portugueses |
| | H3 (×4) | "Doces" · "Salgados" (bolinho de bacalhau) · "Vinhos portugueses" · "Azeites portugueses" | bolinho de bacalhau, vinho português, azeite português |
| Onde comprar | H2 | "Onde encontrar o nosso pastel de nata" | onde comprar pastel de nata em Maringá |
| Revendedor | H2 | "Portugal, na medida certa, no seu balcão." (slogan B2B) | revender pastel de nata, fornecedor de pastel de nata |
| | p de apoio | "Padaria, café ou empório? Você recebe o pastel de nata, as embalagens, o expositor e as artes prontas para divulgar. É só abrir a caixa e vender." | pastel de nata para padaria, revendedor oficial |
| | H3 (kit) | "O que vem no kit do revendedor" | |
| FAQ | H2 | "Perguntas de quem já está com água na boca" (ou mais neutro: "Perguntas frequentes") | o que é pastel de nata, como aquecer |
| | H3 (cada pergunta) | ver seção 4 | |

### Outras recomendações on-page
- **Alts** (descritivos, sem stuffing). Sugestões:
  - `nata-escorrendo.webp`: "Pastel de nata partido ao meio com o creme amarelo escorrendo"
  - `nata-mordida.webp`: "Pastel de nata mordido, com creme à mostra e canela no topo"
  - `nata-cortada.webp`: "Pastel de nata cortado em duas metades mostrando a massa folhada e o creme"
  - `nata-trio.webp`: "Três pastéis de nata com canela polvilhada"
  - `nata-inteira.webp`: "Pastel de nata inteiro com massa folhada crocante e topo caramelizado"
  - Selo: "Selo Sabores do Atlântico"
- O H1 deve existir como **texto real no HTML** (não só em imagem/canvas), mesmo que animado.
- Conteúdo de texto essencial não pode depender de JS para aparecer (GSAP deve animar a partir de estado visível ou com fallback `prefers-reduced-motion`/sem JS).
- LCP: a imagem do hero deve ter `fetchpriority="high"`, `width`/`height` e **não** `loading="lazy"`; demais imagens com `loading="lazy"`.
- Âncoras internas com texto descritivo: `#onde-comprar`, `#revendedor`, `#origem`, `#produtos`, `#faq`.
- Rodapé com NAP (nome, endereço, telefone) idêntico ao Google Business Profile: `[ENDEREÇO]`, `[TELEFONE]`.
- Link de WhatsApp com mensagem pré-preenchida diferente para consumidor e revendedor (facilita medir conversão).

---

## 4. FAQ (usada no HTML e no JSON-LD `FAQPage`)

O texto do HTML deve ser **idêntico** ao do JSON-LD em `docs/seo/head.html`.

**1. O que é pastel de nata?**
É um doce português feito com massa folhada bem fina e recheio de creme de ovos, à base de gemas, açúcar e leite. Vai ao forno muito quente até a massa ficar crocante e o topo ganhar manchinhas caramelizadas. Nasceu da tradição dos doces conventuais de Portugal e costuma ser servido com canela por cima.

**2. Qual a diferença entre pastel de nata e outras tortinhas de creme?**
A base é massa folhada, em várias camadas que estalam na mordida, e não massa podre ou de biscoito, como na maioria das tortinhas. O creme leva gemas e é assado em temperatura alta, o que deixa o centro cremoso e o topo queimadinho. É essa combinação de crocante, cremoso e caramelizado que define o pastel de nata.

**3. Como aquecer o pastel de nata?**
O ideal é o forno convencional ou a airfryer, pré-aquecidos a cerca de 180 °C, por poucos minutos, só até a massa voltar a ficar crocante. Evite o micro-ondas: ele amolece o folhado. Sirva morno, com canela ou açúcar de confeiteiro a gosto.

**4. Como conservar o pastel de nata?**
O pastel de nata é mais gostoso no dia em que é feito. Se sobrar, guarde em pote fechado na geladeira e aqueça antes de servir para recuperar a crocância. Respeite sempre a validade e as instruções indicadas na embalagem.

**5. Onde comprar o pastel de nata da Sabores do Atlântico em Maringá?**
Você encontra nossos pastéis de nata nos pontos de venda parceiros: [LISTA DE PONTOS DE VENDA]. Também pode falar com a gente pelo WhatsApp [WHATSAPP] para saber o ponto mais perto de você.

**6. Como faço para revender o pastel de nata na minha padaria, café ou empório?**
É só chamar a gente no WhatsApp [WHATSAPP]. O revendedor recebe o pastel de nata, embalagens padronizadas (caixinha de 6, sacola e lacre), expositor de balcão, adesivo de vitrine "Revendedor Oficial" e artes prontas para o Instagram. Condições comerciais e pedido mínimo: [CONDIÇÕES COMERCIAIS].

> Obs.: desde 2023 o Google só exibe rich result de FAQ para sites governamentais e de saúde. O `FAQPage` continua válido e ajuda buscadores e assistentes de IA a entenderem a página, mas não espere o "acordeão" na SERP.

---

## 5. Title e meta (resumo — bloco completo em `docs/seo/head.html`)

- **Title (48 caracteres):** `Pastel de Nata em Maringá | Sabores do Atlântico`
- **Meta description (155 caracteres):** `Pastel de nata artesanal em Maringá: massa folhada crocante e creme dourado, quentinho do forno. Descubra onde comprar ou seja revendedor oficial da marca.`
- **Schema:** `@graph` com `Organization`, `Bakery` (subtipo de `FoodEstablishment` → `LocalBusiness`), `WebSite`, `WebPage` e `FAQPage`.

---

## 6. Dados que o cliente precisa fornecer

| Placeholder | Onde aparece | Observação |
|---|---|---|
| `[DOMINIO]` | canonical, og:url, og:image, JSON-LD, robots.txt, sitemap.xml | domínio final, ex.: `saboresdoatlantico.com.br` (sem `https://`) |
| `[ENDEREÇO]` | JSON-LD `Bakery.address.streetAddress`, rodapé | rua e número; se não houver loja aberta ao público, avisar (ver comentário no head.html) |
| `[CEP]` | JSON-LD `postalCode`, rodapé | |
| `[TELEFONE]` | JSON-LD `telephone`, rodapé | formato internacional: `+55-44-XXXX-XXXX` |
| `[WHATSAPP]` | botões de CTA, FAQ 5 e 6 | número para link `https://wa.me/55...` |
| `[INSTAGRAM]` | JSON-LD `sameAs`, rodapé | URL completa do perfil |
| `[LISTA DE PONTOS DE VENDA]` | seção "Onde comprar", FAQ 5 | nomes e bairros dos parceiros |
| `[CONDIÇÕES COMERCIAIS]` | seção revendedor, FAQ 6 | pedido mínimo, frequência de entrega, região atendida |
| Horário de funcionamento | JSON-LD `openingHoursSpecification` (não incluído) | adicionar só se houver atendimento ao público |
| Coordenadas (lat/long) | JSON-LD `geo` (não incluído) | opcional, pegar do Google Maps |
| Faixa de preço | JSON-LD `priceRange` (não incluído) | opcional, ex.: `$` ou `R$` |
| Outros perfis (Facebook, Google Business Profile, TikTok) | JSON-LD `sameAs` | |
| `/assets/brand/og-image.jpg` | og:image, twitter:image | **precisa ser criada**: 1200×630 JPG, < 300 KB, foto food porn + selo, texto legível em miniatura |
