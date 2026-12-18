const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const film = document.querySelector(".film");
const stage = document.querySelector("#stage");
const sceneEls = [...document.querySelectorAll("[data-scene]")];
const cursor = document.querySelector("#cursor");
const progressBar = document.querySelector("#progressBar");
const promptText = document.querySelector("#promptText");
const nodes = [...document.querySelectorAll("[data-node]")];
const mists = [...document.querySelectorAll(".mist")];
const jumpBtn = document.querySelector("#jumpBtn");
const jumpLabel = document.querySelector("#jumpLabel");
const openCta = document.querySelector("#openCta");
const brand = document.querySelector(".brand");
const openFrame = document.querySelector(".open-frame");
const orbitItems = [...document.querySelectorAll("[data-depth]")];
const prompt = "Imagine um fluxo simples para quem está no campo, com internet fraca e pouco tempo.";

/* Platô de leitura: cena nítida por 60% do caminho entre centros.
   Transição nos 40% restantes, blur máximo de 10px. */
const PLATEAU = 0.30;
const TRANSITION = 0.40;
const MAX_BLUR = 10;

const themes = [
  ["#f4f4f1", "#171a1d", "#4e585f"],
  ["#f4f4f1", "#171a1d", "#4e585f"],
  ["#edf2ef", "#171a1d", "#4c5951"],
  ["#101315", "#ffffff", "#c3ccd3"],
  ["#f4f4f1", "#171a1d", "#4e585f"],
  ["#eef3ec", "#171a1d", "#4c5950"],
  ["#f1eff4", "#171a1d", "#565160"],
  ["#101315", "#ffffff", "#c3ccd3"]
];

const cursorPath = [
  [[82, 22], [86.5, 18]],
  [[73, 36], [63, 60]],
  [[71, 30], [60, 67]],
  [[60, 22], [82, 22]],
  [[57, 34], [73, 71]],
  [[61, 73], [71, 63]],
  [[67, 38], [58, 63]],
  [[50, 78], [50, 78]]
];

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const hex = value => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const ca = hex(a);
  const cb = hex(b);
  return `rgb(${ca.map((v, i) => Math.round(lerp(v, cb[i], t))).join(",")})`;
};

/* Referências cacheadas uma vez, fora do loop de render. */
const scenes = sceneEls.map(el => ({
  el,
  visual: el.querySelector(".visual, .end-copy"),
  notes: [...el.querySelectorAll(".note")],
  draws: [...el.querySelectorAll(".draw")],
  protoNext: el.querySelector(".proto-next"),
  comments: [...el.querySelectorAll(".comment, .pin")],
  shown: null
}));

let filmVisible = true;
let lastNear = -1;
let lastTyped = -1;

const updateChrome = () => {
  const doc = document.documentElement;
  const max = Math.max(1, doc.scrollHeight - window.innerHeight);
  progressBar.style.width = `${clamp(window.scrollY / max) * 100}%`;

  const projectsTop = document.querySelector("#projetos").getBoundingClientRect().top;
  const afterFilm = projectsTop <= window.innerHeight * 0.62;
  jumpBtn.classList.toggle("show", window.scrollY > window.innerHeight * 0.5);
  jumpBtn.classList.toggle("up", afterFilm);
  const label = afterFilm ? "Início" : "Projetos";
  if (jumpLabel.textContent !== label) {
    jumpLabel.textContent = label;
    jumpBtn.setAttribute("href", afterFilm ? "#inicio" : "#projetos");
    jumpBtn.setAttribute("aria-label", afterFilm ? "Subir para o início" : "Descer para os projetos");
  }
};

/* Salto longo vai direto, sem rolar o filme inteiro. */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    const distance = Math.abs(target.getBoundingClientRect().top);
    if (reducedQuery.matches || distance > window.innerHeight * 2) {
      event.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: "instant" });
      if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
      history.replaceState(null, "", link.getAttribute("href"));
    }
  });
});

