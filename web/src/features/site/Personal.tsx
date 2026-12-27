'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion } from 'framer-motion';
import { AlarmClock, ArrowLeft, ArrowRight, BellRing, CheckCircle2, Circle, Info, PencilLine } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { useHobbies } from '@/features/portfolio/context/HobbyContext';
import type { Hobby } from '@/lib/types';
import { SITE_NAME } from '@/lib/brand';
import { cn } from '@/lib/utils';
import { EASE, Reveal } from './motion';
import { useExtras, useProfile } from './data';
import { Photo } from './Hobbies';
import { PageGrid, SiteData, SiteFooter, TopGlow } from './shared';

const ExtrasEditor = dynamic(() => import('./ExtrasEditor'), { ssr: false });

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
  const nick = (extras.nickname || (profile.name || SITE_NAME).trim().split(/\s+/)[0]).trim();
  const featured = hobbies.slice(0, 2);
  const info = (profile.personalInfo ?? []).filter(i => i.label && i.value && !/linkedin|утас|phone|гэрийн хаяг|address/i.test(i.label));

  return (
    <div className="relative isolate overflow-x-clip">
      <PageGrid />
      <TopGlow />

      {/* hero */}
      <section className="mx-auto flex min-h-[calc(92svh-80px)] max-w-6xl flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
        <h1 className="text-[clamp(2.2rem,6vw,4.6rem)] font-bold leading-[1.15] tracking-tight">
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="block text-ink/45">
            Дахин сайн уу?
          </motion.span>
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.15 }} className="block text-ink/85">
            Намайг <TypeWord word={nick} /> гэдэг
          </motion.span>
        </h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.9 }} className="mt-14 text-[clamp(1.1rem,2.4vw,1.8rem)] leading-snug text-ink/45">
          <span className="block">{nick} нь</span>
          <span className="block">
            энэ сайтыг өөрөө бүтээсэн <span className="font-emoji">❤️ ☕ 🚀</span>
          </span>
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.1 }} className="mt-16">
          <Link href="/contact" className="rounded-[8px] bg-ink px-5 py-3 text-[14px] font-semibold text-paper transition hover:bg-brand hover:text-white">
            Захидал бичих
          </Link>
        </motion.div>
      </section>

      {/* featured interests */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <Reveal className={cn('grid overflow-hidden rounded-3xl border border-ink/10 bg-surface/60', featured.length > 1 && 'md:grid-cols-2')}>
            {featured.map((h, i) => (
              <div key={h.id ?? i} className={cn('group flex flex-col p-7 md:p-8', i > 0 && 'border-t border-ink/10 md:border-l md:border-t-0')}>
                <h2 className="text-xl font-bold">
                  {h.emoji ? `${h.emoji} ` : ''}
                  {h.title}
                </h2>
                {h.description && <p className="mt-3 max-w-md text-[13px] leading-relaxed text-ink/70">{h.description}</p>}
                {h.image && (
                  <div className="relative mt-6 aspect-[16/10] overflow-hidden rounded-2xl">
                    <Photo src={h.image} alt={h.title} sizes="(min-width: 768px) 560px, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
                  </div>
                )}
              </div>
            ))}
          </Reveal>
        </section>
      )}

      {hobbies.length > 0 && <LifeCarousel nick={nick} hobbies={hobbies} />}

      <Widgets extras={extras} hobbies={hobbies} info={info} owner={owner} onEdit={() => setEditing(true)} />

      {/* thanks */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <Reveal className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-3xl border border-ink/10 bg-linear-to-b from-surface/40 to-surface px-6 text-center">
          <span aria-hidden className="absolute left-0 top-12 h-40 w-[2px] bg-linear-to-b from-transparent via-brand to-transparent motion-safe:animate-[site-float_3s_ease-in-out_infinite]" />
          <p className="text-[clamp(1.8rem,5vw,3.6rem)] font-bold leading-tight tracking-tight">
            Миний профайлаар зочилсонд
            <br />
            <span className="bg-linear-to-r from-[#a855f7] via-[#c026d3] to-brand bg-clip-text text-transparent">Баярлалаа</span>
            <span className="text-brand">.</span>
          </p>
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

/** The name typed out in a highlighted box with a blinking caret. */
function TypeWord({ word }: { word: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? word.length : 0);
  useEffect(() => {
    if (reduce) return setN(word.length);
    setN(0);
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= word.length) clearInterval(t);
    }, 110);
    return () => clearInterval(t);
  }, [word, reduce]);
  return (
    <span className="relative inline-block rounded-[4px] bg-black/60 px-2 text-ink ring-1 ring-ink/10">
      <span aria-hidden className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-ink/25" />
      <span aria-hidden className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-ink/25" />
      <span className="sr-only">{word}</span>
      <span aria-hidden>{word.slice(0, n) || '\u00a0'}</span>
      <span aria-hidden className="ml-0.5 inline-block w-[3px] animate-pulse bg-brand align-[-0.1em]" style={{ height: '0.9em' }} />
    </span>
  );
}

