'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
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

/** One line of a headline that rises out of a mask when it scrolls into view. */
export function MaskLine({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        className={cn('block', className)}
        initial={reduce ? false : { y: '105%', rotate: 2 }}
        whileInView={{ y: '0%', rotate: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Small technical label: "● 02 — Төслүүд". */
export function Eyebrow({ index, children, className }: { index?: string; children?: ReactNode; className?: string }) {
  return (
    <p className={cn('mono flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-ink/50', className)}>
      <span aria-hidden className="relative flex h-2 w-2">
        <span className="site-motion absolute inset-0 animate-ping rounded-full bg-brand/60 [animation-duration:2.4s]" />
        <span className="relative h-2 w-2 rounded-full bg-brand" />
      </span>
      {index && <span className="text-ink/80">{index}</span>}
      {index && children && <span aria-hidden className="h-px w-6 bg-ink/25" />}
      {children}
    </p>
  );
}

/**
 * Section heading of the "Signal" system: a numbered eyebrow, then a large
 * two-tone headline (title in ink, accent in quiet grey) whose lines rise
 * out of a mask, and a hairline that draws across underneath.
 */
export function SectionHead({ title, accent, sub, center, children, index, label }: { title: string; accent?: string; sub?: string; center?: boolean; children?: ReactNode; index?: string; label?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={cn('mb-12 md:mb-16', center && 'text-center')}>
      {(index || label) && (
        <Reveal y={10}>
          <Eyebrow index={index} className={cn(center && 'justify-center')}>
            {label}
          </Eyebrow>
        </Reveal>
      )}
      <div className={cn('mt-6 flex flex-col gap-6', center ? 'items-center' : 'md:flex-row md:items-end md:justify-between')}>
        <div>
          <h2 className="text-[clamp(2.3rem,6vw,4.6rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
            <MaskLine>{title}</MaskLine>
            {accent && (
              <MaskLine delay={0.08} className="text-ink/35">
                {accent}
              </MaskLine>
            )}
          </h2>
          {sub && (
            <Reveal delay={0.15}>
              <p className={cn('mt-6 max-w-xl text-[15px] leading-relaxed text-ink/60', center && 'mx-auto')}>{sub}</p>
            </Reveal>
          )}
        </div>
        {children && <Reveal delay={0.1}>{children}</Reveal>}
      </div>
      <motion.span
        aria-hidden
        className="mt-10 block h-px origin-left bg-linear-to-r from-ink/25 via-ink/10 to-transparent"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
      />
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

/**
 * Magnetic hover: the child drifts a little toward the pointer while it is
 * over it and springs back on leave. Fine pointers only; off for reduced motion.
 */
export function Magnetic({ children, strength = 0.28, className }: { children: ReactNode; strength?: number; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(my, { stiffness: 220, damping: 16, mass: 0.4 });
  if (reduce) return <span className={cn('inline-flex', className)}>{children}</span>;
  return (
    <motion.span
      ref={ref}
      style={{ x, y }}
      className={cn('inline-flex', className)}
      onPointerMove={e => {
        if (e.pointerType !== 'mouse') return;
        const r = ref.current!.getBoundingClientRect();
        mx.set((e.clientX - (r.left + r.width / 2)) * strength);
        my.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/** The mono header row of a Signal card: `[ 01 ] LABEL` on the left, anything on the right. */
export function CardTag({ index, children, aside, className }: { index?: string; children?: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <div className={cn('mono flex items-center justify-between gap-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-ink/45', className)}>
      <span className="flex min-w-0 items-center gap-2.5">
        {index && <span className="shrink-0 text-ink/75">[ {index} ]</span>}
        {children && <span className="truncate">{children}</span>}
      </span>
      {aside}
    </div>
  );
}

/**
 * The Signal card: a hairline panel that rises into view and carries a soft
 * brand spotlight that follows the pointer. Pass `tag`/`index` for the mono
 * header row.
 */
export function SigCard({ children, className, delay = 0, tag, index, aside, tagClassName }: { children: ReactNode; className?: string; delay?: number; tag?: ReactNode; index?: string; aside?: ReactNode; tagClassName?: string }) {
  const reduce = useReducedMotion();
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  const enter = reduce ? {} : { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-12% 0px' }, transition: { duration: 0.9, ease: EASE, delay } };
  return (
    <motion.div onPointerMove={move} {...enter} className={cn('sig-card group relative isolate overflow-hidden rounded-[28px] border border-ink/10 bg-surface/60 p-6 backdrop-blur-[2px] transition-colors duration-500 hover:border-ink/25 md:p-7', className)}>
      {(tag || index) && (
        <CardTag index={index} aside={aside} className={cn('mb-6', tagClassName)}>
          {tag}
        </CardTag>
      )}
      {children}
    </motion.div>
  );
}
