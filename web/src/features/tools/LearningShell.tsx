'use client';

import { type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CandlestickChart, Code2, Languages, ShieldCheck, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LocalTime } from '@/components/motion/LocalTime';

const EASE = [0.16, 1, 0.3, 1] as const;

/** The five courses share this frame, so moving between them feels like one app. */
export const COURSES: { href: string; title: string; icon: LucideIcon | 'ja'; color: string }[] = [
  { href: '/tools/english', title: 'Англи хэл', icon: Languages, color: '#3b82f6' },
  { href: '/tools/japanese', title: 'Япон хэл', icon: 'ja', color: '#ef4444' },
  { href: '/tools/fullstack', title: 'Full Stack', icon: Code2, color: '#a855f7' },
  { href: '/tools/trading', title: 'Трейдинг', icon: CandlestickChart, color: '#f59e0b' },
  { href: '/tools/cyber', title: 'Кибер аюулгүй байдал', icon: ShieldCheck, color: '#22c55e' },
];

export interface LearnStat {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  unit?: string;
  /** 0..1, drawn as a thin bar under the value */
  bar?: number;
}

export interface LearnTab<T extends string = string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

export interface LearnNext {
  kicker?: string;
  title: string;
  detail?: string;
  href?: string;
  onClick?: () => void;
}

interface Props<T extends string> {
  title: string;
  description: string;
  progress?: { done: number; total: number; label: string };
  stats?: LearnStat[];
  next?: LearnNext | null;
  tabs?: LearnTab<T>[];
  tab?: T;
  onTab?: (t: T) => void;
  /** extra controls at the right of the tab bar */
  tools?: ReactNode;
  children: ReactNode;
}

function CourseIcon({ icon, className }: { icon: LucideIcon | 'ja'; className?: string }) {
  if (icon === 'ja') return <span className={cn('font-bold leading-none', className)}>あ</span>;
  const I = icon;
  return <I className={className} strokeWidth={1.8} />;
}

function Ring({ value, color }: { value: number; color: string }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
      <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="3" />
      <circle cx="60" cy="60" r={r - 9} fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="1" strokeDasharray="1 5" />
      <motion.circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - Math.min(1, Math.max(0, value))) }}
        transition={{ duration: reduce ? 0 : 1.4, ease: EASE }}
      />
    </svg>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

/** The mono top line every tool page shares: back link on the left, place and time on the right. */
export function ToolHud({ back, right }: { back: { label: string; href: string }; right?: ReactNode }) {
  return (
    <div className="mono flex flex-wrap items-center justify-between gap-3 border-b border-[color-mix(in_srgb,var(--ink)_10%,transparent)] pb-4 text-[11px] uppercase tracking-[0.2em] text-ink/50">
      <Link href={back.href} className="group inline-flex items-center gap-2.5 transition-colors hover:text-ink">
        <span className="grid h-7 w-7 place-items-center rounded-full border border-[color-mix(in_srgb,var(--ink)_15%,transparent)] transition group-hover:border-[var(--ink)] group-hover:bg-[var(--ink)] group-hover:text-[color:var(--paper)]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        </span>
        {back.label}
      </Link>
      <span className="flex items-center gap-3">
        {right}
        <span aria-hidden className="hidden h-px w-6 bg-ink/25 sm:block" />
        <span className="hidden sm:inline">УБ</span>
        <LocalTime />
      </span>
    </div>
  );
}

/** A giant two-part title that rises out of a mask. */
export function ToolTitle({ title, className }: { title: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <h1 className={cn('font-semibold leading-[0.95] tracking-[-0.05em]', className)}>
      <span className="block overflow-hidden pb-[0.08em]">
        <motion.span className="block leading-[0.98]" initial={reduce ? false : { y: '108%' }} animate={{ y: '0%' }} transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}>
          {title}
          <span className="text-[color:var(--course,var(--brand))]">.</span>
        </motion.span>
      </span>
    </h1>
  );
}

