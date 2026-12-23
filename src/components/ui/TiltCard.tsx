import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glowTone?: 'dark' | 'light';
}

/**
 * Soft GPU-accelerated 3D cursor tilt + subtle specular sheen on hover.
 * Automatically avoids overhead on touch/coarse-pointer devices.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 3.5,
  glowTone = 'dark',
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);

  const smoothX = useSpring(rotateX, { stiffness: 220, damping: 24, mass: 0.6 });
  const smoothY = useSpring(rotateY, { stiffness: 220, damping: 24, mass: 0.6 });

  const sheenBg = useMotionTemplate`radial-gradient(360px circle at ${pointerX}% ${pointerY}%, ${
    glowTone === 'dark' ? 'rgba(249, 115, 22, 0.14)' : 'rgba(234, 88, 12, 0.08)'
  }, transparent 68%)`;

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rotateY.set((px - 0.5) * maxTilt * 2);
    rotateX.set((0.5 - py) * maxTilt * 2);
    pointerX.set(px * 100);
    pointerY.set(py * 100);
  };

  const handleEnter = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;
    setHovered(true);
  };

  const handleLeave = () => {
    setHovered(false);
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={{
        rotateX: smoothX,
        rotateY: smoothY,
        transformPerspective: 950,
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
      className={`relative h-full ${className}`}
    >
      {children}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        style={{ background: sheenBg }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-20"
      />
    </motion.div>
  );
}
