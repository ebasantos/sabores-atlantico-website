// Site tradicional: movimento só para acompanhar a leitura. O CSS vem em <link> no index.html.
const html = document.documentElement;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- o topo ganha sombra depois de rolar um pouco ----------
const topo = document.querySelector('.topo');
const marcaTopo = () => topo.classList.toggle('rolou', scrollY > 8);
addEventListener('scroll', marcaTopo, { passive: true });
marcaTopo();

// ---------- menu do celular ----------
const botaoMenu = document.querySelector('.topo__menu');
const gaveta = document.getElementById('topo-gaveta');
function abreMenu(abrir) {
  botaoMenu.setAttribute('aria-expanded', String(abrir));
  botaoMenu.querySelector('.oculto').textContent = abrir ? 'Fechar o menu' : 'Abrir o menu';
  gaveta.hidden = !abrir;
}
botaoMenu.addEventListener('click', () => abreMenu(botaoMenu.getAttribute('aria-expanded') !== 'true'));
gaveta.addEventListener('click', (e) => { if (e.target.closest('a')) abreMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !gaveta.hidden) { abreMenu(false); botaoMenu.focus(); } });
matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) abreMenu(false); });

// ---------- os blocos surgem de leve quando entram na tela ----------
const surgir = new IntersectionObserver((entradas) => {
  for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('visto'); surgir.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-surge]').forEach((el) => surgir.observe(el));

// ---------- vídeos: tocam só na tela e param fora dela; com "menos movimento", fica a imagem de capa ----------
const videos = [...document.querySelectorAll('video[data-video]')];
const vigia = new IntersectionObserver((entradas) => {
  for (const { target: v, isIntersecting } of entradas) {
    if (isIntersecting && !reduzido.matches) { v.preload = 'auto'; v.play().catch(() => {}); }
    else v.pause();
  }
}, { threshold: 0.15 });
videos.forEach((v) => { if (reduzido.matches) { v.removeAttribute('autoplay'); v.pause(); } vigia.observe(v); });
reduzido.addEventListener('change', () => { if (reduzido.matches) videos.forEach((v) => v.pause()); });

html.classList.add('pronto');