export default function LearningShell<T extends string>({ title, description, progress, stats = [], next, tabs, tab, onTab, tools, children }: Props<T>) {
  const pathname = usePathname() ?? '';
  const ci = Math.max(0, COURSES.findIndex(c => pathname === c.href || pathname.startsWith(c.href + '/')));
  const course = COURSES[ci];
  const pct = progress && progress.total ? progress.done / progress.total : 0;
  const reduce = useReducedMotion();
  const enter = (d: number) => ({ initial: reduce ? false : { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, ease: EASE, delay: d } });

  const NextTag = next?.href ? Link : 'button';

  return (
    <div className="classic-ui relative min-h-screen pb-28 text-ink" style={{ ['--course' as string]: course.color }}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(50%_70%_at_85%_0%,color-mix(in_srgb,var(--course)_16%,transparent),transparent_70%)]" />
      <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 sm:pt-8">
        <ToolHud back={{ label: 'Хэрэгсэл', href: '/dashboard#tools' }} right={<span>Сургалт · {pad(ci + 1)} / {pad(COURSES.length)}</span>} />

        {/* every course, one row: move between them like tabs of one app */}
        <motion.nav {...enter(0.05)} aria-label="Сургалтууд" className="-mx-5 mt-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
          <ul className="flex w-max gap-1.5">
            {COURSES.map((c, i) => {
              const on = i === ci;
              return (
                <li key={c.href}>
                  <Link href={c.href} aria-current={on ? 'page' : undefined} className={cn('mono inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] transition', on ? 'border-[var(--ink)] bg-[var(--ink)] text-[color:var(--paper)]' : 'border-[color-mix(in_srgb,var(--ink)_12%,transparent)] text-ink/55 hover:border-[color-mix(in_srgb,var(--ink)_35%,transparent)] hover:text-ink')}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.color }} />
                    <span className={on ? 'text-paper/50' : 'text-ink/35'}>{pad(i + 1)}</span>
                    {c.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </motion.nav>

        {/* hero */}
        <section className="relative mt-14 grid gap-10 md:mt-20 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="min-w-0">
            <motion.p {...enter(0.1)} className="mono flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-ink/50">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-[color-mix(in_srgb,var(--ink)_15%,transparent)] text-ink" style={{ color: course.color }}>
                <CourseIcon icon={course.icon} className="h-4 w-4 text-[15px]" />
              </span>
              <span className="text-ink/80">[ {pad(ci + 1)} ]</span>
              <span aria-hidden className="h-px w-6 bg-ink/25" />
              Сургалт
            </motion.p>
            <ToolTitle title={title} className="mt-7 text-[clamp(2.6rem,7.2vw,5.8rem)]" />
            <motion.p {...enter(0.35)} className="mt-6 max-w-xl text-[clamp(0.98rem,1.4vw,1.1rem)] leading-relaxed text-ink/60">
              {description}
            </motion.p>
          </div>
          {progress && (
            <motion.div {...enter(0.45)} className="flex items-center gap-6">
              <div className="relative h-36 w-36 shrink-0">
                <Ring value={pct} color={course.color} />
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <p className="text-[2.2rem] font-semibold leading-none tracking-[-0.05em] tabular-nums">
                      {Math.round(pct * 100)}
                      <span className="text-ink/35">%</span>
                    </p>
                    <p className="mono mt-1.5 text-[9.5px] uppercase tracking-[0.2em] text-ink/45">дууссан</p>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-[2rem] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                  {pad(progress.done)}
                  <span className="text-ink/30"> / {pad(progress.total)}</span>
                </p>
                <p className="mono mt-2 text-[10.5px] uppercase tracking-[0.18em] text-ink/50">{progress.label}</p>
              </div>
            </motion.div>
          )}
        </section>

        {(stats.length > 0 || next) && (
          <motion.div {...enter(0.55)} className={cn('mt-12 grid gap-4', next ? 'lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]' : '')}>
            {stats.length > 0 && (
              <div className={cn('grid border-t border-[color-mix(in_srgb,var(--ink)_10%,transparent)]', stats.length >= 4 ? 'grid-cols-2 sm:grid-cols-4' : stats.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
                {stats.map((s, i) => (
                  <div key={s.label} className="group relative border-b border-[color-mix(in_srgb,var(--ink)_10%,transparent)] py-5 pr-3 sm:border-l sm:pl-5 sm:first:border-l-0 sm:first:pl-0">
                    <p className="mono flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ink/45">
                      <span className="text-ink/70">[ {pad(i + 1)} ]</span>
                      <span className="truncate">{s.label}</span>
                    </p>
                    <p className="mt-3 flex items-baseline gap-1.5 truncate text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                      <s.icon className="h-4 w-4 shrink-0 self-center text-ink/30 transition group-hover:text-[color:var(--course)]" aria-hidden />
                      {s.value}
                      {s.unit && <span className="mono text-[11px] font-normal tracking-normal text-ink/45">{s.unit}</span>}
                    </p>
                    {s.bar !== undefined && (
                      <span className="absolute bottom-[-1px] left-0 h-[2px] w-full sm:left-5 sm:w-[calc(100%-1.25rem)] sm:group-first:left-0 sm:group-first:w-full">
                        <span className="block h-full transition-all duration-700" style={{ width: `${Math.min(1, s.bar) * 100}%`, background: s.bar >= 1 ? '#22c55e' : course.color }} />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
            {next && (
              <NextTag
                href={next.href as string}
                onClick={next.onClick}
                className="group relative flex items-center gap-4 overflow-hidden rounded-[24px] bg-[var(--ink)] p-5 text-left text-[color:var(--paper)] transition hover:bg-white"
              >
                <span className="min-w-0 flex-1">
                  <span className="mono block text-[10px] uppercase tracking-[0.22em] text-paper/50">{next.kicker ?? 'Үргэлжлүүлэх'}</span>
                  <span className="mt-1.5 block truncate text-[1.15rem] font-semibold tracking-[-0.02em]">{next.title}</span>
                  {next.detail && <span className="mono mt-1 block truncate text-[11px] text-paper/55">{next.detail}</span>}
                </span>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-white transition-transform duration-500 group-hover:rotate-[-45deg]" style={{ background: course.color }}>
                  <ArrowRight className="h-5 w-5" />
                </span>
              </NextTag>
            )}
          </motion.div>
        )}

        {/* tabs */}
        {tabs && tabs.length > 1 && (
          <div className="sticky top-16 z-20 mt-12 flex items-center gap-3 md:top-20">
            <div role="tablist" className="flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-full border border-[color-mix(in_srgb,var(--ink)_12%,transparent)] bg-paper/80 p-1 backdrop-blur-md [scrollbar-width:none] sm:flex-none [&::-webkit-scrollbar]:hidden">
              {tabs.map((t, i) => {
                const on = t.id === tab;
                return (
                  <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => onTab?.(t.id)} className={cn('relative inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-colors', on ? 'text-[color:var(--paper)]' : 'text-ink/55 hover:text-ink')}>
                    {on && <motion.span layoutId="learn-tab" className="absolute inset-0 -z-10 rounded-full bg-[var(--ink)]" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                    <span className={cn('mono text-[10px]', on ? 'text-paper/50' : 'text-ink/30')}>{pad(i + 1)}</span>
                    <t.icon className="h-4 w-4" aria-hidden />
                    {t.label}
                  </button>
                );
              })}
            </div>
            {tools && <div className="ml-auto flex shrink-0 items-center gap-2">{tools}</div>}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div key={tab ?? 'one'} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }} className="mt-10">
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Section title inside a course page. */
export function LearnHeading({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[color-mix(in_srgb,var(--ink)_10%,transparent)] pb-4">
      <div>
        <h2 className="text-[clamp(1.35rem,2.4vw,1.75rem)] font-semibold leading-tight tracking-[-0.03em]">{title}</h2>
        {sub && <p className="mt-1 text-[13px] text-ink/55">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export interface LearnModule {
  id: string;
  title: string;
  text: string;
  hint?: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
  /** 0..1 */
  progress?: number;
  meta?: string;
  done?: boolean;
}

/** Grid of course sections / lessons as Signal cards. */
export function ModuleGrid({ items, numbered }: { items: LearnModule[]; numbered?: boolean }) {
  const move = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m, i) => {
        const Tag = m.href ? Link : 'button';
        return (
          <motion.li key={m.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6, delay: Math.min(i, 8) * 0.05, ease: EASE }}>
            <Tag href={m.href as string} onClick={m.onClick} onPointerMove={move} className="sig-card group relative isolate flex h-full w-full flex-col overflow-hidden rounded-[24px] border border-[color-mix(in_srgb,var(--ink)_10%,transparent)] bg-surface/60 p-6 text-left transition-colors duration-500 hover:border-ink/25">
              <div className="mono flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.2em] text-ink/40">
                <span className="text-ink/70">[ {pad(i + 1)} ]</span>
                {m.done ? (
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Дууссан
                  </span>
                ) : (
                  !numbered && m.progress !== undefined && m.progress > 0 && <span className="tabular-nums">{Math.round(Math.min(1, m.progress) * 100)}%</span>
                )}
              </div>
              <span className="mt-7 grid h-12 w-12 place-items-center rounded-full border border-[color-mix(in_srgb,var(--ink)_15%,transparent)] text-ink/75 transition duration-500 group-hover:border-[color:var(--course)] group-hover:bg-[color:var(--course)] group-hover:text-white">
                <m.icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <p className="mt-5 text-[1.1rem] font-semibold leading-snug tracking-[-0.02em] transition-transform duration-500 group-hover:translate-x-0.5">{m.title}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink/60">{m.text}</p>
              {m.hint && <p className="mono mt-2 text-[10.5px] uppercase tracking-[0.14em] text-ink/40">{m.hint}</p>}
              <div className="mt-auto pt-6">
                {m.progress !== undefined ? (
                  <div className="flex items-center gap-3">
                    <span className="h-[2px] flex-1 overflow-hidden rounded-full bg-ink/10">
                      <span className="block h-full bg-[color:var(--course)] transition-all duration-700" style={{ width: `${Math.min(1, m.progress) * 100}%` }} />
                    </span>
                    {m.meta && <span className="mono text-[10.5px] tabular-nums text-ink/50">{m.meta}</span>}
                  </div>
                ) : (
                  <span className="mono inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.18em] text-ink/45 transition group-hover:text-ink">
                    {m.meta ?? 'Нээх'}
                    <span aria-hidden className="h-px w-5 bg-current transition-all duration-500 group-hover:w-9" />
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            </Tag>
          </motion.li>
        );
      })}
    </ul>
  );
}
