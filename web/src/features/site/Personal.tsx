'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { AlarmClock, BellRing, CheckCircle2, Circle, PencilLine } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { useHobbies } from '@/features/portfolio/context/HobbyContext';
import type { Hobby } from '@/lib/types';
import { SITE_NAME } from '@/lib/brand';
import { cn } from '@/lib/utils';
import { Reveal } from './motion';
import { useExtras, useProfile } from './data';
import { Photo } from './Hobbies';
import { PageGrid, SiteData, SiteFooter, TopGlow } from './shared';
import { RainPanel, Spotlights } from '@/components/motion/fx';

const ExtrasEditor = dynamic(() => import('./ExtrasEditor'), { ssr: false });
const PortfolioHero = dynamic(() => import('@/features/home/PortfolioHero'), { loading: () => <div className="min-h-[88svh] w-full" /> });
const About = dynamic(() => import('@/features/portfolio/sections/About'), { loading: () => <div className="min-h-[400px] w-full" /> });

const TAG_COLORS = ['#3b82f6', '#a855f7', '#ef4444', '#22c55e', '#eab308', '#06b6d4', '#f97316', '#ec4899'];

/** "Хувийн амьдрал": the person behind the portfolio. */
export default function Personal() {
  return (
    <SiteData>
      <PersonalInner />
    </SiteData>
  );
}

function PersonalInner() {
  const { user } = useSupabase();
  const { profile } = useProfile();
  const { extras, save } = useExtras();
  const { hobbies } = useHobbies();
  const [editing, setEditing] = useState(false);
  const owner = !!user;

  return (
    <div className="relative isolate overflow-x-clip">
      <PageGrid />
      <TopGlow />
      <Spotlights />

      {/* intro + about me (the former «Миний тухай» page) */}
      <section id="hero" className="relative">
        <PortfolioHero />
      </section>
      <About />

      <Widgets extras={extras} hobbies={hobbies} owner={owner} onEdit={() => setEditing(true)} />

      {/* thanks */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <Reveal>
          <RainPanel tag={(profile.name || SITE_NAME).trim()} className="flex min-h-[420px] items-center justify-center rounded-3xl border border-ink/10 bg-linear-to-b from-surface/40 to-surface px-6 text-center">
          <p className="text-[clamp(1.8rem,5vw,3.6rem)] font-bold leading-tight tracking-tight">
            Дараа дахин
            <br />
            <span className="bg-linear-to-r from-[#a855f7] via-[#c026d3] to-brand bg-clip-text text-transparent">уулзъя</span>
            <span className="text-brand">.</span>
          </p>
          </RainPanel>
        </Reveal>
      </section>

      <SiteFooter profile={profile} />

      {owner && (
        <>
          <button onClick={() => setEditing(true)} className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[12px] font-bold text-white shadow-lg shadow-brand/30 transition hover:brightness-110">
            <PencilLine className="h-4 w-4" /> Хуудас засах
          </button>
          {editing && <ExtrasEditor value={extras} onClose={() => setEditing(false)} onSave={save} githubFallback={profile.github ?? ''} />}
        </>
      )}
    </div>
  );
}

function Widgets({ extras, hobbies, owner, onEdit }: { extras: ReturnType<typeof useExtras>['extras']; hobbies: Hobby[]; owner: boolean; onEdit: () => void }) {
  const wall = hobbies.filter(h => h.image).slice(0, 6);
  const has = { day: extras.day.length > 0, plans: extras.plans.length > 0, counters: extras.counters.length > 0, wall: wall.length >= 3 };
  if (!Object.values(has).some(Boolean)) {
    return owner ? (
      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <button onClick={onEdit} className="w-full rounded-3xl border border-dashed border-ink/25 p-10 text-[13px] text-ink/60 hover:border-brand hover:text-ink">
          “Миний өдөр”, “Ирээдүйн төлөвлөгөө”, тоолуур нэмэхийн тулд энд дарна уу (зөвхөн танд харагдана).
        </button>
      </section>
    ) : null;
  }
  return (
    <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid">
        {has.day && (
          <Reveal className="rounded-3xl bg-[color-mix(in_srgb,var(--brand)_22%,#0b1a16)] p-5 ring-1 ring-ink/10">
            <p className="flex items-center justify-between text-[15px] font-bold">
              Миний өдөр <AlarmClock className="h-5 w-5" />
            </p>
            <ul className="mt-4 space-y-3">
              {extras.day.map((d, i) => (
                <li key={i}>
                  {d.time && <p className="text-[16px] font-bold tabular-nums">{d.time}</p>}
                  <p className="text-[12px] text-ink/75">{d.label}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {has.plans && (
          <Reveal delay={0.05} className="rounded-3xl bg-surface p-5 ring-1 ring-ink/10">
            <p className="flex items-start justify-between gap-2">
              <span className="flex items-start gap-2 text-[17px] font-bold leading-snug text-[#60a5fa]">
                <BellRing className="mt-1 h-4 w-4 shrink-0 text-ink/50" /> Зорилгын жагсаалт
              </span>
              <span className="rounded-full bg-[#60a5fa]/20 px-2 text-[11px] font-bold text-[#60a5fa]">{extras.plans.length}</span>
            </p>
            <ul className="mt-4 divide-y divide-ink/10">
              {extras.plans.map((p, i) => (
                <li key={i} className="flex items-center gap-2.5 py-1.5 text-[12.5px] font-semibold">
                  {p.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-[#60a5fa]" /> : <Circle className="h-4 w-4 shrink-0 text-ink/30" />}
                  <span className={cn(p.done && 'text-ink/55 line-through decoration-ink/30')}>{p.text}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {has.counters && (
          <Reveal delay={0.1} className="space-y-3">
            {extras.counters.map((c, i) => {
              const color = TAG_COLORS[i % TAG_COLORS.length];
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="flex min-h-16 flex-1 items-center rounded-l-[8px] px-3 text-[15px] font-bold text-white" style={{ background: color }}>
                    {c.label}
                  </span>
                  <span className="relative flex h-12 items-center rounded-[8px] px-4 text-[15px] font-bold text-white before:absolute before:-left-2 before:top-1/2 before:-translate-y-1/2 before:border-y-8 before:border-r-8 before:border-y-transparent before:border-r-[var(--c)] before:content-['']" style={{ background: color, ['--c' as string]: color }}>
                    {/^[+\-]/.test(c.value) ? c.value : `+${c.value}`}
                  </span>
                </div>
              );
            })}
          </Reveal>
        )}

        {has.wall && (
          <Reveal delay={0.1} className="overflow-hidden rounded-3xl bg-surface ring-1 ring-ink/10">
            <p className="bg-linear-to-r from-[#c026d3] to-[#6366f1] px-3 py-1.5 text-[11px] font-bold">Дурсамжийн зургууд</p>
            <div className="grid grid-cols-3 gap-1.5 p-2">
              {wall.map((h, i) => (
                <div key={h.id ?? i} className="relative aspect-square overflow-hidden rounded-[4px]">
                  <Photo src={h.image} alt={h.title} sizes="120px" className="object-cover transition duration-500 hover:scale-110" />
                </div>
              ))}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
