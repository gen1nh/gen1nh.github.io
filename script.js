const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const film = document.querySelector(".film");
const stage = document.querySelector("#stage");
const scenes = [...document.querySelectorAll("[data-scene]")];
const cursor = document.querySelector("#cursor");
const progressBar = document.querySelector("#progressBar");
const promptText = document.querySelector("#promptText");
const nodes = [...document.querySelectorAll("[data-node]")];
const mists = [...document.querySelectorAll(".mist")];
const prompt = "Imagine um fluxo simples para quem está no campo, com internet fraca e pouco tempo.";

const themes = [
  ["#f4f4f1", "#171a1d", "#626b72"],
  ["#f4f4f1", "#171a1d", "#626b72"],
  ["#edf2ef", "#171a1d", "#5d6a63"],
  ["#101315", "#ffffff", "#c3ccd3"],
  ["#f4f4f1", "#171a1d", "#626b72"],
  ["#eef3ec", "#171a1d", "#5d6a60"],
  ["#f1eff4", "#171a1d", "#666170"],
  ["#101315", "#ffffff", "#c3ccd3"]
];

const cursorPath = [
  [[70, 25], [65, 54]],
  [[73, 36], [63, 60]],
  [[71, 30], [60, 67]],
  [[65, 70], [77, 42]],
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

if (reduced) {
  promptText.textContent = prompt;
  nodes.forEach(node => node.classList.add("on"));
  progressBar.style.width = "100%";
} else {
  let targetProgress = 0;
  let currentProgress = 0;
  let rafId = null;
  let lastTime = performance.now();

  const readProgress = () => {
    const rect = film.getBoundingClientRect();
    const total = Math.max(1, film.offsetHeight - window.innerHeight);
    targetProgress = clamp(-rect.top / total);
  };

  const render = progress => {
    const safeProgress = clamp(progress);
    const position = safeProgress * (scenes.length - 1);
    const index = clamp(Math.floor(position), 0, scenes.length - 2);
    const local = clamp(position - index);
    const blend = ease(clamp((local - 0.68) / 0.32));

    stage.style.setProperty("--bg", mix(themes[index][0], themes[index + 1][0], blend));
    stage.style.setProperty("--fg", mix(themes[index][1], themes[index + 1][1], blend));
    stage.style.setProperty("--muted", mix(themes[index][2], themes[index + 1][2], blend));
    progressBar.style.width = `${safeProgress * 100}%`;

    mists.forEach((mist, i) => {
      const drift = Math.sin(progress * Math.PI * (1.4 + i * 0.35) + i * 1.7);
      const x = drift * (34 + i * 16);
      const y = Math.cos(progress * Math.PI * (1.1 + i * 0.28) + i) * (24 + i * 10);
      const scale = 1 + Math.sin(progress * Math.PI * 2 + i * 2.1) * 0.08;
      mist.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      mist.style.opacity = String(0.38 + Math.abs(drift) * 0.2);
    });

    scenes.forEach((scene, i) => {
      const distance = position - i;
      const absolute = Math.abs(distance);
      const opacity = clamp(1 - absolute * 1.55);
      const blur = Math.min(absolute, 1) * 13;
      const y = distance * -54;
      const scale = 1 - Math.min(absolute, 1) * 0.028;

      scene.style.opacity = String(opacity);
      scene.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
      scene.style.filter = blur > 0.15 ? `blur(${blur}px)` : "none";
      scene.classList.toggle("is-active", opacity > 0.015);
      scene.setAttribute("aria-hidden", opacity < 0.5 ? "true" : "false");

      const inner = clamp(1 - absolute);
      const visual = scene.querySelector(".visual, .open-frame, .end-copy");
      if (visual) {
        const lateral = i === 4 ? (1 - inner) * -54 : i === 5 ? (1 - inner) * 54 : 0;
        visual.style.transform = `translate3d(${lateral}px, ${(1 - inner) * 30}px, 0)`;
      }

      scene.querySelectorAll(".note").forEach((note, n) => {
        const reveal = ease(clamp((inner - 0.28 - n * 0.13) / 0.32));
        note.style.opacity = String(reveal);
        note.style.translate = `0 ${(1 - reveal) * 28}px`;
        note.style.filter = reveal < 1 ? `blur(${(1 - reveal) * 7}px)` : "none";
      });

      scene.querySelectorAll(".draw").forEach((el, n) => {
        const reveal = ease(clamp((inner - 0.16 - n * 0.075) / 0.38));
        el.style.opacity = String(reveal);
        el.style.transform = `scaleX(${0.18 + reveal * 0.82})`;
      });

      const protoNext = scene.querySelector(".proto-next");
      if (protoNext) {
        const reveal = ease(clamp((inner - 0.34) / 0.42));
        protoNext.style.opacity = String(reveal);
        protoNext.style.translate = `${(1 - reveal) * 72}px ${(1 - reveal) * 18}px`;
        protoNext.style.filter = reveal < 1 ? `blur(${(1 - reveal) * 9}px)` : "none";
      }

      scene.querySelectorAll(".comment, .pin").forEach((el, n) => {
        const reveal = ease(clamp((inner - 0.34 - n * 0.13) / 0.34));
        el.style.opacity = String(reveal);
        el.style.translate = `0 ${(1 - reveal) * 24}px`;
        el.style.filter = reveal < 1 ? `blur(${(1 - reveal) * 6}px)` : "none";
      });
    });

    const aiLocal = clamp(1 - Math.abs(position - 3));
    const typed = Math.floor(prompt.length * clamp((aiLocal - 0.16) / 0.64));
    promptText.textContent = prompt.slice(0, typed);
    nodes.forEach((node, i) => {
      node.classList.toggle("on", aiLocal > 0.5 + i * 0.13);
    });

    const from = cursorPath[index];
    const to = cursorPath[index + 1];
    const move = ease(clamp(local / 0.68));
    const startX = lerp(from[0][0], from[1][0], move);
    const startY = lerp(from[0][1], from[1][1], move);
    const x = lerp(startX, to[0][0], blend);
    const y = lerp(startY, to[0][1], blend);
    cursor.style.left = `${x}%`;
    cursor.style.top = `${y}%`;
    cursor.style.opacity = String(clamp((6.72 - position) / 0.28));
  };

  const tick = now => {
    const delta = clamp(now - lastTime, 0, 50);
    lastTime = now;
    const damping = 1 - Math.exp(-delta / 72);
    currentProgress += (targetProgress - currentProgress) * damping;

    if (Math.abs(targetProgress - currentProgress) < 0.00008) {
      currentProgress = targetProgress;
    }

    render(currentProgress);

    if (currentProgress !== targetProgress) {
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
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  readProgress();
  currentProgress = targetProgress;
  render(currentProgress);
}
