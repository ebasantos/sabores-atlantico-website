// O pastel de nata em 3D, feito por código (sem arquivo de modelo): a forminha de massa folhada (superfície de
// revolução com pregas que sobem a parede, a borda ondulada e o espiral da massa no fundo), o creme abaulado com as
// bolhas queimadas em relevo e o pires de louça do rodapé. Em centímetros, de pé no eixo y, o fundo na altura 0.
// As texturas são pintadas num canvas na hora e a oclusão vai na cor dos vértices (COLOR_0), como pede o
// acabamento.js. As manchas do creme são as mesmas na pintura e no relevo: cada bolha escura é também um morrinho.
import * as THREE from 'three';

// ---------------------------------------------------------------- medidas (cm)
export const MEDIDAS = {
  raio: 4.57, // a borda, no ponto mais largo (diâmetro ~9,1, como o bojo da xícara do contrato)
  raioBase: 3.0, // onde o fundo encosta no pires
  topo: 3.055, // o alto da borda
  nata: 2.5, // o creme encostando na parede
  nataMeio: 2.78, // o creme no meio, abaulado
  cava: 0.32, // o alto do pires, onde o pastel assenta
};

// sorteio com semente: o mesmo pastel em toda visita
function sorteio(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ruído periódico na volta (θ): soma de senos com fases sorteadas, fecha sozinho em 2π
function ruidoVolta(rnd, termos) {
  const t = termos.map(([k, a]) => ({ k, a, f: rnd() * Math.PI * 2 }));
  return (th) => t.reduce((s, { k, a, f }) => s + a * Math.sin(k * th + f), 0);
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------- o perfil da forminha (r, y), de fora para dentro
// do meio do fundo, por baixo, sobe a parede de fora, faz a borda redonda e desce por dentro até sumir sob o creme
const PERFIL = [
  [0.0, 0.06], [1.2, 0.02], [2.2, 0.0], [2.75, 0.04], [3.0, 0.16], [3.15, 0.38],
  [3.4, 0.85], [3.68, 1.35], [3.95, 1.85], [4.2, 2.3], [4.42, 2.62], [4.56, 2.8],
  [4.55, 2.94], [4.46, 3.03], [4.33, 3.055], [4.2, 3.01], [4.11, 2.9],
  [4.06, 2.72], [4.03, 2.58], [4.0, 2.4],
];
const I_RIM0 = 11; // do ponto 11 ao 16, a borda
const I_DENTRO = 16; // daí em diante, a parede de dentro

function reamostra(pts, n) {
  // por comprimento de arco, com Catmull-Rom: a malha fica igual ao longo do perfil
  const fino = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < 24; j++) {
      const t = j / 24, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      fino.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), i + t]);
    }
  }
  fino.push([...pts[pts.length - 1], pts.length - 1]);
  const acum = [0];
  for (let i = 1; i < fino.length; i++) acum.push(acum[i - 1] + Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1]));
  const total = acum[acum.length - 1];
  const out = [];
  let k = 0;
  for (let i = 0; i <= n; i++) {
    const alvo = (i / n) * total;
    while (k < acum.length - 2 && acum[k + 1] < alvo) k++;
    const t = (alvo - acum[k]) / (acum[k + 1] - acum[k] || 1);
    const a = fino[k], b = fino[k + 1];
    out.push({ r: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, i: a[2] + (b[2] - a[2]) * t, v: alvo / total });
  }
  return out;
}

// emenda a costura (θ = 0 e 2π, mesma posição, vértices diferentes pelo UV): a normal média nos dois
function emendaCostura(geo, linhas, colunas) {
  const n = geo.attributes.normal;
  for (let j = 0; j < linhas; j++) {
    const a = j * (colunas + 1), b = a + colunas;
    const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b);
    const l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l);
    n.setXYZ(b, x / l, y / l, z / l);
  }
}

