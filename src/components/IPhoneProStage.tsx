import { useEffect, useRef, useState } from 'react';
import { buildIPhoneProRig } from '../lib/iphonePro3d';

/* Palco 3D compacto e reativo do iPhone Pro (Titânio Grafite único).
   Responde instantaneamente à etapa selecionada no Processo (0..5),
   fazendo giro 360° suave ao entrar no Protótipo (etapa 3) e aceitando
   arrastar para girar manualmente em 3D. */

interface IPhoneProStageProps {
  activeStep: number;
}

const STEP_POSES: Array<{ rotY: number; rotX: number; rotZ: number }> = [
  { rotY: -0.22, rotX: 0.05, rotZ: -0.03 }, // 01 A tarefa
  { rotY: 0.2, rotX: 0.04, rotZ: 0.03 },    // 02 Quem usa
  { rotY: -0.16, rotX: 0.07, rotZ: -0.02 }, // 03 O desenho (Wireframe)
  { rotY: 0.18, rotX: 0.04, rotZ: 0.02 },   // 04 O protótipo (após giro 360°)
  { rotY: -0.2, rotX: -0.02, rotZ: -0.02 }, // 05 A conversa
  { rotY: 0.08, rotX: 0.03, rotZ: 0 },      // 06 A entrega
];

const FALLBACK_IMAGES = [
  '/images/gestor-sugestoes.webp',
  '/images/gestor-sugestoes.webp',
  '/images/gestor-planejamentos.webp',
  '/images/gestor-planejamentos.webp',
  '/images/gestor-finalizado.webp',
  '/images/gestor-finalizado.webp',
];

