'use client';

import { useState, type ReactNode } from 'react';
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
