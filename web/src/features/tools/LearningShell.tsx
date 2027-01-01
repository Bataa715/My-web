'use client';

import { type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpenCheck, CandlestickChart, Code2, Languages, ShieldCheck, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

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
  const r = 52;
  const c = 2 * Math.PI * r;
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
      <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="10" />
      <motion.circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - Math.min(1, Math.max(0, value))) }}
        transition={{ duration: reduce ? 0 : 1.2, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

export default function LearningShell<T extends string>({ title, description, progress, stats = [], next, tabs, tab, onTab, tools, children }: Props<T>) {
  const pathname = usePathname() ?? '';
  const course = COURSES.find(c => pathname === c.href || pathname.startsWith(c.href + '/')) ?? COURSES[0];
  const pct = progress && progress.total ? progress.done / progress.total : 0;
  const reduce = useReducedMotion();

  const NextTag = next?.href ? Link : 'button';

  return (
    <div className="classic-ui relative min-h-screen pb-28 text-ink" style={{ ['--course' as string]: course.color }}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(60%_80%_at_15%_0%,color-mix(in_srgb,var(--course)_22%,transparent),transparent_70%)]" />
      <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 sm:pt-8">
        {/* top row: back + course switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard#tools" className="group inline-flex items-center gap-2 text-[12.5px] text-ink/50 transition-colors hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden /> Хэрэгсэл
          </Link>
          <nav aria-label="Сургалтууд" className="flex gap-1 overflow-x-auto rounded-full border border-ink/10 bg-surface/70 p-1 backdrop-blur">
            {COURSES.map(c => {
              const on = c === course;
              return (
                <Link key={c.href} href={c.href} title={c.title} aria-current={on ? 'page' : undefined} className={cn('relative inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-[12px] font-semibold transition-colors', on ? 'text-white' : 'text-ink/55 hover:text-ink')}>
                  {on && <motion.span layoutId="course-pill" className="absolute inset-0 -z-10 rounded-full" style={{ background: c.color }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <CourseIcon icon={c.icon} className="h-4 w-4 text-[14px]" />
                  <span className={cn(!on && 'hidden lg:inline')}>{c.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* hero dashboard */}
        <motion.section initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="relative mt-6 overflow-hidden rounded-[28px] border border-ink/10 bg-surface/80 p-6 backdrop-blur md:p-8">
          <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-30 blur-3xl" style={{ background: course.color }} />
          <div className="relative grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl text-white shadow-lg" style={{ background: course.color, boxShadow: `0 10px 30px -10px ${course.color}` }}>
                  <CourseIcon icon={course.icon} className="h-6 w-6 text-[22px]" />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-ink/45">Сургалт</span>
              </div>
              <h1 className="mt-5 text-[clamp(2rem,4.6vw,3.1rem)] font-bold leading-[1.05] tracking-tight">{title}</h1>
              <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-ink/60">{description}</p>
            </div>
            {progress && (
              <div className="flex items-center gap-5">
                <div className="relative h-32 w-32 shrink-0">
                  <Ring value={pct} color={course.color} />
                  <div className="absolute inset-0 grid place-items-center text-center">
                    <div>
                      <p className="text-3xl font-bold tabular-nums">{Math.round(pct * 100)}%</p>
                      <p className="text-[10.5px] text-ink/50">дууссан</p>
                    </div>
                  </div>
                </div>
                <div className="text-[13px] leading-relaxed text-ink/60">
                  <p className="text-2xl font-bold tabular-nums text-ink">
                    {progress.done}
                    <span className="text-ink/35"> / {progress.total}</span>
                  </p>
                  <p>{progress.label}</p>
                </div>
              </div>
            )}
          </div>

          {(stats.length > 0 || next) && (
            <div className={cn('relative mt-8 grid gap-3', next ? 'lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]' : '')}>
              {stats.length > 0 && (
                <div className={cn('grid gap-3', stats.length >= 4 ? 'grid-cols-2 sm:grid-cols-4' : stats.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
                  {stats.map(s => (
                    <div key={s.label} className="relative overflow-hidden rounded-2xl border border-ink/10 bg-paper/50 p-4">
                      <p className="flex items-center gap-1.5 text-[11px] text-ink/50">
                        <s.icon className="h-3.5 w-3.5" style={{ color: course.color }} aria-hidden /> {s.label}
                      </p>
                      <p className="mt-1.5 truncate text-2xl font-bold tabular-nums">
                        {s.value}
                        {s.unit && <span className="ml-1 text-[12px] font-normal text-ink/45">{s.unit}</span>}
                      </p>
                      {s.bar !== undefined && (
                        <span className="absolute inset-x-0 bottom-0 h-1 bg-ink/5">
                          <span className="block h-full rounded-r-full transition-all duration-700" style={{ width: `${Math.min(1, s.bar) * 100}%`, background: s.bar >= 1 ? '#22c55e' : course.color }} />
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
                  className="group relative flex items-center gap-4 overflow-hidden rounded-2xl p-5 text-left text-white transition hover:brightness-110"
                  style={{ background: `linear-gradient(135deg, ${course.color}, color-mix(in srgb, ${course.color} 45%, #1e1b4b))` }}
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/20">
                    <BookOpenCheck className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">{next.kicker ?? 'Үргэлжлүүлэх'}</span>
                    <span className="mt-0.5 block truncate text-[15px] font-bold">{next.title}</span>
                    {next.detail && <span className="block truncate text-[12px] text-white/70">{next.detail}</span>}
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
                </NextTag>
              )}
            </div>
          )}
        </motion.section>

        {/* tabs */}
        {tabs && tabs.length > 1 && (
          <div className="sticky top-16 z-20 mt-6 flex items-center gap-3 md:top-20">
            <div role="tablist" className="flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-full border border-ink/10 bg-surface/85 p-1 backdrop-blur-md sm:flex-none">
              {tabs.map(t => {
                const on = t.id === tab;
                return (
                  <button key={t.id} role="tab" aria-selected={on} onClick={() => onTab?.(t.id)} className={cn('relative inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors', on ? 'text-white' : 'text-ink/55 hover:text-ink')}>
                    {on && <motion.span layoutId="learn-tab" className="absolute inset-0 -z-10 rounded-full" style={{ background: course.color }} transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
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
          <motion.div key={tab ?? 'one'} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} className="mt-8">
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
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        {sub && <p className="mt-0.5 text-[13px] text-ink/55">{sub}</p>}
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

/** Grid of course sections / lessons as rounded cards. */
export function ModuleGrid({ items, numbered }: { items: LearnModule[]; numbered?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m, i) => {
        const Tag = m.href ? Link : 'button';
        return (
          <motion.li key={m.id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.04, ease: [0.16, 1, 0.3, 1] }}>
            <Tag href={m.href as string} onClick={m.onClick} className="group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-surface/80 p-5 text-left transition duration-300 hover:-translate-y-0.5 hover:border-[color:var(--course)] hover:shadow-[0_18px_40px_-24px_var(--course)]">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--course)_16%,transparent)] text-[color:var(--course)] transition group-hover:scale-105">
                  <m.icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
                {numbered ? <span className="text-[12px] font-semibold tabular-nums text-ink/30">{String(i + 1).padStart(2, '0')}</span> : m.done ? <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">Дууссан</span> : null}
              </div>
              <p className="mt-4 text-[15.5px] font-bold leading-snug">{m.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink/60">{m.text}</p>
              {m.hint && <p className="mt-1 text-[12px] text-ink/40">{m.hint}</p>}
              <div className="mt-auto pt-4">
                {m.progress !== undefined ? (
                  <div className="flex items-center gap-3">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                      <span className="block h-full rounded-full bg-[color:var(--course)] transition-all duration-700" style={{ width: `${Math.min(1, m.progress) * 100}%` }} />
                    </span>
                    {m.meta && <span className="text-[11px] tabular-nums text-ink/50">{m.meta}</span>}
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink/45 transition group-hover:text-[color:var(--course)]">
                    {m.meta ?? 'Нээх'} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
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
