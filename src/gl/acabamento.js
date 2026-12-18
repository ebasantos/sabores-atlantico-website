// O acabamento da xícara: chapado, como a peça gráfica de uma marca, e não PBR com o reflexo de um estúdio (o marrom
// do ambiente refletido no esmalte creme deixava a louça com cara de suja). É um matcap feito na hora, no shader: o
// tom vem da normal vista pela câmera (luz alta à esquerda, sombra quente e clara à direita, a borda um pouco mais
// funda para desenhar a silhueta) e o brilho é o reflexo de caixas de luz limpas, somado por cima (branco mesmo sobre
// a tinta da estampa). A oclusão assada nos vértices (COLOR_0) escurece para um caramelo, nunca para o cinza.
// A luz não gira com a xícara: fica presa à câmera, como num estúdio de verdade.
import * as THREE from 'three';

const cor = (c) => new THREE.Color(c); // hex em sRGB → linear (o espaço do shader)

// caixa de luz: [azimute°, elevação°, meia largura°, meia altura°, força] do reflexo (0° = de frente para a câmera,
// azimute positivo à direita, 180° = atrás da xícara; elevação positiva para cima)
const caixa = ([az, el, la, al, forca]) => {
  const r = THREE.MathUtils.degToRad;
  return { pos: new THREE.Vector4(r(az), r(el), r(la), r(al)), forca };
};

// O contato da xícara com o pires. A oclusão foi assada com as peças separadas (o pires fora do caminho da xícara, que
// passa a página inteira no ar), então pousada ela não deixava sombra nenhuma e parecia flutuar. A sombra do contato
// é feita aqui, no mundo, valendo para as duas peças: escurece o que está perto do anel em que o pé toca o pires (um
// vinco forte e uma meia-sombra larga embaixo do bojo). No pires, só a face de cima. O palco põe o centro do pé, o
// eixo da xícara e a força, que vai a zero com a xícara longe do pires
export const contato = {
  uContato: { value: 0 },
  uContatoP: { value: new THREE.Vector3() },
  uContatoA: { value: new THREE.Vector3(0, 1, 0) },
};

export function acabamento({
  cor: base = '#ffffff', mapa = null,
  luz = '#ffffff', meio = '#f4ece1', sombra = '#d9c5a6', borda = '#c9ac8a', bordaForca = 0.35,
  chave = [-0.62, 0.42, 0.66], abraco = 0.55,
  caixas = [], pena = 4, brilhoCor = '#fffbf0',
  oclusao = 0.7, oclusaoCor = '#9c6f4d',
  apoio = false, // a peça em que a xícara pousa (o pires): o contato escurece só a face de cima
} = {}) {
  const mat = new THREE.MeshMatcapMaterial({ color: base, map: mapa });
  mat.vertexColors = true;
  mat.toneMapped = false; // as cores são as do desenho: sem curva de tom por cima
  const lista = [0, 1, 2].map((i) => caixa(caixas[i] ?? [0, -89, 0, 0, 0]));
  const u = {
    uLuz: { value: cor(luz) }, uMeio: { value: cor(meio) }, uSombra: { value: cor(sombra) },
    uBorda: { value: cor(borda) }, uBordaForca: { value: bordaForca },
    uChave: { value: new THREE.Vector3(...chave).normalize() }, uAbraco: { value: abraco },
    uCaixas: { value: lista.map((c) => c.pos) }, uCaixasForca: { value: new THREE.Vector3(...lista.map((c) => c.forca)) },
    uPena: { value: THREE.MathUtils.degToRad(pena) }, uBrilhoCor: { value: cor(brilhoCor) },
    uOclusao: { value: oclusao }, uOclusaoCor: { value: cor(oclusaoCor) },
    uApoio: { value: apoio ? 1 : 0 },
  };
  mat.userData.u = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u, contato);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uLuz, uMeio, uSombra, uBorda, uChave, uBrilhoCor, uOclusaoCor;
        uniform float uBordaForca, uAbraco, uPena, uOclusao;
        uniform vec4 uCaixas[3];
        uniform vec3 uCaixasForca;
        uniform vec3 uContatoP, uContatoA;
        uniform float uContato, uApoio;
        varying vec3 vMundo;
        float caixaDeLuz(vec2 ae, vec4 c) {
          vec2 d = vec2(abs(mod(ae.x - c.x + PI, PI2) - PI), abs(ae.y - c.y)) - c.zw; // o azimute dá a volta em ±180°
          return 1.0 - smoothstep(-uPena, uPena, max(d.x, d.y));
        }
        // o fundo do pastel encosta no pires num disco de 2,8 cm de raio, na altura do pé (cm, como a cena): a sombra é a distância
        // a esse anel, um vinco curto e uma meia-sombra larga; no pires, pesa só onde a face olha para cima
        float contatoPires(vec3 n) {
          if (uContato <= 0.0) return 0.0;
          vec3 dp = vMundo - uContatoP;
          float h = dot(dp, uContatoA);
          float d = length(vec2(max(length(dp - h * uContatoA) - 2.8, 0.0), max(h, 0.0)));
          float c = 0.8 * exp(-d / 0.24) + 0.35 * exp(-d / 1.4);
          float face = smoothstep(0.0, 0.5, dot(n, normalize((viewMatrix * vec4(uContatoA, 0.0)).xyz)));
          return uContato * c * mix(1.0, face, uApoio);
        }`)
      .replace('#include <color_fragment>', '')
      .replace(/#ifdef USE_MATCAP[\s\S]*?vec3 outgoingLight = diffuseColor\.rgb \* matcapColor\.rgb;/, `
        // a normal na base da câmera deste fragmento: x à direita, y para cima, z para a câmera
        vec3 nv = normalize(vec3(dot(x, normal), dot(y, normal), dot(viewDir, normal)));
        float ao = mix(1.0, vColor.r, uOclusao) * (1.0 - 0.95 * contatoPires(normal));
        // tom: luz enrolada (a sombra nunca chega ao escuro), em três paradas
        float w = clamp((dot(nv, uChave) + uAbraco) / (1.0 + uAbraco), 0.0, 1.0);
        vec3 tom = mix(uSombra, uMeio, smoothstep(0.0, 0.55, w));
        tom = mix(tom, uLuz, smoothstep(0.55, 1.0, w));
        float bordaN = pow(1.0 - clamp(nv.z, 0.0, 1.0), 3.0);
        tom = mix(tom, uBorda, bordaN * uBordaForca);
        tom *= mix(uOclusaoCor, vec3(1.0), ao);
        // brilho: o reflexo de cada caixa de luz
        vec3 R = vec3(2.0 * nv.z * nv.x, 2.0 * nv.z * nv.y, 2.0 * nv.z * nv.z - 1.0);
        vec2 ae = vec2(atan(R.x, R.z), asin(clamp(R.y, -1.0, 1.0)));
        float b = uCaixasForca.x * caixaDeLuz(ae, uCaixas[0])
                + uCaixasForca.y * caixaDeLuz(ae, uCaixas[1])
                + uCaixasForca.z * caixaDeLuz(ae, uCaixas[2]);
        b *= mix(1.0, ao, 0.9);
        vec3 outgoingLight = diffuseColor.rgb * tom + uBrilhoCor * b;`);
  };
  mat.customProgramCacheKey = () => 'sabores-acabamento';
  return mat;
}
