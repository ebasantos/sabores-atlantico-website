// O café da manhã no ar em volta da xícara: fotos recortadas (croissant, pães de queijo, bolo, grãos de café, cubos de
// açúcar...), cada uma numa profundidade (data-z: ~0,5 longe, 1 no plano da xícara, ~1,4 perto). As de trás passam
// por baixo do canvas da xícara e as da frente por cima. Cada peça:
// - balança sozinha, devagar, como se a gravidade tivesse dado um tempo;
// - anda com o mouse em paralaxe (as de perto andam mais);
// - leva um empurrão quando o cursor passa por ela: pega parte da velocidade da mão, gira um pouco e volta numa mola
//   pouco amortecida (passa do lugar e balança antes de assentar); no toque, um toque perto dela dá o empurrão;
// - na rolagem, sobe mais depressa (perto) ou mais devagar (longe) que a página.
// Cada peça tem uma posição na fila (pos): −1 abaixo da tela, 0 no lugar, 1 acima dela. A abertura do hero as faz
// subir do pé da tela, girando, e desacelerar até parar no lugar.
// Serve ao hero (as peças moram no hero e sobem com a página) e ao cardápio (as peças moram em camadas presas à tela,
// em volta do meio do bojo: ancora(s, grupo) diz onde ele fica na tela, e fila(s, peça) põe cada peça na fila presa à
// rolagem: a categoria que sai sobe pelo alto e a seguinte sobe do pé da tela).
// Peça fora da tela sai da pintura.
import gsap from 'gsap';

const MOLA = 22; // o empurrão volta numa mola subamortecida (passa do lugar ~1 vez e assenta em ~2 s)
const ATRITO = 3.2;
const MOLA_GIRO = 20;
const ATRITO_GIRO = 3.2;
const ALCANCE = 1.15; // o cursor pega a peça um pouco antes da borda dela
const PEGA = 0.75; // parte da velocidade da mão que a peça leva
const GIRO = 0.35; // quanto do giro de um toque fora do centro vira giro da peça

/**
 * @param raiz elemento com as .peca dentro
 * @param o.reduzido movimento reduzido: sem balanço, mouse nem empurrão; as trocas de fila viram corte seco
 * @param o.inicio posição inicial na fila (−1 escondida embaixo, 0 no lugar)
 * @param o.ancora (s, grupo) => [x, y] na tela do ponto de onde as peças do grupo se medem (o meio do bojo); sem ela,
 *   o da raiz subindo com a página
 * @param o.fixas as peças moram em camadas presas à tela, no canto de cima: o JS as leva até a âncora a cada quadro
 * @param o.rolagem (s, grupo) => quanto da rolagem vira paralaxe de profundidade (zero com o grupo no lugar)
 * @param o.fila (s, peça) => a posição da peça na fila (−1 a 1) presa à rolagem; sem ela, a fila anda pela abertura
 */
