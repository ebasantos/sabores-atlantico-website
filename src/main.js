// Hazel. O CSS não entra por aqui: vem em <link> no index.html (importado pelo JS, a página apareceria crua).
window.__saboresViva = true; // avisa a trava do index.html que o JS subiu
import gsap from 'gsap';
import { criarRolagem, ancoras, REDUZIDO } from './motion/rolagem.js';
import { scrollbar } from './motion/scrollbar.js';
import { criarTopo } from './motion/topo.js';
import { criarManifesto } from './motion/manifesto.js';
import { criarLetreiro } from './motion/letreiro.js';
import { criarGestos } from './motion/gestos.js';
import { criarAr } from './motion/ar.js';
import { criarDia } from './motion/dia.js';
import { criarCarta, criarTeto, troca, TETO } from './motion/carta.js';
import { criarParalaxe } from './motion/paralaxe.js';
import { criarAdesivos } from './motion/adesivos.js';
import { criarFrase } from './motion/frase.js';

const html = document.documentElement;
const $ = (s) => document.querySelector(s);
const lenis = criarRolagem();
scrollbar({ lenis });
ancoras(lenis);
const rolagem = () => (lenis ? lenis.scroll : scrollY);

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, t) => a + (b - a) * t;
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------- o que não depende do 3D ----------
const topoEl = $('.topo');
const topo = criarTopo(topoEl, { rolagem });
const manifesto = criarManifesto($('[data-acende]'));
const letreiro = criarLetreiro($('[data-letreiro]'));
const secManif = $('.manifesto');
const preso = $('.manifesto__preso');
const ar = criarAr($('.hero__ar'), { reduzido: REDUZIDO, inicio: REDUZIDO ? 0 : -1 });
ar.medir(scrollY);
const secDia = $('.dia');
const presoDia = $('.dia__preso');
const dia = criarDia(secDia, { reduzido: REDUZIDO });
const secCarta = $('.carta');
const NC = secCarta.querySelectorAll('.carta__lista').length; // as categorias do cardápio
const presoCarta = $('.carta__preso');
const paralaxe = criarParalaxe([...document.querySelectorAll('.foto[data-paralaxe]')], { reduzido: REDUZIDO });
criarAdesivos($('[data-adesivos]'), { reduzido: REDUZIDO });
const frase = criarFrase($('.frase__texto'), { reduzido: REDUZIDO });
let comXicara = false; // a frase só se abre com a xícara no palco

// as cenas: onde cada uma prende e solta, na rolagem (m0–m1 o manifesto, d0–d1 o dia, c0–c1 o cardápio, com cP de
// rolagem por troca de categoria)
let M = null;
function medirCenas() {
  const s = scrollY; // a posição real do documento, a mesma do getBoundingClientRect (a do Lenis atrasa um quadro no toque)
  const cena = (sec, pr) => {
    const r = sec.getBoundingClientRect();
    return [r.top + s, r.top + s + r.height - pr.getBoundingClientRect().height];
  };
  const [m0, m1] = cena(secManif, preso);
  const [d0, dSolta] = cena(secDia, presoDia);
  const [c0, c1] = cena(secCarta, presoCarta);
  // em pé, o cardápio sobe por cima do fim do dia: o último painel fica preso esse tanto a mais (segura), e os painéis
  // acabam antes de a cena soltar
  const segura = Math.max(0, Math.min(dSolta - d0, secDia.getBoundingClientRect().bottom - secCarta.getBoundingClientRect().top));
  M = { m0, m1, d0, d1: dSolta - segura, dSolta, segura, c0, c1, cP: (c1 - c0) / (NC - 1) };
  M.fim = Math.max(0, document.documentElement.scrollHeight - innerHeight); // o fim da página: o rodapé inteiro na tela
}
medirCenas();