function grade(linhas, colunas, ponto, invertida = false) {
  // linhas × (colunas + 1) vértices; ponto(j, c) => { p: [x,y,z], uv: [u,v], ao }
  const pos = [], uv = [], cor = [], idx = [];
  for (let j = 0; j < linhas; j++) {
    for (let c = 0; c <= colunas; c++) {
      const q = ponto(j, c);
      pos.push(...q.p); uv.push(...q.uv); cor.push(q.ao, q.ao, q.ao);
    }
  }
  for (let j = 0; j < linhas - 1; j++) {
    for (let c = 0; c < colunas; c++) {
      const a = j * (colunas + 1) + c, b = a + colunas + 1;
      if (invertida) idx.push(a, a + 1, b, a + 1, b + 1, b);
      else idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.setIndex(idx);
  return geo;
}

// ---------------------------------------------------------------- a massa
const PREGAS = 19; // as dobras que o polegar deixa subindo a parede

function forminha(rnd) {
  const COL = 304, perfil = reamostra(PERFIL, 150);
  const ondaBorda = ruidoVolta(rnd, [[2, 0.05], [3, 0.06], [5, 0.04], [7, 0.025], [11, 0.02]]);
  const torto = ruidoVolta(rnd, [[1, 0.035], [2, 0.03], [3, 0.02]]); // o pastel não é um torno: um pouco fora do redondo
  const fasePrega = ruidoVolta(rnd, [[1, 0.14], [2, 0.1], [3, 0.06]]);
  const geo = grade(perfil.length, COL, (j, c) => {
    const th = (c / COL) * Math.PI * 2;
    const { r, y, i, v } = perfil[j];
    // pesos ao longo do perfil: a parede de fora (pregas), a borda (onda) e o fundo (liso)
    const parede = smooth(4.2, 5.6, i) * (1 - smooth(I_RIM0 + 1.5, I_RIM0 + 3.5, i));
    const borda = smooth(I_RIM0 - 1.5, I_RIM0 + 0.5, i);
    const dentro = smooth(I_DENTRO - 0.5, I_DENTRO + 1.5, i);
    // a prega: crista arredondada e vale estreito, que torce um pouco ao subir (a massa enrolada)
    const fase = PREGAS * th + 0.9 * y + fasePrega(th);
    const s = 0.5 + 0.5 * Math.sin(fase);
    const crista = Math.pow(s, 0.55);
    const dr = parede * (0.17 * crista - 0.08) + borda * (0.05 * crista) + torto(th) * (1 - 0.3 * dentro);
    const dy = borda * (ondaBorda(th) + 0.035 * crista);
    const R = r + dr;
    // a oclusão: escuro no vale da prega, por dentro (o creme faz sombra na parede) e embaixo
    let ao = 1 - 0.3 * parede * (1 - crista);
    ao *= 1 - 0.45 * dentro;
    ao *= 0.78 + 0.22 * smooth(0.0, 0.6, y);
    return { p: [Math.cos(th) * R, y + dy, -Math.sin(th) * R], uv: [c / COL, v], ao };
  }, true); // o perfil anda de fora para dentro: as faces viram para fora
  geo.computeVertexNormals();
  emendaCostura(geo, perfil.length, COL);
  // onde o perfil muda de região, em v, para a pintura
  const vDe = (indice) => perfil.reduce((m, p) => (Math.abs(p.i - indice) < Math.abs(m.i - indice) ? p : m)).v;
  return { geo, faixas: { fundo: vDe(3.2), borda0: vDe(I_RIM0 - 0.5), borda1: vDe(I_DENTRO + 0.5) } };
}

// ---------------------------------------------------------------- as bolhas do creme (pintura e relevo)
function bolhas(rnd) {
  const lista = [];
  // as grandes e escuras, mais para o meio (é onde o forno pega primeiro); depois as pequenas espalhadas
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, d = Math.pow(rnd(), 0.8) * 3.0;
    lista.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, r: 0.4 + rnd() * 0.7, forca: 0.85 + rnd() * 0.15, alto: 0.06 + rnd() * 0.08 });
  }
  for (let i = 0; i < 60; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 3.7;
    lista.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, r: 0.1 + rnd() * 0.25, forca: 0.45 + rnd() * 0.5, alto: 0.015 + rnd() * 0.035 });
  }
  return lista;
}

