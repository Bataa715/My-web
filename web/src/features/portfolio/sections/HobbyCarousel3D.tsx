'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import type { Hobby } from '@/lib/types';
import { cn } from '@/lib/utils';

const AUTOPLAY_MS = 4800;

/**
 * 3D coverflow for hobbies, built for wide 16:9 pictures (1920×1080).
 *  • The active card faces the viewer; neighbours fold back to the sides.
 *  • Drag / swipe with inertia, arrows, ←/→, dots or a click on a side card.
 *  • Advances by itself every few seconds; pauses on hover, focus, drag and
 *    when the tab is hidden, and never with prefers-reduced-motion.
 * The animation writes transforms directly (no React render per frame).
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
  const stageRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const pos = useRef(0); // current position, in cards (fractional while moving)
  const target = useRef<number | null>(0);
  const velocity = useRef(0); // cards per ms
  const hover = useRef(false);
  const drag = useRef<{ x: number; p: number; t: number; moved: boolean } | null>(null);
  const lastMove = useRef(performance.now());
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cardW, setCardW] = useState(640);

  // Card width follows the stage width (16:9 cards).
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setCardW(Math.round(w < 560 ? w * 0.82 : Math.min(760, Math.max(300, w * 0.62))));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // With 1–2 cards the strip does not loop (a looping pair would jump sides).
  const loops = n > 2;
  const wrap = useCallback((d: number) => {
    if (n <= 2) return d;
    const m = ((d % n) + n) % n;
    return m > n / 2 ? m - n : m;
  }, [n]);

  const paint = useCallback(() => {
    const gap = cardW * 0.56;
    const fadeEnd = Math.min(2, n / 2); // fully hidden before a card wraps around
    cardsRef.current.forEach((el, i) => {
      if (!el) return;
      const d = wrap(i - pos.current);
      const a = Math.abs(d);
      const x = Math.sign(d) * (a <= 1 ? a * gap : gap + (a - 1) * cardW * 0.2);
      const z = -Math.min(a, 2.5) * cardW * 0.34;
      const rot = -Math.max(-1, Math.min(1, d)) * 38;
      // At rest, the front card drops its 3D transform and GPU layer so the photo is drawn
      // at full resolution instead of from a scaled, blurred compositor texture.
      const still = a < 0.002;
      el.style.transform = still ? 'none' : `translate3d(${x}px,0,${z}px) rotateY(${rot}deg)`;
      el.style.willChange = still ? 'auto' : 'transform';
      el.style.opacity = String(a <= 1 ? 1 - a * 0.2 : Math.max(0, 0.8 * (1 - (a - 1) / Math.max(0.01, fadeEnd - 1))));
      el.style.zIndex = String(100 - Math.round(a * 10));
      el.style.filter = a < 0.05 ? 'none' : `brightness(${1 - Math.min(a, 1) * 0.35}) saturate(${1 - Math.min(a, 1) * 0.3})`;
      el.style.visibility = a >= fadeEnd && a > 1 ? 'hidden' : 'visible';
      // Only the front card casts a deep shadow, so nothing is cut off at the stage edges.
      el.style.boxShadow = a < 1 ? `0 30px 60px -28px rgba(0,0,0,${(0.65 * (1 - a)).toFixed(2)})` : 'none';
    });
    const nearest = ((Math.round(pos.current) % n) + n) % n;
    setActive(prev => (prev === nearest ? prev : nearest));
  }, [cardW, n, wrap]);

  // Animation loop
  useEffect(() => {
    if (n === 0) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!drag.current) {
        if (Math.abs(velocity.current) > 0.0004) {
          pos.current += velocity.current * dt;
          velocity.current *= Math.pow(0.92, dt / 16);
          if (Math.abs(velocity.current) <= 0.0004) target.current = Math.round(pos.current);
        } else if (target.current !== null) {
          const diff = target.current - pos.current;
          pos.current += diff * Math.min(1, dt / 140);
          if (Math.abs(diff) < 0.001) {
            pos.current = target.current;
            target.current = null;
          }
        }
        const idle = !reduce && !paused && !hover.current && document.visibilityState === 'visible' && n > 1;
        if (idle && target.current === null && now - lastMove.current > AUTOPLAY_MS) {
          const next = Math.round(pos.current) + 1;
          target.current = loops ? next : next % n;
          lastMove.current = now;
        }
      }
      paint();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n, loops, paint, paused, reduce]);

  const goTo = (p: number) => {
    velocity.current = 0;
    target.current = loops ? p : ((p % n) + n) % n;
    lastMove.current = performance.now();
  };
  const snapBy = (dir: 1 | -1) => goTo(Math.round(target.current ?? pos.current) + dir);
  const goToIndex = (i: number) => goTo(Math.round(pos.current + wrap(i - pos.current)));

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('[data-no-drag]')) return;
    drag.current = { x: e.clientX, p: pos.current, t: performance.now(), moved: false };
    target.current = null;
    velocity.current = 0;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (!drag.current.moved && Math.abs(dx) > 6) {
      drag.current.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (!drag.current.moved) return;
    const now = performance.now();
    const prev = pos.current;
    pos.current = drag.current.p - dx / (cardW * 0.7);
    velocity.current = (pos.current - prev) / Math.max(1, now - drag.current.t);
    drag.current.t = now;
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    lastMove.current = performance.now();
    if (!d?.moved) return;
    if (!loops) {
      // No inertia past the ends of a short strip.
      velocity.current = 0;
      target.current = Math.max(0, Math.min(n - 1, Math.round(pos.current)));
    } else if (Math.abs(velocity.current) < 0.0004) target.current = Math.round(pos.current);
  };

  if (n === 0) return null;
  const current = hobbies[active];
  const cardH = Math.round((cardW * 9) / 16);

  return (
    <div className="relative mt-10 select-none">
      <div
        ref={stageRef}
        className="relative w-full overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-brand"
        style={{
          height: cardH + 80,
          perspective: `${cardW * 2.4}px`,
          // soften the left/right edges where side cards are clipped
          maskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)',
        }}
        onPointerEnter={() => (hover.current = true)}
        onPointerLeave={() => (hover.current = false)}
        onFocus={() => (hover.current = true)}
        onBlur={() => (hover.current = false)}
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
          className="pointer-events-none absolute bottom-6 left-1/2 h-8 -translate-x-1/2 rounded-[50%] bg-ink/15 blur-2xl"
          style={{ width: cardW * 0.9 }}
        />
        <div
          className="absolute left-1/2 top-4 cursor-grab active:cursor-grabbing"
          style={{ width: cardW, height: cardH, marginLeft: -cardW / 2, transformStyle: 'preserve-3d', touchAction: 'pan-y' }}
        >
          {hobbies.map((hobby, i) => (
            <div
              key={hobby.id ?? i}
              ref={el => {
                cardsRef.current[i] = el;
              }}
              className="absolute inset-0 overflow-hidden border border-ink bg-ink"
              onClick={() => {
                if (i !== active) goToIndex(i);
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${n}: ${hobby.title}`}
              aria-hidden={i !== active}
            >
              {hobby.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={hobby.image}
                  alt={hobby.title}
                  draggable={false}
                  className="h-full w-full object-cover"
                  decoding="async"
                  style={{ imageRendering: 'auto' }}
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-paper text-7xl">{hobby.emoji ?? '★'}</div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/25 to-transparent px-4 pb-3 pt-14 sm:px-6 sm:pb-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/70">
                  {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                </p>
                <p className="mt-1 text-base font-semibold uppercase tracking-[0.14em] text-white sm:text-xl">{hobby.title}</p>
              </div>
              {renderActions && i === active && (
                <div data-no-drag className="absolute right-2 top-2">
                  {renderActions(hobby)}
                </div>
              )}
            </div>
          ))}
        </div>

        {n > 1 && (
          <>
            <button
              type="button"
              data-no-drag
              aria-label="Өмнөх"
              onClick={() => snapBy(-1)}
              className="absolute left-[4%] top-[calc(50%-40px)] z-[200] hidden h-11 w-11 items-center justify-center border border-ink bg-paper/90 hover:bg-ink hover:text-paper sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              data-no-drag
              aria-label="Дараах"
              onClick={() => snapBy(1)}
              className="absolute right-[4%] top-[calc(50%-40px)] z-[200] hidden h-11 w-11 items-center justify-center border border-ink bg-paper/90 hover:bg-ink hover:text-paper sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Caption + controls */}
      <div className="mx-auto mt-4 flex max-w-2xl flex-col items-center text-center">
        <p className="font-display text-2xl sm:text-3xl" aria-live="polite">
          {current?.title}
        </p>
        {current?.description && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/65">{current.description}</p>}
        {n > 1 && (
          <div className="mt-5 flex items-center gap-3">
            <button type="button" aria-label="Өмнөх" onClick={() => snapBy(-1)} className="flex h-9 w-9 items-center justify-center border border-ink hover:bg-ink hover:text-paper sm:hidden">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-1.5">
              {hobbies.map((h, i) => (
                <button
                  key={h.id ?? i}
                  type="button"
                  aria-label={`${i + 1}: ${h.title}`}
                  aria-current={i === active}
                  onClick={() => goToIndex(i)}
                  className="flex h-6 items-center"
                >
                  <span className={cn('block h-1 transition-all duration-300', i === active ? 'w-8 bg-brand' : 'w-4 bg-ink/25 hover:bg-ink/50')} />
                </button>
              ))}
            </div>
            {!reduce && (
              <button
                type="button"
                aria-label={paused ? 'Автоматаар гүйлгэх' : 'Зогсоох'}
                onClick={() => setPaused(p => !p)}
                className="flex h-9 w-9 items-center justify-center border border-ink/30 hover:border-ink"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            )}
            <button type="button" aria-label="Дараах" onClick={() => snapBy(1)} className="flex h-9 w-9 items-center justify-center border border-ink hover:bg-ink hover:text-paper sm:hidden">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
