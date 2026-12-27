'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts its children in once they scroll into view. */
export function Reveal({ children, delay = 0, y = 28, className, as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' | 'section' }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  if (reduce) return <Tag className={className}>{children}</Tag>;
  return (
    <Tag className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 0.9, ease: EASE, delay }}>
      {children}
    </Tag>
  );
}

/** Splits a line into words that rise from a mask one after another. */
export function SplitText({ text, className, delay = 0, stagger = 0.06 }: { text: string; className?: string; delay?: number; stagger?: number }) {
  const reduce = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={cn('inline-block', className)} aria-label={text}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '110%' }}
            animate={{ y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
            {i < words.length - 1 ? '\u00a0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Counts up to `value` the first time it is seen. */
export function CountUp({ value, suffix = '', decimals = 0 }: { value: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '-10% 0px' });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (reduce) {
      setN(value);
      return;
    }
    const c = animate(0, value, { duration: 1.6, ease: EASE, onUpdate: setN });
    return () => c.stop();
  }, [seen, value, reduce]);
  return (
    <span ref={ref} className="tabular-nums">
      {n.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/** Endless horizontal strip; pauses on hover. */
export function Marquee({ children, speed = 40, reverse = false, className }: { children: ReactNode; speed?: number; reverse?: boolean; className?: string }) {
  return (
    <div className={cn('group relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]', className)}>
      {[0, 1].map(k => (
        <div
          key={k}
          aria-hidden={k === 1}
          className="flex shrink-0 items-center gap-3 pr-3 motion-safe:animate-[site-marquee_var(--dur)_linear_infinite] group-hover:[animation-play-state:paused]"
          style={{ ['--dur' as string]: `${speed}s`, animationDirection: reverse ? 'reverse' : 'normal' }}
        >
          {children}
        </div>
      ))}
    </div>
  );
}

/** Cycles through words with a vertical slide. */
export function WordCycle({ words, interval = 2200, className }: { words: string[]; interval?: number; className?: string }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || words.length < 2) return;
    const t = setInterval(() => setI(x => (x + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval, reduce]);
  return (
    <span className={cn('relative inline-grid overflow-hidden align-bottom', className)}>
      {words.map((w, k) => (
        <motion.span
          key={w}
          className="col-start-1 row-start-1 whitespace-nowrap"
          initial={false}
          animate={{ y: k === i ? '0%' : k === (i - 1 + words.length) % words.length ? '-110%' : '110%', opacity: k === i ? 1 : 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          aria-hidden={k !== i}
        >
          {w}
        </motion.span>
      ))}
    </span>
  );
}

/** Numbered section heading: "02 — Туршлага". */
export function SectionHead({ index, kicker, title, children }: { index: string; kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-12 flex flex-col gap-4 md:mb-16 md:flex-row md:items-end md:justify-between">
      <Reveal>
        <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">
          <span className="tabular-nums">{index}</span>
          <span className="h-px w-10 bg-brand/60" />
          {kicker}
        </p>
        <h2 className="mt-4 text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[0.95] tracking-tight" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
          {title}
        </h2>
      </Reveal>
      {children && <Reveal delay={0.1}>{children}</Reveal>}
    </div>
  );
}

/** A card whose border lights up under the pointer. */
export function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={e => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      }}
      className={cn(
        'group/spot relative isolate overflow-hidden border border-ink/12 bg-surface transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-ink/40',
        "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:opacity-0 before:transition-opacity before:duration-500 before:content-[''] before:[background:radial-gradient(420px_circle_at_var(--mx)_var(--my),color-mix(in_srgb,var(--brand)_14%,transparent),transparent_60%)] hover:before:opacity-100",
        className
      )}
    >
      {children}
    </div>
  );
}