const R_NATA = 4.06;
function creme(lista) {
  const ANEIS = 70, COL = 220;
  const alto = (x, z) => {
    let h = 0;
    for (const b of lista) {
      const d2 = ((x - b.x) ** 2 + (z - b.z) ** 2) / (b.r * b.r);
      if (d2 < 9) h += b.alto * Math.exp(-d2 * 1.4);
    }
    return h;
  };
  const geo = grade(ANEIS + 1, COL, (j, c) => {
    const f = j / ANEIS; // 0 no meio, 1 na parede
    const th = (c / COL) * Math.PI * 2;
    const rr = f * R_NATA;
    const x = Math.cos(th) * rr, z = -Math.sin(th) * rr;
    // abaulado: sobe do encontro com a parede até o meio, com o ombro arredondado perto da borda
    const cupula = MEDIDAS.nata + (MEDIDAS.nataMeio - MEDIDAS.nata) * (1 - f * f) * smooth(1.0, 0.82, f) + 0.04 * smooth(1.0, 0.9, f);
    const y = cupula + alto(x, -z) * smooth(1.0, 0.86, f);
    const ao = 1 - 0.5 * smooth(0.82, 1.0, f);
    return { p: [x, y, z], uv: [0.5 + x / (2 * R_NATA), 0.5 + z / (2 * R_NATA)], ao };
  });
  geo.computeVertexNormals();
  emendaCostura(geo, ANEIS + 1, COL);
  return geo;
}

// ---------------------------------------------------------------- as pinturas
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function textura(c, anis) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anis;
  return t;
}