// o cardápio: P vai de 0 a 2 no trecho preso (0 os cafés, 1 o do forno, 2 o café da manhã); antes dele a seção sobe
// com a página, depois dele sai pelo alto (desloc: quanto a cena está fora do lugar, na tela). A cena se desenha em
// pVista, que segue o P da rolagem com teto de velocidade: rolando depressa, as trocas andam no andamento delas
const pCarta = (s) => Math.min(NC - 1, Math.max(0, (s - M.c0) / M.cP));
const desloc = (s) => (s < M.c0 ? M.c0 - s : s > M.c1 ? M.c1 - s : 0);
const tetoCarta = criarTeto();
let pVista = 0;
const carta = criarCarta(secCarta, {
  reduzido: REDUZIDO,
  // cada categoria do pé leva a rolagem até a sua face, no tempo que a cena leva para chegar lá
  irPara: (g) => {
    const y = M.c0 + g * M.cP;
    const duration = Math.min(2.4, Math.max(1, Math.abs(g - pVista) / TETO));
    if (lenis && !matchMedia('(hover: none)').matches) lenis.scrollTo(y, { duration, easing: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2) });
    else scrollTo({ top: y, behavior: REDUZIDO ? 'auto' : 'smooth' });
  },
});

// o café da manhã do cardápio: em camadas presas à tela, em volta do meio do bojo. Na troca t, as peças da categoria t
// sobem e saem pelo alto e as da t + 1 sobem do pé da tela até o lugar; as de perto andam em menos rolagem (mais
// depressa), como camadas mais próximas, e as que saem vão um pouco antes das que chegam
let L = null;
function filaCarta(s, p) {
  const P = pVista, g = +p.grupo;
  if (REDUZIDO) return P < g - 0.5 ? -1 : P >= g + 0.5 ? 1 : 0;
  const dura = Math.min(0.8, Math.max(0.45, 0.95 - 0.35 * p.z));
  const entra = g > 0 ? troca(P, g - 1, 0.58 - dura / 2, dura, 0.3) : 1;
  const sai = g < NC - 1 ? troca(P, g, 0.42 - dura / 2, dura, 0.3) : 0;
  return -1 + entra + sai;
}
const aresCarta = $('.carta__ares');
let corteCarta = 1e5, corteVisto = null; // a linha em que a comida some, na cena presa, e a última posta na tela
let bordaVista = null; // a borda de cima da folha na tela, enquanto ela sobe
const arCarta = criarAr(aresCarta, {
  reduzido: REDUZIDO,
  inicio: 0,
  fixas: true,
  ancora: (s) => [L.carta.x, L.carta.y + desloc(s)],
  // a paralaxe de profundidade anda com a cena (pVista) no trecho preso e com a página fora dele
  rolagem: (s, g) => (pVista - g) * M.cP + (s < M.c0 ? s - M.c0 : s > M.c1 ? s - M.c1 : 0),
  fila: filaCarta,
});

gsap.ticker.add((t, dtMs) => {
  const dt = Math.min(0.05, dtMs / 1000);
  const s = rolagem();
  topo.quadro();
  if (s < innerHeight * 1.4) ar.quadro(t, dt, s);
  manifesto.quadro(clamp01((s - M.m0 + innerHeight * 0.15) / (M.m1 - M.m0 + innerHeight * 0.05)));
  letreiro.quadro(dt, lenis ? lenis.velocity : 0);
  dia.quadro(clamp01((s - M.d0) / (M.d1 - M.d0)), M.segura ? clamp01((s - M.d1) / M.segura) : 0);
  pVista = REDUZIDO ? pCarta(s) : tetoCarta.segue(pCarta(s), dt);
  carta.quadro(pVista);
  if (L) {
    arCarta.quadro(t, dt, s);
    // a linha anda com a cena (antes e depois do trecho preso) e para com ela
    const y = Math.round(Math.min(innerHeight + 80, Math.max(-80, corteCarta + desloc(s))));
    if (y !== corteVisto) { corteVisto = y; aresCarta.style.setProperty('--corte', `${y}px`); }
    // em cima, a borda da folha enquanto ela sobe: as peças de longe andam mais devagar que a página e chegariam antes
    // dela, por cima do fim do dia
    const b = Math.round(Math.min(innerHeight + 80, s < M.c0 ? M.c0 - s : -80));
    if (b !== bordaVista) { bordaVista = b; aresCarta.style.setProperty('--borda', `${b}px`); }
  }
  paralaxe.quadro(s);
  // as linhas da frase se afastam em volta da xícara parada (com a inclinação do hero, ela ocupa 4,28 k acima do meio
  // do bojo e 3,94 k abaixo)
  if (L && comXicara) frase.quadro(s, L.fim.y, 3.56 * L.fim.k, 2.75 * L.fim.k);
});

