'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TOOL_GROUPS, TOOLS, type ToolEntry, type ToolGroup } from '@/lib/tools';

const EASE = [0.16, 1, 0.3, 1] as const;
type Filter = 'all' | ToolGroup;

/** Every tool as a bento of glowing cards, with an animated category filter. */
export default function ToolsGrid() {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<Filter>('all');
  const tabs: { id: Filter; title: string; count: number }[] = [
    { id: 'all', title: 'Бүгд', count: TOOLS.length },
    ...TOOL_GROUPS.map(g => ({ id: g.id, title: g.title, count: TOOLS.filter(t => t.group === g.id).length })),
  ];
  const list = filter === 'all' ? TOOLS : TOOLS.filter(t => t.group === filter);
  const groupTitle = (g: ToolGroup) => TOOL_GROUPS.find(x => x.id === g)?.title ?? '';

  return (
    <section id="tools" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 pb-28 sm:px-8">
      <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <motion.div initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }}>
          <h2 className="text-[clamp(2rem,4.4vw,3.2rem)] font-bold leading-tight tracking-tight">
            Миний <span className="text-brand">хэрэгслүүд</span>
          </h2>
          <p className="mt-3 max-w-md text-[13.5px] text-ink/60">Суралцах, бүтээх, өдөр тутмын {TOOLS.length} хэрэгсэл — нэг дор.</p>
        </motion.div>

        <div role="tablist" aria-label="Ангилал" className="flex w-fit flex-wrap gap-1 rounded-full border border-ink/10 bg-surface/70 p-1 backdrop-blur">
          {tabs.map(t => {
            const on = filter === t.id;
            return (
              <button key={t.id} role="tab" aria-selected={on} onClick={() => setFilter(t.id)} className={cn('relative rounded-full px-4 py-2 text-[12px] font-bold transition-colors', on ? 'text-white' : 'text-ink/60 hover:text-ink')}>
                {on && <motion.span layoutId="tools-filter" className="absolute inset-0 rounded-full bg-linear-to-r from-[#7c3aed] to-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">
                  {t.title} <span className={cn('tabular-nums', on ? 'text-white/70' : 'text-ink/35')}>{t.count}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <motion.ul layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((t, i) => (
            <motion.li
              key={t.id}
              layout
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5, ease: EASE, delay: Math.min(i, 8) * 0.04 }}
            >
              <ToolCard tool={t} index={TOOLS.indexOf(t) + 1} group={groupTitle(t.group)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </section>
  );
}

function ToolCard({ tool: t, index, group }: { tool: ToolEntry; index: number; group: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const tags = t.description.split('·').map(s => s.trim()).filter(Boolean);
  return (
    <Link
      ref={ref}
      href={t.href}
      onPointerMove={e => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      }}
      style={{ ['--tc' as string]: t.color }}
      className="group relative isolate flex h-full min-h-[220px] flex-col overflow-hidden rounded-3xl border border-ink/10 bg-surface p-6 transition duration-500 hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--tc)_45%,transparent)]"
    >
      {/* resting glow in the tool's colour + a spotlight that follows the pointer */}
      <span aria-hidden className="absolute -left-16 -top-16 -z-10 h-44 w-44 rounded-full opacity-25 blur-3xl transition-opacity duration-700 group-hover:opacity-50" style={{ background: t.color }} />
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 [background:radial-gradient(380px_circle_at_var(--mx)_var(--my),color-mix(in_srgb,var(--tc)_16%,transparent),transparent_60%)] group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" style={{ background: `linear-gradient(135deg, ${t.color}, color-mix(in srgb, ${t.color} 55%, #000))`, boxShadow: `0 12px 30px -12px ${t.color}` }}>
          <t.icon className="h-7 w-7" strokeWidth={1.7} aria-hidden />
        </span>
        <span className="text-[11px] font-semibold tabular-nums text-ink/30">{String(index).padStart(2, '0')}</span>
      </div>

      <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.24em]" style={{ color: t.color }}>
        {group}
      </p>
      <h3 className="mt-1 text-xl font-bold tracking-tight">{t.title}</h3>

      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
        <ul className="flex flex-wrap gap-1.5">
          {tags.map(tag => (
            <li key={tag} className="rounded-full border border-ink/12 bg-paper/60 px-2.5 py-1 text-[11px] text-ink/65">
              {tag}
            </li>
          ))}
        </ul>
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink/50 transition duration-500 group-hover:border-transparent group-hover:text-white">
          <span aria-hidden className="absolute h-10 w-10 scale-0 rounded-full transition-transform duration-500 group-hover:scale-100" style={{ background: t.color }} />
          <ArrowUpRight className="relative h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
        </span>
      </div>
    </Link>
  );
}
