import { motion, type TargetAndTransition } from 'framer-motion';
import type { ReactNode } from 'react';
import { useSiteConfig } from '@/src/context/SiteConfigContext';

export type RevealVariant = 'up' | 'left' | 'right' | 'scale' | 'blur';

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  y?: number;
  className?: string;
}

function getHiddenState(variant: RevealVariant, y: number): TargetAndTransition {
  switch (variant) {
    case 'left':
      return { opacity: 0, x: -24 };
    case 'right':
      return { opacity: 0, x: 24 };
    case 'scale':
      return { opacity: 0, scale: 0.96 };
    case 'blur':
      return { opacity: 0, y: 12, filter: 'blur(5px)' };
    case 'up':
    default:
      return { opacity: 0, y };
  }
}

const VISIBLE_STATE: TargetAndTransition = {
  opacity: 1,
  x: 0,
  y: 0,
  scale: 1,
  filter: 'blur(0px)',
};

/**
 * High-FPS GPU-accelerated scroll reveal wrapper.
 * Uses viewport={{ once: false, amount: 'some' }} so animations reverse naturally
 * when scrolling back up while staying fast and responsive.
 */
export function Reveal({
  children,
  variant = 'up',
  delay = 0,
  y = 18,
  className = '',
}: RevealProps) {
  const { config } = useSiteConfig();

  if (!config.animations.enabled) {
    return <div className={className}>{children}</div>;
  }

  const speed = Math.min(1.5, Math.max(0.45, config.animations.speedMultiplier || 0.85));

  return (
    <motion.div
      initial={getHiddenState(variant, y)}
      whileInView={VISIBLE_STATE}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.42 * speed,
        delay: Math.min(delay, 0.14) * speed,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
