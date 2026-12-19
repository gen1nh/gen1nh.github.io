/* Celular 3D nas cenas do Gestor: tarefa, protótipo e conversa.
   A biblioteca só carrega quando a cena se aproxima. Sem WebGL, com
   movimento reduzido ou se algo falhar, as telas 2D atuais ficam.
   As texturas reaproveitam as imagens já embutidas na página. */
(() => {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const film = document.querySelector(".film");
  const stage = document.querySelector("#stage");
  const canvas = document.querySelector("#gl3d");
  if (reduced || !film || !stage || !canvas) return;

  const webglOK = () => {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext &&
        (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  };
  if (!webglOK()) return;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    const script = document.createElement("script");
    script.src = "three.min.js";
    script.async = true;
    script.onload = () => { if (window.THREE) init(); };
    script.onerror = () => { /* reserva 2D continua */ };
    document.head.append(script);
  };

  /* Carrega só quando a primeira cena do Gestor se aproxima:
     rolagem começando, toque no indicativo ou foco na timeline. */
  const nearScene = () => window.scrollY > window.innerHeight * 0.22;
  if (nearScene()) start();
  else {
    const onScroll = () => { if (nearScene()) { start(); removeEventListener("scroll", onScroll); } };
    addEventListener("scroll", onScroll, { passive: true });
    document.querySelectorAll("[data-goto-scene]").forEach(el => {
      el.addEventListener("pointerdown", start, { once: true });
      el.addEventListener("focus", start, { once: true });
    });
  }

  function init() {
    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 11);
    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 0.9);
    key.position.set(4, 6, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xbfe3cf, 0.55);
    rim.position.set(-6, 2, -4);
    scene.add(rim);

    const roundedRect = (w, h, r) => {
      const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    };

    const phone = new THREE.Group();
    const W = 3.1, H = 6.35, D = 0.34;
    const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W, H, 0.48), {
      depth: D, bevelEnabled: true, bevelThickness: 0.05,
      bevelSize: 0.05, bevelSegments: 3, curveSegments: 24
    });
    bodyGeo.translate(0, 0, -D / 2);
    phone.add(new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({
      color: 0x1b1e24, roughness: 0.38, metalness: 0.55
    })));

    /* Telas reais já presentes na página, na ordem das cenas:
       tarefa (sugestões), protótipo (planejamento), conversa (finalizado). */
    const sources = [
      document.querySelector(".task-phone img"),
      document.querySelector(".proto-phone.main-phone img"),
      document.querySelector(".talk-screen img")
    ];
    if (sources.some(img => !img)) return;
    const manager = new THREE.LoadingManager();
    const loader = new THREE.TextureLoader(manager);
    const screens = sources.map((img, i) => {
      const tex = loader.load(img.currentSrc || img.src);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 8;
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: i === 0 ? 1 : 0 });
      const geo = new THREE.ShapeGeometry(roundedRect(W - 0.24, H - 0.24, 0.4), 24);
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let j = 0; j < pos.count; j++) {
        uv.setXY(j,
          (pos.getX(j) + (W - 0.24) / 2) / (W - 0.24),
          (pos.getY(j) + (H - 0.24) / 2) / (H - 0.24));
      }
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = D / 2 + 0.056 + i * 0.002;
      phone.add(mesh);
      return mat;
    });
    const pill = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.09, 0.42, 4, 12),
      new THREE.MeshBasicMaterial({ color: 0x0c0e12 })
    );
    pill.rotation.z = Math.PI / 2;
    pill.position.set(0, H / 2 - 0.34, D / 2 + 0.07);
    phone.add(pill);
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(2.1, 40),
      new THREE.MeshBasicMaterial({ color: 0x171a21, transparent: true, opacity: 0 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -3.55;
    scene.add(shadow);
    scene.add(phone);

    let ready = false;
    manager.onLoad = () => {
      ready = true;
      document.body.classList.add("has-3d");
      request();
    };
    manager.onError = () => { ready = false; document.body.classList.remove("has-3d"); };

    const resize = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    addEventListener("resize", () => { resize(); request(); });
    resize();

    let filmVisible = true;
    new IntersectionObserver(entries => {
      filmVisible = entries[0].isIntersecting;
      if (filmVisible) request();
    }).observe(film);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) request(); });

    /* Arrastar gira de leve, sem travar a rolagem vertical. */
    let dragging = false, startX = 0, dragTarget = 0, dragY = 0, hoverX = 0, hoverY = 0;
    stage.addEventListener("pointerdown", e => {
      if (e.target.closest("a,button")) return;
      dragging = true; startX = e.clientX;
    });
    stage.addEventListener("pointermove", e => {
      const r = stage.getBoundingClientRect();
      hoverX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      hoverY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (dragging) dragTarget = clamp((e.clientX - startX) / 260, -0.7, 0.7);
      request();
    }, { passive: true });
    ["pointerup", "pointercancel"].forEach(ev =>
      stage.addEventListener(ev, () => { dragging = false; dragTarget = 0; request(); }, { passive: true }));

    let target = 0, progress = 0, rafId = null, lastTime = performance.now();
    const readProgress = () => {
      const rect = film.getBoundingClientRect();
      const total = Math.max(1, film.offsetHeight - innerHeight);
      target = clamp(-rect.top / total) * 6; /* posição 0 a 6, uma por cena */
    };

    /* Presença do aparelho: entra na tarefa, sai nas cenas sem Gestor,
       volta no protótipo, fica na conversa e sai na entrega. */
    const presence = p =>
      Math.max(
        smooth(0.5, 0.95, p) * (1 - smooth(1.45, 1.9, p)),
        smooth(3.5, 3.95, p) * (1 - smooth(5.45, 5.9, p))
      );

    const draw = now => {
      const p = progress;
      const pres = presence(p);
      const mobile = innerWidth <= 840;
      const baseX = mobile ? 0.55 : 2.55;
      phone.position.x = lerp(7.5, baseX, pres);
      phone.position.y = (mobile ? -1.7 : 0) + Math.sin(now * 0.0011) * 0.07 * pres;
      phone.rotation.y = lerp(-1.15, -0.3, pres)
        + smooth(3.6, 4.4, p) * 0.42 - smooth(4.6, 5.4, p) * 0.3
        + dragY + hoverX * 0.08 * pres;
      phone.rotation.x = lerp(0.22, 0.04, pres) + hoverY * 0.04 * pres;
      phone.rotation.z = lerp(0.1, -0.03, pres);
      const scale = (mobile ? 0.6 : 0.92) * (0.82 + pres * 0.18);
      phone.scale.setScalar(scale);
      shadow.position.x = phone.position.x;
      shadow.material.opacity = 0.08 * pres;
      shadow.scale.setScalar(scale);
      /* Tela dominante por cena, com troca suave no caminho. */
      const wTask = 1 - smooth(2.6, 3.8, p);
      const wTalk = smooth(4.45, 4.85, p);
      screens[0].opacity = wTask;
      screens[1].opacity = (1 - wTask) * (1 - wTalk);
      screens[2].opacity = wTalk;
      renderer.render(scene, camera);
      return pres;
    };

    const tick = now => {
      rafId = null;
      if (!ready || !filmVisible || document.hidden) return;
      const delta = clamp(now - lastTime, 0, 50);
      lastTime = now;
      const damping = 1 - Math.exp(-delta / 150);
      progress += (target - progress) * damping;
      if (Math.abs(target - progress) < 0.0004) progress = target;
      dragY += (dragTarget - dragY) * 0.08;
      const pres = draw(now);
      const moving = progress !== target || Math.abs(dragTarget - dragY) > 0.001;
      /* Fora de cena ou sem presença, pausa. O flutuar mantém vivo
         só enquanto o aparelho está no palco. */
      if (moving || pres > 0.02) rafId = requestAnimationFrame(tick);
    };
    function request() {
      readProgress();
      if (Math.abs(target - progress) > 1.1) progress = target - Math.sign(target - progress) * 1.1;
      if (!rafId && ready && filmVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }
    addEventListener("scroll", request, { passive: true });
    readProgress();
    progress = target;
  }
})();
