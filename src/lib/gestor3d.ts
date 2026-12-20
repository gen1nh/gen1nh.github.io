/* Celular 3D nas cenas do Gestor: tarefa, protótipo e conversa.
   Three.js só é carregado dinamicamente quando a cena se aproxima.
   Sem WebGL, com movimento reduzido ou se algo falhar, as telas 2D ficam. */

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
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1b1e24,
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
      renderer.dispose();
      return;
    }

    const manager = new THREE.LoadingManager();
    const loader = new THREE.TextureLoader(manager);
    const screenAspect = (W - 0.24) / (H - 0.24);
    const screens = (sources as HTMLImageElement[]).map((img, i) => {
      const tex = loader.load(img.currentSrc || img.src, (t) => {
        const imgAspect = t.image.width / t.image.height;
        if (imgAspect < screenAspect) {
          t.repeat.set(1, imgAspect / screenAspect);
          t.offset.set(0, 1 - t.repeat.y);
        } else {
          t.repeat.set(screenAspect / imgAspect, 1);
          t.offset.set((1 - t.repeat.x) / 2, 0);
        }
        t.needsUpdate = true;
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: i === 0 ? 1 : 0 });
      const geo = new THREE.ShapeGeometry(roundedRect(W - 0.24, H - 0.24, 0.4), 24);
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let j = 0; j < pos.count; j++) {
        uv.setXY(
          j,
          (pos.getX(j) + (W - 0.24) / 2) / (W - 0.24),
          (pos.getY(j) + (H - 0.24) / 2) / (H - 0.24)
        );
      }
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = D / 2 + 0.056 + i * 0.002;
      phone.add(mesh);
      return mat;
    });

    const pillMat = new THREE.MeshBasicMaterial({ color: 0x0c0e12, transparent: true });
    const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.34, 4, 12), pillMat);
    pill.rotation.z = Math.PI / 2;
    pill.position.set(0, H / 2 - 0.3, D / 2 + 0.07);
    phone.add(pill);

    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x171a21, transparent: true, opacity: 0 });
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), shadowMat);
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
      { el: sceneEls[1].querySelector<HTMLElement>('.visual')!, x: 0.74, w: 0.42 },
      { el: sceneEls[4].querySelector<HTMLElement>('.visual')!, x: 0.6, w: 0.44 },
      { el: sceneEls[5].querySelector<HTMLElement>('.visual')!, x: 0.5, w: 0.42 },
    ];

    const anchorAt = (a: (typeof anchors)[number]) => {
      const stageRect = stage.getBoundingClientRect();
      const r = a.el.getBoundingClientRect();
      const mobile = stageRect.width <= 840;
      const reserveBottom = mobile ? (a === anchors[1] ? 100 : 118) : 36;
      const wFrac = mobile && a === anchors[1] ? 0.3 : a.w;
      const phoneH = Math.min(
        r.height * 0.98,
        stageRect.height * 0.84,
        stageRect.height - reserveBottom - 84,
        (r.width * wFrac) / (W / H)
      );
      let cy = Math.min(
        Math.max(r.top - stageRect.top + r.height / 2, 84 + phoneH / 2),
        stageRect.height - reserveBottom - phoneH / 2
      );
      if (mobile) {
        const copy = a.el.closest('[data-scene]')?.querySelector('.copy');
        if (copy) {
          const topLimit = copy.getBoundingClientRect().bottom - stageRect.top + 10;
          cy = Math.max(cy, topLimit + phoneH / 2);
          cy = Math.min(cy, stageRect.height - reserveBottom - phoneH / 2);
        }
      }
      return {
        cx: r.left - stageRect.left + r.width * (mobile && a === anchors[1] ? 0.38 : a.x),
        cy,
        phoneH,
        stageW: stageRect.width,
        stageH: stageRect.height,
      };
    };

    const presence = (p: number) => {
      const task = 1 - smooth(0.34, 0.5, Math.abs(p - 1));
      const protoTalk =
        p < 4 ? 1 - smooth(0.34, 0.5, 4 - p) : p > 5 ? 1 - smooth(0.34, 0.5, p - 5) : 1;
      return Math.max(task, protoTalk);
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
      if (p < 2.5) {
        anchor = anchorAt(anchors[0]);
      } else {
        const a = anchorAt(anchors[1]);
        const b = anchorAt(anchors[2]);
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
      phone.position.x = (anchor.cx / anchor.stageW - 0.5) * visW + entry * visW * 0.06;
      phone.position.y = (0.5 - anchor.cy / anchor.stageH) * visH + Math.sin(now * 0.0011) * 0.05 * pres;
      phone.rotation.y = -0.18 - entry * 0.85 + dragY + hoverX * 0.08 * pres;
      phone.rotation.x = 0.04 + entry * 0.14 + hoverY * 0.04 * pres;
      phone.rotation.z = -0.03 + entry * 0.1;
      phone.scale.setScalar(scale * (0.94 + pres * 0.06));
      shadow.position.x = phone.position.x;
      shadow.position.y = phone.position.y - (H * scale) / 2 - 0.14;
      shadowMat.opacity = 0.08 * pres;
      shadow.scale.set(scale, scale * 0.32, 1);

      const wTalk = smooth(4.34, 4.66, p);
      bodyMat.opacity = pres;
      pillMat.opacity = pres;
      screens[0].opacity = (p < 2.5 ? 1 : 0) * pres;
      screens[1].opacity = (p < 2.5 ? 0 : 1 - wTalk) * pres;
      screens[2].opacity = (p < 2.5 ? 0 : wTalk) * pres;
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
      renderer.dispose();
    });
  }

  return () => {
    disposed = true;
    cleanups.forEach((fn) => fn());
  };
}
