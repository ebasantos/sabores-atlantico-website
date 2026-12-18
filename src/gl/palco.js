// O palco: um canvas fixo por cima da página, transparente, com o pastel de nata. A câmera olha sempre reto para −z;
// quem decide onde e de que tamanho o pastel aparece é uma âncora do DOM: (x, y) do meio do pastel na tela e k,
// pixels por centímetro. A câmera se afasta para dar a escala e desloca o centro óptico (setViewOffset) até o ponto:
// o pastel fica sempre na origem, e a perspectiva é a de uma lente de produto apontada para ele, em qualquer canto
// da tela.
//
// O pastel é feito por código (pastel.js): a massa, o creme com as bolhas queimadas e o pires do rodapé. O acabamento
// é chapado (acabamento.js): sem luzes nem ambiente na cena.
import * as THREE from 'three';
import { acabamento, contato } from './acabamento.js';
import { criarPastel, MEDIDAS } from './pastel.js';
import { criarVapor } from './vapor.js';

const FOV = 20;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
export const CENTRO = 1.5; // altura (cm) do ponto do pastel que cai no centro da âncora: o meio da forminha
export const LARG = 9.5; // a largura da âncora vale 9,5 cm de cena (o pastel tem ~9,1)
const Y_TOPO = MEDIDAS.nataMeio; // de onde sobe o vapor: o meio do creme
const Y_CAVA = MEDIDAS.cava; // o alto do pires, onde o fundo do pastel assenta

// Os reflexos são nítidos (uma janela alta à esquerda, uma faixa de cima, um recorte atrás à direita no contorno).
// A massa é fosca (quase sem reflexo), o creme tem a pele brilhante de gema e açúcar, o pires é louça vidrada.
const JANELA = [[-48, -22, 14, 30, 0.7], [0, 60, 46, 8, 0.45], [150, -5, 12, 34, 0.35]];
function materiais(t) {
  return {
    massa: acabamento({
      mapa: t.massa, luz: '#fff6e8', meio: '#e9d7c0', sombra: '#b58d68', borda: '#7a4a24', bordaForca: 0.45,
      chave: [-0.55, 0.45, 0.7], caixas: [[-48, -22, 14, 30, 0.12]], pena: 10, oclusao: 0.85, oclusaoCor: '#5c2c10',
    }),
    creme: acabamento({
      mapa: t.creme, luz: '#ffffff', meio: '#f2e6d6', sombra: '#d0ad85', borda: '#a8784a', bordaForca: 0.25,
      chave: [-0.5, 0.5, 0.7], caixas: [[-48, -22, 12, 24, 0.16], [0, 60, 40, 6, 0.1]], pena: 9,
      brilhoCor: '#fff4d8', oclusao: 0.8, oclusaoCor: '#7a3e14',
    }),
    pires: acabamento({
      mapa: t.pires, luz: '#ffffff', meio: '#efe7dc', sombra: '#c9bba8', borda: '#a2927e', bordaForca: 0.4,
      chave: [-0.55, 0.4, 0.74], caixas: JANELA, pena: 6, oclusao: 0.75, oclusaoCor: '#8a6b50', apoio: true,
    }),
  };
}

export function criarPalco(canvas, { celular = false, aoProgresso = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  // no celular, 1,5x: o canvas cobre a tela inteira e redesenha enquanto o vapor sobe
  renderer.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(FOV, 1, 1, 600);
  // giro em três tempos: primeiro em volta do próprio eixo (y), depois inclina para a câmera (x), por fim o rolar (z)
  const pivo = new THREE.Group();
  pivo.rotation.order = 'ZXY';
  cena.add(pivo);
  const pastel = new THREE.Group();
  pastel.position.y = -CENTRO;
  pivo.add(pastel);
  const vapor = criarVapor();
  cena.add(vapor.malha);
  // o pires do rodapé: um grupo à parte, inclinado como o pastel, que a página leva até o fundo dele
  const piresGrupo = new THREE.Group();
  piresGrupo.rotation.order = 'ZXY';
  piresGrupo.visible = false;
  cena.add(piresGrupo);

  const pronto = (async () => {
    aoProgresso(0.1);
    await new Promise(requestAnimationFrame); // deixa a primeira pintura sair antes de pintar as texturas
    const anis = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const P = criarPastel({ anisotropia: anis });
    aoProgresso(0.45);
    const mats = materiais({ massa: P.massa.tex, creme: P.creme.tex, pires: P.pires.tex });
    pastel.add(new THREE.Mesh(P.massa.geo, mats.massa), new THREE.Mesh(P.creme.geo, mats.creme));
    // o pires: a cava a Y_CAVA acima do fundo dele; o pastel (fundo na altura 0) assenta com o pires Y_CAVA abaixo
    // do fundo, contado do meio do pastel
    const piresMalha = new THREE.Mesh(P.pires.geo, mats.pires);
    piresMalha.position.y = -CENTRO - Y_CAVA;
    piresGrupo.add(piresMalha);
    // a compilação não avisa o andamento: a última parte do nome enche devagar enquanto ela roda, sem parar
    const t0 = performance.now();
    let compilando = true;
    const anda = () => {
      if (!compilando) return;
      aoProgresso(0.45 + 0.5 * (1 - Math.exp(-(performance.now() - t0) / 450)));
      requestAnimationFrame(anda);
    };
    anda();
    piresGrupo.visible = true; // compila o pires junto
    await renderer.compileAsync(cena, cam);
    piresGrupo.visible = false;
    compilando = false;
    aoProgresso(1);
  })();

  let W = 1, H = 1;
  const ponto = new THREE.Vector3();
  return {
    pronto,
    medir(w, h) { W = w; H = h; renderer.setSize(w, h, false); },
    // p = { x, y, k, rx, ry, rz, vapor, t, pires }: o meio do pastel cai em (x, y) da tela, com k px por cm; pires
    // (px), quando há, é quanto o pires está abaixo do lugar em que o pastel assenta nele (0: pousado)
    render(p) {
      const d = H / (2 * p.k * TAN);
      cam.aspect = W / H;
      cam.position.set(0, 0, d);
      cam.near = Math.max(1, d - 40);
      cam.far = d + 40;
      cam.setViewOffset(W, H, W / 2 - p.x, H / 2 - p.y, W, H);
      cam.updateProjectionMatrix();
      pivo.rotation.set(p.rx, p.ry, p.rz);
      pivo.updateMatrixWorld();
      const comPires = p.pires != null && p.pires < H * 1.6;
      piresGrupo.visible = comPires;
      if (comPires) {
        piresGrupo.rotation.set(p.rx, 0, p.rz);
        piresGrupo.position.set(0, -p.pires / p.k, 0);
      }
      // a sombra do contato aparece nos últimos 0,6 cm antes de o pires chegar ao fundo e fica inteira com ele pousado
      contato.uContato.value = comPires ? 1 - THREE.MathUtils.smoothstep(Math.max(0, p.pires) / p.k, 0, 0.6) : 0;
      contato.uContatoP.value.set(0, -CENTRO, 0).applyMatrix4(pivo.matrixWorld);
      contato.uContatoA.value.set(0, 1, 0).transformDirection(pivo.matrixWorld);
      ponto.set(0, Y_TOPO - CENTRO + 0.05, 0).applyMatrix4(pivo.matrixWorld);
      vapor.passo(p.t, p.vapor, ponto, 6.5, 10);
      renderer.render(cena, cam);
    },
    limpa() { renderer.clear(); },
    cena,
  };
}