// ---------- o caminho da xícara: âncoras do DOM ----------
const canvas = $('.palco');
const anc = {
  hero: $('[data-palco="hero"]'),
  manifesto: $('[data-palco="manifesto"]'),
  letreiro: $('[data-palco="letreiro"]'),
  dia: $('[data-palco="dia"]'),
  carta: $('[data-palco="carta"]'),
  frase: $('[data-palco="frase"]'),
  rodape: $('[data-palco="rodape"]'),
};
let LARG = 9.5;
function medir() {
  const s = scrollY; // idem: medir com a do Lenis desloca todas as âncoras quando a medida cai no meio de uma rolagem
  const rh = anc.hero.getBoundingClientRect();
  const rm = anc.manifesto.getBoundingClientRect();
  const rp = preso.getBoundingClientRect();
  const rl = anc.letreiro.getBoundingClientRect();
  const rd = anc.dia.getBoundingClientRect();
  const rdp = presoDia.getBoundingClientRect();
  const rc = anc.carta.getBoundingClientRect();
  const rct = presoCarta.getBoundingClientRect();
  const rf = anc.frase.getBoundingClientRect();
  const rr = anc.rodape.getBoundingClientRect();
  medirCenas();
  carta.medir();
  ar.medir(s);
  arCarta.medir(s);
  paralaxe.medir(s);
  frase.medir(s);
  const letrY = rl.top + s + rl.height / 2;
  L = {
    // o hero na tela com a página no topo; o manifesto, o dia e o cardápio na tela com a seção presa; o letreiro na
    // página
    hero: { x: rh.left + rh.width / 2, y: rh.top + s + rh.height / 2, k: rh.width / LARG },
    manifesto: { x: rm.left + rm.width / 2, y: rm.top - rp.top + rm.height / 2, k: rm.width / LARG },
    letreiro: { x: rl.left + rl.width / 2, y: letrY, k: rl.width / LARG },
    sL: letrY - innerHeight / 2, // a xícara assenta na faixa quando ela passa pelo meio da tela
    dia: { x: rd.left + rd.width / 2, y: rd.top - rdp.top + rd.height / 2, k: rd.width / LARG },
    carta: { x: rc.left + rc.width / 2, y: rc.top - rct.top + rc.height / 2, k: rc.width / LARG },
    // o fim: a xícara pousada no pires do rodapé, na tela com a página no fim; ela chega com a frase (yFrase: onde a
    // âncora dela está na página) e fica parada nessa altura até o pires chegar
    fim: { x: rr.left + rr.width / 2, y: rr.top + s + rr.height / 2 - M.fim, k: rr.width / LARG },
    yFrase: rf.top + s,
  };
  M.f0 = Math.min(M.fim, L.yFrase - L.fim.y); // a rolagem em que a xícara chega à altura do pouso
  // o cardápio: a comida some na linha de cima da lista (em pé, a lista fica abaixo da xícara) ou das categorias
  // (deitado, a lista fica dos lados), com a borda macia entre o pé das peças paradas e a linha (de 12 a 64 px)
  const yq = $('.carta__quadro').getBoundingClientRect().top - rct.top;
  const ya = $('.carta__abas').getBoundingClientRect().top - rct.top;
  corteCarta = yq > L.carta.y ? yq : ya;
  const fundo = L.carta.y + Math.max(...arCarta.pecas.map((p) => p.ry + p.raio));
  aresCarta.style.setProperty('--funde', `${Math.round(Math.min(64, Math.max(12, corteCarta - fundo)))}px`);
  corteVisto = null;
  bordaVista = null;
}
let remedir = 0;
function pedeMedida() {
  if (remedir) return;
  remedir = requestAnimationFrame(() => { remedir = 0; medir(); });
}
new ResizeObserver(pedeMedida).observe(document.body);
document.fonts.ready.then(pedeMedida);
let palcoMedir = null, esperaJanela = 0, palcoW = 0, palcoH = 0;
const tamPalco = () => [canvas.clientWidth, canvas.clientHeight];
addEventListener('resize', () => {
  pedeMedida();
  clearTimeout(esperaJanela);
  esperaJanela = setTimeout(() => {
    const [w, h] = tamPalco();
    if (w === palcoW && h === palcoH) return;
    palcoW = w; palcoH = h;
    palcoMedir?.(w, h);
  }, 120);
});

