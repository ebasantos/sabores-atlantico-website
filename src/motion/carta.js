// Cardápio: cena presa de três categorias (cafés, do forno, café da manhã), dirigida pela rolagem. P vai de 0 a 2 no
// trecho preso (uma --passo de rolagem por troca) e tudo é função contínua dele, mas o P desenhado segue o da rolagem
// com teto de velocidade (criarTeto, abaixo): devagar, anda junto com a mão; depressa, as trocas andam no andamento
// delas e chegam depois da mão, sem voar nem pular nenhuma. Parada a mão, a cena termina o que falta e para.
// - Cada linha da lista é um prisma de três faces, uma por categoria, que gira 120° por troca, em onda (a linha de
//   cima começa primeiro). Perto de cada categoria a linha gira devagar, quase parada (dá para ler sem que a cena
//   congele), e no meio da troca gira depressa: a "escada" abaixo.
// - No pé, a categoria seguinte enche de chocolate de baixo para cima e a anterior esvazia, na mesma rolagem.
// - Cada categoria do pé leva a rolagem até a sua face (irPara).
// Com movimento reduzido, as faces e o pé trocam de uma vez no meio de cada troca.

const ONDA = 0.24; // quanto da troca a última linha começa depois da primeira
const ESCADA = 0.82; // 0: gira por igual; perto de 1: devagar perto da categoria e depressa no meio da troca
const PERTO = 1600; // a distância da câmera de cada prisma (px): longe, o giro fica sem a inclinação de itálico nas pontas da linha

const clamp01 = (x) => Math.min(1, Math.max(0, x));
// de 0 a 1, sempre subindo, com a inclinação 1 − k nas pontas e 1 + k no meio (k = 0 é uma reta)
export const escada = (f, k = ESCADA) => f - (k * Math.sin(2 * Math.PI * f)) / (2 * Math.PI);
// a troca t (0: cafés → do forno, 1: do forno → café da manhã) numa janela [de, de + dura] de P, com a escada
export const troca = (P, t, de, dura, k = ESCADA) => escada(clamp01((P - t - de) / dura), k);

// O teto de velocidade da cena. Devagar, o P desenhado anda junto com o da rolagem (sem atraso: a velocidade da mão
// entra direto); depressa (a roda forte, o dedo jogado, um link), ele anda no máximo `teto` trocas por segundo,
// acelerando e freando com `acel`, e chega depois da mão, parando exatamente no quadro daquela rolagem. Quem chega
// rolando depressa vê cada troca inteira, no mesmo andamento, em vez de ver a cena voar.
export const TETO = 0.9; // trocas por segundo: uma troca leva no mínimo ~1,1 s
export const ACEL = 6; // trocas por segundo²: do parado ao teto em 0,15 s
export function criarTeto({ teto = TETO, acel = ACEL } = {}) {
  let p = null, v = 0, antes = 0;
  return {
    segue(P, dt) {
      if (p === null || !(dt > 0)) { p = P; v = 0; antes = P; return p; }
      const mao = (P - antes) / dt; // a velocidade da rolagem (o Lenis já a suaviza)
      antes = P;
      const d = P - p;
      // a velocidade que acompanha a mão e ainda freia a tempo de parar no alvo (v² = 2·a·d), dentro do teto
      const quer = Math.max(-teto, Math.min(teto, mao + Math.sign(d) * Math.sqrt(2 * acel * Math.abs(d))));
      v += Math.max(-acel * dt, Math.min(acel * dt, quer - v));
      const passo = v * dt;
      // alcançou (ou passaria) a rolagem: cola nela e segue com a velocidade dela
      if (Math.abs(d) < 1e-4 || (d > 0 ? passo >= d : passo <= d)) { p = P; v = Math.max(-teto, Math.min(teto, mao)); }
      else p += passo;
      return p;
    },
  };
}

/**
 * @param secao a .carta
 * @param o.reduzido movimento reduzido
 * @param o.irPara (g) => leva a rolagem até a categoria g
 */
