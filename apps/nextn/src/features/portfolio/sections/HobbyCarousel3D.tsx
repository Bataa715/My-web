'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import type { Hobby } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * 3D ring carousel for hobbies.
 *  • Cards sit on a cylinder and the ring turns slowly by itself.
 *  • Drag / swipe to spin (with inertia), arrows or ←/→ snap to the next card.
 *  • Pauses on hover, focus, drag and when the tab is hidden; honours
 *    prefers-reduced-motion (no auto-spin).
 * The animation writes the transform directly (no React re-render per frame).
 */
export default function HobbyCarousel3D({
  hobbies,
  renderActions,
}: {
  hobbies: Hobby[];
  /** Edit-mode buttons for a card (optional) */
  renderActions?: (hobby: Hobby) => ReactNode;
}) {
  const reduce = useReducedMotion();
  const n = hobbies.length;
  const step = 360 / Math.max(n, 1);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const angle = useRef(0); // current rotation (deg)
  const target = useRef<number | null>(null); // snap target
  const velocity = useRef(0);
  const hover = useRef(false);
  const drag = useRef<{ x: number; a: number; t: number } | null>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cardW, setCardW] = useState(240);

  // Card size follows the viewport.
  useEffect(() => {
    const onResize = () => setCardW(window.innerWidth < 640 ? 170 : window.innerWidth < 1024 ? 210 : 240);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const radius = n < 3 ? cardW * 0.9 : Math.round(cardW / 2 / Math.tan(Math.PI / n)) + 110;

  const paint = useCallback(() => {
    const ring = ringRef.current;
    if (!ring) return;
    ring.style.transform = `translateZ(${-radius}px) rotateX(-7deg) rotateY(${angle.current}deg)`;
    // Fade and dim cards as they turn away from the viewer.
    let best = 0;
    let bestCos = -2;
    cardsRef.current.forEach((el, i) => {
      if (!el) return;
      const rel = (((angle.current - i * step) % 360) + 360) % 360;
      const c = Math.cos((rel * Math.PI) / 180);
      el.style.opacity = String(c > 0 ? 0.35 + 0.65 * c : 0.12 + 0.23 * (1 + c));
      el.style.zIndex = String(Math.round((c + 1) * 50));
      el.style.filter = c > 0.92 ? 'none' : `grayscale(${Math.round((1 - c) * 45)}%) brightness(${0.75 + c * 0.25})`;
      el.style.pointerEvents = c > 0.5 ? 'auto' : 'none';
      if (c > bestCos) {
        bestCos = c;
        best = i;
      }
    });
    setActive(a => (a === best ? a : best));
  }, [radius, step]);

  // Animation loop
  useEffect(() => {
    if (n === 0) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!drag.current) {
        if (target.current !== null) {
          const diff = target.current - angle.current;
          angle.current += diff * Math.min(1, dt / 160);
          if (Math.abs(diff) < 0.05) {
            angle.current = target.current;
            target.current = null;
          }
        } else if (Math.abs(velocity.current) > 0.002) {
          angle.current += velocity.current * dt;
          velocity.current *= Math.pow(0.94, dt / 16);
        } else if (!reduce && !paused && !hover.current && document.visibilityState === 'visible' && n > 1) {
          angle.current -= 0.006 * dt; // ~6°/s
        }
      }
      paint();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n, paint, paused, reduce]);

  const snapBy = (dir: 1 | -1) => {
    velocity.current = 0;
    const base = target.current ?? angle.current;
    target.current = Math.round(base / step) * step + dir * step;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, a: angle.current, t: performance.now() };
    target.current = null;
    velocity.current = 0;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const now = performance.now();
    const prev = angle.current;
    angle.current = drag.current.a + dx * 0.35;
    velocity.current = (angle.current - prev) / Math.max(1, now - drag.current.t);
    drag.current.t = now;
  };
  const onPointerUp = () => {
    drag.current = null;
    // Let inertia run, then settle on the nearest card.
    window.setTimeout(() => {
      if (!drag.current && Math.abs(velocity.current) < 0.05) {
        velocity.current = 0;
        target.current = Math.round(angle.current / step) * step;
      }
    }, 450);
  };

  if (n === 0) return null;
  const current = hobbies[active];

  return (
    <div className="relative mx-auto mt-8 max-w-4xl select-none">
      <div
        className="relative mx-auto overflow-hidden"
        style={{ height: cardW * 1.45 + 60, perspective: '1800px' }}
        onPointerEnter={() => (hover.current = true)}
        onPointerLeave={() => (hover.current = false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') snapBy(1);
          if (e.key === 'ArrowLeft') snapBy(-1);
        }}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Сонирхол"
      >
        {/* floor shadow */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-4 left-1/2 h-10 w-[70%] -translate-x-1/2 rounded-[50%] bg-[#111]/15 blur-2xl"
        />
        <div
          ref={ringRef}
          className="absolute left-1/2 top-6 cursor-grab active:cursor-grabbing"
          style={{ width: cardW, height: cardW * 1.3, marginLeft: -cardW / 2, transformStyle: 'preserve-3d', touchAction: 'pan-y' }}
        >
          {hobbies.map((hobby, i) => (
            <div
              key={hobby.id ?? i}
              ref={el => {
                cardsRef.current[i] = el;
              }}
              className="absolute inset-0 overflow-hidden border border-[#111] bg-[#111] shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)]"
              style={{
                transform: `rotateY(${i * -step}deg) translateZ(${radius}px)`,
              }}
              aria-hidden={i !== active}
            >
              {hobby.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={hobby.image} alt={hobby.title} draggable={false} className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#f3f1ee] text-6xl">{hobby.emoji ?? '★'}</div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/30 to-transparent px-3 pb-3 pt-10">
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-white">{hobby.title}</p>
              </div>
              {renderActions && <div className="absolute right-2 top-2">{renderActions(hobby)}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Caption + controls */}
      <div className="mx-auto mt-2 flex max-w-xl flex-col items-center text-center">
        <p className="text-2xl" aria-live="polite">
          {current?.title}
        </p>
        {current?.description && <p className="mt-2 line-clamp-3 text-sm text-[#111]/65">{current.description}</p>}
        {n > 1 && (
          <div className="mt-5 flex items-center gap-2">
            <button type="button" aria-label="Өмнөх" onClick={() => snapBy(-1)} className="flex h-9 w-9 items-center justify-center border border-[#111] bg-[#f3f1ee] hover:bg-[#111] hover:text-white">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {!reduce && (
              <button
                type="button"
                aria-label={paused ? 'Эргүүлэх' : 'Зогсоох'}
                onClick={() => setPaused(p => !p)}
                className="flex h-9 w-9 items-center justify-center border border-[#111]/30 hover:border-[#111]"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            )}
            <button type="button" aria-label="Дараах" onClick={() => snapBy(1)} className="flex h-9 w-9 items-center justify-center border border-[#111] bg-[#f3f1ee] hover:bg-[#111] hover:text-white">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="mt-3 flex gap-1.5">
          {hobbies.map((h, i) => (
            <span key={h.id ?? i} className={cn('h-1 w-5 transition-colors', i === active ? 'bg-[#c41212]' : 'bg-[#111]/20')} />
          ))}
        </div>
      </div>
    </div>
  );
}