// ---------- carga: o nome enche de chocolate de baixo para cima com o download de verdade (modelo, latte, estampa,
// compilação), nunca mais depressa que CARGA_MIN. A rolagem fica parada. Cheio, a xícara pousa. Se a rede passar de
// CARGA_TETO, a página abre sem ela, e ela chega depois.
const CARGA_MIN = 1300;
const CARGA_TETO = 12000;
const cheio = $('.hero__cheio');
let cargaAlvo = 0, cargaVista = 0, carregando = true;
// as fotos do café da manhã no ar: 30% da carga (no celular ~170 KB, no desktop ~310 KB; a xícara, ~400 KB, é o resto)
const fotos = [...document.querySelectorAll('.hero .peca')];
let fotosProntas = 0, cargaPalco = 0;
const somaCarga = () => { cargaAlvo = 0.7 * cargaPalco + 0.3 * (fotos.length ? fotosProntas / fotos.length : 1); };
const fotosOk = Promise.all(fotos.map((img) => img.decode().catch(() => {}).then(() => { fotosProntas++; somaCarga(); })));
lenis?.stop();
const t0 = performance.now();
let encheu;
const nomeCheio = new Promise((ok) => { encheu = ok; });
function enche() {
  const piso = Math.min(1, (performance.now() - t0) / CARGA_MIN);
  cargaVista += (Math.min(cargaAlvo, piso) - cargaVista) * 0.16;
  if (cargaAlvo >= 0.999 && piso >= 1 && cargaVista > 0.996) {
    cargaVista = 1;
    gsap.ticker.remove(enche);
    encheu();
  }
  cheio.style.setProperty('--cheio', cargaVista.toFixed(4));
}
gsap.ticker.add(enche);

// as fotos do café da manhã do cardápio só baixam quando a seção chega a três telas (no celular, a versão menor, pelo
// srcset): não dividem a rede com a carga do hero nem pesam na abertura de quem não chega lá
function carregaCarta() {
  const fotosCarta = [...document.querySelectorAll('.carta__ares img[data-src]')];
  const vai = () => Promise.all(fotosCarta.map((img) => {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    img.removeAttribute('data-src');
    img.removeAttribute('data-srcset');
    return img.decode().catch(() => {});
  })).then(pedeMedida);
  if (!('IntersectionObserver' in window)) return vai();
  const olho = new IntersectionObserver((itens) => {
    if (!itens.some((i) => i.isIntersecting)) return;
    olho.disconnect();
    vai();
  }, { rootMargin: '300% 0px 300% 0px' });
  olho.observe(secCarta);
}

function abrePagina(tl) {
  if (!carregando) return;
  carregando = false;
  gsap.ticker.remove(enche);
  lenis?.start();
  carregaCarta();
  cheio.style.removeProperty('--cheio');
  if (!tl) {
    html.classList.add('pronto');
    html.classList.remove('carregando');
    ar.mostrar();
    return;
  }
  gsap.set(topoEl, { opacity: 0 }); // nasce invisível pelo GSAP antes da classe sair
  html.classList.add('pronto');
  html.classList.remove('carregando');
  tl.to(topoEl, { opacity: 1, duration: 0.9, ease: 'power1.out', clearProps: 'opacity' }, 0.75);
}

function semPalco(erro) {
  if (erro) console.warn('Hazel: sem o 3D.', erro);
  html.classList.add('sem-palco');
  abrePagina();
}

