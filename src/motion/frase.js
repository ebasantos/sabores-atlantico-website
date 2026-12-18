// A frase grande ("Aqui todo mundo / se conhece."): rola como página, por cima da xícara parada, e as duas linhas se
// afastam enquanto ela está entre elas, presas à rolagem. A abertura é uma função da distância entre o meio da frase e
// o meio do bojo: começa quando a xícara se aproxima da primeira linha, fica inteira num trecho curto com a xícara no
// meio (ela cabe no vão, com folga) e fecha do mesmo jeito do outro lado. Nada por tempo.
const suave = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function criarFrase(texto, { reduzido = false } = {}) {
  const linhas = [...texto.querySelectorAll('.frase__linha')];
  let topo = 0, alto = 0, fonte = 0, ultimo = NaN;

  function medir(s) {
    // a caixa da frase sem a abertura (as linhas são transformadas, a caixa não)
    const r = texto.getBoundingClientRect();
    topo = r.top + s;
    alto = r.height;
    fonte = parseFloat(getComputedStyle(texto).fontSize);
  }

  // cy: o meio do bojo na tela; cima e baixo: quanto a xícara ocupa acima e abaixo dele (px)
  function quadro(s, cy, cima, baixo) {
    if (reduzido || !alto) return;
    const meio = topo - s + alto / 2;
    const d = Math.abs(cy - meio);
    // aberta, cada linha se afasta o bastante para a xícara caber entre a perna do q e a do h, com folga
    const aberta = Math.max(cima, baixo) + 0.36 * fonte;
    const g = Math.round(aberta * (1 - suave(0.12 * aberta, 2.2 * aberta, d)) * 10) / 10;
    if (g === ultimo) return;
    ultimo = g;
    linhas[0].style.transform = g ? `translate3d(0, ${-g}px, 0)` : '';
    linhas[1].style.transform = g ? `translate3d(0, ${g}px, 0)` : '';
  }

  return { medir, quadro };
}
