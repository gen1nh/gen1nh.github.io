/* Celular 3D nas cenas do Gestor: tarefa (1), wireframing (3), protótipo (4) e conversa (5).
   Three.js só é carregado dinamicamente quando a cena se aproxima.
   Na cena 3 (Desenho), o aparelho exibe um wireframe vetorial desenhado em CanvasTexture
   com carcaça em tom blueprint que transiciona suavemente para o aparelho real na cena 4. */

function createWireframeCanvas(): HTMLCanvasElement {
  const W = 750;
  const H = 1540;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };

  // Fundo claro com grid sutil de wireframe (estilo Figma)
  ctx.fillStyle = '#f8fafb';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(47, 127, 196, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Moldura de seleção azul estilo Figma
  ctx.strokeStyle = 'rgba(47, 127, 196, 0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  roundRect(24, 108, W - 48, H - 150, 26);
  ctx.stroke();
  ctx.setLineDash([]);

  // Cabeçalho: seta voltar + título + chip de status
  ctx.strokeStyle = '#8fa0ae';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(76, 150);
  ctx.lineTo(56, 170);
  ctx.lineTo(76, 190);
  ctx.stroke();

  ctx.fillStyle = '#aeb9c2';
  roundRect(108, 156, 260, 28, 14);
  ctx.fill();

  ctx.strokeStyle = '#c7d0d8';
  ctx.lineWidth = 4;
  roundRect(540, 146, 152, 48, 24);
  ctx.stroke();
  ctx.fillStyle = '#d4dbe1';
  roundRect(574, 163, 84, 14, 7);
  ctx.fill();

  // Seletor de meses (4 pílulas, 2ª ativa)
  const monthW = (W - 116 - 48) / 4;
  for (let i = 0; i < 4; i++) {
    const mx = 58 + i * (monthW + 16);
    roundRect(mx, 238, monthW, 64, 18);
    if (i === 1) {
      ctx.fillStyle = '#287a55';
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      roundRect(mx + 26, 262, monthW - 52, 16, 8);
      ctx.fill();
    } else {
      ctx.fillStyle = '#e5eaee';
      ctx.fill();
      ctx.fillStyle = '#bcc6ce';
      roundRect(mx + 26, 262, monthW - 52, 16, 8);
      ctx.fill();
    }
  }

  // Card de resumo do mês
  ctx.fillStyle = '#ffffff';
  roundRect(58, 340, W - 116, 224, 28);
  ctx.fill();
  ctx.strokeStyle = '#cbd5dd';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#aeb9c2';
  roundRect(92, 378, 290, 24, 12);
  ctx.fill();

  ctx.fillStyle = '#dde3e8';
  roundRect(92, 434, W - 184, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#287a55';
  roundRect(92, 434, (W - 184) * 0.62, 22, 11);
  ctx.fill();

  ctx.fillStyle = '#d4dbe1';
  roundRect(92, 488, 380, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#e5eaee';
  roundRect(92, 520, 230, 16, 8);
  ctx.fill();

  // Barra de busca
  ctx.fillStyle = '#ffffff';
  roundRect(58, 602, W - 116, 82, 24);
  ctx.fill();
  ctx.strokeStyle = '#d4dbe1';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#aeb9c2';
  ctx.beginPath();
  ctx.arc(104, 643, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#d4dbe1';
  roundRect(140, 634, 210, 18, 9);
  ctx.fill();

  // Lista de 4 serviços em wireframe
  for (let i = 0; i < 4; i++) {
    const ry = 720 + i * 144;
    ctx.fillStyle = '#ffffff';
    roundRect(58, ry, W - 116, 118, 26);
    ctx.fill();
    ctx.strokeStyle = '#d4dbe1';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Ícone placeholder
    ctx.fillStyle = i === 0 ? 'rgba(40, 122, 85, 0.16)' : '#eef2f5';
    roundRect(84, ry + 26, 66, 66, 18);
    ctx.fill();

    // Linhas de texto
    ctx.fillStyle = '#aeb9c2';
    roundRect(172, ry + 34, 250 - (i % 2) * 40, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#dde3e8';
    roundRect(172, ry + 70, 170 + (i % 2) * 35, 16, 8);
    ctx.fill();

    // Tag à direita
    ctx.fillStyle = i === 0 ? 'rgba(40, 122, 85, 0.22)' : '#e8edf1';
    roundRect(W - 180, ry + 42, 92, 34, 17);
    ctx.fill();
  }

  // FAB flutuante
  ctx.fillStyle = '#287a55';
  ctx.beginPath();
  ctx.arc(W - 116, H - 236, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W - 134, H - 236);
  ctx.lineTo(W - 98, H - 236);
  ctx.moveTo(W - 116, H - 254);
  ctx.lineTo(W - 116, H - 218);
  ctx.stroke();

  // Bottom bar
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, H - 148, W, 148);
  ctx.strokeStyle = '#e2e7eb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, H - 148);
  ctx.lineTo(W, H - 148);
  ctx.stroke();

  ctx.fillStyle = '#287a55';
  roundRect(140, H - 96, 170, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#d4dbe1';
  roundRect(440, H - 96, 170, 24, 12);
  ctx.fill();

  return canvas;
}

export function initGestor3D(): () => void {
  const cleanups: Array<() => void> = [];
  let disposed = false;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const film = document.querySelector<HTMLElement>('.film');
  const stage = document.querySelector<HTMLElement>('#stage');
  const canvas = document.querySelector<HTMLCanvasElement>('#gl3d');
  if (reduced || !film || !stage || !canvas) return () => {};

  const webglOK = () => {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch {
      return false;
    }
  };
  if (!webglOK()) return () => {};

  const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const smooth = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  let started = false;
  const start = () => {
    if (started || disposed) return;
    started = true;
    import('three')
      .then((THREE) => {
        if (!disposed) init(THREE);
      })
      .catch(() => {
        /* reserva 2D continua */
      });
  };

  const nearScene = () => window.scrollY > window.innerHeight * 0.22;
  if (nearScene()) {
    start();
  } else {
    const onScrollStart = () => {
      if (nearScene()) {
        start();
        window.removeEventListener('scroll', onScrollStart);
      }
    };
    window.addEventListener('scroll', onScrollStart, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', onScrollStart));

    document.querySelectorAll<HTMLElement>('[data-goto-scene]').forEach((el) => {
      el.addEventListener('pointerdown', start, { once: true });
      el.addEventListener('focus', start, { once: true });
      cleanups.push(() => {
        el.removeEventListener('pointerdown', start);
        el.removeEventListener('focus', start);
      });
    });
  }

  function init(THREE: typeof import('three')) {
    if (!film || !stage || !canvas) return;
    let renderer: import('three').WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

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

    const roundedRect = (w: number, h: number, r: number) => {
      const s = new THREE.Shape();
      const x = -w / 2;
      const y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h);
      s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
      return s;
    };

    const phone = new THREE.Group();
    const W = 3.1;
    const H = 6.35;
    const D = 0.34;
    const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W, H, 0.48), {
      depth: D,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 24,
    });
    bodyGeo.translate(0, 0, -D / 2);

    const darkBodyColor = new THREE.Color(0x1b1e24);
    const wireBodyColor = new THREE.Color(0x3a648a);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: darkBodyColor.clone(),
      roughness: 0.38,
      metalness: 0.55,
      transparent: true,
    });
    phone.add(new THREE.Mesh(bodyGeo, bodyMat));

    const sources = [
      document.querySelector<HTMLImageElement>('.task-phone img'),
      document.querySelector<HTMLImageElement>('.proto-phone.main-phone img'),
      document.querySelector<HTMLImageElement>('.talk-screen img'),
    ];
    if (sources.some((img) => !img)) {
      bodyGeo.dispose();
      bodyMat.dispose();
      renderer.dispose();
      return;
    }

    const screenGeo = new THREE.ShapeGeometry(roundedRect(W - 0.24, H - 0.24, 0.4), 24);
    const pos = screenGeo.attributes.position;
    const uv = screenGeo.attributes.uv;
    for (let j = 0; j < pos.count; j++) {
      uv.setXY(
        j,
        (pos.getX(j) + (W - 0.24) / 2) / (W - 0.24),
        (pos.getY(j) + (H - 0.24) / 2) / (H - 0.24)
      );
    }

    const manager = new THREE.LoadingManager();
    const loader = new THREE.TextureLoader(manager);
    const screenAspect = (W - 0.24) / (H - 0.24);
    const textures: import('three').Texture[] = [];

    const makeScreenMat = (tex: import('three').Texture, zIndex: number, initialOpacity = 0) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      textures.push(tex);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: initialOpacity });
      const mesh = new THREE.Mesh(screenGeo, mat);
      mesh.position.z = D / 2 + 0.056 + zIndex * 0.002;
      phone.add(mesh);
      return mat;
    };

    const fitTexture = (t: import('three').Texture) => {
      const imgAspect = t.image.width / t.image.height;
      if (imgAspect < screenAspect) {
        t.repeat.set(1, imgAspect / screenAspect);
        t.offset.set(0, 1 - t.repeat.y);
      } else {
        t.repeat.set(screenAspect / imgAspect, 1);
        t.offset.set((1 - t.repeat.x) / 2, 0);
      }
      t.needsUpdate = true;
    };

    const taskMat = makeScreenMat(loader.load(sources[0]!.currentSrc || sources[0]!.src, fitTexture), 0, 1);
    const wireTex = new THREE.CanvasTexture(createWireframeCanvas());
    const wireMat = makeScreenMat(wireTex, 1, 0);
    const protoMat = makeScreenMat(loader.load(sources[1]!.currentSrc || sources[1]!.src, fitTexture), 2, 0);
    const talkMat = makeScreenMat(loader.load(sources[2]!.currentSrc || sources[2]!.src, fitTexture), 3, 0);

    const pillGeo = new THREE.CapsuleGeometry(0.07, 0.34, 4, 12);
    const pillMat = new THREE.MeshBasicMaterial({ color: 0x0c0e12, transparent: true });
    const pill = new THREE.Mesh(pillGeo, pillMat);
    pill.rotation.z = Math.PI / 2;
    pill.position.set(0, H / 2 - 0.3, D / 2 + 0.074);
    phone.add(pill);

    const shadowGeo = new THREE.CircleGeometry(2.1, 40);
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x171a21, transparent: true, opacity: 0 });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -3.55;
    scene.add(shadow);
    scene.add(phone);

    let ready = false;
    manager.onLoad = () => {
      if (disposed) return;
      ready = true;
      document.body.classList.add('has-3d');
      request();
    };
    manager.onError = () => {
      ready = false;
      document.body.classList.remove('has-3d');
    };

    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const onResize = () => {
      resize();
      request();
    };
    window.addEventListener('resize', onResize);
    resize();

    let filmVisible = true;
    const io = new IntersectionObserver((entries) => {
      filmVisible = entries[0].isIntersecting;
      if (filmVisible) request();
    });
    io.observe(film);

    const onVisibility = () => {
      if (!document.hidden) request();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let dragging = false;
    let startX = 0;
    let dragTarget = 0;
    let dragY = 0;
    let hoverX = 0;
    let hoverY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest('a,button')) return;
      dragging = true;
      startX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      hoverX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      hoverY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (dragging) dragTarget = clamp((e.clientX - startX) / 260, -0.7, 0.7);
      request();
    };
    const onPointerUp = () => {
      dragging = false;
      dragTarget = 0;
      request();
    };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerup', onPointerUp, { passive: true });
    stage.addEventListener('pointercancel', onPointerUp, { passive: true });

    let target = 0;
    let progress = 0;
    let rafId: number | null = null;
    let lastTime = performance.now();

    const readProgress = () => {
      const rect = film.getBoundingClientRect();
      const total = Math.max(1, film.offsetHeight - window.innerHeight);
      target = clamp(-rect.top / total) * 6;
    };

    const sceneEls = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
    const anchors = [
      { el: sceneEls[1].querySelector<HTMLElement>('.visual')!, x: 0.76, w: 0.4, mobileX: 0.76, mobileW: 0.36 },
      { el: sceneEls[3].querySelector<HTMLElement>('.visual')!, x: 0.5, w: 0.44, mobileX: 0.5, mobileW: 0.42 },
      { el: sceneEls[4].querySelector<HTMLElement>('.visual')!, x: 0.54, w: 0.44, mobileX: 0.5, mobileW: 0.32 },
      { el: sceneEls[5].querySelector<HTMLElement>('.visual')!, x: 0.5, w: 0.42, mobileX: 0.5, mobileW: 0.38 },
    ];

    const anchorAt = (a: (typeof anchors)[number]) => {
      const stageRect = stage.getBoundingClientRect();
      const r = a.el.getBoundingClientRect();
      const mobile = stageRect.width <= 840;
      const reserveTop = mobile ? 108 : 84;
      const reserveBottom = mobile ? 84 : 36;
      const wFrac = mobile ? a.mobileW : a.w;
      const phoneH = Math.min(
        r.height * 0.94,
        stageRect.height * 0.78,
        stageRect.height - reserveBottom - reserveTop,
        (r.width * wFrac) / (W / H)
      );
      let cy = Math.min(
        Math.max(r.top - stageRect.top + r.height / 2, reserveTop + phoneH / 2),
        stageRect.height - reserveBottom - phoneH / 2
      );
      if (mobile) {
        const copy = a.el.closest('[data-scene]')?.querySelector('.copy');
        if (copy) {
          const topLimit = copy.getBoundingClientRect().bottom - stageRect.top + 12;
          cy = Math.max(cy, topLimit + phoneH / 2);
          cy = Math.min(cy, stageRect.height - reserveBottom - phoneH / 2);
        }
      }
      return {
        cx: r.left - stageRect.left + r.width * (mobile ? a.mobileX : a.x),
        cy,
        phoneH,
        stageW: stageRect.width,
        stageH: stageRect.height,
      };
    };

    /* Presença contínua: tarefa (p=1) e bloco contínuo wireframing -> protótipo -> conversa (p=3..5). */
    const presence = (p: number) => {
      const task = 1 - smooth(0.34, 0.5, Math.abs(p - 1));
      const wireProtoTalk =
        p < 3 ? 1 - smooth(0.34, 0.5, 3 - p) : p > 5 ? 1 - smooth(0.34, 0.5, p - 5) : 1;
      return Math.max(task, wireProtoTalk);
    };

    const draw = (now: number) => {
      const p = progress;
      const pres = presence(p);
      phone.visible = pres > 0.01;
      shadow.visible = pres > 0.01;
      if (!phone.visible) {
        renderer.render(scene, camera);
        return pres;
      }

      let anchor;
      if (p < 2.1) {
        anchor = anchorAt(anchors[0]);
      } else if (p < 4) {
        const a = anchorAt(anchors[1]);
        const b = anchorAt(anchors[2]);
        const t = smooth(3.34, 3.66, p);
        anchor = {
          cx: lerp(a.cx, b.cx, t),
          cy: lerp(a.cy, b.cy, t),
          phoneH: lerp(a.phoneH, b.phoneH, t),
          stageW: a.stageW,
          stageH: a.stageH,
        };
      } else {
        const a = anchorAt(anchors[2]);
        const b = anchorAt(anchors[3]);
        const t = smooth(4.34, 4.66, p);
        anchor = {
          cx: lerp(a.cx, b.cx, t),
          cy: lerp(a.cy, b.cy, t),
          phoneH: lerp(a.phoneH, b.phoneH, t),
          stageW: a.stageW,
          stageH: a.stageH,
        };
      }

      const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const visW = visH * camera.aspect;
      const scale = ((anchor.phoneH / anchor.stageH) * visH) / H;
      const entry = 1 - pres;

      // Rotação suave distinta no wireframing (ligeiramente mais frontal) -> protótipo -> conversa
      const wProto = smooth(3.34, 3.66, p);
      const wTalk = smooth(4.34, 4.66, p);
      const isWireZone = p >= 2.1 ? 1 - wProto : 0;
      const baseRotY = p < 2.1 ? -0.18 : lerp(0.14, lerp(-0.18, 0.12, wTalk), wProto);

      phone.position.x = (anchor.cx / anchor.stageW - 0.5) * visW + entry * visW * 0.06;
      phone.position.y = (0.5 - anchor.cy / anchor.stageH) * visH + Math.sin(now * 0.0011) * 0.05 * pres;
      phone.rotation.y = baseRotY - entry * 0.85 + dragY + hoverX * 0.08 * pres;
      phone.rotation.x = 0.04 + entry * 0.14 + hoverY * 0.04 * pres;
      phone.rotation.z = -0.02 + entry * 0.1;
      phone.scale.setScalar(scale * (0.94 + pres * 0.06));
      shadow.position.x = phone.position.x;
      shadow.position.y = phone.position.y - (H * scale) / 2 - 0.14;
      shadowMat.opacity = 0.08 * pres;
      shadow.scale.set(scale, scale * 0.32, 1);

      // Carcaça transita suavemente de blueprint azulado (wireframe) para titânio escuro (protótipo)
      bodyMat.color.copy(darkBodyColor).lerp(wireBodyColor, isWireZone * 0.72);
      bodyMat.opacity = pres * (1 - isWireZone * 0.12);
      pillMat.opacity = pres;

      taskMat.opacity = (p < 2.1 ? 1 : 0) * pres;
      wireMat.opacity = (p >= 2.1 ? 1 - wProto : 0) * pres;
      protoMat.opacity = (p >= 2.1 ? wProto * (1 - wTalk) : 0) * pres;
      talkMat.opacity = (p >= 2.1 ? wTalk : 0) * pres;

      renderer.render(scene, camera);
      return pres;
    };

    const tick = (now: number) => {
      rafId = null;
      if (disposed || !ready || !filmVisible || document.hidden) return;
      const delta = clamp(now - lastTime, 0, 50);
      lastTime = now;
      const damping = 1 - Math.exp(-delta / 150);
      progress += (target - progress) * damping;
      if (Math.abs(target - progress) < 0.0004) progress = target;
      dragY += (dragTarget - dragY) * 0.08;
      const pres = draw(now);
      const moving = progress !== target || Math.abs(dragTarget - dragY) > 0.001;
      if (moving || pres > 0.02) rafId = requestAnimationFrame(tick);
    };

    function request() {
      readProgress();
      if (Math.abs(target - progress) > 1.1) progress = target - Math.sign(target - progress) * 1.1;
      if (rafId === null && ready && filmVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    window.addEventListener('scroll', request, { passive: true });
    readProgress();
    progress = target;

    cleanups.push(() => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', request);
      document.removeEventListener('visibilitychange', onVisibility);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      document.body.classList.remove('has-3d');
      bodyGeo.dispose();
      screenGeo.dispose();
      pillGeo.dispose();
      shadowGeo.dispose();
      bodyMat.dispose();
      taskMat.dispose();
      wireMat.dispose();
      protoMat.dispose();
      talkMat.dispose();
      pillMat.dispose();
      shadowMat.dispose();
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    });
  }

  return () => {
    disposed = true;
    cleanups.forEach((fn) => fn());
  };
}
