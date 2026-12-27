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

/** Section heading in the portfolio style: "Миний <accent>туршлага</accent>". */
export function SectionHead({ title, accent, sub, center, children }: { title: string; accent?: string; sub?: string; center?: boolean; children?: ReactNode }) {
  return (
    <div className={cn('mb-12 flex flex-col gap-5 md:mb-14', center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between')}>
      <Reveal>
        <h2 className="text-[clamp(1.9rem,4.4vw,3.2rem)] font-bold leading-[1.1] tracking-tight">
          {title} {accent && <span className="text-brand">{accent}</span>}
        </h2>
        {sub && <p className={cn('mt-4 max-w-xl text-[14px] leading-relaxed text-ink/60', center && 'mx-auto')}>{sub}</p>}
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
        'group/spot relative isolate overflow-hidden rounded-3xl border border-ink/10 bg-surface transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-brand/40',
        "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:opacity-0 before:transition-opacity before:duration-500 before:content-[''] before:[background:radial-gradient(420px_circle_at_var(--mx)_var(--my),color-mix(in_srgb,var(--brand)_14%,transparent),transparent_60%)] hover:before:opacity-100",
        className
      )}
    >
      {children}
    </div>
  );
}

/** A border of light that keeps running around its child (conic gradient spin). */
export function ShimmerBorder({ children, className, inner, speed = 2.4 }: { children: ReactNode; className?: string; inner?: string; speed?: number }) {
  return (
    <span className={cn('relative inline-flex overflow-hidden rounded-[12px] p-px', className)}>
      <span
        aria-hidden
        className="site-motion absolute inset-[-1000%] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,#7c6cff_30%,var(--brand)_50%,transparent_70%)]"
        style={{ animation: `spin ${speed}s linear infinite` }}
      />
      <span className={cn('relative inline-flex h-full w-full items-center justify-center rounded-[11px] bg-paper', inner)}>{children}</span>
    </span>
  );
}

/** Rings that keep spreading out from the centre, like a sonar ping. */
export function Ripples({ className, count = 4, color = 'var(--brand)' }: { className?: string; count?: number; color?: string }) {
  return (
    <span aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="site-motion absolute left-1/2 top-1/2 h-40 w-40 rounded-full border"
          style={{ borderColor: `color-mix(in srgb, ${color} 45%, transparent)`, background: `color-mix(in srgb, ${color} 6%, transparent)`, animation: `site-ripple 6s ease-out ${(-6 / count) * i}s infinite` }}
        />
      ))}
    </span>
  );
}

/** A thin connector with a light dot flowing along it. */
export function FlowLine({ vertical, delay = 0, className }: { vertical?: boolean; delay?: number; className?: string }) {
  return (
    <span aria-hidden className={cn('relative block shrink-0 overflow-hidden', vertical ? 'h-3 w-px bg-ink/20' : 'h-px w-4 bg-ink/20', className)}>
      <span
        className={cn('site-motion absolute rounded-full bg-brand shadow-[0_0_6px_var(--brand)]', vertical ? 'left-0 h-1.5 w-px' : 'top-0 h-px w-1.5')}
        style={{ animation: `${vertical ? 'site-flow-y' : 'site-flow-x'} 0.9s linear ${delay}s infinite` }}
      />
    </span>
  );
}
