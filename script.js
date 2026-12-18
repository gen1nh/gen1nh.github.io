const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const film = document.querySelector(".film");
const stage = document.querySelector("#stage");
const scenes = [...document.querySelectorAll("[data-scene]")];
const cursor = document.querySelector("#cursor");
const progressBar = document.querySelector("#progressBar");
const sceneNow = document.querySelector("#sceneNow");
const promptText = document.querySelector("#promptText");
const nodes = [...document.querySelectorAll("[data-node]")];
const prompt = "Imagine um fluxo simples para quem está no campo, com internet fraca e pouco tempo.";
const themes = [
  ["#f5f5f7", "#111318", "#5c6470"],
  ["#f5f5f7", "#111318", "#5c6470"],
  ["#eef4fb", "#111318", "#526173"],
  ["#111318", "#ffffff", "#b8c0cc"],
  ["#f5f5f7", "#111318", "#5c6470"],
  ["#eef7f1", "#111318", "#52635a"],
  ["#f7f2fb", "#111318", "#625a6e"],
  ["#111318", "#ffffff", "#b8c0cc"]
];
const cursorPath = [
  [[70, 24], [66, 52]],
  [[72, 36], [63, 58]],
  [[70, 30], [60, 66]],
  [[66, 68], [76, 42]],
  [[58, 34], [72, 70]],
  [[62, 72], [70, 64]],
  [[66, 38], [58, 62]],
  [[50, 76], [50, 76]]
];
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const hex = value => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const ca = hex(a), cb = hex(b);
  return `rgb(${ca.map((v, i) => Math.round(lerp(v, cb[i], t))).join(",")})`;
};

if (reduced) {
  promptText.textContent = prompt;
  nodes.forEach(node => node.classList.add("on"));
} else {
  let ticking = false;
  const render = () => {
    ticking = false;
    const rect = film.getBoundingClientRect();
    const total = film.offsetHeight - window.innerHeight;
    const progress = clamp(-rect.top / total);
    const position = progress * (scenes.length - 1);
    const index = Math.min(scenes.length - 2, Math.floor(position));
    const local = clamp(position - index);
    const blend = ease(clamp((local - 0.72) / 0.28));

    stage.style.setProperty("--bg", mix(themes[index][0], themes[index + 1][0], blend));
    stage.style.setProperty("--fg", mix(themes[index][1], themes[index + 1][1], blend));
    stage.style.setProperty("--muted", mix(themes[index][2], themes[index + 1][2], blend));
    progressBar.style.width = `${progress * 100}%`;
    sceneNow.textContent = String(Math.round(position) + 1).padStart(2, "0");

    scenes.forEach((scene, i) => {
      const distance = position - i;
      const opacity = clamp(1 - Math.abs(distance) * 1.65);
      const y = distance * -56;
      const scale = 1 - Math.min(Math.abs(distance), 1) * 0.035;
      scene.style.opacity = opacity;
      scene.style.transform = `translateY(${y}px) scale(${scale})`;
      scene.classList.toggle("is-active", opacity > 0.02);
      scene.setAttribute("aria-hidden", opacity < 0.5 ? "true" : "false");

      const inner = clamp(1 - Math.abs(distance));
      const visual = scene.querySelector(".visual, .open-frame, .end-copy");
      if (visual) {
        visual.style.transform = `translateY(${(1 - inner) * 34}px)`;
      }
      scene.querySelectorAll(".note").forEach((note, n) => {
        const reveal = clamp((inner - 0.25 - n * 0.12) / 0.3);
        note.style.opacity = reveal;
        note.style.translate = `0 ${(1 - reveal) * 26}px`;
      });
      scene.querySelectorAll(".draw").forEach((el, n) => {
        const reveal = clamp((inner - 0.18 - n * 0.09) / 0.35);
        el.style.opacity = reveal;
        el.style.transform = `scaleX(${0.25 + reveal * 0.75})`;
      });
      scene.querySelectorAll(".comment, .pin").forEach((el, n) => {
        const reveal = clamp((inner - 0.35 - n * 0.14) / 0.3);
        el.style.opacity = reveal;
        el.style.translate = `0 ${(1 - reveal) * 22}px`;
      });
    });

    const aiLocal = clamp(1 - Math.abs(position - 3));
    const typed = Math.floor(prompt.length * clamp((aiLocal - 0.18) / 0.62));
    promptText.textContent = prompt.slice(0, typed);
    nodes.forEach((node, i) => {
      node.classList.toggle("on", aiLocal > 0.48 + i * 0.11);
    });

    const from = cursorPath[index], to = cursorPath[index + 1];
    const move = ease(clamp(local / 0.72));
    const startX = lerp(from[0][0], from[1][0], move);
    const startY = lerp(from[0][1], from[1][1], move);
    const endX = lerp(to[0][0], to[1][0], 0);
    const endY = lerp(to[0][1], to[1][1], 0);
    const x = lerp(startX, endX, blend);
    const y = lerp(startY, endY, blend);
    cursor.style.left = `${x}%`;
    cursor.style.top = `${y}%`;
    cursor.style.opacity = position > 6.55 ? 0 : 1;
  };
  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(render);
    }
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  render();
}
