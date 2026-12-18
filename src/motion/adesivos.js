// Os adesivos da faixa: arrastar e jogar. Cada adesivo é um corpo redondo (raio pelo tamanho dele) que desliza com
// atrito, gira e bate nas bordas da faixa e nos outros adesivos. Parados, ficam onde estão: a simulação só roda
// enquanto algo se mexe, e nada anda sozinho nem com a rolagem.
// - Mouse: arrastar leva o adesivo (ele cresce um pouco na mão) e soltar o joga com a velocidade da mão; pegar fora do
//   meio faz girar. Um clique sem arrastar dá um peteleco.
// - Toque: o gesto vertical rola a página (touch-action: pan-y); o gesto de lado arrasta e joga; um toque dá um
//   peteleco.
// - Teclado: Enter ou espaço no adesivo em foco dá um peteleco.
// - Movimento reduzido: arrastar ainda leva o adesivo, mas ele para onde for solto; sem peteleco.
import gsap from 'gsap';

const ATRITO = 2.2; // desaceleração (1/s): um arremesso forte desliza ~1 s
const ATRITO_GIRO = 2.8;
const BORDA = 0.55; // quanto da velocidade volta de uma borda
const BATE = 0.45; // entre dois adesivos
const VMAX = 2600; // px/s, ao soltar
const PARADO = 8; // px/s: abaixo disso (e sem giro), o adesivo dorme
const PETELECO = 520; // px/s de um peteleco

