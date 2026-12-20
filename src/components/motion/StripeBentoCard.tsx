import { useRef, type ReactNode } from 'react';
import { motion } from 'motion/react';

/* Portado do padrão stripe-bento (reanimate):
   Raio do centro do card até o ponteiro calcula o ponto exato na borda
   para guiar o glow luminoso + spotlight especular + entrada com mola. */

function edgePoint(dirX: number, dirY: number, halfW: number, halfH: number) {
  const tx = dirX > 0 ? halfW / dirX : dirX < 0 ? -halfW / dirX : Infinity;
  const ty = dirY > 0 ? halfH / dirY : dirY < 0 ? -halfH / dirY : Infinity;
  const t = Math.min(tx, ty);
  return Number.isFinite(t) ? { x: dirX * t, y: dirY * t } : null;
}

interface StripeBentoCardProps {
  children: ReactNode;
  className?: string;
  index?: number;
}

export function StripeBentoCard({ children, className = '', index = 0 }: StripeBentoCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const lastMove = useRef(0);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const now = performance.now();
    if (now - lastMove.current < 24) return;
    lastMove.current = now;

    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const dx = localX - rect.width / 2;
    const dy = localY - rect.height / 2;
    const len = Math.hypot(dx, dy);

    el.style.setProperty('--spot-x', `${localX}px`);
    el.style.setProperty('--spot-y', `${localY}px`);

    if (len > 0) {
      const p = edgePoint(dx / len, dy / len, rect.width / 2, rect.height / 2);
      if (p) {
        el.style.setProperty('--edge-x', `${rect.width / 2 + p.x}px`);
        el.style.setProperty('--edge-y', `${rect.height / 2 + p.y}px`);
      }
    }
  };

  return (
    <motion.article
      ref={cardRef}
      className={`project-card bento-glow ${className}`}
      onPointerMove={handlePointerMove}
      initial={{ opacity: 0, y: 34, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        type: 'spring',
        stiffness: 220,
        damping: 26,
        mass: 0.9,
        delay: Math.min(index * 0.07, 0.28),
      }}
    >
      {children}
    </motion.article>
  );
}
