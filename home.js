const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const film = document.querySelector(".film");
const stage = document.querySelector("#stage");
const sceneEls = [...document.querySelectorAll("[data-scene]")];
const mists = [...document.querySelectorAll(".mist")];
const openCta = document.querySelector("#openCta");
const brand = document.querySelector(".brand");
const stepCount = document.querySelector("#stepCount");
const stepName = document.querySelector("#stepName");
const stepPills = [...document.querySelectorAll(".step-pills i")];
const stepNames = ["A tarefa", "Quem usa", "O desenho", "O protótipo", "A conversa", "A entrega"];

/* Platô de leitura longo e troca curta e sequencial: a cena que sai
   some antes de a próxima entrar. No meio do caminho não há texto
   em contraste baixo para quem parar ali. */
const PLATEAU = 0.38;
const TRANSITION = 0.24;
const maxBlur = () => 0;

/* Temas vêm dos tokens do compartilhado. Trocar o token troca o filme. */
const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
/* Abertura, tarefa, cenários, desenho, protótipo, conversa e entrega.
   Só a entrega é escura. Nenhuma ferramenta ganha cena própria. */
const themes = [
  [token("--paper"), token("--ink"), token("--muted")],
  [token("--paper"), token("--ink"), token("--muted")],
  [token("--paper-green"), token("--ink"), token("--muted-green")],
  [token("--paper"), token("--ink"), token("--muted")],
  [token("--paper-mint"), token("--ink"), token("--muted-mint")],
  [token("--paper-violet"), token("--ink"), token("--muted-violet")],
  [token("--night"), token("--white"), token("--night-muted")]
];

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const hex = value => {
  const raw = value.replace("#", "");
  const full = raw.length === 3 ? [...raw].map(c => c + c).join("") : raw;
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
};
const mix = (a, b, t) => {
  const ca = hex(a);
  const cb = hex(b);
  return `rgb(${ca.map((v, i) => Math.round(lerp(v, cb[i], t))).join(",")})`;
};

/* Referências cacheadas uma vez, fora do loop de render. */
const scenes = sceneEls.map(el => ({
  el,
  copy: el.querySelector(".copy, .open-copy, .end-copy"),
  visual: el.querySelector(".visual"),
  notes: [...el.querySelectorAll(".note")],
  draws: [...el.querySelectorAll(".draw")],
  protoNext: el.querySelector(".proto-next"),
  comments: [...el.querySelectorAll(".comment, .pin")],
  shown: null
}));

let filmVisible = true;
let lastNear = -1;

const reveal = (el, value, lift, blurPx) => {
  el.style.opacity = String(value);
  el.style.translate = `0 ${(1 - value) * lift}px`;
  el.style.filter = value < 1 ? `blur(${(1 - value) * blurPx}px)` : "none";
};

/* Estado que precisa estar certo mesmo depois de um salto instantâneo
   para fora do filme, quando nenhum quadro do filme é desenhado. */
const syncSceneState = position => {
  const atOpen = position < 0.5;
  document.body.classList.toggle("at-open", atOpen);
  document.body.classList.toggle("film-off", !filmVisible);
  if (brand) brand.tabIndex = atOpen ? -1 : 0;
  if (openCta) openCta.tabIndex = atOpen ? 0 : -1;
};

const render = progress => {
  const position = clamp(progress) * (scenes.length - 1);
  const index = clamp(Math.floor(position), 0, scenes.length - 2);
  const local = clamp(position - index);

  /* Fundo mistura na faixa curta de troca. A cor do texto vira no
     instante em que nenhuma cena está visível. */
  const blend = ease(clamp((local - PLATEAU) / TRANSITION));
  const fgBlend = local < 0.5 ? 0 : 1;
  stage.style.setProperty("--bg", mix(themes[index][0], themes[index + 1][0], blend));
  stage.style.setProperty("--fg", mix(themes[index][1], themes[index + 1][1], fgBlend));
  stage.style.setProperty("--scene-muted", mix(themes[index][2], themes[index + 1][2], fgBlend));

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
    /* Sai de 0,38 a 0,50. Entra de 0,50 a 0,62 do outro lado.
       As duas nunca dividem a tela em meia opacidade. */
    const t = ease(clamp((absolute - PLATEAU) / TRANSITION));
    const opacity = 1 - t;
    const blur = t * maxBlur() * 0.55;

    scene.el.style.opacity = String(opacity);
    scene.el.style.transform = `translate3d(0, ${distance < 0 ? t * 26 : -t * 26}px, 0) scale(${1 - t * 0.014})`;
    scene.el.style.filter = blur > 0.15 ? `blur(${blur}px)` : "none";
    scene.el.classList.toggle("is-active", opacity > 0.015);

    /* Relógio interno: tudo revelado antes do platô começar.
       inner completa com a cena ainda a 0,32 do centro. */
    const inner = clamp((distance + PLATEAU + TRANSITION) / 0.38);

    /* Texto vem da esquerda, prova vem da direita. Na saída, cada um
       volta para o seu lado. A sobreposição acontece só na troca. */
    const side = window.innerWidth <= 840 ? 46 : 96;
    const enter = 1 - ease(inner);
    const exit = distance > 0 ? t : 0;
    if (scene.copy) {
      const x = -enter * side + exit * side * 0.72;
      const y = enter * 24 - exit * 18;
      scene.copy.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${1 - enter * 0.018 - exit * 0.012})`;
      scene.copy.style.opacity = String(clamp(1 - enter * 0.92));
    }
    if (scene.visual) {
      const x = enter * side - exit * side * 0.72;
      const y = enter * 34 + exit * 20;
      scene.visual.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${1 - enter * 0.035 - exit * 0.02}) rotate(${enter * 1.1 + exit * 0.7}deg)`;
      scene.visual.style.opacity = String(clamp(1 - enter * 0.88));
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

  syncSceneState(position);
  const step = clamp(Math.round(position), 0, scenes.length - 1);
  stage.dataset.step = String(step);
  document.body.classList.toggle("film-done", position > 5.55);
  if (step > 0 && stepCount && stepName) {
    stepCount.textContent = String(step).padStart(2, "0");
    stepName.textContent = stepNames[step - 1];
    stepPills.forEach((pill, n) => pill.classList.toggle("is-current", n === step - 1));
  }

  document.dispatchEvent(new CustomEvent("nevoa:film"));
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
    if (filmVisible && !document.hidden) render(currentProgress);
    if (currentProgress !== targetProgress && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  const request = () => {
    readProgress();
    const jump = targetProgress - currentProgress;
    if (Math.abs(jump) > 0.18) {
      currentProgress = targetProgress - Math.sign(jump) * 0.18;
    }
    /* Salto para fora do filme: sincroniza marca, foco e pausas sem
       desenhar o filme inteiro. */
    syncSceneState(targetProgress * (scenes.length - 1));
    if (!rafId && filmVisible && !document.hidden) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  new IntersectionObserver(entries => {
    filmVisible = entries[0].isIntersecting;
    syncSceneState(targetProgress * (scenes.length - 1));
    if (filmVisible) request();
  }).observe(film);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) request();
  });

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  readProgress();
  currentProgress = targetProgress;
  render(currentProgress);

};

if (reducedQuery.matches) {
  if (brand) brand.tabIndex = 0;
  if (openCta) openCta.tabIndex = 0;
} else {
  startMotion();
}

/* Se a preferência mudar com a página aberta, recarrega no modo certo. */
reducedQuery.addEventListener("change", () => window.location.reload());