const reveal = (el, value, lift, blurPx) => {
  el.style.opacity = String(value);
  el.style.translate = `0 ${(1 - value) * lift}px`;
  el.style.filter = value < 1 ? `blur(${(1 - value) * blurPx}px)` : "none";
};

let introT = 0;

const render = progress => {
  const position = clamp(progress) * (scenes.length - 1);
  const index = clamp(Math.floor(position), 0, scenes.length - 2);
  const local = clamp(position - index);

  /* Fundo mistura na faixa de transição. Texto troca em degrau curto
     perto do meio, para não estacionar em contraste baixo. */
  const blend = ease(clamp((local - PLATEAU) / TRANSITION));
  const fgBlend = ease(clamp((local - 0.46) / 0.08));
  stage.style.setProperty("--bg", mix(themes[index][0], themes[index + 1][0], blend));
  stage.style.setProperty("--fg", mix(themes[index][1], themes[index + 1][1], fgBlend));
  stage.style.setProperty("--muted", mix(themes[index][2], themes[index + 1][2], fgBlend));

  mists.forEach((mist, i) => {
    const drift = Math.sin(progress * Math.PI * (1.4 + i * 0.35) + i * 1.7);
    const x = drift * (30 + i * 14);
    const y = Math.cos(progress * Math.PI * (1.1 + i * 0.28) + i) * (20 + i * 9);
    const scale = 1 + Math.sin(progress * Math.PI * 2 + i * 2.1) * 0.07;
    mist.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    mist.style.opacity = String(0.34 + Math.abs(drift) * 0.18);
  });

  const near = Math.round(position);
  if (near !== lastNear) {
    lastNear = near;
    scenes.forEach((scene, i) => scene.el.classList.toggle("is-near", Math.abs(i - near) <= 1));
  }

  scenes.forEach((scene, i) => {
    if (Math.abs(position - i) > 1.05) {
      if (scene.shown !== false) {
        scene.shown = false;
        scene.el.style.opacity = "0";
        scene.el.classList.remove("is-active");
      }
      return;
    }
    scene.shown = true;
    const distance = position - i;
    const absolute = Math.abs(distance);
    const t = ease(clamp((absolute - PLATEAU) / TRANSITION));
    const opacity = 1 - t;
    const blur = t * MAX_BLUR;

    scene.el.style.opacity = String(opacity);
    scene.el.style.transform = `translate3d(0, ${distance < 0 ? t * 54 : -t * 54}px, 0) scale(${1 - t * 0.028})`;
    scene.el.style.filter = blur > 0.15 ? `blur(${blur}px)` : "none";
    scene.el.classList.toggle("is-active", opacity > 0.015);

    /* Relógio interno: tudo revelado antes do platô começar.
       inner completa com a cena ainda a 0,32 do centro. */
    const inner = clamp((distance + PLATEAU + TRANSITION) / (TRANSITION - 0.02));

    if (scene.visual) {
      const lateral = i === 4 ? (1 - inner) * -54 : i === 5 ? (1 - inner) * 54 : 0;
      scene.visual.style.transform = `translate3d(${lateral}px, ${(1 - inner) * 30}px, 0)`;
    }

    scene.notes.forEach((note, n) => {
      reveal(note, ease(clamp((inner - 0.25 - n * 0.2) / 0.3)), 28, 7);
    });
    scene.draws.forEach((el, n) => {
      const value = ease(clamp((inner - 0.1 - n * 0.07) / 0.38));
      el.style.opacity = String(value);
      el.style.transform = `scaleX(${0.18 + value * 0.82})`;
    });
    if (scene.protoNext) {
      const value = ease(clamp((inner - 0.55) / 0.4));
      scene.protoNext.style.opacity = String(value);
      scene.protoNext.style.translate = `${(1 - value) * 72}px ${(1 - value) * 18}px`;
      scene.protoNext.style.filter = value < 1 ? `blur(${(1 - value) * 9}px)` : "none";
    }
    scene.comments.forEach((el, n) => {
      reveal(el, ease(clamp((inner - 0.25 - n * 0.13) / 0.3)), 24, 6);
    });
  });

  /* Abertura centralizada: luz e órbita assentam no platô, nome sempre nítido. */
  const atOpen = position < 0.5;
  document.body.classList.toggle("at-open", atOpen);
  brand.tabIndex = atOpen ? -1 : 0;
  openCta.tabIndex = atOpen ? 0 : -1;

  /* IA: prompt digita e fluxo acende antes do platô. */
  const aiInner = clamp((position - 3 + PLATEAU + TRANSITION) / (TRANSITION - 0.02));
  const typed = Math.floor(prompt.length * clamp((aiInner - 0.2) / 0.65));
  if (typed !== lastTyped) {
    lastTyped = typed;
    promptText.textContent = prompt.slice(0, typed);
  }
  nodes.forEach((node, i) => node.classList.toggle("on", aiInner > 0.55 + i * 0.15));

  const from = cursorPath[index];
  const to = cursorPath[index + 1];
  const move = ease(clamp(local / (PLATEAU + TRANSITION)));
  const startX = lerp(from[0][0], from[1][0], move);
  const startY = lerp(from[0][1], from[1][1], move);
  const x = lerp(startX, to[0][0], blend);
  const y = lerp(startY, to[0][1], blend);
  cursor.style.transform = `translate3d(${x}vw, ${y}svh, 0)`;
  cursor.style.opacity = String(clamp((6.72 - position) / 0.28) * clamp(position / 0.35));
};