function LifeCarousel({ nick, hobbies }: { nick: string; hobbies: Hobby[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(update, [hobbies.length]);
  const go = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector('article');
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 360) + 16), behavior: 'smooth' });
  };
  return (
    <section className="py-20 md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-bold tracking-tight">
            {nick}-ийн амьдралын <span className="text-brand">бүрэлдэхүүн</span>
          </h2>
        </Reveal>
      </div>
      <div ref={ref} onScroll={update} className="mx-auto mt-12 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-4 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden">
        {hobbies.map((h, i) => (
          <motion.article
            key={h.id ?? i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: EASE, delay: Math.min(i, 4) * 0.07 }}
            className="group relative h-[480px] w-[78vw] max-w-[384px] shrink-0 snap-start overflow-hidden rounded-3xl bg-surface md:h-[560px]"
          >
            {h.image ? (
              <Photo src={h.image} alt={h.title} sizes="384px" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]" />
            ) : (
              <div className="flex h-full items-center justify-center text-8xl">{h.emoji ?? '★'}</div>
            )}
            <div aria-hidden className="absolute inset-0 bg-linear-to-b from-black/70 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 top-0 p-7 text-white">
              <p className="text-[13px] font-semibold text-white/80">{h.emoji ?? String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 text-2xl font-bold leading-tight">{h.title}</h3>
            </div>
            {h.description && (
              <p className="absolute inset-x-0 bottom-0 translate-y-full bg-linear-to-t from-black/85 to-transparent p-7 pt-14 text-[13px] leading-relaxed text-white/90 transition-transform duration-500 group-hover:translate-y-0">{h.description}</p>
            )}
          </motion.article>
        ))}
      </div>
      {hobbies.length > 2 && (
        <div className="mx-auto mt-8 flex max-w-6xl justify-end gap-3 px-5 sm:px-8">
          <button onClick={() => go(-1)} disabled={edge.start} aria-label="Өмнөх" className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-paper transition disabled:bg-ink/30">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button onClick={() => go(1)} disabled={edge.end} aria-label="Дараах" className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-paper transition disabled:bg-ink/30">
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}

function Widgets({ extras, hobbies, info, owner, onEdit }: { extras: ReturnType<typeof useExtras>['extras']; hobbies: Hobby[]; info: { label: string; value: string }[]; owner: boolean; onEdit: () => void }) {
  const wall = hobbies.filter(h => h.image).slice(0, 6);
  const has = { day: extras.day.length > 0, plans: extras.plans.length > 0, counters: extras.counters.length > 0, wall: wall.length >= 3, info: info.length > 0 };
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
                <BellRing className="mt-1 h-4 w-4 shrink-0 text-ink/50" /> Ирээдүйн төлөвлөгөө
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

        {has.info && (
          <Reveal delay={0.05} className="rounded-3xl bg-surface p-5 ring-1 ring-ink/10">
            <p className="flex items-center gap-2 text-[15px] font-bold">
              <Info className="h-4 w-4 text-brand" /> Товчхондоо
            </p>
            <dl className="mt-4 space-y-2.5">
              {info.map((x, i) => (
                <div key={i} className="flex justify-between gap-4 border-b border-ink/10 pb-2 text-[12.5px] last:border-0">
                  <dt className="text-ink/55">{x.label}</dt>
                  <dd className="text-right font-semibold">{x.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}

        {has.wall && (
          <Reveal delay={0.1} className="overflow-hidden rounded-3xl bg-surface ring-1 ring-ink/10">
            <p className="bg-linear-to-r from-[#c026d3] to-[#6366f1] px-3 py-1.5 text-[11px] font-bold">★ зургийн хана ★</p>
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
