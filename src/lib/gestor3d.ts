/* Cena WebGL de estúdio para o iPhone Pro 3D:
   - IBL de estúdio via RoomEnvironment + PMREMGenerator + ACESFilmicToneMapping
   - Coreografia cinematográfica estilo Apple (entrada 3/4, giro 360° revelando câmeras Pro na transição
     Wireframe -> Protótipo, e resposta física à velocidade de rolagem e ponteiro)
   - Partículas atmosféricas 3D estilo Dogstudio/Peachworlds reagindo à paralaxe e ao scroll */

import { buildIPhoneProRig, PHONE_DIMS } from './iphonePro3d';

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
  const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let started = false;
  const start = () => {
    if (started || disposed) return;
    started = true;
    Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')])
      .then(([THREE, { RoomEnvironment }]) => {
        if (!disposed) init(THREE, RoomEnvironment);
      })
      .catch(() => {
        /* reserva 2D continua */
      });
  };

  // Carrega assim que o usuário começa a rolar ou interagir com a abertura
  const nearScene = () => window.scrollY > window.innerHeight * 0.12;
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

  function init(
    THREE: typeof import('three'),
    RoomEnvironment: typeof import('three/examples/jsm/environments/RoomEnvironment.js').RoomEnvironment
  ) {
    if (!film || !stage || !canvas) return;
    let renderer: import('three').WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();

    // Estúdio IBL real: reflexos fotorealistas no titânio, vidro e lentes Pro
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 12.2);

    // Rig de luzes de estúdio + luz especular que varre o titânio no scroll
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(5, 7, 9);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb9d6e8, 0.95);
    rimLight.position.set(-7, 3, -5);
    scene.add(rimLight);

    const sweepLight = new THREE.PointLight(0xdcebe1, 2.2, 24);
    sweepLight.position.set(3, 2, 6);
    scene.add(sweepLight);

    const sources = [
      document.querySelector<HTMLImageElement>('.task-phone img'),
      document.querySelector<HTMLImageElement>('.proto-phone.main-phone img'),
      document.querySelector<HTMLImageElement>('.talk-screen img'),
    ];
    if (sources.some((img) => !img)) {
      envRT.dispose();
      renderer.dispose();
      return;
    }

    const manager = new THREE.LoadingManager();
    const loader = new THREE.TextureLoader(manager);
    const rig = buildIPhoneProRig(THREE, loader, sources as [HTMLImageElement, HTMLImageElement, HTMLImageElement]);
    scene.add(rig.shadow);
    scene.add(rig.group);

    // Partículas atmosféricas 3D estilo Dogstudio/Peachworlds
    const particleCount = 68;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const s = (i + 1) * 137.508;
      particlePositions[i * 3] = (Math.sin(s) * 0.5) * 18;
      particlePositions[i * 3 + 1] = (Math.cos(s * 1.3) * 0.5) * 11;
      particlePositions[i * 3 + 2] = -2.5 - (i % 5) * 1.1;
      particleSeeds[i] = s;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 64;
    dotCanvas.height = 64;
    const dctx = dotCanvas.getContext('2d')!;
    const dg = dctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    dg.addColorStop(0, 'rgba(40, 122, 85, 0.55)');
    dg.addColorStop(0.5, 'rgba(47, 127, 196, 0.25)');
    dg.addColorStop(1, 'rgba(47, 127, 196, 0)');
    dctx.fillStyle = dg;
    dctx.fillRect(0, 0, 64, 64);
    const particleTex = new THREE.CanvasTexture(dotCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: 0.24,
      map: particleTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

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
    let smoothHoverX = 0;
    let smoothHoverY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest('a,button')) return;
      dragging = true;
      startX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      hoverX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      hoverY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (dragging) dragTarget = clamp((e.clientX - startX) / 210, -1.35, 1.35);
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
    let scrollVelocity = 0;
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
        (r.width * wFrac) / (PHONE_DIMS.W / PHONE_DIMS.H)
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

    const presence = (p: number) => {
      const task = 1 - smooth(0.34, 0.5, Math.abs(p - 1));
      const wireProtoTalk =
        p < 3 ? 1 - smooth(0.34, 0.5, 3 - p) : p > 5 ? 1 - smooth(0.34, 0.5, p - 5) : 1;
      return Math.max(task, wireProtoTalk);
    };

    const draw = (now: number) => {
      const p = progress;
      const pres = presence(p);

      // Partículas 3D reagem suavemente à paralaxe e ao scroll em todas as cenas
      particles.rotation.y = smoothHoverX * 0.08 + p * 0.14;
      particles.rotation.x = smoothHoverY * 0.05;
      particles.position.y = Math.sin(now * 0.0004) * 0.25 - scrollVelocity * 0.6;
      particleMat.opacity = p > 5.4 ? 0.35 : 0.48;

      rig.group.visible = pres > 0.01;
      rig.shadow.visible = pres > 0.01;
      if (!rig.group.visible) {
        renderer.render(scene, camera);
        return pres;
      }

      let anchor;
      if (p < 2.1) {
        anchor = anchorAt(anchors[0]);
      } else if (p < 4) {
        const a = anchorAt(anchors[1]);
        const b = anchorAt(anchors[2]);
        const t = easeInOutCubic(clamp((p - 3.25) / 0.5));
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
        const t = easeInOutCubic(clamp((p - 4.25) / 0.5));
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
      const scale = ((anchor.phoneH / anchor.stageH) * visH) / PHONE_DIMS.H;
      const entry = 1 - pres;

      // Coreografia Apple: giro 360° dramático entre Wireframe (3) -> Protótipo (4) revelando o chassi Pro e câmeras
      const spinT = easeInOutCubic(clamp((p - 3.18) / 0.64));
      const wProto = smooth(3.36, 3.64, p);
      const wTalk = smooth(4.32, 4.68, p);
      const isWireZone = p >= 2.1 ? 1 - wProto : 0;

      const baseRotY =
        p < 2.1
          ? -0.26
          : lerp(0.22, lerp(-0.24, 0.2, wTalk), wProto) + spinT * Math.PI * 2;
      const baseRotX =
        p < 2.1
          ? 0.06
          : lerp(0.08, lerp(0.04, -0.03, wTalk), wProto) + Math.sin(spinT * Math.PI) * 0.16;
      const baseRotZ =
        p < 2.1
          ? -0.04
          : lerp(-0.04, lerp(0.03, -0.03, wTalk), wProto);

      const velTilt = clamp(scrollVelocity * 1.4, -0.22, 0.22);

      rig.group.position.x = (anchor.cx / anchor.stageW - 0.5) * visW + entry * visW * 0.07;
      rig.group.position.y =
        (0.5 - anchor.cy / anchor.stageH) * visH + Math.sin(now * 0.0013) * 0.075 * pres;
      rig.group.position.z = Math.sin(spinT * Math.PI) * 0.65;

      rig.group.rotation.y = baseRotY - entry * 0.95 + dragY + smoothHoverX * 0.16 * pres;
      rig.group.rotation.x = baseRotX + entry * 0.16 + smoothHoverY * 0.09 * pres + velTilt;
      rig.group.rotation.z = baseRotZ + entry * 0.12 - smoothHoverX * 0.04 * pres;
      rig.group.scale.setScalar(scale * (0.93 + pres * 0.07));

      // Luz especular acompanha o scroll e o ponteiro varrendo o titânio
      sweepLight.position.set(
        rig.group.position.x + Math.sin(p * 1.8 + now * 0.0008) * 3.8 + smoothHoverX * 2.5,
        rig.group.position.y + 2.2 - smoothHoverY * 2,
        6.5
      );

      rig.shadow.position.x = rig.group.position.x;
      rig.shadow.position.y = rig.group.position.y - (PHONE_DIMS.H * scale) / 2 - 0.18;
      rig.shadowMat.opacity = 0.42 * pres;
      rig.shadow.scale.set(scale * 0.95, scale * 0.34, 1);

      rig.setOpacity(pres, isWireZone);

      rig.screens.task.opacity = (p < 2.1 ? 1 : 0) * pres;
      rig.screens.wire.opacity = (p >= 2.1 ? 1 - wProto : 0) * pres;
      rig.screens.proto.opacity = (p >= 2.1 ? wProto * (1 - wTalk) : 0) * pres;
      rig.screens.talk.opacity = (p >= 2.1 ? wTalk : 0) * pres;

      renderer.render(scene, camera);
      return pres;
    };

    const tick = (now: number) => {
      rafId = null;
      if (disposed || !ready || !filmVisible || document.hidden) return;
      const delta = clamp(now - lastTime, 0, 50);
      lastTime = now;
      const damping = 1 - Math.exp(-delta / 135);
      const prev = progress;
      progress += (target - progress) * damping;
      if (Math.abs(target - progress) < 0.0003) progress = target;

      const rawVel = (progress - prev) * (16 / Math.max(delta, 4));
      scrollVelocity += (rawVel - scrollVelocity) * 0.16;

      dragY += (dragTarget - dragY) * 0.09;
      smoothHoverX += (hoverX - smoothHoverX) * 0.08;
      smoothHoverY += (hoverY - smoothHoverY) * 0.08;

      const pres = draw(now);
      const moving =
        progress !== target ||
        Math.abs(dragTarget - dragY) > 0.001 ||
        Math.abs(hoverX - smoothHoverX) > 0.002 ||
        Math.abs(scrollVelocity) > 0.001;
      if (moving || pres > 0.02 || filmVisible) {
        rafId = requestAnimationFrame(tick);
      }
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
      rig.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      particleTex.dispose();
      envRT.dispose();
      renderer.dispose();
    });
  }

  return () => {
    disposed = true;
    cleanups.forEach((fn) => fn());
  };
}