export function criarAr(raiz, { reduzido = false, inicio = -1, ancora = null, fixas = false, rolagem = (s) => s, fila = null } = {}) {
  const pecas = [...raiz.querySelectorAll('.peca')].map((el, i) => ({
    el,
    z: parseFloat(el.dataset.z || '1'),
    grupo: el.dataset.grupo ?? '',
    lado: i % 2 ? 1 : -1, // de que lado gira ao subir
    fase: i * 2.399, // ângulo de ouro: as fases do balanço bem espalhadas
    r0: 0, // rotação de base (graus), do CSS
    rx: 0, ry: 0, raio: 0, // centro em repouso (em relação à origem) e raio de toque
    ox: 0, oy: 0, vx: 0, vy: 0, // empurrão (px) e velocidade (px/s)
    a: 0, va: 0, // giro do empurrão (graus) e velocidade
    pos: inicio,
    visivel: false, // o CSS as esconde até o primeiro quadro em que aparecem (opacity 0 com .js)
    tx: 0, ty: 0, // o centro na tela no último quadro (o toque se mede nele)
  }));

  // cursor: posição na janela, velocidade suavizada e paralaxe (−1…1 a partir do meio da tela)
  const cur = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0, ativo: false };
  const par = { x: 0, y: 0, ax: 0, ay: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const agora = performance.now();
    const dt = Math.max(8, agora - cur.t) / 1000;
    if (cur.ativo && dt < 0.1) {
      // velocidade da mão, suavizada (um evento isolado não vira um tranco)
      cur.vx += ((e.clientX - cur.x) / dt - cur.vx) * 0.5;
      cur.vy += ((e.clientY - cur.y) / dt - cur.vy) * 0.5;
    } else { cur.vx = 0; cur.vy = 0; }
    cur.x = e.clientX; cur.y = e.clientY; cur.t = agora; cur.ativo = true;
    par.ax = (e.clientX / innerWidth) * 2 - 1;
    par.ay = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cur.ativo = false; par.ax = 0; par.ay = 0; });

  // a origem da raiz subindo com a página (o hero): medida com a página em s
  const base = { x: 0, y: 0 };
  const onde = ancora || ((s) => [base.x, base.y - s]);

  // no toque: um toque perto de uma peça a empurra para longe do dedo
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || reduzido) return;
    for (const p of pecas) {
      if (p.pos !== 0 || !p.visivel) continue;
      const dx = p.tx - e.clientX, dy = p.ty - e.clientY;
      const d = Math.hypot(dx, dy);
      if (d > p.raio * 1.6) continue;
      const f = 900 * (1 - d / (p.raio * 1.6));
      p.vx += (dx / (d || 1)) * f; p.vy += (dy / (d || 1)) * f;
      p.va += (dx > 0 ? 1 : -1) * 220 * (1 - d / (p.raio * 1.6));
    }
  }, { passive: true });

  // o centro de cada peça em repouso, em relação à origem (left/top dela no CSS, que já parte do meio do bojo)
  function medir(s) {
    const r = raiz.getBoundingClientRect();
    base.x = r.left; base.y = r.top + s;
    for (const p of pecas) {
      p.r0 = parseFloat(getComputedStyle(p.el).getPropertyValue('--r')) || 0;
      p.rx = p.el.offsetLeft;
      p.ry = p.el.offsetTop;
      p.raio = Math.max(p.el.offsetWidth, p.el.offsetHeight) * 0.42;
    }
  }

  function esconde(p) {
    p.ox = p.oy = p.vx = p.vy = p.a = p.va = 0;
    if (!p.visivel) return;
    p.el.style.visibility = 'hidden';
    p.visivel = false;
  }

  function quadro(t, dt, s) {
    // paralaxe do mouse: a cena inteira segue o cursor com atraso
    par.x += (par.ax - par.x) * Math.min(1, dt * 3);
    par.y += (par.ay - par.y) * Math.min(1, dt * 3);
    // a velocidade da mão esfria sozinha quando o cursor para
    cur.vx *= Math.exp(-dt * 10);
    cur.vy *= Math.exp(-dt * 10);
    const H = innerHeight;
    const grupos = {}; // a âncora e a paralaxe de cada grupo neste quadro
    for (const p of pecas) {
      if (fila) p.pos = fila(s, p);
      // fora da fila (embaixo ou em cima da tela): escondida e parada
      if (p.pos <= -1 || p.pos >= 1) { esconde(p); continue; }
      const g = grupos[p.grupo] || (grupos[p.grupo] = { O: onde(s, p.grupo), sr: rolagem(s, p.grupo) });
      const O = g.O;
      // balanço, paralaxe do mouse e da rolagem (pela profundidade; sem ela no movimento reduzido)
      const vivo = reduzido ? 0 : 1;
      const bx = Math.sin(t * 0.47 + p.fase) * 5 * p.z * vivo;
      const by = Math.sin(t * 0.71 + p.fase * 1.3) * 9 * p.z * vivo;
      const br = Math.sin(t * 0.55 + p.fase * 0.7) * 2.6 * vivo;
      const mx = -par.x * 16 * p.z * vivo;
      const my = -par.y * 10 * p.z * vivo;
      const sy = -g.sr * (p.z - 1) * 0.5 * vivo;
      // a fila: de baixo da tela (−1) ao lugar (0) e dali para cima da tela (1), girando
      const sobe = -p.pos * (H + p.raio * 1.3);

      // fora da tela (com folga para o balanço e o empurrão): fora da pintura
      const cy = O[1] + p.ry + sy + sobe;
      const folga = p.raio * 2.2 + 40;
      if (cy < -folga || cy > H + folga) { esconde(p); continue; }

      if (!reduzido) {
        // empurrão: o cursor perto da peça (onde ela está desenhada) passa a ela parte da própria velocidade
        if (cur.ativo && p.pos === 0) {
          const x = O[0] + p.rx + p.ox + bx + mx, y = O[1] + p.ry + p.oy + by + my + sy;
          const alc = p.raio * ALCANCE;
          const d = Math.hypot(cur.x - x, cur.y - y);
          if (d < alc) {
            const pega = Math.min(1, dt * 16) * (1 - d / alc);
            p.vx += (cur.vx * PEGA - p.vx) * pega;
            p.vy += (cur.vy * PEGA - p.vy) * pega;
            // gira para o lado do empurrão, como uma peça tocada fora do centro (r × v, em graus/s)
            const giro = ((cur.x - x) * cur.vy - (cur.y - y) * cur.vx) / (p.raio * p.raio) * 57.3 * GIRO;
            p.va += (giro - p.va) * pega;
          }
        }
        // mola de volta ao lugar (subamortecida)
        p.vx += (-MOLA * p.ox - ATRITO * p.vx) * dt;
        p.vy += (-MOLA * p.oy - ATRITO * p.vy) * dt;
        p.ox += p.vx * dt;
        p.oy += p.vy * dt;
        p.va += (-MOLA_GIRO * p.a - ATRITO_GIRO * p.va) * dt;
        p.a = Math.max(-70, Math.min(70, p.a + p.va * dt));
        // a peça nunca vai longe: no máximo ~metade do próprio tamanho
        const lim = p.raio * 1.1;
        const o = Math.hypot(p.ox, p.oy);
        if (o > lim) { p.ox *= lim / o; p.oy *= lim / o; }
      }

      if (!p.visivel) { p.el.style.visibility = ''; p.el.style.opacity = '1'; p.visivel = true; }
      const giroFila = -p.pos * 75 * p.lado;

      const x = p.ox + bx + mx;
      const y = p.oy + by + my + sy + sobe;
      const r = p.r0 + p.a + br + giroFila;
      p.tx = O[0] + p.rx + x;
      p.ty = O[1] + p.ry + y;
      // presas à tela, as peças levam a âncora junto; no hero, a página já as leva
      const X = fixas ? O[0] + x : x, Y = fixas ? O[1] + y : y;
      p.el.style.transform = `translate(-50%, -50%) translate3d(${X.toFixed(2)}px, ${Y.toFixed(2)}px, 0) rotate(${r.toFixed(2)}deg)`;
    }
  }

  // a abertura do hero entra na timeline da xícara: as peças sobem do pé da tela em sequência, de longe para perto,
  // desacelerando até parar no lugar
  function entrar(tl, em) {
    [...pecas].sort((a, b) => a.z - b.z).forEach((p, i) => {
      if (reduzido) { p.pos = 0; return; }
      tl.to(p, { pos: 0, duration: 1.35, ease: 'expo.out', overwrite: true }, em + i * 0.055);
    });
  }
  // sem abertura (sem 3D ou carga longa): no lugar
  function mostrar() { for (const p of pecas) { gsap.killTweensOf(p); p.pos = 0; } }

  return { medir, quadro, entrar, mostrar, pecas };
}
