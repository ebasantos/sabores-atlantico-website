// O vapor: um plano de pé sobre o café, sempre de frente para a câmera (ela olha reto para −z), com três fitas lisas
// subindo, cada uma num caminho que balança mais quanto mais alto, abrindo, com falhas que sobem (as baforadas) e que
// aparecem e somem devagar. Fitas desenhadas, não ruído: o ruído granulado parecia fumaça suja e, liso, fechava em
// anéis. No fundo creme claro, o branco sumia: o vapor é um leite um pouco mais escuro que o fundo, bem
// transparente (um tom de caramelo mais forte parecia fumaça suja). A força vai a zero quando a xícara deita.
import * as THREE from 'three';

export function criarVapor() {
  const geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0); // a base no café
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
    uniforms: {
      uTempo: { value: 0 },
      uForca: { value: 0 },
      uCor: { value: new THREE.Vector3(0.84, 0.77, 0.68) }, // leite, já em sRGB
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTempo, uForca;
      uniform vec3 uCor;
      varying vec2 vUv;
      float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
      float ruido(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
      // uma fita: o meio dela anda de um lado ao outro numa onda que sobe; fina no café, larga no alto
      float fita(float x, float y, float t, float fase, float base) {
        float meio = base
          + (0.015 + 0.16 * y) * sin(y * 6.0 - t * 0.9 + fase)
          + 0.04 * y * sin(y * 13.0 - t * 1.7 + fase * 1.3)
          + (ruido(y * 2.5 - t * 0.35 + fase * 7.0) - 0.5) * 0.08 * y;
        float d = (x - meio) / mix(0.02, 0.08, y);
        float baforada = 0.35 + 0.65 * smoothstep(0.15, 0.9, 0.5 + 0.5 * sin(y * 4.0 - t * 1.2 + fase * 2.0));
        float vida = 0.55 + 0.45 * sin(t * 0.31 + fase * 1.9);
        return exp(-d * d * 0.8) * baforada * vida;
      }
      void main() {
        float y = vUv.y, t = uTempo, x = vUv.x - 0.5;
        float a = fita(x, y, t, 0.0, -0.07) + fita(x, y, t, 2.1, 0.03) + fita(x, y, t, 4.2, 0.1);
        a *= smoothstep(0.0, 0.12, y) * (1.0 - smoothstep(0.3, 0.92, y));
        gl_FragColor = vec4(uCor, min(a, 1.0) * uForca);
      }`,
  });
  const malha = new THREE.Mesh(geo, mat);
  malha.renderOrder = 2;
  malha.frustumCulled = false;
  return {
    malha,
    // força 0–1, base (ponto do café no mundo, em cm), tamanho (cm)
    passo(t, forca, base, largura, altura) {
      mat.uniforms.uTempo.value = t;
      mat.uniforms.uForca.value = forca * 0.6;
      malha.visible = forca > 0.002;
      malha.position.copy(base);
      malha.scale.set(largura, altura, 1);
    },
  };
}
