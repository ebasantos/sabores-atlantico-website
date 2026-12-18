// Topo: transparente no hero. Descendo a página, sai para cima (nunca fica escrito por cima da xícara nem dos
// títulos); subindo, volta já com o fundo chocolate. Volta também quando ganha foco pelo teclado.
export function criarTopo(topo, { rolagem }) {
  let ultimo = rolagem(), fora = false, fundo = false, acumulado = 0;
  topo.addEventListener('focusin', () => { fora = false; topo.classList.remove('is-fora'); });
  return {
    quadro() {
      const s = rolagem();
      const d = s - ultimo;
      ultimo = s;
      const querFundo = s > 40;
      if (querFundo !== fundo) { fundo = querFundo; topo.classList.toggle('is-fundo', fundo); }
      // folga para um tremor da roda não esconder nem mostrar
      acumulado = Math.sign(d) === Math.sign(acumulado) ? acumulado + d : d;
      let quer = fora;
      if (s < innerHeight * 0.5) quer = false;
      else if (acumulado > 24) quer = true;
      else if (acumulado < -24) quer = false;
      if (quer !== fora) { fora = quer; topo.classList.toggle('is-fora', fora); }
    },
  };
}