// a massa: dourada, mais tostada nas cristas e na borda, com as folhas (linhas finas) e o espiral no fundo. u é a
// volta, v desce o perfil (0 no meio do fundo, 1 sob o creme). flipY padrão: v = 0 fica na última linha do canvas
function pintaMassa(rnd, faixas, anis) {
  const W = 2048, H = 1024;
  const [c, g] = canvas(W, H);
  const Y = (v) => (1 - v) * H; // v → linha do canvas
  // o fundo de tudo: dourado com degradê pelo perfil
  const grad = g.createLinearGradient(0, Y(0), 0, Y(1));
  grad.addColorStop(0, '#b86a2a');
  grad.addColorStop(faixas.fundo * 0.9, '#c27a32');
  grad.addColorStop(faixas.fundo, '#a95a22');
  grad.addColorStop(faixas.fundo + 0.06, '#d89a4c');
  grad.addColorStop((faixas.fundo + faixas.borda0) / 2, '#e8b464');
  grad.addColorStop(faixas.borda0 - 0.03, '#d18e45');
  grad.addColorStop((faixas.borda0 + faixas.borda1) / 2, '#9a4f1c');
  grad.addColorStop(faixas.borda1, '#c98238');
  grad.addColorStop(1, '#e2ad62');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // o espiral do fundo: no polar (u, v), um espiral é uma reta inclinada
  g.save();
  g.beginPath();
  g.rect(0, Y(faixas.fundo), W, H - Y(faixas.fundo));
  g.clip();
  for (let k = -8; k < 14; k++) {
    g.strokeStyle = k % 2 ? 'rgba(120,58,20,0.55)' : 'rgba(240,190,120,0.45)';
    g.lineWidth = 5 + rnd() * 6;
    g.beginPath();
    for (let u = 0; u <= 1.001; u += 0.01) {
      const v = (k + u) * (faixas.fundo / 6);
      const x = u * W, y = Y(v) + Math.sin(u * 40 + k) * 2;
      if (u === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  g.restore();

  // as folhas: linhas finas ao longo da volta, claras e escuras, que se quebram (a massa folhada em camadas)
  // antes, o tostado em manchas largas pela parede (o forno não doura por igual)
  for (let i = 0; i < 220; i++) {
    const v = faixas.fundo + rnd() * (faixas.borda1 - faixas.fundo);
    const x = rnd() * W, r = 20 + rnd() * 70;
    const claro = rnd() < 0.45;
    const m = g.createRadialGradient(x, Y(v), 0, x, Y(v), r);
    m.addColorStop(0, claro ? `rgba(246,204,130,${0.25 + rnd() * 0.3})` : `rgba(150,74,24,${0.2 + rnd() * 0.3})`);
    m.addColorStop(1, claro ? 'rgba(246,204,130,0)' : 'rgba(150,74,24,0)');
    g.fillStyle = m;
    g.fillRect(x - r, Y(v) - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 380; i++) {
    const v = faixas.fundo + rnd() * (faixas.borda1 - faixas.fundo);
    const x = rnd() * W, l = 20 + rnd() * 90;
    g.strokeStyle = rnd() < 0.5 ? `rgba(255,222,160,${0.08 + rnd() * 0.16})` : `rgba(110,52,18,${0.06 + rnd() * 0.14})`;
    g.lineWidth = 1 + rnd() * 1.5;
    g.beginPath();
    g.moveTo(x, Y(v));
    g.quadraticCurveTo(x + l / 2, Y(v) + (rnd() - 0.5) * 8, x + l, Y(v) + (rnd() - 0.5) * 6);
    g.stroke();
  }
  // a borda: pontas queimadas, em manchas
  for (let i = 0; i < 160; i++) {
    const v = faixas.borda0 + rnd() * (faixas.borda1 - faixas.borda0);
    const x = rnd() * W, r = 8 + rnd() * 34;
    const m = g.createRadialGradient(x, Y(v), 0, x, Y(v), r);
    m.addColorStop(0, `rgba(70,30,10,${0.3 + rnd() * 0.4})`);
    m.addColorStop(1, 'rgba(70,30,10,0)');
    g.fillStyle = m;
    g.fillRect(x - r, Y(v) - r, 2 * r, 2 * r);
  }
  // os grãos de açúcar caramelizado e o brilho da manteiga: pontinhos
  for (let i = 0; i < 2600; i++) {
    const v = rnd(), x = rnd() * W;
    g.fillStyle = rnd() < 0.6 ? `rgba(255,236,190,${rnd() * 0.35})` : `rgba(90,40,12,${rnd() * 0.3})`;
    g.fillRect(x, Y(v), 2 + rnd() * 3, 2 + rnd() * 2);
  }
  return textura(c, anis);
}

// o creme, visto de cima: amarelo de gema, mais claro e lisinho perto da massa, com as bolhas queimadas (o miolo
// quase preto, o anel caramelo e o halo âmbar) nos mesmos lugares do relevo
function pintaCreme(rnd, lista, anis) {
  const S = 1024;
  const [c, g] = canvas(S, S);
  const P = (x) => (0.5 + x / (2 * R_NATA)) * S;
  const fundo = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  fundo.addColorStop(0, '#e9b45a');
  fundo.addColorStop(0.55, '#f0c56c');
  fundo.addColorStop(0.86, '#f6d888');
  fundo.addColorStop(1, '#e8bb63');
  g.fillStyle = fundo;
  g.fillRect(0, 0, S, S);
  // um véu tostado irregular por cima do amarelo (o creme não sai do forno de um amarelo só)
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 3.6, r = (0.4 + rnd() * 1.1) * (S / (2 * R_NATA));
    const x = P(Math.cos(a) * d), y = P(Math.sin(a) * d);
    const m = g.createRadialGradient(x, y, 0, x, y, r);
    m.addColorStop(0, `rgba(196,112,38,${0.12 + rnd() * 0.18})`);
    m.addColorStop(1, 'rgba(196,112,38,0)');
    g.fillStyle = m;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // as bolhas, das pequenas para as grandes (as grandes por cima): cada uma é um cacho de manchas que se fundem,
  // com o halo caramelo largo e o miolo marrom-escuro (nunca preto chapado, que lê como buraco)
  [...lista].sort((a, b) => a.r - b.r).forEach((b) => {
    const R0 = b.r * (S / (2 * R_NATA)), f = b.forca;
    const halo = g.createRadialGradient(P(b.x), P(b.z), 0, P(b.x), P(b.z), R0 * 2.1);
    halo.addColorStop(0, `rgba(176,92,28,${0.55 * f})`);
    halo.addColorStop(0.6, `rgba(205,128,48,${0.25 * f})`);
    halo.addColorStop(1, 'rgba(214,140,56,0)');
    g.fillStyle = halo;
    g.fillRect(P(b.x) - R0 * 2.2, P(b.z) - R0 * 2.2, R0 * 4.4, R0 * 4.4);
    const n = 2 + Math.floor(rnd() * 4);
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2, d = rnd() * R0 * 0.55, r = R0 * (0.45 + rnd() * 0.55);
      const x = P(b.x) + Math.cos(a) * d, y = P(b.z) + Math.sin(a) * d;
      const m = g.createRadialGradient(x, y, 0, x, y, r);
      m.addColorStop(0, `rgba(62,24,6,${0.9 * f})`);
      m.addColorStop(0.45, `rgba(98,40,10,${0.75 * f})`);
      m.addColorStop(0.8, `rgba(150,70,20,${0.35 * f})`);
      m.addColorStop(1, 'rgba(170,90,30,0)');
      g.fillStyle = m;
      g.beginPath();
      g.ellipse(x, y, r, r * (0.6 + rnd() * 0.4), rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  });
  // o brilho da pele do creme: pontinhos claros
  for (let i = 0; i < 900; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 3.9;
    g.fillStyle = `rgba(255,240,200,${rnd() * 0.25})`;
    g.fillRect(P(Math.cos(a) * d), P(Math.sin(a) * d), 2, 2);
  }
  return textura(c, anis);
}

// ---------------------------------------------------------------- o pires: louça nata com a borda cobalto
function pires(anis) {
  const COL = 160;
  const PERF = [
    [0, MEDIDAS.cava], [2.5, MEDIDAS.cava], [4.4, MEDIDAS.cava + 0.03], [5.6, MEDIDAS.cava + 0.2],
    [6.5, MEDIDAS.cava + 0.48], [6.95, MEDIDAS.cava + 0.62], [7.1, MEDIDAS.cava + 0.56], [7.05, MEDIDAS.cava + 0.42],
    [6.4, 0.28], [4.6, 0.12], [4.3, 0.0], [3.9, 0.0], [0, 0.04],
  ];
  const perfil = reamostra(PERF, 90);
  const geo = grade(perfil.length, COL, (j, c) => {
    const th = (c / COL) * Math.PI * 2;
    const { r, y, i } = perfil[j];
    const x = Math.cos(th) * r, z = -Math.sin(th) * r;
    const embaixo = smooth(6.5, 7.5, i);
    return { p: [x, y, z], uv: [0.5 + x / 15, 0.5 + z / 15], ao: 1 - 0.25 * embaixo };
  });
  geo.computeVertexNormals();
  emendaCostura(geo, perfil.length, COL);

  const S = 1024;
  const [c, g] = canvas(S, S);
  const R = (cm) => (cm / 15) * S;
  g.fillStyle = '#F7EFDD';
  g.fillRect(0, 0, S, S);
  const anel = (r0, r1, cor) => {
    g.beginPath();
    g.arc(S / 2, S / 2, R(r1), 0, Math.PI * 2);
    g.arc(S / 2, S / 2, R(r0), 0, Math.PI * 2, true);
    g.fillStyle = cor;
    g.fill('evenodd');
  };
  anel(6.55, 7.4, '#1E3F8F'); // a borda cobalto
  anel(5.95, 6.08, '#1E3F8F'); // o filete
  anel(5.8, 5.86, '#C98A2E'); // o filete caramelo
  // a barra de azulejo: florzinhas de quatro pétalas em volta, entre o filete e a borda
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, rr = R(6.3);
    const x = S / 2 + Math.cos(a) * rr, y = S / 2 + Math.sin(a) * rr;
    g.fillStyle = '#1E3F8F';
    for (let p = 0; p < 4; p++) {
      const b = a + (p * Math.PI) / 2;
      g.beginPath();
      g.ellipse(x + Math.cos(b) * R(0.1), y + Math.sin(b) * R(0.1), R(0.1), R(0.05), b, 0, Math.PI * 2);
      g.fill();
    }
  }
  return { geo, tex: textura(c, anis) };
}

/** O pastel e o pires: geometrias e pinturas prontas, sem material (o palco põe o acabamento). */
export function criarPastel({ anisotropia = 4 } = {}) {
  const rnd = sorteio(1837);
  const lista = bolhas(sorteio(1500));
  const { geo: geoMassa, faixas } = forminha(rnd);
  const geoCreme = creme(lista);
  const p = pires(anisotropia);
  return {
    massa: { geo: geoMassa, tex: pintaMassa(sorteio(42), faixas, anisotropia) },
    creme: { geo: geoCreme, tex: pintaCreme(sorteio(7), lista, anisotropia) },
    pires: p,
  };
}