export function criarAdesivos(faixa, { reduzido = false } = {}) {
  const corpos = [...faixa.querySelectorAll('.adesivo')].map((el) => ({
    el, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, w: 0, h: 0, r: 0, mexido: false, tr: '',
  }));
  let W = 0, H = 0;
  let z = corpos.length;
  let rodando = false;
  let mao = null; // o adesivo na mão: { c, id, dx, dy, hist, inicio, moveu }
  const ignora = new Set(); // pares que já nascem encostados: não se empurram até se separarem

  const par = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

  function medir() {
    const rf = faixa.getBoundingClientRect();
    const W0 = W, H0 = H;
    W = rf.width; H = rf.height;
    corpos.forEach((c, i) => {
      c.w = c.el.offsetWidth;
      c.h = c.el.offsetHeight;
      c.r = 0.42 * Math.sqrt(c.w * c.h);
      if (c.mexido && W0) {
        // mexido pela pessoa: guarda o lugar na mesma proporção da faixa
        c.x *= W / W0; c.y *= H / H0;
      } else {
        const cs = getComputedStyle(c.el);
        c.x = parseFloat(cs.getPropertyValue('--x')) * W;
        c.y = parseFloat(cs.getPropertyValue('--y')) * H;
        c.a = parseFloat(cs.getPropertyValue('--r')) || 0;
      }
      c.el.dataset.i = i;
    });
    ignora.clear();
    for (let i = 0; i < corpos.length; i++) {
      for (let j = i + 1; j < corpos.length; j++) {
        const a = corpos[i], b = corpos[j];
        if (Math.hypot(b.x - a.x, b.y - a.y) < a.r + b.r) ignora.add(par(i, j));
      }
    }
    for (const c of corpos) c.el.classList.add('is-vivo');
    desenha();
  }

  function desenha() {
    for (const c of corpos) {
      const tr = `translate3d(${(c.x - c.w / 2).toFixed(1)}px, ${(c.y - c.h / 2).toFixed(1)}px, 0) rotate(${c.a.toFixed(2)}deg)`;
      if (tr === c.tr) continue;
      c.tr = tr;
      c.el.style.transform = tr;
    }
  }

  // meia largura e meia altura da caixa do adesivo girado
  function caixa(c) {
    const r = (c.a * Math.PI) / 180, co = Math.abs(Math.cos(r)), si = Math.abs(Math.sin(r));
    return [(co * c.w + si * c.h) / 2, (si * c.w + co * c.h) / 2];
  }
  function borda(c) {
    const [hx, hy] = caixa(c);
    if (c.x < hx) { c.x = hx; if (c.vx < 0) { c.vx = -c.vx * BORDA; c.va -= c.vy * 0.06; } }
    if (c.x > W - hx) { c.x = W - hx; if (c.vx > 0) { c.vx = -c.vx * BORDA; c.va += c.vy * 0.06; } }
    if (c.y < hy) { c.y = hy; if (c.vy < 0) { c.vy = -c.vy * BORDA; c.va += c.vx * 0.06; } }
    if (c.y > H - hy) { c.y = H - hy; if (c.vy > 0) { c.vy = -c.vy * BORDA; c.va -= c.vx * 0.06; } }
  }

  // um passo da física; devolve se ainda há algo em movimento
  function passo(dt) {
    const k = Math.exp(-ATRITO * dt), kg = Math.exp(-ATRITO_GIRO * dt);
    let vivo = !!mao;
    for (const c of corpos) {
      if (mao && mao.c === c) continue;
      if (!c.vx && !c.vy && !c.va) continue;
      c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt;
      c.vx *= k; c.vy *= k; c.va *= kg;
      if (Math.hypot(c.vx, c.vy) < PARADO && Math.abs(c.va) < 6) { c.vx = c.vy = c.va = 0; continue; }
      vivo = true;
    }
    // bordas: a caixa girada do adesivo inteira dentro da faixa; batendo de raspão, gira
    for (const c of corpos) borda(c);
    // entre adesivos: só quando um dos dois se mexe; o que está na mão não cede
    for (let i = 0; i < corpos.length; i++) {
      const a = corpos[i];
      for (let j = i + 1; j < corpos.length; j++) {
        const b = corpos[j];
        const naMaoA = mao && mao.c === a, naMaoB = mao && mao.c === b;
        const mexeA = naMaoA || a.vx || a.vy, mexeB = naMaoB || b.vx || b.vy;
        if (!mexeA && !mexeB) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy), min = a.r + b.r;
        const chave = par(i, j);
        if (d >= min) { ignora.delete(chave); continue; }
        if (ignora.has(chave) || d < 0.001) continue;
        const nx = dx / d, ny = dy / d, entra = min - d;
        const ma = naMaoA ? Infinity : a.w * a.h, mb = naMaoB ? Infinity : b.w * b.h;
        const ia = naMaoA ? 0 : naMaoB ? 1 : mb / (ma + mb), ib = 1 - ia;
        a.x -= nx * entra * ia; a.y -= ny * entra * ia;
        b.x += nx * entra * ib; b.y += ny * entra * ib;
        const avx = naMaoA ? mao.vx : a.vx, avy = naMaoA ? mao.vy : a.vy;
        const bvx = naMaoB ? mao.vx : b.vx, bvy = naMaoB ? mao.vy : b.vy;
        const rv = (bvx - avx) * nx + (bvy - avy) * ny;
        if (rv >= 0) continue;
        const inv = (naMaoA ? 0 : 1 / ma) + (naMaoB ? 0 : 1 / mb);
        const imp = (-(1 + BATE) * rv) / inv;
        if (!naMaoA) { a.vx -= (imp / ma) * nx; a.vy -= (imp / ma) * ny; }
        if (!naMaoB) { b.vx += (imp / mb) * nx; b.vy += (imp / mb) * ny; }
        const rt = (bvx - avx) * -ny + (bvy - avy) * nx; // raspão: a parte tangente vira giro
        if (!naMaoA) a.va += rt * 0.05;
        if (!naMaoB) b.va -= rt * 0.05;
        vivo = true;
      }
    }
    return vivo;
  }

  function tick(_t, dtMs) {
    const dt = Math.min(0.034, dtMs / 1000);
    const vivo = passo(dt / 2) | passo(dt / 2);
    desenha();
    if (!vivo) { gsap.ticker.remove(tick); rodando = false; }
  }
  function acorda() {
    if (rodando) return;
    rodando = true;
    gsap.ticker.add(tick);
  }

  function peteleco(c) {
    if (reduzido) return;
    const ang = Math.random() * Math.PI * 2;
    c.vx += Math.cos(ang) * PETELECO;
    c.vy += Math.sin(ang) * PETELECO;
    c.va += (Math.random() < 0.5 ? -1 : 1) * (160 + Math.random() * 140);
    c.mexido = true;
    acorda();
  }

  // pega: o adesivo vai para cima dos outros e segue o ponteiro
  function local(e) {
    const rf = faixa.getBoundingClientRect();
    return [e.clientX - rf.left, e.clientY - rf.top];
  }
  faixa.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.adesivo');
    if (!el || e.button > 0 || mao) return;
    const c = corpos[+el.dataset.i];
    const [px, py] = local(e);
    mao = { c, id: e.pointerId, dx: px - c.x, dy: py - c.y, hist: [[px, py, e.timeStamp]], x0: px, y0: py, moveu: false, vx: 0, vy: 0, toque: e.pointerType !== 'mouse' };
    c.vx = c.vy = c.va = 0;
    el.style.zIndex = ++z;
    if (!mao.toque) {
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-pega');
      e.preventDefault();
    }
    acorda();
  });
  addEventListener('pointermove', (e) => {
    if (!mao || e.pointerId !== mao.id) return;
    const [px, py] = local(e);
    if (!mao.moveu && Math.hypot(px - mao.x0, py - mao.y0) < 5) return;
    if (!mao.moveu && mao.toque) {
      // no toque, só o gesto de lado arrasta (o vertical é da página)
      if (Math.abs(py - mao.y0) > Math.abs(px - mao.x0)) { solta(e, false); return; }
      mao.c.el.setPointerCapture(e.pointerId);
      mao.c.el.classList.add('is-pega');
    }
    mao.moveu = true;
    const c = mao.c;
    const [hx, hy] = caixa(c);
    c.x = Math.min(W - hx, Math.max(hx, px - mao.dx));
    c.y = Math.min(H - hy, Math.max(hy, py - mao.dy));
    c.mexido = true;
    mao.hist.push([px, py, e.timeStamp]);
    while (mao.hist.length > 2 && e.timeStamp - mao.hist[0][2] > 90) mao.hist.shift();
    const [x0, y0, t0] = mao.hist[0];
    const dt = Math.max(0.008, (e.timeStamp - t0) / 1000);
    mao.vx = (px - x0) / dt;
    mao.vy = (py - y0) / dt;
  });
  function solta(e, jogar = true) {
    if (!mao || e.pointerId !== mao.id) return;
    const { c, moveu } = mao;
    c.el.classList.remove('is-pega');
    if (c.el.hasPointerCapture?.(e.pointerId)) c.el.releasePointerCapture(e.pointerId);
    if (!jogar) { mao = null; return; }
    if (!moveu) {
      mao = null;
      peteleco(c);
      c.el.dataset.peteleco = '1'; // o click que vem depois não dá outro
      return;
    }
    // parado na mão há mais de 90 ms: solta sem velocidade
    const recente = e.timeStamp - mao.hist[mao.hist.length - 1][2] < 90;
    let vx = recente ? mao.vx : 0, vy = recente ? mao.vy : 0;
    const v = Math.hypot(vx, vy);
    if (v > VMAX) { vx *= VMAX / v; vy *= VMAX / v; }
    if (!reduzido) {
      c.vx = vx; c.vy = vy;
      // pego fora do meio, o arremesso gira
      c.va = Math.max(-720, Math.min(720, ((mao.dx * vy - mao.dy * vx) / (c.r * c.r)) * 40));
    }
    mao = null;
    acorda();
  }
  addEventListener('pointerup', solta);
  addEventListener('pointercancel', (e) => solta(e, false));

  // teclado (Enter e espaço chegam como click sem ponteiro)
  faixa.addEventListener('click', (e) => {
    const el = e.target.closest('.adesivo');
    if (!el) return;
    if (el.dataset.peteleco) { delete el.dataset.peteleco; return; }
    if (e.detail === 0) peteleco(corpos[+el.dataset.i]);
  });

  new ResizeObserver(() => medir()).observe(faixa);
  medir();
  return { medir };
}
