// Manifesto: o parágrafo acende palavra por palavra preso à rolagem (varredura de cor), enquanto a seção está presa.
// Cada palavra vira um <span>; o texto continua um parágrafo só para o leitor de tela.
export function criarManifesto(p) {
  const palavras = p.textContent.trim().split(/\s+/);
  p.textContent = '';
  const spans = palavras.map((w, i) => {
    const s = document.createElement('span');
    s.className = 'p';
    s.textContent = w;
    p.append(s);
    if (i < palavras.length - 1) p.append(' ');
    return s;
  });
  let acesas = -1;
  return {
    // q de 0 a 1: quanto do parágrafo já acendeu
    quadro(q) {
      const n = Math.round(q * spans.length);
      if (n === acesas) return;
      for (let i = 0; i < spans.length; i++) spans[i].classList.toggle('is-acesa', i < n);
      acesas = n;
    },
  };
}
