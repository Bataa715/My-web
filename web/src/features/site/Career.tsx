'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Briefcase, GraduationCap, ImagePlus, Loader2, X } from 'lucide-react';
import { useEducation } from '@/features/portfolio/context/EducationContext';
import { useExperience } from '@/features/portfolio/context/ExperienceContext';
import type { Education, Experience } from '@/lib/types';
import type { Expertise, JourneyYear, SiteExtras } from '@/lib/site-extras';
import { cn } from '@/lib/utils';
import { EASE, Reveal, SectionHead } from './motion';
import { duration, fmtMonth } from './data';
import { Photo } from './Hobbies';
import { Editable, useCanEdit } from './Editable';
import { useImageUpload } from './upload';

export type Job = Experience & { start: Date | null; end: Date | null };
export type School = Education & { start: Date | null; end: Date | null };

// ---------------------------------------------------------------- areas of expertise

const DEFAULT_EXPERTISE: Expertise[] = [
  { key: 'audit', title: 'IT аудит', text: 'Мэдээллийн системийн хяналт, эрсдэлийн үнэлгээ, стандартын дагуу дотоод аудит.', tags: ['ITGC', 'Risk', 'COBIT'] },
  { key: 'cyber', title: 'Кибер аюулгүй байдал', text: 'Эмзэг байдлын шинжилгээ, хандалтын хяналт, аюулгүй байдлын бодлого.', tags: ['OWASP', 'IAM', 'SOC'] },
  { key: 'data', title: 'Дата анализ', text: 'Өгөгдлийг цэвэрлэж, шийдвэр гаргалтад туслах тайлан, dashboard бэлтгэх.', tags: ['SQL', 'Power BI', 'Python'] },
  { key: 'code', title: 'Программчлал', text: 'Давтагддаг ажлыг скрипт, автоматжуулалтаар хурдан, алдаагүй болгох.', tags: ['Python', 'Shell', 'TypeScript'] },
  { key: 'fullstack', title: 'Full Stack', text: 'Санаанаас эхлээд ажилладаг вэб апп хүртэл — frontend, backend, өгөгдлийн сан.', tags: ['Next.js', 'React', 'Node.js'] },
];

const TONES: Record<string, string> = { audit: '#f59e0b', cyber: '#22c55e', data: '#3b82f6', code: '#a855f7', fullstack: 'var(--brand)' };

