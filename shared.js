/* Casca compartilhada: progresso, salto, reveal, parallax e botão flutuante. */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const progressBar = document.querySelector("#progressBar");
  const jumpBtn = document.querySelector("#jumpBtn");
  const jumpLabel = document.querySelector("#jumpLabel");
  const jumpMode = document.body.dataset.jump || "";

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

  const updateChrome = () => {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    if (progressBar) progressBar.style.width = `${clamp(window.scrollY / max) * 100}%`;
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

  /* Um comportamento só para saltos na mesma página:
     entrada no histórico, foco no destino e salto longo direto. */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      const distance = Math.abs(target.getBoundingClientRect().top);
      const behavior = reduced.matches || distance > window.innerHeight * 2 ? "instant" : "smooth";
      target.scrollIntoView({ behavior, block: "start" });
      history.pushState(null, "", hash);
      if (target.hasAttribute("tabindex")) {
        window.setTimeout(() => target.focus({ preventScroll: true }), behavior === "instant" ? 0 : 450);
      }
    });
  });

  /* Reveal só esconde o que ainda está abaixo da dobra.
     Sem JavaScript, nada some. */
  const revealEls = [...document.querySelectorAll("[data-reveal]")];
  if (!reduced.matches && "IntersectionObserver" in window) {
    const waiting = revealEls.filter(el => el.getBoundingClientRect().top > window.innerHeight * 0.92);
    waiting.forEach(el => el.classList.add("reveal-wait"));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("reveal-wait");
        entry.target.classList.add("reveal-in");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    waiting.forEach(el => observer.observe(el));
  }

  /* Parallax contido nas névoas dos cases. */
  const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
  let parallaxFrame = null;
  const updateParallax = () => {
    parallaxFrame = null;
    if (reduced.matches) return;
    const middle = window.innerHeight / 2;
    parallaxEls.forEach(el => {
      const rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
      const depth = Number(el.dataset.parallax || 12);
      const offset = clamp((middle - (rect.top + rect.height / 2)) / window.innerHeight, -1, 1) * depth;
      el.style.translate = `0 ${offset.toFixed(1)}px`;
    });
  };
  const requestParallax = () => {
    if (!parallaxFrame && parallaxEls.length) parallaxFrame = requestAnimationFrame(updateParallax);
  };

  const onScroll = () => {
    updateChrome();
    requestParallax();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateChrome();
  requestParallax();
})();
