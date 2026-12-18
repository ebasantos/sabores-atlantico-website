// Gestos na xícara. No mouse, ela se inclina para o lado do cursor numa mola com embalo (passa um pouco e volta).
// Arrastando a xícara do hero (mouse ou dedo na horizontal), ela gira no próprio eixo e fica onde foi solta, com um
// embalo curto.
const html = document.documentElement;

export function criarGestos(alvo) {
  const m = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    m.tx = (e.clientX / innerWidth) * 2 - 1;
    m.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { m.tx = 0; m.ty = 0; });

  let giro = 0, vel = 0, arrasto = null;
  alvo.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    alvo.setPointerCapture(e.pointerId);
    arrasto = { id: e.pointerId, x: e.clientX, t: performance.now() };
    vel = 0;
    html.classList.add('is-girando');
  });
  alvo.addEventListener('pointermove', (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const agora = performance.now();
    const d = (e.clientX - arrasto.x) * 0.011;
    giro += d;
    const dt = Math.max(8, agora - arrasto.t) / 1000;
    vel = vel * 0.5 + (d / dt) * 0.5;
    arrasto.x = e.clientX;
    arrasto.t = agora;
  });
  const solta = (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    if (performance.now() - arrasto.t > 90) vel = 0; // parou antes de soltar: sem embalo
    arrasto = null;
    html.classList.remove('is-girando');
  };
  alvo.addEventListener('pointerup', solta);
  alvo.addEventListener('pointercancel', solta);
  alvo.addEventListener('lostpointercapture', solta);

  return {
    get x() { return m.x; },
    get y() { return m.y; },
    get giro() { return giro; },
    passo(dt) {
      // mola subamortecida (ζ ≈ 0,55): chega, passa um pouco e assenta
      const K = 42, C = 7.2;
      m.vx += (-K * (m.x - m.tx) - C * m.vx) * dt;
      m.vy += (-K * (m.y - m.ty) - C * m.vy) * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      // embalo do arrasto: some em ~0,3 s
      if (!arrasto && Math.abs(vel) > 0.01) {
        giro += vel * dt;
        vel *= Math.exp(-dt * 9);
      }
    },
  };
}
