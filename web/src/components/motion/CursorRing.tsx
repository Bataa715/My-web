'use client';

/**
 * A soft ring that trails the (still visible) system cursor: it swells over
 * links and buttons and reads "Чирэх" over carousels. Mouse only; nothing is
 * mounted for touch or reduced motion. Transforms only, no layout work.
 */

import { useEffect, useRef, useState } from 'react';

export default function CursorRing() {
  const [on, setOn] = useState(false);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const q = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    const set = () => setOn(q.matches);
    set();
    q.addEventListener('change', set);
    return () => q.removeEventListener('change', set);
  }, []);

  useEffect(() => {
    if (!on) return;
    const el = ring.current!;
    let x = -100, y = -100, tx = -100, ty = -100, s = 1, ts = 1, raf = 0, shown = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        x = tx;
        y = ty;
        el.style.opacity = '1';
      }
      const t = e.target as Element | null;
      const drag = t?.closest?.('[aria-roledescription="carousel"]');
      const hot = t?.closest?.('a, button, [role="button"], [role="tab"], input, textarea, [contenteditable="true"]');
      ts = drag && !hot ? 2.6 : hot ? 1.9 : 1;
      el.dataset.mode = drag && !hot ? 'drag' : hot ? 'hot' : '';
      if (label.current) label.current.style.opacity = drag && !hot ? '1' : '0';
    };
    const leave = () => {
      shown = false;
      el.style.opacity = '0';
    };
    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      s += (ts - s) * 0.18;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${s})`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div
      ref={ring}
      aria-hidden
      className="sig-cursor pointer-events-none fixed left-0 top-0 z-[90] grid h-9 w-9 place-items-center rounded-full border border-white/50 opacity-0 mix-blend-difference transition-[opacity,border-color,background-color] duration-300"
    >
      <span ref={label} className="mono text-[5px] uppercase tracking-[0.2em] text-white opacity-0 transition-opacity duration-300">
        Чирэх
      </span>
    </div>
  );
}
