// Paralaxe dentro da moldura: cada foto (.foto[data-paralaxe]) tem 16% de sobra na altura e desce devagar dentro da
// moldura enquanto ela atravessa a tela, presa à rolagem (de −8% entrando pelo pé a +8% saindo pelo alto). A moldura
// rola como página; só a imagem mexe, e só dentro dela. Com movimento reduzido, fica no meio.
export function criarParalaxe(figuras, { reduzido = false } = {}) {
  const itens = figuras.map((f) => ({ f, img: f.querySelector('img'), topo: 0, alto: 0, sobra: 0, ultimo: NaN }));

  // posição na página e sobra de cada moldura (na carga e quando o layout muda)
  function medir(s) {
    for (const it of itens) {
      const r = it.f.getBoundingClientRect();
      it.topo = r.top + s;
      it.alto = r.height;
      it.sobra = r.height * 0.16;
    }
  }

  function quadro(s) {
    if (reduzido) return;
    const H = innerHeight;
    for (const it of itens) {
      const y = it.topo - s; // o alto da moldura na tela
      if (y > H || y + it.alto < 0) continue;
      const q = (H - y) / (H + it.alto); // 0 entrando pelo pé, 1 saindo pelo alto
      const ty = Math.round((q - 0.5) * it.sobra * 10) / 10;
      if (ty === it.ultimo) continue;
      it.ultimo = ty;
      it.img.style.transform = `translate3d(0, ${ty}px, 0)`;
    }
  }

  return { medir, quadro };
}
