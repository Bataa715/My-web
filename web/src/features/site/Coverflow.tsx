'use client';

/**
 * A 3D coverflow: the active slide faces you, its neighbours turn away into
 * depth on either side. Drag or swipe, the arrow keys, the side slides and the
 * numbered progress rail all move it; it advances on its own, pausing while
 * hovered, focused, off screen, or while `paused` (e.g. editing).
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion, type PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EASE } from './motion';

const pad = (n: number) => String(n).padStart(2, '0');

export function Coverflow<T>({
  items,
  getKey,
  render,
  caption,
  interval = 6500,
  paused = false,
  className,
  label = 'Слайд',
  slideClassName = 'w-[min(86vw,560px)]',
  stageClassName = 'h-[540px] sm:h-[560px]',
}: {
  items: T[];
  getKey: (item: T) => string;
  render: (item: T, state: { active: boolean; offset: number }) => ReactNode;
  /** text for the rail under the slides (e.g. the active title) */
  caption?: (item: T) => ReactNode;
  interval?: number;
  paused?: boolean;
  className?: string;
  label?: string;
  /** width of one slide */
  slideClassName?: string;
  /** height of the stage */
  stageClassName?: string;
}) {
  const reduce = useReducedMotion();
  const n = items.length;
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [wide, setWide] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { margin: '-20% 0px' });
  const cur = Math.min(active, Math.max(0, n - 1));

  useEffect(() => {
    const q = window.matchMedia('(min-width: 768px)');
    const set = () => setWide(q.matches);
    set();
    q.addEventListener('change', set);
    return () => q.removeEventListener('change', set);
  }, []);

  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n]);
  const running = !reduce && !paused && !hover && !stopped && inView && n > 1;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(cur + 1), interval);
    return () => window.clearTimeout(t);
  }, [running, cur, go, interval]);

  const onPanEnd = (_: unknown, info: PanInfo) => {
    const d = info.offset.x + info.velocity.x * 0.15;
    if (d < -60) go(cur + 1);
    else if (d > 60) go(cur - 1);
  };

  if (!n) return null;
  const spread = wide ? 0.64 : 0.86;

  return (
    <div
      ref={root}
      className={cn('relative', className)}
      onPointerEnter={e => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
    >
      <motion.div
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={e => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'ArrowRight') go(cur + 1);
          if (e.key === 'ArrowLeft') go(cur - 1);
        }}
        onPanEnd={paused ? undefined : onPanEnd}
        className={cn('relative touch-pan-y select-none outline-none [perspective:1800px] focus-visible:ring-2 focus-visible:ring-brand/60', stageClassName)}
      >
        {items.map((it, i) => {
          let o = i - cur;
          // shortest way round, so the ends wrap visually too
          if (n > 2) {
            if (o > n / 2) o -= n;
            if (o < -n / 2) o += n;
          }
          const a = Math.abs(o);
          const hidden = a > 2;
          return (
            <motion.div
              key={getKey(it)}
              aria-hidden={o !== 0}
              inert={o !== 0 ? true : undefined}
              className={cn('absolute left-1/2 top-0 h-full', slideClassName)}
              style={{ zIndex: 10 - a, transformStyle: 'preserve-3d' }}
              initial={false}
              animate={
                reduce
                  ? { x: '-50%', opacity: o === 0 ? 1 : 0 }
                  : {
                      x: `calc(-50% + ${o * spread * 100}%)`,
                      rotateY: Math.max(-1, Math.min(1, o)) * -32,
                      z: -a * 220,
                      scale: 1 - Math.min(a, 2) * 0.08,
                      opacity: hidden ? 0 : 1 - a * 0.18,
                    }
              }
              transition={{ duration: 0.95, ease: EASE }}
              onClick={() => o !== 0 && go(i)}
            >
              <div className={cn('relative h-full', o !== 0 && 'cursor-pointer')}>
                {render(it, { active: o === 0, offset: o })}
                {/* dim the ones turned away */}
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[28px] bg-paper"
                  initial={false}
                  animate={{ opacity: o === 0 ? 0 : Math.min(0.72, 0.38 + a * 0.18) }}
                  transition={{ duration: 0.8, ease: EASE }}
                />
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* rail: counter · caption · segmented progress · controls */}
      <div className="mx-auto mt-10 flex max-w-4xl flex-col gap-5">
        <div className="flex items-end justify-between gap-6">
          <p className="mono flex items-baseline gap-2 text-ink/45">
            <span className="text-[2.2rem] font-medium leading-none tracking-[-0.04em] text-ink">{pad(cur + 1)}</span>
            <span className="text-[12px]">/ {pad(n)}</span>
          </p>
          {caption && (
            <motion.div key={cur} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="hidden min-w-0 flex-1 truncate text-center text-[14px] text-ink/60 sm:block">
              {caption(items[cur])}
            </motion.div>
          )}
          <div className="flex items-center gap-2">
            {n > 1 && !reduce && (
              <button type="button" onClick={() => setStopped(s => !s)} aria-label={stopped ? 'Автоматаар гүйлгэх' : 'Зогсоох'} className="sig-icon h-11 w-11">
                {stopped ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            )}
            <button type="button" onClick={() => go(cur - 1)} aria-label="Өмнөх" className="sig-icon h-11 w-11">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => go(cur + 1)} aria-label="Дараах" className="sig-icon h-11 w-11">
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        {n > 1 && (
          <div className="flex gap-1.5" role="tablist" aria-label={`${label} сонгох`}>
            {items.map((it, i) => (
              <button
                key={getKey(it)}
                type="button"
                role="tab"
                aria-selected={i === cur}
                aria-label={`${i + 1}-р ${label.toLowerCase()}`}
                onClick={() => go(i)}
                className="group relative h-6 flex-1"
              >
                <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-ink/15 transition-colors group-hover:bg-ink/30">
                  {i < cur && <span className="absolute inset-0 bg-ink/50" />}
                  {i === cur && (
                    <span
                      key={`${cur}-${running}`}
                      className="absolute inset-y-0 left-0 bg-brand"
                      style={running ? { width: '0%', animation: `sig-fill ${interval}ms linear forwards` } : { width: '100%' }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
