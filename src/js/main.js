/* ==========================================================================
   Sabores do Atlântico — main.js (v2, docs/design/revisao-v2.md)
   Vanilla JS + GSAP 3 / ScrollTrigger + Lenis (CDN, defer).

   Regras:
   - A página é completa sem este arquivo. Estados iniciais de animação são
     aplicados só aqui (gsap.set / from), nunca no CSS.
   - Com prefers-reduced-motion: nada de Lenis, pin, scrub ou loop.
   - gsap.matchMedia() separa desktop (>= 1024px) e mobile; ao trocar de
     faixa tudo é revertido e recriado.
   ========================================================================== */
(() => {
  "use strict";

  const raiz = document.documentElement;
  const $ = (seletor, el = document) => el.querySelector(seletor);
  const $$ = (seletor, el = document) => Array.from(el.querySelectorAll(seletor));
  const OFFSET_ANCORA = -96; /* header flutuante + respiro */

  let lenis = null;
  let rafLenis = null;

  /* ------------------------------------------------------------------------
     UI sem dependência do GSAP
     ------------------------------------------------------------------------ */

  /* Menu mobile (folha nata) */
  function iniciarMenu() {
    const botao = $("[data-menu-botao]");
    const menu = $("[data-menu]");
    if (!botao || !menu) return;

    const estaAberto = () => botao.getAttribute("aria-expanded") === "true";
    const abrir = () => {
      botao.setAttribute("aria-expanded", "true");
      botao.setAttribute("aria-label", "Fechar menu");
      menu.classList.add("menu--aberto");
    };
    const fechar = (devolverFoco) => {
      botao.setAttribute("aria-expanded", "false");
      botao.setAttribute("aria-label", "Abrir menu");
      menu.classList.remove("menu--aberto");
      if (devolverFoco) botao.focus();
    };

    botao.addEventListener("click", () => (estaAberto() ? fechar(false) : abrir()));
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) fechar(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && estaAberto()) fechar(true);
    });
    document.addEventListener("click", (e) => {
      if (estaAberto() && !e.target.closest(".cabecalho-pilula")) fechar(false);
    });
  }

  /* Header some ao descer e volta ao subir; barra de CTAs mobile aparece
     depois do hero e some no rodapé. */
  function iniciarRolagem() {
    const cabecalho = $("[data-cabecalho]");
    const barra = $("[data-barra]");
    const hero = $("[data-hero]");
    const rodape = $("[data-rodape]");
    const botaoMenu = $("[data-menu-botao]");
    if (!cabecalho) return;

    let ultimoY = window.scrollY;
    let pendente = false;

    const atualizar = () => {
      pendente = false;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const menuAberto = botaoMenu && botaoMenu.getAttribute("aria-expanded") === "true";
      const focoNoCabecalho = cabecalho.contains(document.activeElement);

      if (y < vh || y < ultimoY - 2 || menuAberto || focoNoCabecalho) {
        cabecalho.classList.remove("cabecalho--oculto");
      } else if (y > ultimoY + 2) {
        cabecalho.classList.add("cabecalho--oculto");
      }

      if (barra && hero) {
        const antesDoFimDoHero = hero.getBoundingClientRect().bottom > 0;
        const noRodape = rodape ? rodape.getBoundingClientRect().top < vh : false;
        barra.classList.toggle("barra--oculta", antesDoFimDoHero || noRodape);
      }
      ultimoY = y;
    };

    window.addEventListener("scroll", () => {
      if (!pendente) {
        pendente = true;
        requestAnimationFrame(atualizar);
      }
    }, { passive: true });
    cabecalho.addEventListener("focusin", () => cabecalho.classList.remove("cabecalho--oculto"));
    atualizar();
  }

  /* Âncoras: com Lenis ativo, rolagem suave com offset do header */
  function iniciarAncoras() {
    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || !lenis) return;
      const link = e.target.closest('a[href^="#"]');
      if (!link || link.classList.contains("pular")) return;
      const id = link.getAttribute("href");
      if (id.length < 2) return;
      const alvo = document.getElementById(id.slice(1));
      if (!alvo) return;

      e.preventDefault();
      lenis.scrollTo(alvo, { offset: OFFSET_ANCORA });
      history.pushState(null, "", id);
      if (!alvo.hasAttribute("tabindex")) alvo.setAttribute("tabindex", "-1");
      alvo.focus({ preventScroll: true });
    });
  }

  /* Formulário do revendedor */
  function iniciarFormulario() {
    const form = $("[data-form]");
    if (!form) return;
    const botao = $("[data-form-botao]", form);
    const status = $("[data-form-status]", form);
    const campos = $$(".campo-input", form);
    const mensagens = {
      "f-nome": "Informe seu nome.",
      "f-estab": "Informe o nome do estabelecimento.",
      "f-cidade": "Informe a cidade.",
      "f-whats": "Informe um WhatsApp com DDD.",
    };

    const validar = (input) => {
      const valor = input.value.trim();
      const ok = input.id === "f-whats"
        ? valor.replace(/\D/g, "").length >= 10
        : valor.length >= 2;
      const erro = $(`[data-erro-para="${input.id}"]`, form);
      input.setAttribute("aria-invalid", ok ? "false" : "true");
      if (erro) {
        erro.textContent = ok ? "" : mensagens[input.id];
        erro.classList.toggle("is-visivel", !ok);
      }
      return ok;
    };

    campos.forEach((input) => {
      input.addEventListener("blur", () => { if (input.value) validar(input); });
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") validar(input);
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.textContent = "";
      const invalidos = campos.filter((input) => !validar(input));
      if (invalidos.length) {
        invalidos[0].focus();
        return;
      }

      const destino = form.getAttribute("action") || "";
      if (!destino || destino.includes("[")) {
        /* TODO cliente: configurar [FORM_ENDPOINT] */
        status.textContent = "O envio pelo formulário ainda não está ativo. Chame a gente pelo WhatsApp.";
        return;
      }

      const textoOriginal = botao.textContent;
      botao.disabled = true;
      botao.textContent = "Enviando…";
      try {
        const resposta = await fetch(destino, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!resposta.ok) throw new Error(String(resposta.status));
        form.reset();
        campos.forEach((input) => input.removeAttribute("aria-invalid"));
        status.textContent = "Recebemos seu contato. Vamos falar com você pelo WhatsApp.";
      } catch (erro) {
        status.textContent = "Não foi possível enviar agora. Tente de novo ou chame a gente pelo WhatsApp.";
      } finally {
        botao.disabled = false;
        botao.textContent = textoOriginal;
      }
    });
  }

  iniciarMenu();
  iniciarRolagem();
  iniciarAncoras();
  iniciarFormulario();

  /* ------------------------------------------------------------------------
     Movimento (só se GSAP + ScrollTrigger carregaram)
     ------------------------------------------------------------------------ */
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis ---------- */
  function iniciarLenis() {
    if (!window.Lenis) return;
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    rafLenis = (tempo) => lenis.raf(tempo * 1000);
    gsap.ticker.add(rafLenis);
    gsap.ticker.lagSmoothing(0);
    /* Só em desenvolvimento: permite testes automatizados com o Lenis ativo */
    if (location.hostname === "localhost" || location.hostname === "127.0.0.1") window.__lenis = lenis;
  }
  function pararLenis() {
    if (!lenis) return;
    gsap.ticker.remove(rafLenis);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
    lenis = null;
    if (window.__lenis) delete window.__lenis;
  }

  /* Quebra a palavra gigante em letras (decorativa, aria-hidden) */
  function dividirLetras(el) {
    if (!el) return () => {};
    const original = el.textContent;
    el.textContent = "";
    for (const letra of original) {
      const span = document.createElement("span");
      span.className = "letra";
      span.textContent = letra;
      el.appendChild(span);
    }
    return () => { el.textContent = original; };
  }

  /* ---------- 1. Hero: entrada única; a foto gira, aproxima e sai com o hero ---------- */
  function animarHero() {
    const hero = $("[data-hero]");
    const linhas = $$("[data-hero-linha]");
    const entra = $$("[data-hero-entra]");
    const pastel = $("[data-hero-pastel]");
    const pastelEntra = $("[data-hero-pastel-entra]");
    const vapor = $("[data-vapor]");

    const balanco = pastelEntra
      ? gsap.to(pastelEntra, { y: -10, rotation: 3, duration: 3.5, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true })
      : null;

    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(linhas, { yPercent: 110, duration: 0.9, stagger: 0.08 })
      .from(entra, { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, "-=0.55");
    if (pastelEntra) {
      /* Sem opacity: a foto é o LCP e nunca começa invisível */
      tl.from(pastelEntra, { yPercent: 35, rotation: -20, scale: 0.9, duration: 1.1 }, 0.1)
        .add(() => balanco && balanco.play());
    }

    if (hero && pastel) {
      const saida = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          onLeave: () => balanco && balanco.pause(),
          onEnterBack: () => balanco && balanco.play(),
        },
      });
      saida.fromTo(pastel, { rotation: -14, scale: 1, yPercent: 0 }, { rotation: 16, scale: 1.3, yPercent: -12, ease: "none" }, 0);
      if (vapor) saida.to(vapor, { autoAlpha: 0, duration: 0.25, ease: "none" }, 0);
    }
  }

  /* ---------- 2→3. O pastel viajante (ilustrado): do prato do mural até
     virar o produto do passo Doces da vitrine ----------
     Regra: uma propriedade, um dono.
     - Esta timeline só anima o .viajante e as duas imagens DENTRO dele
       (pastel-nata → pastel-mordido, cross-fade interno durante a descida).
     - A vitrine é dona de opacidade/transform do produto Doces (img e cartões).
     - A caixa do produto Doces (.passo-produto) só tem `visibility` trocada
       aqui, por gsap.set em callbacks (nunca tween): nunca há dois pastéis.
     Ao chegar, o viajante tem a mesma imagem, caixa e rotação do produto,
     então a troca é instantânea. scrub: true (sem atraso). */
  function animarViajante(desktop, limpezas) {
    const base = $("[data-prato]");
    const viajante = $("[data-viajante]");
    const imgNata = $("[data-viajante-nata]");
    const palco = $("[data-vitrine]");
    const produtoDoces = $("[data-produto-doces]");
    if (!base || !viajante || !imgNata || !palco || !produtoDoces) return;
    const caixa = produtoDoces.parentElement;

    /* Segunda imagem (mordido) criada só com movimento: sem JS ela não existe */
    const imgMordido = imgNata.cloneNode(false);
    imgMordido.src = produtoDoces.currentSrc || produtoDoces.src;
    imgMordido.alt = "";
    imgMordido.removeAttribute("data-viajante-nata");
    imgMordido.setAttribute("aria-hidden", "true");
    imgMordido.loading = "eager";
    viajante.appendChild(imgMordido);
    gsap.set(imgMordido, { autoAlpha: 0 });
    limpezas.push(() => imgMordido.remove());

    const medir = () => {
      const o = base.getBoundingClientRect();
      const d = caixa.getBoundingClientRect();
      let topo = d.top;
      let esquerda = d.left;
      const espaco = palco.parentElement;
      if (espaco && espaco.classList.contains("pin-spacer")) {
        const rp = palco.getBoundingClientRect();
        const re = espaco.getBoundingClientRect();
        topo += re.top - rp.top;
        esquerda += re.left - rp.left;
      }
      /* object-fit: contain de uma imagem 4:3 dentro da caixa */
      const larguraVisivel = Math.min(d.width, d.height * (4 / 3));
      return {
        dx: (esquerda + d.width / 2) - (o.left + o.width / 2),
        dy: (topo + d.height / 2) - (o.top + o.height / 2),
        escala: larguraVisivel / (o.width * 0.8),
      };
    };

    const emViagem = (sim) => {
      gsap.set(viajante, { autoAlpha: sim ? 1 : 0 });
      gsap.set(caixa, { visibility: sim ? "hidden" : "visible" });
    };
    emViagem(true);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: base,
        start: "center 55%",
        endTrigger: desktop ? palco : caixa,
        end: desktop ? "top top" : "center center",
        scrub: true,
        invalidateOnRefresh: true,
        onLeave: () => emViagem(false),
        onEnterBack: () => emViagem(true),
        onRefresh: (self) => emViagem(self.progress < 1),
      },
    });
    tl.fromTo(viajante,
      { x: 0, y: 0, rotation: 0, scale: 1 },
      { x: () => medir().dx, y: () => medir().dy, scale: () => medir().escala, rotation: 360, ease: "none", duration: 1 },
      0)
      .fromTo(imgNata, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3, ease: "none" }, 0.55)
      .fromTo(imgMordido, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "none" }, 0.55);
    emViagem(tl.scrollTrigger.progress < 1);
  }

  /* ---------- Fio de nata: escorre pela página acompanhando o scroll ----------
     SVG absoluto do tamanho do documento, criado só aqui. O path desce pelas
     margens e cruza a tela só nos respiros entre seções. A ponta fica a ~70%
     da altura da tela; uma gota segue a ponta e estica com a velocidade. */
  function animarFio(desktop, limpezas) {
    const NS = "http://www.w3.org/2000/svg";
    const criar = (tag, attrs, pai) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, v));
      if (pai) pai.appendChild(el);
      return el;
    };
    const ancoras = {
      mural: $("[data-mural]"),
      vitrine: $("#produtos"),
      faixa: $("[data-faixa]"),
      origem: $("#origem"),
      revenda: $("#revendedor"),
      faq: $("#faq"),
    };
    if (Object.values(ancoras).some((el) => !el)) return;

    const svg = criar("svg", { class: "fio", "aria-hidden": "true", focusable: "false" });
    const sombra = criar("path", { class: "fio-sombra" }, svg);
    const corpo = criar("path", { class: "fio-corpo" }, svg);
    const brilho = criar("path", { class: "fio-brilho" }, svg);
    const grupoPocas = criar("g", {}, svg);
    const gota = criar("g", {}, svg);
    const gotaCorpo = criar("g", {}, gota);
    criar("path", { class: "fio-gota-corpo", d: "M0 -12C4 -3 10 1 10 9A10 10 0 1 1 -10 9C-10 1 -4 -3 0 -12Z" }, gotaCorpo);
    criar("ellipse", { class: "fio-gota-brilho", cx: "-3.5", cy: "6", rx: "2.6", ry: "3.6" }, gotaCorpo);
    document.body.appendChild(svg);
    limpezas.push(() => svg.remove());

    const escalaGota = desktop ? 1.5 : 0.95;
    gsap.set(gotaCorpo, { scale: escalaGota, transformOrigin: "50% 0%" });
    const esticar = gsap.quickTo(gotaCorpo, "scaleY", { duration: 0.3, ease: "power2.out" });

    let amostras = [];  /* [comprimento, x, y] com y crescente */
    let total = 0;
    let inicioY = 0;
    let pocas = [];     /* { y, poca, pingo } */
    let ultimaPonta = -Infinity;

    const docTopo = (el) => el.getBoundingClientRect().top + window.scrollY;
    const docBase = (el) => el.getBoundingClientRect().bottom + window.scrollY;
    const css = (el, prop) => parseFloat(getComputedStyle(el)[prop]) || 0;

    const construir = () => {
      const vw = document.documentElement.clientWidth;
      const container = $(".container");
      const respiro = container ? (container.getBoundingClientRect().left + css(container, "paddingLeft")) : 16;
      const mobile = vw < 768;
      const xE = mobile ? 6 : Math.max(10, respiro / 2);
      const xD = vw - xE;

      const a = ancoras;
      const pontos = [];
      const pocasY = [];
      inicioY = docTopo(a.mural) + 24;
      pontos.push([xE, inicioY]);
      pontos.push([xE, docBase(a.mural) - 24]); pocasY.push([xE, docBase(a.mural) - 24]);
      pontos.push([xE, docBase(a.vitrine) - 12]); pocasY.push([xE, docBase(a.vitrine) - 12]);
      if (mobile) {
        /* Mobile: colado à esquerda, nunca cruza o conteúdo */
        pontos.push([xE, docBase(a.origem) - css(a.origem, "paddingBottom") + 24]);
        pocasY.push(pontos[pontos.length - 1]);
        pontos.push([xE, docBase(a.faq) - css(a.faq, "paddingBottom") + 24]);
        pocasY.push(pontos[pontos.length - 1]);
      } else {
        /* Cruza para a direita no respiro superior da faixa */
        const ft = docTopo(a.faixa);
        const fp = css(a.faixa, "paddingTop");
        pontos.push([xE, ft + 8], [xD, ft + fp - 16]);
        const ob = docBase(a.origem) - css(a.origem, "paddingBottom") + 24;
        pontos.push([xD, ob]); pocasY.push([xD, ob]);
        /* Volta para a esquerda no respiro superior do revendedor */
        const rt = docTopo(a.revenda);
        const rp = css(a.revenda, "paddingTop");
        pontos.push([xD, rt + 8], [xE, rt + rp - 16]);
        const qb = docBase(a.faq) - css(a.faq, "paddingBottom") + 24;
        pontos.push([xE, qb]); pocasY.push([xE, qb]);
      }

      let d = `M${pontos[0][0]} ${pontos[0][1]}`;
      for (let i = 1; i < pontos.length; i++) {
        const [x0, y0] = pontos[i - 1];
        const [x1, y1] = pontos[i];
        if (x0 === x1) d += ` L${x1} ${y1}`;
        else {
          const meio = (y1 - y0) / 2;
          d += ` C${x0} ${y0 + meio} ${x1} ${y1 - meio} ${x1} ${y1}`;
        }
      }
      const fimY = pontos[pontos.length - 1][1];
      svg.setAttribute("height", String(Math.ceil(fimY + 40)));
      svg.style.height = Math.ceil(fimY + 40) + "px";
      sombra.setAttribute("d", d);
      corpo.setAttribute("d", d);
      brilho.setAttribute("d", d);
      gsap.set(brilho, { x: desktop ? -2.5 : -1.5 });

      total = corpo.getTotalLength();
      sombra.style.strokeDasharray = corpo.style.strokeDasharray = brilho.style.strokeDasharray = `${total} ${total}`;
      amostras = [];
      for (let l = 0; l <= total; l += 6) {
        const pt = corpo.getPointAtLength(l);
        amostras.push([l, pt.x, pt.y]);
      }
      const ultimo = corpo.getPointAtLength(total);
      amostras.push([total, ultimo.x, ultimo.y]);

      /* Poças + pingos nos fins de seção */
      grupoPocas.replaceChildren();
      pocas = pocasY.map(([x, y]) => {
        const poca = criar("ellipse", { class: "fio-poca", cx: x, cy: y, rx: desktop ? 15 : 9, ry: desktop ? 5 : 3.5 }, grupoPocas);
        const pingo = criar("circle", { class: "fio-pingo", cx: x, cy: y + 6, r: desktop ? 4.5 : 3 }, grupoPocas);
        gsap.set([poca, pingo], { autoAlpha: 0 });
        return { y, poca, pingo, visivel: false };
      });
      ultimaPonta = -Infinity;
    };

    const aplicar = () => {
      const ponta = window.scrollY + window.innerHeight * 0.7;
      let comp = 0;
      let px = amostras.length ? amostras[0][1] : 0;
      let py = inicioY;
      if (ponta > inicioY && amostras.length) {
        /* busca binária pelo primeiro ponto com y >= ponta */
        let lo = 0;
        let hi = amostras.length - 1;
        while (lo < hi) {
          const m = (lo + hi) >> 1;
          if (amostras[m][2] < ponta) lo = m + 1; else hi = m;
        }
        [comp, px, py] = amostras[lo];
      }
      const offset = total - comp;
      sombra.style.strokeDashoffset = corpo.style.strokeDashoffset = brilho.style.strokeDashoffset = String(offset);
      gsap.set(gota, { x: px, y: py, autoAlpha: comp > 0 ? 1 : 0 });

      pocas.forEach((p) => {
        const alcancou = ponta >= p.y;
        if (alcancou !== p.visivel) {
          p.visivel = alcancou;
          gsap.set(p.poca, { autoAlpha: alcancou ? 1 : 0 });
        }
        /* pingo cai 40px e some quando a ponta passa (descendo) */
        if (ultimaPonta < p.y && ponta >= p.y && ultimaPonta !== -Infinity) {
          gsap.fromTo(p.pingo, { y: 0, autoAlpha: 1 }, { y: 40, autoAlpha: 0, duration: 0.6, ease: "power2.in" });
        }
      });
      ultimaPonta = ponta;
    };

    let voltar = null;
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        aplicar();
        const v = Math.min(Math.abs(self.getVelocity()) / 2500, 0.7);
        esticar(escalaGota * (1 + v));
        if (voltar) voltar.kill();
        voltar = gsap.delayedCall(0.15, () => esticar(escalaGota));
      },
    });
    const aoRefresh = () => { construir(); aplicar(); };
    ScrollTrigger.addEventListener("refresh", aoRefresh);
    limpezas.push(() => {
      ScrollTrigger.removeEventListener("refresh", aoRefresh);
      if (voltar) voltar.kill();
      st.kill();
    });
    aoRefresh();
  }

  /* ---------- 2. Mural: parallax por cartão + tilt no hover ---------- */
  function animarMural(desktop, ponteiroFino, limpezas) {
    const mural = $("[data-mural]");
    if (!mural) return;

    $$("[data-speed]", mural).forEach((cartao) => {
      const velocidade = parseFloat(cartao.dataset.speed) || 1;
      const amplitude = (1 - velocidade) * (desktop ? 420 : 160);
      gsap.fromTo(cartao,
        { y: -amplitude / 2 },
        {
          y: amplitude / 2,
          ease: "none",
          scrollTrigger: { trigger: cartao, start: "top bottom", end: "bottom top", scrub: true },
        });
    });

    if (!desktop || !ponteiroFino) return;
    $$("[data-tilt]", mural).forEach((cartao) => {
      gsap.set(cartao, { transformPerspective: 800 });
      const rx = gsap.quickTo(cartao, "rotationX", { duration: 0.3, ease: "power2.out" });
      const ry = gsap.quickTo(cartao, "rotationY", { duration: 0.3, ease: "power2.out" });
      const mover = (e) => {
        const r = cartao.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 14);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
      };
      const sair = () => { rx(0); ry(0); };
      cartao.addEventListener("pointermove", mover);
      cartao.addEventListener("pointerleave", sair);
      limpezas.push(() => {
        cartao.removeEventListener("pointermove", mover);
        cartao.removeEventListener("pointerleave", sair);
      });
    });
  }

  /* ---------- 3. Vitrine ---------- */
  function animarVitrine(desktop, limpezas) {
    const palco = $("[data-vitrine]");
    if (!palco) return;
    const passos = $$("[data-passo]", palco);
    const miniaturas = $$("[data-ir]", palco);

    passos.forEach((passo) => limpezas.push(dividirLetras($("[data-palavra]", passo))));
    const partes = passos.map((passo) => ({
      img: $("[data-produto]", passo),
      letras: $$(".letra", passo),
      texto: $("[data-passo-texto]", passo),
      cartoes: $$("[data-passo-cartao]", passo),
    }));

    /* Selo "pedir agora" gira sem parar (12s, linear) */
    const selo = $("[data-selo-giro]", palco);
    if (selo) gsap.to(selo, { rotation: 360, duration: 12, ease: "none", repeat: -1, svgOrigin: "100 100" });

    if (!desktop) {
      /* Mobile: 4 blocos empilhados; cada um anima ao entrar */
      partes.forEach((p, i) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: passos[i], start: "top 85%", end: "center 55%", scrub: 1 },
        });
        /* O produto Doces chega pelo pastel viajante; os outros entram girando */
        if (!p.img.hasAttribute("data-produto-doces")) {
          tl.from(p.img, { rotation: 20, yPercent: 25, scale: 0.85, ease: "none" }, 0);
        }
        tl.from(p.letras, { yPercent: 60, autoAlpha: 0, stagger: 0.05, ease: "none" }, 0)
          .from(p.cartoes, { rotation: (k) => (k ? 30 : -30), scale: 0.6, autoAlpha: 0, ease: "none" }, 0.1);
      });
      return;
    }

    /* Desktop: palco fixado, 4 passos, snap nos rótulos */
    const cores = passos.map((passo) => getComputedStyle(passo).getPropertyValue("--passo-fundo").trim());
    gsap.set(palco, { backgroundColor: cores[0] });
    gsap.set(passos, { pointerEvents: "none" });
    partes.slice(1).forEach((p) => {
      gsap.set(p.img, { autoAlpha: 0, rotation: 20, yPercent: 40 });
      gsap.set(p.letras, { yPercent: 110 });
      gsap.set(p.texto, { autoAlpha: 0, y: 24 });
      gsap.set(p.cartoes, { autoAlpha: 0, scale: 0.6, rotation: 25 });
    });
    partes.forEach((p) => gsap.set(p.texto, { pointerEvents: "auto" }));
    gsap.set($$("[data-palavra]", palco), { overflow: "hidden", paddingBlock: "0.06em" });

    let ativo = -1;
    const marcar = (indice) => {
      if (indice === ativo) return;
      ativo = indice;
      miniaturas.forEach((m, k) => {
        if (k === indice) m.setAttribute("aria-current", "step");
        else m.removeAttribute("aria-current");
      });
    };

    const ultimo = passos.length - 1;
    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: {
        trigger: palco,
        start: "top top",
        end: () => "+=" + Math.round(window.innerHeight * ultimo * 1.1),
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        snap: { snapTo: "labelsDirectional", duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: "power1.inOut" },
        onUpdate: (self) => marcar(Math.round(self.progress * ultimo)),
      },
    });

    tl.addLabel("passo0", 0);
    for (let i = 0; i < ultimo; i++) {
      const de = partes[i];
      const para = partes[i + 1];
      const t = i + 0.15;
      tl.to(palco, { backgroundColor: cores[i + 1], duration: 0.7 }, t)
        .to(de.img, { rotation: -20, yPercent: -40, autoAlpha: 0, duration: 0.45 }, t)
        .to(para.img, { rotation: 0, yPercent: 0, autoAlpha: 1, duration: 0.5 }, t + 0.2)
        .to(de.letras, { yPercent: -110, stagger: 0.03, duration: 0.35 }, t)
        .to(para.letras, { yPercent: 0, stagger: 0.03, duration: 0.35 }, t + 0.3)
        .to(de.texto, { autoAlpha: 0, y: -24, duration: 0.3 }, t)
        .to(para.texto, { autoAlpha: 1, y: 0, duration: 0.3 }, t + 0.4)
        .to(de.cartoes, { autoAlpha: 0, scale: 0.6, rotation: -25, duration: 0.3 }, t)
        .to(para.cartoes, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.4 }, t + 0.35);
      tl.addLabel("passo" + (i + 1), i + 1);
    }
    tl.set({}, {}, ultimo); /* garante duração = número de transições */
    marcar(0);

    /* Miniaturas: rolam até o passo */
    miniaturas.forEach((link) => {
      const ir = (e) => {
        e.preventDefault();
        const st = tl.scrollTrigger;
        const indice = Number(link.dataset.ir) || 0;
        const y = st.start + (st.end - st.start) * (tl.labels["passo" + indice] / tl.duration());
        if (lenis) lenis.scrollTo(y, { duration: 1.2 });
        else window.scrollTo({ top: y, behavior: "smooth" });
      };
      link.addEventListener("click", ir);
      limpezas.push(() => link.removeEventListener("click", ir));
    });
  }

  /* ---------- 4. Faixa gigante: duas linhas em sentidos opostos ---------- */
  function animarFaixa() {
    const faixa = $("[data-faixa]");
    if (!faixa) return;
    $$("[data-faixa-linha]", faixa).forEach((linha) => {
      const sentido = Number(linha.dataset.faixaLinha) || 1;
      const trilho = $(".faixa-trilho", linha);
      const distancia = () => Math.max(0, trilho.scrollWidth - linha.clientWidth);
      gsap.fromTo(trilho,
        { x: 0 },
        {
          /* linha 1 anda para a esquerda; a inversa (alinhada à direita) para a direita */
          x: () => (sentido > 0 ? -distancia() : distancia()),
          ease: "none",
          scrollTrigger: { trigger: faixa, start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
        });
    });
  }

  /* ---------- 5. Origem: rota desenha + equação se monta ---------- */
  function animarOrigem() {
    const marcos = $("[data-marcos]");
    if (marcos) {
      gsap.fromTo(marcos, { "--progresso": 0 }, {
        "--progresso": 1,
        ease: "none",
        scrollTrigger: { trigger: marcos, start: "top 70%", end: "bottom 60%", scrub: true },
      });
      $$("[data-marco]", marcos).forEach((marco) => {
        gsap.from(marco, {
          opacity: 0.3,
          ease: "none",
          scrollTrigger: { trigger: marco, start: "top 85%", end: "top 60%", scrub: true },
        });
      });
    }

    const equacao = $("[data-equacao]");
    if (equacao) {
      gsap.timeline({ scrollTrigger: { trigger: equacao, start: "top 85%", end: "top 40%", scrub: 1 } })
        .from("[data-equacao-cana]", { xPercent: -50, rotation: -20, autoAlpha: 0, ease: "none" }, 0)
        .from("[data-equacao-gemas]", { xPercent: 50, rotation: 20, autoAlpha: 0, ease: "none" }, 0)
        .from("[data-equacao-mais]", { scale: 0, rotation: -90, ease: "none" }, 0.3);
    }
  }

  /* ---------- 7. Revendedor: kit acende + selo carimba ---------- */
  function animarKit() {
    const lista = $("[data-kit]");
    if (lista) {
      const itens = $$("[data-kit-item]", lista);
      gsap.set($$("[pathLength]", lista), { strokeDasharray: 1, strokeDashoffset: 1 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: lista, start: "top 75%", end: "bottom 55%", scrub: 0.5 },
      });
      itens.forEach((item, i) => {
        tl.to($$("[pathLength]", item), { strokeDashoffset: 0, duration: 1, ease: "none" }, i * 0.6)
          .fromTo(item, { opacity: 0.35 }, { opacity: 1, duration: 0.6, ease: "none" }, i * 0.6);
      });
    }

    const selo = $("[data-selo]");
    const img = $("[data-selo-img]");
    const anel = $("[data-selo-anel]");
    if (selo && img) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: selo, start: "top 80%", once: true } });
      tl.from(img, { scale: 1.6, autoAlpha: 0, duration: 0.5, ease: "back.out(1.7)" });
      if (anel) tl.fromTo(anel, { scale: 1, opacity: 0.6 }, { scale: 1.5, opacity: 0, duration: 0.6, ease: "power2.out" }, "-=0.1");
    }
  }

  /* ---------- 9. Rodapé: título sobe, pilha de produtos se empilha ---------- */
  function animarRodape() {
    const rodape = $("[data-rodape]");
    if (!rodape) return;
    const giros = [-20, 20, -12, 10];
    gsap.timeline({
      defaults: { ease: "expo.out" },
      scrollTrigger: { trigger: rodape, start: "top 70%", toggleActions: "play none none reverse" },
    })
      .from($$("[data-rodape-linha]", rodape), { yPercent: 110, duration: 0.9, stagger: 0.1 })
      .from($$("[data-pilha-item]", rodape), {
        yPercent: 80,
        autoAlpha: 0,
        rotation: (i) => giros[i] || 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "back.out(1.4)",
      }, 0.2);
  }

  /* ---------- Orquestração ---------- */
  const mm = gsap.matchMedia();
  mm.add(
    {
      movimento: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 1024px)",
      ponteiroFino: "(pointer: fine)",
    },
    (contexto) => {
      const { movimento, desktop, ponteiroFino } = contexto.conditions;
      if (!movimento) return undefined; /* reduced motion: página estática */

      const limpezas = [];
      raiz.classList.add("motion-ok");
      iniciarLenis();

      animarHero();
      animarViajante(desktop, limpezas);
      animarMural(desktop, ponteiroFino, limpezas);
      animarVitrine(desktop, limpezas);
      animarFaixa();
      animarOrigem();
      animarKit();
      animarRodape();
      animarFio(desktop, limpezas); /* por último: mede as seções já com o pin */

      ScrollTrigger.refresh();

      return () => {
        limpezas.forEach((fn) => fn());
        pararLenis();
        raiz.classList.remove("motion-ok");
      };
    }
  );

  /* Recalcula posições depois das fontes e das imagens */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
