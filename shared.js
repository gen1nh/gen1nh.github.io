/* Casca compartilhada: salto, foco, reveal e botão flutuante.
   Salto longo é instantâneo. O foco anda junto com a tela visível. */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const jumpBtn = document.querySelector("#jumpBtn");
  const jumpLabel = document.querySelector("#jumpLabel");
  const jumpMode = document.body.dataset.jump || "";
  const topbar = document.querySelector(".topbar");
  const stage = document.querySelector("#stage");


  /* Reveal só esconde o que ainda está bem abaixo da dobra.
     Sem JavaScript, nada some. Quem chega por âncora vê o destino nítido. */
  const revealEls = [...document.querySelectorAll("[data-reveal]")];
  revealEls.forEach((el, i) => {
    if (!el.dataset.dir) el.dataset.dir = i % 2 ? "right" : "left";
  });
  const revealNow = (el, instant = false) => {
    if (instant) el.classList.add("reveal-instant");
    el.classList.remove("reveal-wait");
    el.classList.add("reveal-in");
  };
  const revealAround = root => {
    revealEls.forEach(el => {
      if (!root || root.contains(el) || el.getBoundingClientRect().top < window.innerHeight * 1.05) {
        revealNow(el, true);
      }
    });
  };
  if (!reduced.matches && "IntersectionObserver" in window) {
    const waiting = revealEls.filter(el => el.getBoundingClientRect().top > window.innerHeight * 1.05);
    waiting.forEach(el => el.classList.add("reveal-wait"));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        revealNow(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px 16% 0px", threshold: 0 });
    waiting.forEach(el => observer.observe(el));
  }

  /* Barra legível sobre fundo claro e escuro, sem mistura de cor.
     No filme, a cor vem do fundo da cena. Fora dele, da seção sob a barra. */
  const luminance = rgb => {
    const parts = rgb.match(/[\d.]+/g);
    if (!parts) return 1;
    const [r, g, b] = parts.slice(0, 3).map(v => {
      const c = Number(v) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const updateTopbar = () => {
    if (!topbar) return;
    let dark = false;
    if (stage) {
      const rect = stage.getBoundingClientRect();
      if (rect.top <= 40 && rect.bottom > 40) {
        dark = luminance(getComputedStyle(stage).backgroundColor) < 0.2;
        topbar.classList.toggle("topbar-on-night", dark);
        return;
      }
    }
    const under = document.elementFromPoint(window.innerWidth / 2, 34);
    dark = Boolean(under && under.closest(".on-night, .case-pincel, .contact, .scene-end"));
    topbar.classList.toggle("topbar-on-night", dark);
  };

  const updateChrome = () => {
    updateTopbar();
    if (!jumpBtn || !jumpLabel) return;

    if (jumpMode === "cases") {
      jumpBtn.classList.toggle("show", window.scrollY > 240);
      return;
    }

    const projects = document.querySelector("#projetos");
    if (!projects) return;
    const afterFilm = projects.getBoundingClientRect().top <= window.innerHeight * 0.62;
    jumpBtn.classList.toggle("show", window.scrollY > window.innerHeight * 0.5);
    jumpBtn.classList.toggle("up", afterFilm);
    const label = afterFilm ? "Início" : "Projetos";
    if (jumpLabel.textContent !== label) {
      jumpLabel.textContent = label;
      jumpBtn.setAttribute("href", afterFilm ? "#inicio" : "#projetos");
      jumpBtn.setAttribute("aria-label", afterFilm ? "Subir para o início" : "Descer para os projetos");
    }
  };

  /* Scroll e resize só agendam um quadro. Nada lê layout a cada evento. */
  let chromeFrame = null;
  const requestChrome = () => {
    if (chromeFrame) return;
    chromeFrame = requestAnimationFrame(() => {
      chromeFrame = null;
      updateChrome();
    });
  };
  window.addEventListener("scroll", requestChrome, { passive: true });
  /* O filme avisa cada quadro desenhado para a barra acompanhar a cena. */
  document.addEventListener("nevoa:film", requestChrome);
  window.addEventListener("resize", requestChrome);

  /* Animação contínua pausa com a aba oculta. */
  document.addEventListener("visibilitychange", () => {
    document.body.classList.toggle("doc-hidden", document.hidden);
    if (!document.hidden) requestChrome();
  });

  /* Salto na mesma página: histórico, foco no destino e distância honesta.
     Longo vai direto, curto desliza. O destino já nasce nítido. */
  let anchorGuardUntil = 0;
  /* Salto desliza com easing longo e macio, para cima ou para baixo.
     Distância enorme continua direta, para não atravessar o filme. */
  let scrollAnim = null;
  const smoothScrollTo = top => {
    if (scrollAnim) cancelAnimationFrame(scrollAnim);
    const start = window.scrollY;
    const distance = top - start;
    const duration = Math.min(1500, Math.max(650, Math.abs(distance) * 0.5));
    const t0 = performance.now();
    let cancelled = false;
    const cancel = () => { cancelled = true; };
    window.addEventListener("wheel", cancel, { once: true, passive: true });
    window.addEventListener("touchstart", cancel, { once: true, passive: true });
    const frame = now => {
      if (cancelled) { scrollAnim = null; return; }
      const p = Math.min(1, (now - t0) / duration);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, start + distance * eased);
      scrollAnim = p < 1 ? requestAnimationFrame(frame) : null;
    };
    scrollAnim = requestAnimationFrame(frame);
  };
  const goTo = (target, { focus = true, push = null } = {}) => {
    const rect = target.getBoundingClientRect();
    const distance = Math.abs(rect.top);
    anchorGuardUntil = performance.now() + 1700;
    revealAround(target);
    if (reduced.matches || distance > window.innerHeight * 6) {
      document.documentElement.classList.add("instant-chrome");
      requestAnimationFrame(() => document.documentElement.classList.remove("instant-chrome"));
      target.scrollIntoView({ behavior: "instant", block: "start" });
    } else {
      smoothScrollTo(window.scrollY + rect.top);
    }
    if (push) history.pushState(null, "", push);
    if (focus && target.hasAttribute("tabindex")) {
      target.focus({ preventScroll: true });
    }
    requestChrome();
  };

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      goTo(target, { push: hash });
    });
  });

  /* Chegada com hash e retorno pelo histórico: direto ao destino,
     sem atravessar o filme. Foco acompanha na chegada. */
  const settleHash = focus => {
    if (!location.hash) return;
    let target = null;
    try { target = document.querySelector(location.hash); } catch { return; }
    if (!target) return;
    anchorGuardUntil = performance.now() + 700;
    document.documentElement.classList.add("instant-chrome");
    requestAnimationFrame(() => document.documentElement.classList.remove("instant-chrome"));
    revealAround(target);
    target.scrollIntoView({ behavior: "instant", block: "start" });
    if (focus && target.hasAttribute("tabindex")) {
      target.focus({ preventScroll: true });
    }
    requestChrome();
  };
  if (location.hash) {
    /* Direto, sem esperar quadro: link com hash não atravessa o filme
       nem por um instante. */
    settleHash(true);
  }
  window.addEventListener("popstate", () => {
    requestAnimationFrame(() => settleHash(false));
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) settleHash(false);
    requestChrome();
  });

  /* Teclado: se o foco cair fora da tela, a tela vai até ele na hora. */
  document.addEventListener("focusin", event => {
    if (performance.now() < anchorGuardUntil) return;
    const el = event.target;
    if (!(el instanceof HTMLElement) || el.closest(".topbar, .skip, .jump")) return;
    const rect = el.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      revealAround(el);
      el.scrollIntoView({ behavior: "instant", block: "center" });
      requestChrome();
    }
  });

  /* Ampliação das telas do Gestor. A imagem do diálogo reaproveita
     a que já está na página, sem duplicar peso no HTML. */
  const shotButtons = [...document.querySelectorAll("[data-ampliar]")];
  if (shotButtons.length && "HTMLDialogElement" in window) {
    const dialog = document.createElement("dialog");
    dialog.className = "shot-dialog";
    dialog.setAttribute("aria-label", "Tela ampliada do Gestor");
    dialog.innerHTML = `
      <div class="shot-dialog-bar">
        <p class="shot-dialog-title"></p>
        <button class="btn shot-dialog-close" type="button">Fechar</button>
      </div>
      <div class="shot-dialog-scroll"><img alt=""></div>`;
    document.body.appendChild(dialog);
    const dialogImg = dialog.querySelector("img");
    const dialogTitle = dialog.querySelector(".shot-dialog-title");
    const closeBtn = dialog.querySelector(".shot-dialog-close");
    closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    shotButtons.forEach(button => {
      button.addEventListener("click", () => {
        const img = button.querySelector("img");
        if (!img) return;
        dialogImg.src = img.currentSrc || img.src;
        dialogImg.alt = img.alt;
        dialogTitle.textContent = button.dataset.ampliar || "Tela do Gestor";
        dialog.showModal();
        dialog.querySelector(".shot-dialog-scroll").scrollTop = 0;
      });
    });
  }

  /* Interação ao mouse e ao toque: cartão inclina de leve seguindo
     o ponteiro, botão chega um pouco para perto. Teclado tem o
     mesmo retorno pelo foco visível e pelo hover do cartão. */
  if (!reduced.matches && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".project-card, .gestor-shot, .pincel-visual").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1100px) rotateY(${x * 3.2}deg) rotateX(${-y * 3.2}deg) translateY(-.3rem)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
    document.querySelectorAll(".btn, .open-cta, .contact-links a").forEach(btn => {
      btn.addEventListener("pointermove", event => {
        const rect = btn.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        btn.style.transform = `translate(${x * 10}px, ${y * 8 - 3}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  updateChrome();
})();