/** Small animated drawings, one per area; they play harder on hover. */
function Illustration({ kind, color }: { kind: string; color: string }) {
  const common = 'h-full w-full overflow-visible';
  if (kind === 'cyber')
    return (
      <svg viewBox="0 0 120 120" className={common} aria-hidden>
        <circle cx="60" cy="60" r="46" fill="none" stroke={color} strokeOpacity=".25" />
        <circle cx="60" cy="60" r="30" fill="none" stroke={color} strokeOpacity=".25" />
        <g className="origin-center [transform-box:fill-box] animate-[spin_4s_linear_infinite] group-hover:[animation-duration:1.4s]">
          <path d="M60 60 L60 14 A46 46 0 0 1 100 37 Z" fill={color} fillOpacity=".25" />
        </g>
        <path d="M60 36 l18 7 v13 c0 12-8 20-18 24 c-10-4-18-12-18-24 v-13z" fill="#0e0e17" stroke={color} strokeWidth="3" />
        <path d="M52 60 l6 6 l11-12" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (kind === 'audit')
    return (
      <svg viewBox="0 0 120 120" className={common} aria-hidden>
        <rect x="26" y="18" width="56" height="74" rx="8" fill="none" stroke={color} strokeWidth="3" />
        {[0, 1, 2].map(i => (
          <g key={i}>
            <rect x="36" y={34 + i * 18} width="8" height="8" rx="2" fill={color} fillOpacity={0.35 + i * 0.2} />
            <rect x="50" y={36 + i * 18} width="22" height="4" rx="2" fill={color} fillOpacity=".35" />
          </g>
        ))}
        <g className="animate-[site-scan_3s_ease-in-out_infinite] group-hover:[animation-duration:1.2s]">
          <circle cx="82" cy="78" r="14" fill="#0e0e17" stroke={color} strokeWidth="4" />
          <path d="M92 88 l12 12" stroke={color} strokeWidth="6" strokeLinecap="round" />
        </g>
      </svg>
    );
  if (kind === 'data')
    return (
      <svg viewBox="0 0 120 120" className={common} aria-hidden>
        <path d="M18 98 H104" stroke={color} strokeOpacity=".4" strokeWidth="2" />
        {[38, 60, 30, 74, 52].map((h, i) => (
          <rect key={i} x={24 + i * 16} y={98 - h} width="10" height={h} rx="3" fill={color} fillOpacity={0.35 + i * 0.12} className="origin-bottom [transform-box:fill-box] animate-[site-bars_2.4s_ease-in-out_infinite] group-hover:[animation-duration:1s]" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
        <path d="M24 64 L42 50 L58 58 L74 30 L96 42" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="120" className="animate-[site-draw_3s_ease-in-out_infinite]" />
      </svg>
    );
  if (kind === 'code')
    return (
      <svg viewBox="0 0 120 120" className={common} aria-hidden>
        <rect x="14" y="22" width="92" height="70" rx="10" fill="none" stroke={color} strokeWidth="3" />
        <circle cx="26" cy="33" r="3" fill={color} />
        <circle cx="36" cy="33" r="3" fill={color} fillOpacity=".6" />
        {[0, 1, 2, 3].map(i => (
          <rect key={i} x={26 + (i % 2) * 10} y={46 + i * 10} height="4" rx="2" fill={color} fillOpacity=".55" width={[46, 34, 50, 24][i]} className="origin-left [transform-box:fill-box] animate-[site-type_2.8s_steps(12)_infinite] group-hover:[animation-duration:1.2s]" style={{ animationDelay: `${i * 0.25}s` }} />
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 120 120" className={common} aria-hidden>
      {[0, 1, 2].map(i => (
        <g key={i} className="animate-[site-float_3s_ease-in-out_infinite] group-hover:[animation-duration:1.4s]" style={{ animationDelay: `${i * 0.3}s` }}>
          <path d={`M60 ${30 + i * 20} L96 ${46 + i * 20} L60 ${62 + i * 20} L24 ${46 + i * 20} Z`} fill={color} fillOpacity={0.2 + i * 0.2} stroke={color} strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

export function ExpertiseSection({ extras, onExtras }: { extras: SiteExtras; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const items = extras.expertise.length ? extras.expertise : DEFAULT_EXPERTISE;
  const saveAt = (i: number, patch: Partial<Expertise>) => onExtras({ expertise: items.map((e, k) => (k === i ? { ...e, ...patch } : e)) });
  return (
    <section id="experience" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
      <SectionHead index="02" label="Мэргэшил" title="Миний" accent="туршлага" sub="Өдөр тутам ажилладаг, суралцаж байгаа чиглэлүүд." />
      <div className="mt-10 grid gap-5 md:grid-cols-6">
        {items.map((e, i) => {
          const color = TONES[e.key] ?? 'var(--brand)';
          return (
            <Reveal key={e.key || i} delay={(i % 3) * 0.08} className={cn(i < 2 ? 'md:col-span-3' : 'md:col-span-2')}>
              <article className="group relative isolate flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-surface/80 p-6 transition duration-500 hover:-translate-y-1 hover:border-[color:var(--c)] md:p-7" style={{ ['--c' as string]: color }}>
                <div aria-hidden className="absolute -right-10 -top-10 -z-10 h-48 w-48 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-60" style={{ background: color }} />
                <div className={cn('mb-6', i < 2 ? 'h-32 w-32' : 'h-24 w-24')}>
                  <Illustration kind={e.key} color={color} />
                </div>
                <Editable as="h3" value={e.title} onSave={v => saveAt(i, { title: v })} className="block text-xl font-bold tracking-tight" />
                <Editable as="p" multiline value={e.text} onSave={v => saveAt(i, { text: v })} className="mt-2 block text-[13.5px] leading-relaxed text-ink/70" />
                {e.tags.length > 0 && (
                  <ul className="mt-auto flex flex-wrap gap-2 pt-5">
                    {e.tags.map(t => (
                      <li key={t} className="rounded-full border border-ink/15 bg-paper/60 px-2.5 py-0.5 text-[11.5px] text-ink/70 transition group-hover:border-[color:var(--c)]">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- education & work switcher

type Item = { id: string; kind: 'job' | 'school'; title: string; org: string; start: Date | null; end: Date | null; current: boolean; score?: string; text?: string; save: (p: { title?: string; org?: string; text?: string }) => unknown };

const AUTO_MS = 6500;

/** Work and school in one place: a list on the left, the chosen one on the right, advancing on its own. */
export function CareerSection({ jobs, schools }: { jobs: Job[]; schools: School[] }) {
  const { updateExperience } = useExperience();
  const { updateEducation } = useEducation();
  const reduce = useReducedMotion();
  const canEdit = useCanEdit();
  const lists: Record<'job' | 'school', Item[]> = {
    job: jobs.map((j, i) => ({ id: j.id ?? `j${i}`, kind: 'job', title: j.title, org: j.company, start: j.start, end: j.end, current: !!j.current, text: j.description, save: p => j.id && updateExperience(j.id, { ...(p.title !== undefined && { title: p.title }), ...(p.org !== undefined && { company: p.org }), ...(p.text !== undefined && { description: p.text }) }) })),
    school: schools.map((s, i) => ({ id: s.id ?? `s${i}`, kind: 'school', title: s.degree, org: s.school, start: s.start, end: s.end, current: !s.end, score: s.score, save: p => s.id && updateEducation(s.id, { ...(p.title !== undefined && { degree: p.title }), ...(p.org !== undefined && { school: p.org }) }) })),
  };
  // until the visitor picks a tab, follow the data: work first once it has loaded
  const [picked, setTab] = useState<'job' | 'school' | null>(null);
  const tab: 'job' | 'school' = picked && lists[picked].length ? picked : jobs.length ? 'job' : 'school';
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const list = lists[tab];
  const item = list[Math.min(idx, list.length - 1)];

  useEffect(() => {
    if (paused || reduce || canEdit || list.length < 2) return;
    const t = window.setTimeout(() => setIdx(i => (i + 1) % list.length), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [idx, paused, reduce, canEdit, list.length, tab]);

  if (!jobs.length && !schools.length) return null;
  const Icon = tab === 'job' ? Briefcase : GraduationCap;

  return (
    <section id="education" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-10 pt-20 sm:px-8 md:pb-14 md:pt-28" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHead index="03" label="Карьер" title="Ажил ба" accent="боловсрол" />
        <div className="relative flex rounded-full border border-ink/15 bg-surface/70 p-1">
          {(['job', 'school'] as const)
            .filter(k => lists[k].length)
            .map(k => (
              <button
                key={k}
                onClick={() => {
                  setTab(k);
                  setIdx(0);
                }}
                className={cn('relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-semibold transition-colors', tab === k ? 'text-white' : 'text-ink/60 hover:text-ink')}
              >
                {tab === k && <motion.span layoutId="career-tab" className="absolute inset-0 -z-10 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                {k === 'job' ? <Briefcase className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
                {k === 'job' ? 'Ажлын туршлага' : 'Боловсрол'}
              </button>
            ))}
        </div>
      </div>

      <div className="mt-10 grid items-start gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
        <ol className="space-y-2">
          {list.map((it, i) => {
            const on = it === item;
            return (
              <li key={it.id}>
                <button onClick={() => setIdx(i)} className={cn('relative w-full overflow-hidden rounded-2xl border px-5 py-4 text-left transition duration-300', on ? 'border-brand/50 bg-brand/10' : 'border-ink/10 bg-surface/50 hover:border-ink/25')}>
                  <p className={cn('text-[14px] font-bold leading-snug', !on && 'text-ink/70')}>{it.title}</p>
                  <p className="mt-0.5 text-[12px] text-ink/50">
                    {it.org} · {it.start?.getFullYear() ?? ''}
                  </p>
                  {on && list.length > 1 && (
                    <motion.span key={`${tab}-${idx}-${paused}`} aria-hidden className="absolute bottom-0 left-0 h-[2px] bg-brand" initial={{ width: '0%' }} animate={{ width: paused || reduce || canEdit ? '0%' : '100%' }} transition={{ duration: AUTO_MS / 1000, ease: 'linear' }} />
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="relative min-h-[230px] overflow-hidden rounded-3xl border border-ink/10 bg-surface/80">
          <AnimatePresence mode="wait">
            {item && (
              <motion.div
                key={`${tab}-${item.id}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40, filter: 'blur(8px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -40, filter: 'blur(8px)' }}
                transition={{ duration: 0.5, ease: EASE }}
                className="relative h-full p-7 md:p-9"
              >
                <span aria-hidden className="pointer-events-none absolute -bottom-4 right-3 text-[6.5rem] font-bold leading-none text-ink/[0.04]">
                  {item.start?.getFullYear() ?? ''}
                </span>
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-linear-to-br from-brand to-[#7c3aed] text-white shadow-lg shadow-brand/25">
                  <Icon className="h-7 w-7" strokeWidth={1.7} />
                </span>
                <Editable as="h3" value={item.title} onSave={v => item.save({ title: v })} className="mt-6 block text-2xl font-bold leading-tight tracking-tight md:text-3xl" />
                <Editable as="p" value={item.org} onSave={v => item.save({ org: v })} className="mt-2 block text-[14px] font-semibold text-brand" />
                <div className="mt-4 flex flex-wrap gap-2 text-[12px]">
                  <Chip>
                    {fmtMonth(item.start)} — {item.current ? (item.kind === 'job' ? 'Одоог хүртэл' : 'Одоо') : fmtMonth(item.end)}
                  </Chip>
                  {item.kind === 'job' && <Chip>{duration(item.start, item.end)}</Chip>}
                  {item.score && <Chip>Голч {item.score}</Chip>}
                </div>
                {item.kind === 'job' && (item.text || canEdit) && (
                  <Editable as="p" multiline value={item.text ?? ''} onSave={v => item.save({ text: v })} placeholder="Юу хийсэн бэ…" className="mt-6 block max-w-2xl whitespace-pre-line text-[14px] leading-relaxed text-ink/75" />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-full border border-ink/15 bg-paper/60 px-3 py-1 text-ink/70">{children}</span>;
}

// ---------------------------------------------------------------- timeline photos

/** Photos under one year of the timeline; the owner adds and removes them in place. */
export function YearPhotos({ year, extras, onExtras }: { year: string; extras: SiteExtras; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const canEdit = useCanEdit();
  const upload = useImageUpload();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const entry: JourneyYear = extras.journey.find(j => j.year === year) ?? { year, photos: [], note: '' };
  const put = (next: JourneyYear) => onExtras({ journey: [...extras.journey.filter(j => j.year !== year), next] });

  const add = async (files: FileList) => {
    setBusy(true);
    try {
      const urls: string[] = [];
      for (const f of [...files].slice(0, 8 - entry.photos.length)) urls.push(await upload(f, `journey-${year}`));
      await put({ ...entry, photos: [...entry.photos, ...urls] });
    } finally {
      setBusy(false);
    }
  };

  if (!entry.photos.length && !entry.note && !canEdit) return null;
  const n = entry.photos.length;

  return (
    <div className="mt-6">
      {(entry.note || canEdit) && <Editable as="p" multiline value={entry.note} onSave={v => put({ ...entry, note: v })} placeholder="Энэ онд юу болсон бэ…" className="mb-4 block whitespace-pre-line text-[13.5px] leading-relaxed text-ink/70" />}
      {n > 0 && (
        <div className={cn('grid gap-3', n === 1 ? 'grid-cols-1' : n === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3')}>
          {entry.photos.map((src, i) => (
            <Reveal key={src} delay={i * 0.05} className={cn('group relative overflow-hidden rounded-[20px] border border-ink/10 bg-surface', n === 1 ? 'aspect-[16/9]' : n >= 3 && i === 0 ? 'aspect-square sm:col-span-2 sm:row-span-2 sm:aspect-auto' : 'aspect-square')}>
              <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`${year} зураг ${i + 1}`}>
                <Photo src={src} alt="" sizes="(min-width: 768px) 360px, 50vw" className="object-cover grayscale-[35%] transition duration-700 group-hover:scale-[1.06] group-hover:grayscale-0" />
              </a>
              {canEdit && (
                <button onClick={() => put({ ...entry, photos: entry.photos.filter(p => p !== src) })} aria-label="Зураг устгах" className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100">
                  <X className="h-4 w-4" />
                </button>
              )}
            </Reveal>
          ))}
        </div>
      )}
      {canEdit && n < 8 && (
        <>
          <button onClick={() => input.current?.click()} disabled={busy} className="mt-3 inline-flex items-center gap-2 rounded-full border border-dashed border-ink/25 px-4 py-2 text-[12px] text-ink/60 transition hover:border-brand hover:text-ink">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {year} онд зураг нэмэх
          </button>
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={e => e.target.files?.length && void add(e.target.files).finally(() => (e.target.value = ''))} />
        </>
      )}
    </div>
  );
}

/** Button over a picture that lets the owner replace it. */
export function ReplaceImage({ folder, onDone, className }: { folder: string; onDone: (url: string) => unknown; className?: string }) {
  const canEdit = useCanEdit();
  const upload = useImageUpload();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  if (!canEdit) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className={cn('inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-[12px] font-semibold text-white backdrop-blur transition hover:bg-black/75', className)}
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Зураг солих
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async e => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          setBusy(true);
          try {
            await onDone(await upload(f, folder));
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}
