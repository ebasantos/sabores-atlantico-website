// Rolagem suave: Lenis no relógio do GSAP, com o freio da roda. A página sempre rola presa ao gesto e nunca para
// sozinha, mas o alvo nunca fica mais que FOLGA telas à frente de onde ela está: com o lerp baixo, a suavização
// aparece e o teto fica em ~2 telas por segundo. No toque, a rolagem é a nativa do aparelho.
import gsap from 'gsap';
import Lenis from 'lenis';

export const REDUZIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FOLGA = 0.46;

export function criarRolagem() {
  if (REDUZIDO) return null;
  const lenis = new Lenis({ lerp: 0.07, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.options.virtualScroll = (data) => {
    if (data.event.type.includes('touch')) return true;
    const { deltaY, event } = data;
    if (event.ctrlKey || !deltaY) return true;
    const alvo = lenis.targetScroll;
    const dir = Math.sign(deltaY);
    const lim = lenis.animatedScroll + dir * FOLGA * innerHeight;
    const novo = dir > 0 ? Math.max(alvo, Math.min(alvo + deltaY, lim)) : Math.min(alvo, Math.max(alvo + deltaY, lim));
    data.deltaY = novo - alvo;
    if (Math.abs(data.deltaY) < 0.5) { if (event.cancelable) event.preventDefault(); return false; }
    return true;
  };
  return lenis;
}

// Links internos (#manifesto etc.) pelo Lenis, com o mesmo freio visual. No toque quem rola é o próprio aparelho: o salto
// também (o Lenis não conduz o dedo).
const TOQUE = matchMedia('(hover: none)').matches;
export function ancoras(lenis) {
  // as categorias do cardápio levam até a face delas dentro da cena presa (src/motion/carta.js), não ao topo da lista
  for (const a of document.querySelectorAll('a[href^="#"]:not([data-aba])')) {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const alvo = id.length > 1 ? document.querySelector(id) : document.body;
      if (!alvo) return;
      e.preventDefault();
      if (lenis && !TOQUE) lenis.scrollTo(alvo === document.body ? 0 : alvo, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 3) });
      else alvo.scrollIntoView({ behavior: REDUZIDO ? 'auto' : 'smooth', block: 'start' });
    });
  }
}