async function iniciar() {
  let palco;
  try {
    const mod = await import('./gl/palco.js');
    LARG = mod.LARG;
    palco = mod.criarPalco(canvas, {
      celular: innerWidth <= 760, aoProgresso: (p) => { cargaPalco = p; somaCarga(); },
    });
  } catch (e) { semPalco(e); return; }

  medir();
  [palcoW, palcoH] = tamPalco();
  palco.medir(palcoW, palcoH);
  const pronto = Promise.all([palco.pronto, fotosOk]).then(() => nomeCheio);
  const atrasou = await Promise.race([
    pronto.then(() => false),
    new Promise((ok) => setTimeout(ok, CARGA_TETO, true)),
  ]).catch((e) => e);
  if (atrasou instanceof Error) { semPalco(atrasou); return; }
  if (atrasou) abrePagina();
  try { await pronto; } catch (e) { semPalco(e); return; }

  const gestos = criarGestos(anc.hero);
  html.classList.add('pode-girar');

  // ---------- abertura: com o nome cheio, a xícara desce de cima da tela girando meia volta (ele passa atrás, ela
  // chega na frente) e pousa no lugar; o vapor sobe depois que ela assenta.
  const ab = { queda: 1, giro: -2.2, inclina: 0.22, vapor: 0, vida: 0 };
  if (REDUZIDO) Object.assign(ab, { queda: 0, giro: 0, inclina: 0, vapor: 1, vida: 0 });

  // poses de cada parada (rad): no hero, de frente e inclinada para mostrar o latte; no manifesto, deitada à
  // direita, o desenho de cima; na faixa, vista quase de cima; no dia, de lado, girando uma volta com a rolagem; no
  // cardápio, de pé no meio da cena, como no hero. fumo: o vapor (só sobe de pé, no hero e no cardápio)
  const HERO = { rx: 0.5, rz: 0 };
  const MANIF = { rx: 1.12, rz: -0.06 };
  const FAIXA = { rx: 1.42, rz: 0 };
  const DIA = { rx: 0.36, rz: 0.035 };
  const CARTA = { rx: 0.5, rz: 0 };
  // mistura duas poses: posição em linha reta, escala em proporção (a câmera se afasta e se aproxima por igual)
  const mistura = (a, b, e) => ({
    x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), k: a.k * Math.pow(b.k / a.k, e),
    rx: mix(a.rx, b.rx, e), ry: mix(a.ry, b.ry, e), rz: mix(a.rz, b.rz, e), hero: mix(a.hero, b.hero, e),
    fumo: mix(a.fumo, b.fumo, e),
  });
  const naFaixa = (s, ry) => ({ ...L.letreiro, y: L.letreiro.y - s, rx: FAIXA.rx, ry, rz: FAIXA.rz, hero: 0, fumo: 0 });
  const giroDia = (q) => -0.25 + q * Math.PI * 2;
  const noDia = (q) => ({ ...L.dia, rx: DIA.rx, ry: giroDia(q), rz: DIA.rz, hero: 0, fumo: 0 });
  // no cardápio a volta do dia já passou (2π): de frente, balançando de leve de um lado ao outro
  const naCarta = (q) => ({ ...L.carta, rx: CARTA.rx, ry: Math.PI * 2 + mix(-0.3, 0.3, q), rz: CARTA.rz, hero: 0, fumo: 1 });
  // no fim, de pé como no hero, dando uma volta inteira enquanto a frase passa e o pires chega (ele, depois ela de frente)
  const noFim = (q) => ({ ...L.fim, rx: HERO.rx, ry: mix(-Math.PI * 2, 0, q), rz: HERO.rz, hero: 0, fumo: 1 });
  let visivel = true;
  function quadro(t, dtMs) {
    const dt = Math.min(0.05, dtMs / 1000);
    const H = innerHeight;
    const s = rolagem();
    gestos.passo(dt);

    let p;
    if (s <= M.m0) {
      // do hero ao manifesto
      const hero = { ...L.hero, rx: HERO.rx, ry: 0, rz: HERO.rz, hero: 1, fumo: 1 };
      const manif = { ...L.manifesto, rx: MANIF.rx, ry: -0.3, rz: MANIF.rz, hero: 0, fumo: 0 };
      p = mistura(hero, manif, suave(clamp01(s / M.m0)));
    } else if (s <= M.m1) {
      // preso no manifesto: o desenho do leite balança de um lado ao outro
      const q = (s - M.m0) / (M.m1 - M.m0);
      p = { ...L.manifesto, rx: MANIF.rx, ry: mix(-0.3, 0.3, q), rz: MANIF.rz, hero: 0, fumo: 0 };
    } else if (s <= L.sL) {
      // do manifesto à faixa: quase de cima, a alça desce um pouco; o alvo já rola com a faixa
      const e = suave((s - M.m1) / (L.sL - M.m1));
      p = mistura({ ...L.manifesto, rx: MANIF.rx, ry: 0.3, rz: MANIF.rz, hero: 0, fumo: 0 }, naFaixa(s, -0.25), e);
    } else if (s <= M.d0) {
      // da faixa ao dia: sai da faixa (que segue rolando), se levanta e vai para a esquerda da cena presa
      p = mistura(naFaixa(s, -0.25), noDia(0), suave((s - L.sL) / (M.d0 - L.sL)));
    } else if (s <= M.d1) {
      // presa no dia: uma volta inteira com a rolagem (ela na frente, ele atrás)
      p = noDia((s - M.d0) / (M.d1 - M.d0));
    } else if (s <= M.c0) {
      // do dia ao cardápio: deixa a cena do dia, que sobe (em pé ela fica presa, com o cardápio subindo por cima), e vai
      // para o meio da seguinte, de pé, já soltando vapor
      const saindo = { ...noDia(1), y: L.dia.y - Math.max(0, s - M.dSolta) };
      p = mistura(saindo, naCarta(pVista / (NC - 1)), suave((s - M.d1) / (M.c0 - M.d1)));
    } else if (s <= M.c1) {
      // presa no meio do cardápio enquanto as três categorias trocam, balançando de leve de um lado ao outro
      p = naCarta(pVista / (NC - 1));
    } else if (s < M.f0) {
      // sai com o cardápio, pelo alto; depois, fora da tela, espera a frase e chega com ela, de baixo
      const sai = L.carta.y - (s - M.c1);
      if (sai > -0.7 * H) p = { ...naCarta(pVista / (NC - 1)), y: sai };
      else {
        // chegando: o vapor só sobe com ela já na tela (antes, subiria do pé da tela sobre a seção de cima)
        const y = L.fim.y + (M.f0 - s);
        p = { ...noFim(0), y, fumo: clamp01(1 - (y - L.fim.y) / (0.6 * H)) };
      }
    } else {
      // parada na altura do pouso enquanto a frase passa; o pires sobe com o rodapé e chega ao pé dela no fim da página
      p = noFim(M.fim > M.f0 ? clamp01((s - M.f0) / (M.fim - M.f0)) : 1);
      p.pires = M.fim - s;
    }

    // abertura, mouse, arrasto e o flutuar (pousando, para de flutuar: assenta no pires)
    const viva = (REDUZIDO ? 0 : ab.vida) * (p.pires == null ? 1 : clamp01(p.pires / (0.35 * H)));
    p.y += -ab.queda * H * 0.95 + Math.sin(t * 1.05) * 0.12 * p.k * viva;
    p.ry += ab.giro + gestos.giro + gestos.x * 0.3 * (0.4 + 0.6 * p.hero);
    p.rx += ab.inclina + gestos.y * 0.12;
    p.rz += Math.sin(t * 0.7) * 0.022 * viva;
    p.vapor = ab.vapor * clamp01(3 * p.fumo - 2);
    p.t = REDUZIDO ? 4 : t;
    // o pires é da página: o assento dele, na tela, é a altura do pouso mais o que falta rolar; conta do bojo já com o
    // flutuar somado
    if (p.pires != null) p.pires = L.fim.y + p.pires - p.y;

    // fora da tela, o canvas para (limpa uma vez)
    const dentro = p.y > -0.7 * H && p.y < 1.7 * H;
    if (!dentro) {
      if (visivel) { palco.limpa(); visivel = false; }
      return;
    }
    visivel = true;
    palco.render(p);
  }
  gsap.ticker.add(quadro);
  comXicara = true;
  quadro(gsap.ticker.time, 16);
  await new Promise(requestAnimationFrame);
  canvas.style.opacity = '1';

  if (REDUZIDO) {
    abrePagina();
    ar.mostrar();
  } else {
    const tl = gsap.timeline()
      .to(ab, { queda: 0, duration: 1.5, ease: 'power3.out' }, 0)
      .to(ab, { giro: 0, duration: 2.1, ease: 'power3.out' }, 0)
      .to(ab, { inclina: 0, duration: 1.8, ease: 'power2.out' }, 0.1)
      .to(ab, { vapor: 1, duration: 1.8, ease: 'power1.inOut' }, 1.1)
      .to(ab, { vida: 1, duration: 2.5, ease: 'power1.inOut' }, 1.2);
    ar.entrar(tl, 0.55); // o café da manhã sobe do pé da tela quando a xícara está chegando
    abrePagina(tl);
  }

  palcoMedir = (w, h) => palco.medir(w, h);
  window.__hazel = { palco, L: () => L, M: () => M, ab, ar, arCarta, pVista: () => pVista };
}
iniciar().catch(semPalco);
