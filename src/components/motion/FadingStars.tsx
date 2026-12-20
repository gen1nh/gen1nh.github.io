import { useEffect, useRef } from 'react';

/* Inspirado em reactbits-fading-stars (reanimate):
   Partículas de luz sutis com fade orgânico para seções escuras (Entrega, Pincel Guia, Contato).
   Pausa automaticamente fora da viewport ou quando prefers-reduced-motion está ativo. */

interface FadingStarsProps {
  density?: number;
  className?: string;
}

export function FadingStars({ density = 42, className = '' }: FadingStarsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let visible = false;
    let rafId: number | null = null;
    let width = 0;
    let height = 0;

    const stars = Array.from({ length: density }, (_, i) => {
      // Distribuição determinística agradável
      const seed = (i + 1) * 137.508;
      return {
        x: (Math.sin(seed) * 0.5 + 0.5),
        y: (Math.cos(seed * 1.3) * 0.5 + 0.5),
        r: 0.9 + (i % 4) * 0.45,
        speed: 0.00055 + (i % 7) * 0.00018,
        phase: (i * 0.9) % (Math.PI * 2),
        driftX: ((i % 3) - 1) * 0.008,
        driftY: -0.012 - (i % 4) * 0.004,
        hue: i % 3 === 0 ? '185, 214, 232' : i % 3 === 1 ? '191, 216, 198' : '255, 255, 255',
      };
    });

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const render = (now: number) => {
      rafId = null;
      if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        const pulse = 0.5 + 0.5 * Math.sin(now * s.speed + s.phase);
        const alpha = 0.08 + pulse * 0.48;
        const px = ((s.x * width + now * s.driftX) % width + width) % width;
        const py = ((s.y * height + now * s.driftY) % height + height) % height;

        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.hue}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    const start = () => {
      if (rafId === null && visible && !document.hidden) {
        rafId = requestAnimationFrame(render);
      }
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);

    const onVis = () => {
      if (!document.hidden && visible) start();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [density]);

  return <canvas ref={canvasRef} className={`fading-stars ${className}`} aria-hidden="true" />;
}