export function IPhoneProStage({ activeStep }: IPhoneProStageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef(activeStep);
  const spinOffsetRef = useRef(0);
  const prevStepRef = useRef(activeStep);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    // Giro 360° estilo Apple ao avançar de Wireframe (2) -> Protótipo (3)
    if (prevStepRef.current === 2 && activeStep === 3) {
      spinOffsetRef.current += Math.PI * 2;
    } else if (prevStepRef.current === 3 && activeStep === 2) {
      spinOffsetRef.current -= Math.PI * 2;
    }
    prevStepRef.current = activeStep;
    stepRef.current = activeStep;
  }, [activeStep]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let disposed = false;
    const cleanups: Array<() => void> = [];

    Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')])
      .then(([THREE, { RoomEnvironment }]) => {
        if (disposed) return;

        let renderer: import('three').WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          });
        } catch {
          return;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        const envRT = pmrem.fromScene(roomEnv, 0.04);
        scene.environment = envRT.texture;
        roomEnv.dispose();
        pmrem.dispose();

        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
        camera.position.set(0, 0, 12.6);

        scene.add(new THREE.AmbientLight(0xffffff, 0.5));
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(5, 7, 9);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x9ef0c8, 0.85);
        rimLight.position.set(-7, 3, -5);
        scene.add(rimLight);

        const sweepLight = new THREE.PointLight(0xffffff, 1.8, 22);
        sweepLight.position.set(3, 2, 6);
        scene.add(sweepLight);

        const manager = new THREE.LoadingManager();
        const loader = new THREE.TextureLoader(manager);
        const rig = buildIPhoneProRig(THREE, loader, [
          '/images/gestor-sugestoes.webp',
          '/images/gestor-planejamentos.webp',
          '/images/gestor-finalizado.webp',
        ]);
        scene.add(rig.shadow);
        scene.add(rig.group);

        manager.onLoad = () => {
          if (!disposed) setWebglReady(true);
        };

        const resize = () => {
          const w = wrap.clientWidth;
          const h = wrap.clientHeight;
          if (!w || !h) return;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(wrap);

        let visible = true;
        const io = new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
        });
        io.observe(wrap);

        // Arrastar para girar manualmente em 3D + paralaxe suave do mouse
        let dragging = false;
        let startX = 0;
        let dragTarget = 0;
        let dragY = 0;
        let hoverX = 0;
        let hoverY = 0;
        let smoothHoverX = 0;
        let smoothHoverY = 0;

        const onDown = (e: PointerEvent) => {
          dragging = true;
          startX = e.clientX;
          wrap.setPointerCapture?.(e.pointerId);
        };
        const onMove = (e: PointerEvent) => {
          const r = wrap.getBoundingClientRect();
          hoverX = ((e.clientX - r.left) / r.width - 0.5) * 2;
          hoverY = ((e.clientY - r.top) / r.height - 0.5) * 2;
          if (dragging) {
            dragTarget = Math.max(-Math.PI * 1.15, Math.min(Math.PI * 1.15, (e.clientX - startX) / 140));
          }
        };
        const onUp = () => {
          dragging = false;
          dragTarget = 0;
        };

        wrap.addEventListener('pointerdown', onDown);
        wrap.addEventListener('pointermove', onMove, { passive: true });
        wrap.addEventListener('pointerup', onUp, { passive: true });
        wrap.addEventListener('pointercancel', onUp, { passive: true });
        wrap.addEventListener('pointerleave', () => {
          hoverX = 0;
          hoverY = 0;
        });

        let curRotY = STEP_POSES[0].rotY;
        let curRotX = STEP_POSES[0].rotX;
        let curRotZ = STEP_POSES[0].rotZ;
        const screenOpacities = rig.screens.map((_, i) => (i === 0 ? 1 : 0));
        let rafId: number | null = null;
        let lastTime = performance.now();

        const tick = (now: number) => {
          rafId = requestAnimationFrame(tick);
          if (!visible || document.hidden) return;

          const dt = Math.min(0.05, (now - lastTime) / 1000);
          lastTime = now;
          const ease = 1 - Math.exp(-dt * 7.5);

          const step = stepRef.current;
          const pose = STEP_POSES[step] || STEP_POSES[0];
          const targetY = pose.rotY + spinOffsetRef.current;

          curRotY += (targetY - curRotY) * ease;
          curRotX += (pose.rotX - curRotX) * ease;
          curRotZ += (pose.rotZ - curRotZ) * ease;
          dragY += (dragTarget - dragY) * (1 - Math.exp(-dt * 9));
          smoothHoverX += (hoverX - smoothHoverX) * (1 - Math.exp(-dt * 6));
          smoothHoverY += (hoverY - smoothHoverY) * (1 - Math.exp(-dt * 6));

          rig.group.rotation.y = curRotY + dragY + smoothHoverX * 0.2;
          rig.group.rotation.x = curRotX + smoothHoverY * 0.1;
          rig.group.rotation.z = curRotZ - smoothHoverX * 0.04;
          rig.group.position.y = Math.sin(now * 0.0014) * 0.08;

          sweepLight.position.set(
            Math.sin(now * 0.001) * 3.5 + smoothHoverX * 2.5,
            2.2 - smoothHoverY * 2,
            6.5
          );

          // Crossfade suave e nítido entre as 6 telas
          rig.screens.forEach((mat, i) => {
            const targetOp = i === step ? 1 : 0;
            screenOpacities[i] += (targetOp - screenOpacities[i]) * (1 - Math.exp(-dt * 12));
            mat.opacity = screenOpacities[i] < 0.005 ? 0 : screenOpacities[i];
          });

          renderer.render(scene, camera);
        };

        rafId = requestAnimationFrame(tick);

        cleanups.push(() => {
          if (rafId !== null) cancelAnimationFrame(rafId);
          ro.disconnect();
          io.disconnect();
          wrap.removeEventListener('pointerdown', onDown);
          wrap.removeEventListener('pointermove', onMove);
          wrap.removeEventListener('pointerup', onUp);
          wrap.removeEventListener('pointercancel', onUp);
          rig.dispose();
          envRT.dispose();
          renderer.dispose();
        });
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div className="iphone-stage-shell" ref={wrapRef}>
      <canvas ref={canvasRef} className="iphone-stage-canvas" aria-hidden="true" />
      {!webglReady && (
        <div className="iphone-stage-fallback" aria-hidden="true">
          <div className="cover-phone is-stage">
            <img src={FALLBACK_IMAGES[activeStep] || FALLBACK_IMAGES[0]} alt="" />
          </div>
        </div>
      )}
      <span className="iphone-stage-hint" aria-hidden="true">
        Arraste para girar em 3D
      </span>
    </div>
  );
}
