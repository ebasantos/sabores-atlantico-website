// Ao longo do dia: quatro painéis, um por hora, empilhados como páginas e presos à rolagem. Cada painel sobe do pé da
// tela por cima do anterior na mesma velocidade da rolagem (uma tela rolada, uma tela de painel), e o de baixo sobe
// devagar enquanto é coberto, como um fundo. Nada anda por tempo: parar de rolar para tudo no mesmo quadro, voltar
// desfaz na mesma medida, e um gesto forte só passa os painéis mais depressa, sem pular nenhum.
const RECUO = 0.2; // quanto o painel coberto sobe (fração da altura) enquanto o seguinte o cobre

const clamp01 = (x) => Math.min(1, Math.max(0, x));

export function criarDia(secao, { reduzido = false } = {}) {
  const paineis = [...secao.querySelectorAll('.dia__painel')];
  const n = paineis.length;
  const recuo = reduzido ? 0 : RECUO;
  const vistos = paineis.map(() => true);
  let ultimo = -1;

  return {
    // q: o andamento do trecho preso, de 0 a 1 (n − 1 telas de rolagem); saida: o quanto a seção seguinte já cobriu
    // o último painel, quando ela sobe por cima dele (em pé), de 0 a 1
    quadro(q, saida = 0) {
      const u = clamp01(q) * (n - 1) + clamp01(saida);
      if (Math.abs(u - ultimo) < 1e-5) return;
      ultimo = u;
      for (let i = 0; i < n; i++) {
        const chega = i ? clamp01(Math.min(u, n - 1) - (i - 1)) : 1; // 0 embaixo da tela, 1 no lugar
        const coberto = clamp01(u - i); // 0 à vista, 1 coberto pelo seguinte (o último, pela seção seguinte)
        // embaixo da tela ou coberto por inteiro: fora da pintura
        const visto = chega > 0 && coberto < 1;
        if (visto !== vistos[i]) { paineis[i].style.visibility = visto ? '' : 'hidden'; vistos[i] = visto; }
        if (!visto) continue;
        const y = (1 - chega) * 100 - coberto * recuo * 100;
        paineis[i].style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`;
      }
    },
  };
}