export function criarCarta(secao, { reduzido = false, irPara = null } = {}) {
  const faces = [...secao.querySelectorAll('.carta__lista')].map((ul) => [...ul.querySelectorAll('.carta__item')]);
  const abas = [...secao.querySelectorAll('.carta__aba')];
  const n = faces[0].length;
  const N = faces.length; // as categorias: um prisma de N faces
  const FACE = 360 / N; // graus entre as faces do prisma
  let atraso = faces[0].map(() => 0); // onde cada linha começa a girar, dentro da troca (0 a ONDA)
  let apotema = faces[0].map(() => 0); // do eixo do prisma até a face (px)
  const vistas = faces.map((l) => l.map(() => -1)); // -1: ainda não desenhada
  let ultimo = NaN, vez = 0;

  abas.forEach((a) => a.addEventListener('click', (e) => {
    if (!irPara) return;
    e.preventDefault();
    irPara(+a.dataset.aba);
  }));

  function medir() {
    // a onda segue a leitura: de cima para baixo e, na mesma altura, da esquerda para a direita
    const pos = faces[0].map((li, i) => ({ i, y: li.offsetTop, x: li.offsetLeft }));
    pos.sort((a, b) => a.y - b.y || a.x - b.x);
    pos.forEach((p, r) => { atraso[p.i] = n > 1 ? (ONDA * r) / (n - 1) : 0; });
    // prisma de N faces: a face tem a altura da linha, e o eixo fica a h / (2 tg(π/N)) atrás dela
    apotema = faces[0].map((li) => li.offsetHeight / (2 * Math.tan(Math.PI / N)));
    ultimo = NaN;
  }

  // o giro da linha i em P (graus): 0 nos cafés, 120 no do forno, 240 no café da manhã
  function giro(i, P) {
    if (reduzido) return FACE * Math.round(P);
    const d = 1 - ONDA;
    let soma = 0;
    for (let t = 0; t < N - 1; t++) soma += troca(P, t, atraso[i], d);
    return FACE * soma;
  }

  // quanto cada categoria do pé está cheia em P (0 a 1)
  function cheios(P) {
    if (reduzido) { const g = Math.round(P); return faces.map((_, i) => +(i === g)); }
    const u = faces.map((_, t) => (t < N - 1 ? troca(P, t, 0.1, 0.8) : 0)); // u[t]: a troca t → t + 1 feita
    return faces.map((_, g) => (g === 0 ? 1 : u[g - 1]) - u[g]);
  }

  return {
    medir,
    quadro(P) {
      if (Math.abs(P - ultimo) < 1e-5) return;
      ultimo = P;
      for (let i = 0; i < n; i++) {
        const th = giro(i, P), a = apotema[i].toFixed(2);
        for (let g = 0; g < faces.length; g++) {
          const li = faces[g][i];
          const al = th - FACE * g; // o ângulo desta face: 0 de frente, + subindo por cima, − vindo de baixo
          const visto = Math.abs(al) < Math.min(89.5, FACE - 0.5);
          if (!visto) {
            if (vistas[g][i] !== 0) { li.style.visibility = 'hidden'; vistas[g][i] = 0; }
            continue;
          }
          if (vistas[g][i] !== 1) { li.style.visibility = 'visible'; vistas[g][i] = 1; }
          const luz = 0.45 + 0.55 * Math.cos((al * Math.PI) / 180); // a face que vira para longe escurece de leve
          // cada linha com o próprio ponto de fuga, no meio dela: um ponto comum entortaria as letras como itálico
          li.style.transform = al ? `perspective(${PERTO}px) translateZ(-${a}px) rotateX(${al.toFixed(2)}deg) translateZ(${a}px)` : '';
          li.style.opacity = al ? luz.toFixed(3) : '';
        }
      }
      const c = cheios(P);
      let maior = 0;
      abas.forEach((ab, g) => {
        ab.style.setProperty('--cheio', c[g].toFixed(4));
        if (c[g] > c[maior]) maior = g;
      });
      if (maior !== vez) {
        abas[vez].removeAttribute('aria-current');
        abas[maior].setAttribute('aria-current', 'true');
        vez = maior;
      }
    },
  };
}
