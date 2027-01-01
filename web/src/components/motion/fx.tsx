'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Pill whose accent dot floods the whole button on hover while the label slides
 * out to the right and a second label + arrow slides in from the right.
 */
export function SwapPill({ children, hoverLabel, className }: { children: ReactNode; hoverLabel?: ReactNode; className?: string }) {
  return (
    <span className={cn('fx-swap group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white/20 bg-paper px-6 py-2 text-center text-[13px] font-semibold', className)}>
      <span className="flex items-center justify-center gap-2">
        <span aria-hidden className="h-2 w-2 rounded-full bg-brand transition-all duration-300 group-hover:scale-[100.8]" />
        <span className="inline-block transition-all duration-300 group-hover:translate-x-12 group-hover:opacity-0">{children}</span>
      </span>
      <span aria-hidden className="absolute inset-0 z-10 flex translate-x-12 items-center justify-center gap-2 text-white opacity-0 transition-all duration-300 group-hover:-translate-x-1 group-hover:text-[var(--brand-fg)] group-hover:opacity-100">
        <span>{hoverLabel ?? children}</span>
        <ArrowRight className="h-4 w-4" />
      </span>
    </span>
  );
}

/**
 * Lines of text that get a solid accent "selection" wiped across them on hover:
 * the block sweeps over each line, shrinks back to a block cursor, then clears.
 * `render` draws the visible line (e.g. an animated SplitText); the overlay is plain text.
 */
export function HighlightLines({ lines, render, className, lineClassName }: { lines: string[]; render?: (line: string, i: number) => ReactNode; className?: string; lineClassName?: string }) {
  const [run, setRun] = useState(0);
  const active = run % 2 === 1;
  return (
    <span className={cn('fx-hl block', className)} onPointerEnter={() => setRun(r => (r % 2 === 0 ? r + 1 : r))}>
      {lines.map((line, i) => (
        <span key={`${line}-${i}`} className={cn('relative block w-fit', lineClassName)}>
          {render ? render(line, i) : line}
          {active && (
            <span
              aria-hidden
              className="fx-hl-block"
              style={{ animationDelay: `${i * 110}ms` }}
              onAnimationEnd={i === lines.length - 1 ? () => setRun(r => r + 1) : undefined}
            >
              {line}
            </span>
          )}
        </span>
      ))}
    </span>
  );
}

/** Card wrapper with a blob of light that keeps travelling around its 1px border. */
export function GlowBorder({ children, className, inner }: { children: ReactNode; className?: string; inner?: string }) {
  return (
    <div className={cn('fx-glowborder relative overflow-hidden rounded-3xl p-px', className)}>
      <span aria-hidden className="fx-glowborder-orb" />
      <div className={cn('relative h-full rounded-[calc(1.5rem-1px)] bg-surface', inner)}>{children}</div>
    </div>
  );
}

/**
 * 3D "pin": on hover the card tips backwards (rotateX) and shrinks a little while
 * a label pill rises above it with a thin beam down to the card.
 */
export function PinCard({ children, label, className }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <div className={cn('fx-pin group/pin relative', className)}>
      <div className="fx-pin-card h-full">{children}</div>
      {label && (
        <div aria-hidden className="fx-pin-label pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center">
          <span className="max-w-[85%] truncate rounded-full bg-zinc-950 px-4 py-0.5 text-[11px] text-white/85 ring-1 ring-white/10">{label}</span>
          <span className="fx-pin-beam" />
          <span className="fx-pin-ring" />
        </div>
      )}
    </div>
  );
}

/** Two slow-swaying stage-light cones falling from the top corners. */
export function Spotlights({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-x-0 top-0 -z-10 h-[110svh] overflow-hidden', className)}>
      <span className="fx-spot fx-spot-l" />
      <span className="fx-spot fx-spot-r" />
    </div>
  );
}

/** Words that swap in place with a blur + rise. */
export function BlurCycle({ words, interval = 2400, className }: { words: string[]; interval?: number; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (words.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI(x => (x + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval]);
  const w = words[i % Math.max(1, words.length)] ?? '';
  return (
    <span className={cn('relative inline-block', className)}>
      <span key={w} className="fx-blur-in inline-block whitespace-nowrap">
        {w}
      </span>
    </span>
  );
}

/**
 * Panel with thin lines of light raining down and splashing at the bottom.
 * Inside it the cursor turns into a small name tag that follows the pointer.
 */
export function RainPanel({ children, tag, className }: { children: ReactNode; tag?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const drops = useMemo(
    () =>
      Array.from({ length: 22 }, (_, k) => ({
        left: (k * 37) % 100,
        delay: ((k * 53) % 40) / 10,
        dur: 2.2 + ((k * 29) % 18) / 10,
        h: 40 + ((k * 17) % 60),
      })),
    []
  );
  return (
    <div
      ref={ref}
      className={cn('fx-rain relative overflow-hidden', tag && 'md:cursor-none', className)}
      onPointerMove={e => {
        if (!tag || e.pointerType !== 'mouse') return;
        const r = ref.current!.getBoundingClientRect();
        setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onPointerLeave={() => setPos(null)}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {drops.map((d, k) => (
          <span key={k} className="fx-drop" style={{ left: `${d.left}%`, height: d.h, ['--h' as string]: `${d.h}px`, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }}>
            <span className="fx-splash" style={{ animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }} />
          </span>
        ))}
      </div>
      {children}
      {tag && pos && (
        <span aria-hidden className="pointer-events-none absolute z-30 hidden items-start md:flex" style={{ left: pos.x, top: pos.y }}>
          <svg viewBox="0 0 16 16" className="h-4 w-4 -translate-x-1 -translate-y-1 fill-[#38bdf8]">
            <path d="M1 1l5.5 14 2-6 6-2z" />
          </svg>
          <span className="mt-3 rounded-full bg-[#38bdf8] px-2.5 py-0.5 text-[11px] font-semibold text-[#04121c] shadow-lg">{tag}</span>
        </span>
      )}
    </div>
  );
}
