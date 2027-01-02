'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * 3D tilt on pointer move with a soft glare. Off for touch input and for
 * prefers-reduced-motion. `depth` lifts children marked with
 * `data-depth` (translateZ) for a layered look.
 */
export default function TiltCard({
  children,
  className,
  max = 10,
  glare = true,
  depth = false,
  radius,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
  /** keep children in 3D (translateZ layers); off, rounded clipping stays exact */
  depth?: boolean;
  /** corner radius of the card, so the glare never spills past rounded corners */
  radius?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 180, damping: 18, mass: 0.4 });
  const sy = useSpring(py, { stiffness: 180, damping: 18, mass: 0.4 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const glareX = useTransform(sx, v => `${v * 100}%`);
  const glareY = useTransform(sy, v => `${v * 100}%`);
  const glareBg = useTransform(
    [glareX, glareY] as never,
    ([x, y]: string[]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.22), transparent 55%)`
  );

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <div style={{ perspective: 900 }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={e => {
          if (e.pointerType !== 'mouse') return;
          const r = ref.current!.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        style={{ rotateX, rotateY, borderRadius: radius, transformStyle: depth ? 'preserve-3d' : 'flat' }}
        className={cn('relative h-full w-full will-change-transform')}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-soft-light"
            style={{ background: glareBg, borderRadius: radius }}
          />
        )}
      </motion.div>
    </div>
  );
}