const startMotion = () => {
  let targetProgress = 0;
  let currentProgress = 0;
  let rafId = null;
  let lastTime = performance.now();

  const readProgress = () => {
    const rect = film.getBoundingClientRect();
    const total = Math.max(1, film.offsetHeight - window.innerHeight);
    targetProgress = clamp(-rect.top / total);
  };

  const tick = now => {
    const delta = clamp(now - lastTime, 0, 50);
    lastTime = now;
    const damping = 1 - Math.exp(-delta / 72);
    currentProgress += (targetProgress - currentProgress) * damping;
    if (Math.abs(targetProgress - currentProgress) < 0.00008) {
      currentProgress = targetProgress;
    }
    if (filmVisible) render(currentProgress);
    if (currentProgress !== targetProgress) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  const request = () => {
    readProgress();
    updateChrome();
    const jump = targetProgress - currentProgress;
    if (Math.abs(jump) > 0.18) {
      currentProgress = targetProgress - Math.sign(jump) * 0.18;
    }
    if (!rafId && filmVisible) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  new IntersectionObserver(entries => {
    filmVisible = entries[0].isIntersecting;
    if (filmVisible) request();
  }).observe(film);

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  readProgress();
  currentProgress = targetProgress;
  render(currentProgress);
  updateChrome();

  /* Entrada da abertura: frame abre uma vez, com calma. */
  if (currentProgress === 0) {
    const started = performance.now();
    const intro = now => {
      introT = ease(clamp((now - started) / 1600));
      if (filmVisible && currentProgress < PLATEAU / (scenes.length - 1)) render(currentProgress);
      if (introT < 1) requestAnimationFrame(intro);
    };
    requestAnimationFrame(intro);
  } else {
    introT = 1;
  }
};

if (!reducedQuery.matches && orbitItems.length) {
  window.addEventListener("pointermove", event => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    for (const el of orbitItems) {
      const depth = Number(el.dataset.depth);
      el.style.translate = `${x * depth}px ${y * depth}px`;
    }
  }, { passive: true });
}

if (reducedQuery.matches) {
  promptText.textContent = prompt;
  nodes.forEach(node => node.classList.add("on"));
  window.addEventListener("scroll", updateChrome, { passive: true });
  window.addEventListener("resize", updateChrome);
  updateChrome();
} else {
  startMotion();
}

/* Se a preferência mudar com a página aberta, recarrega no modo certo. */
reducedQuery.addEventListener("change", () => window.location.reload());
