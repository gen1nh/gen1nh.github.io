import type { ReactNode } from 'react';
import { motion } from 'motion/react';

/* Entrada com física de mola (liveblocks-comments / framer-motion v12):
   stiffness 240, damping 26, mass 0.9 — suave, orgânica e sem bounce exagerado. */

interface MotionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function MotionReveal({ children, className = '', delay = 0, y = 26 }: MotionRevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        type: 'spring',
        stiffness: 240,
        damping: 26,
        mass: 0.9,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}
