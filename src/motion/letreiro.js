// Letreiro: a faixa das bebidas corre sozinha para a esquerda, sem fim (o grupo se repete até cobrir a tela e mais
// um). A rolagem dá um empurrão que se desfaz sozinho; parada fora da tela, não mexe.
export function criarLetreiro(faixa, { velocidade = 64 } = {}) {
  const grupo = faixa.querySelector('.letreiro__grupo');
  let larg = 0, x = 0, empurra = 0, visivel = true;
  function monta() {
    for (const c of [...faixa.children].slice(1)) c.remove();
    larg = grupo.getBoundingClientRect().width;
    const copias = Math.max(1, Math.ceil(innerWidth / Math.max(1, larg)));
    for (let i = 0; i < copias; i++) {
      const c = grupo.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      faixa.append(c);
    }
  }
  monta();
  document.fonts.ready.then(monta);
  addEventListener('resize', monta);
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(faixa);
  return {
    quadro(dt, vel) {
      empurra += (Math.min(6, Math.abs(vel) * 0.08) - empurra) * Math.min(1, dt * 3);
      if (!visivel || !larg) return;
      x = (x - velocidade * (1 + empurra) * dt) % larg;
      faixa.style.transform = `translate3d(${x}px, 0, 0)`;
    },
  };
}
