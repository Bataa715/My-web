'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Brain, Cake, CalendarDays, Disc3, Info, Mail, Pause, PencilLine, Play, Ruler, Star, type LucideIcon } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { useHobbies } from '@/features/portfolio/context/HobbyContext';
import type { Hobby } from '@/lib/types';
import { planStatus, type Favorite, type PlanStatus, type SiteExtras, type Song } from '@/lib/site-extras';
import { SITE_NAME } from '@/lib/brand';
import { cn } from '@/lib/utils';
import { CountUp, EASE, Reveal, SectionHead } from './motion';
import { useExtras, useProfile, type Profile } from './data';
import { Photo } from './Hobbies';
import { PageGrid, SiteData, SiteFooter, TopGlow, socialLinks } from './shared';
import { GlowBorder, HighlightLines, RainPanel, Spotlights } from '@/components/motion/fx';
import TiltCard from '@/components/motion/TiltCard';

const ExtrasEditor = dynamic(() => import('./ExtrasEditor'), { ssr: false });

/** "Хувийн амьдрал": the person behind the portfolio, in the same look as the rest of the site. */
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
  const facts = (profile.personalInfo ?? []).filter(i => i.label && i.value && !/linkedin|утас|phone|гэрийн хаяг|address|имэйл|email/i.test(i.label));

  return (
    <div className="relative isolate overflow-x-clip">
      <PageGrid />
      <TopGlow />
      <Spotlights />

      <Hero profile={profile} extras={extras} facts={facts} />
      {facts.length > 0 && <Facts facts={facts} />}
      {hobbies.length > 0 && <LifeCarousel hobbies={hobbies} />}
      {extras.favorites.length > 0 && <Favorites items={extras.favorites} />}
      <Widgets extras={extras} owner={owner} onEdit={() => setEditing(true)} />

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

// ---------------------------------------------------------------- hero

type Fact = { label: string; value: string };

function factIcon(label: string): LucideIcon {
  if (/орд|zodiac/i.test(label)) return Star;
  if (/төрсөн|bday|birth/i.test(label)) return Cake;
  if (/нас|age/i.test(label)) return CalendarDays;
  if (/өндөр|height/i.test(label)) return Ruler;
  if (/mbti/i.test(label)) return Brain;
  return Info;
}

function Hero({ profile, extras, facts }: { profile: Profile; extras: SiteExtras; facts: Fact[] }) {
  const reduce = useReducedMotion();
  const name = (profile.name || SITE_NAME).trim();
  const nick = (extras.nickname || name.split(/\s+/).pop() || name).trim();
  const photo = profile.profileImage || profile.homeHeroImage || '';
  const socials = socialLinks(profile);
  const chips = facts.filter(f => /mbti|орд/i.test(f.label)).slice(0, 2);
  const fade = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: EASE, delay: d } });

  return (
    <section id="hero" className="mx-auto grid min-h-[calc(92svh-80px)] max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.15fr_0.85fr] md:py-20">
      <div>
        <motion.span {...fade(0)} className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-surface/60 px-3 py-1 text-[11px] font-semibold text-ink/70 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_8px_var(--brand)]" /> Хувийн амьдрал
        </motion.span>
        <motion.p {...fade(0.08)} className="mt-6 text-[clamp(1.2rem,2.4vw,1.6rem)] text-ink/55">
          Ажлын гадна талд
        </motion.p>
        <h1 className="mt-2 text-[clamp(2.6rem,7vw,5.2rem)] font-bold leading-[1.02] tracking-tight">
          <HighlightLines lines={[nick]} />
        </h1>
        {profile.role && (
          <motion.p {...fade(0.2)} className="mt-4 text-[13px] font-semibold uppercase tracking-[0.2em] text-brand">
            {profile.role}
          </motion.p>
        )}
        {profile.bio && (
          <motion.p {...fade(0.28)} className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink/70">
            {profile.bio}
          </motion.p>
        )}
        <motion.div {...fade(0.36)} className="mt-9 flex flex-wrap items-center gap-3">
          <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[13px] font-semibold text-white shadow-[0_10px_30px_-10px_var(--brand)] transition hover:brightness-110">
            <Mail className="h-4 w-4" /> Мэндчилгээ илгээх
          </Link>
          {socials.map(s => (
            <a key={s.label} href={s.href} target={s.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" aria-label={s.label} className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 text-ink/70 transition hover:border-brand hover:bg-brand/15 hover:text-ink">
              <s.icon className="h-4 w-4" />
            </a>
          ))}
        </motion.div>
      </div>

      <motion.div {...(reduce ? {} : { initial: { opacity: 0, scale: 0.94 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 1, ease: EASE, delay: 0.15 } })} className="relative mx-auto w-full max-w-[360px]">
        <TiltCard max={8} className="relative">
          <GlowBorder className="rounded-[28px]" inner="rounded-[26px] bg-surface p-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-ink/5">
              {photo ? <Photo src={photo} alt={name} sizes="360px" priority className="object-cover" /> : <div className="grid h-full place-items-center text-7xl font-bold text-ink/20">{name[0]}</div>}
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-4 right-4 text-[13px] font-semibold text-white">{name}</p>
            </div>
          </GlowBorder>
        </TiltCard>
        {chips.map((c, i) => {
          const Icon = factIcon(c.label);
          return (
            <motion.span
              key={c.label}
              animate={reduce ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
              className={cn('absolute flex items-center gap-2 rounded-2xl border border-ink/10 bg-surface/90 px-3 py-2 text-[12px] font-semibold shadow-xl backdrop-blur', i === 0 ? '-left-6 top-10' : '-right-5 bottom-16')}
            >
              <Icon className="h-4 w-4 text-brand" /> {c.value}
            </motion.span>
          );
        })}
      </motion.div>
    </section>
  );
}

// ---------------------------------------------------------------- facts

function Facts({ facts }: { facts: Fact[] }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <SectionHead title="Миний тухай" accent="товчхон" />
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {facts.map((f, i) => {
          const Icon = factIcon(f.label);
          return (
            <Reveal key={f.label} delay={Math.min(i, 5) * 0.06} className="group rounded-3xl border border-ink/10 bg-surface/70 p-5 transition duration-300 hover:-translate-y-1 hover:border-brand/50 hover:bg-brand/10">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand/15 text-brand transition group-hover:scale-110">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/50">{f.label}</p>
              <p className="mt-1 text-xl font-bold">{f.value}</p>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- hobbies carousel

function LifeCarousel({ hobbies }: { hobbies: Hobby[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 1);
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft >= max - 8 });
  };
  useEffect(update, [hobbies.length]);
  const go = (dir: number) => {
    const el = ref.current;
    const card = el?.querySelector('article');
    el?.scrollBy({ left: dir * ((card?.clientWidth ?? 360) + 16), behavior: 'smooth' });
  };

  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-5 sm:px-8">
        <SectionHead title="Чөлөөт" accent="цагаараа" sub="Ажлаас гадуур цагаа юунд зарцуулдаг вэ." />
        {!(edge.start && edge.end) && (
          <div className="flex gap-3">
            <button onClick={() => go(-1)} disabled={edge.start} aria-label="Өмнөх" className="fx-arrow h-11 w-11">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button onClick={() => go(1)} disabled={edge.end} aria-label="Дараах" className="fx-arrow h-11 w-11">
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
      <div ref={ref} onScroll={update} className="mx-auto mt-10 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-4 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden">
        {hobbies.map((h, i) => (
          <motion.article
            key={h.id ?? i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: EASE, delay: Math.min(i, 4) * 0.07 }}
            className="group relative h-[460px] w-[78vw] max-w-[360px] shrink-0 snap-start overflow-hidden rounded-3xl border border-ink/10 bg-surface md:h-[520px]"
          >
            {h.image ? (
              <Photo src={h.image} alt={h.title} sizes="360px" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]" />
            ) : (
              <div className="flex h-full items-center justify-center text-8xl">{h.emoji ?? '★'}</div>
            )}
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-black/10" />
            <span className="absolute left-5 top-5 rounded-full bg-black/40 px-3 py-1 text-[11px] font-semibold text-white/85 backdrop-blur">{String(i + 1).padStart(2, '0')}</span>
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <h3 className="text-2xl font-bold leading-tight">
                {h.emoji && <span className="mr-2 font-emoji">{h.emoji}</span>}
                {h.title}
              </h3>
              {h.description && h.description !== h.title && <p className="mt-2 line-clamp-3 max-h-0 text-[13px] leading-relaxed text-white/85 opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100">{h.description}</p>}
            </div>
          </motion.article>
        ))}
      </div>
      <div className={cn('mx-auto mt-6 max-w-6xl px-5 sm:px-8', edge.start && edge.end && 'hidden')}>
        <div className="h-[3px] overflow-hidden rounded-full bg-ink/10">
          <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${Math.max(12, progress * 100)}%` }} />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- favourites strip

function Favorites({ items }: { items: Favorite[] }) {
  // repeat so the strip is always wider than the screen, then loop it twice for a seamless marquee
  const row = Array.from({ length: Math.max(1, Math.ceil(10 / items.length)) }, () => items).flat();
  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHead title="Дуртай" accent="зүйлс" sub="Уншсан ном, үзсэн кино, тоглосон тоглоомоос." />
      </div>
      <div className="group relative mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="flex w-max gap-4 [animation:site-marquee_40s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:[animation:none]">
          {[0, 1].map(k => (
            <div key={k} className="flex gap-4" aria-hidden={k === 1}>
              {row.map((f, i) => (
                <figure key={`${k}-${i}`} className="relative h-64 w-44 shrink-0 overflow-hidden rounded-2xl border border-ink/10 bg-surface transition duration-500 hover:-translate-y-2 hover:rotate-[-1.5deg]">
                  <Photo src={f.image} alt={f.title} sizes="176px" className="object-cover" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent p-3 pt-10 text-white">
                    {f.kind && <span className="text-[10px] font-semibold uppercase tracking-wider text-white/60">{f.kind}</span>}
                    <p className="line-clamp-2 text-[13px] font-bold leading-tight">{f.title}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- bento widgets

const STATUS: Record<PlanStatus, { label: string; cls: string }> = {
  doing: { label: 'Үргэлжилж буй', cls: 'bg-amber-400/15 text-amber-300' },
  planned: { label: 'Төлөвлөсөн', cls: 'bg-sky-400/15 text-sky-300' },
  always: { label: 'Үргэлж', cls: 'bg-fuchsia-400/15 text-fuchsia-300' },
  done: { label: 'Дууссан', cls: 'bg-emerald-400/15 text-emerald-300' },
};
const STATUS_ORDER: PlanStatus[] = ['doing', 'planned', 'always', 'done'];

function Widgets({ extras, owner, onEdit }: { extras: SiteExtras; owner: boolean; onEdit: () => void }) {
  const has = { day: extras.day.length > 0, plans: extras.plans.length > 0, counters: extras.counters.length > 0, song: !!extras.song.title };
  if (!Object.values(has).some(Boolean)) {
    return owner ? (
      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <button onClick={onEdit} className="w-full rounded-3xl border border-dashed border-ink/25 p-10 text-[13px] text-ink/60 hover:border-brand hover:text-ink">
          “Миний өдөр”, зорилго, тоолуур, дуртай дуу нэмэхийн тулд энд дарна уу (зөвхөн танд харагдана).
        </button>
      </section>
    ) : null;
  }
  const plans = [...extras.plans].sort((a, b) => STATUS_ORDER.indexOf(planStatus(a)) - STATUS_ORDER.indexOf(planStatus(b)));

  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <SectionHead title="Өдөр тутмын" accent="хэмнэл" />
      <div className="mt-10 grid gap-4 md:grid-cols-6">
        {has.day && (
          <Reveal className="rounded-3xl border border-ink/10 bg-surface/70 p-6 md:col-span-2 md:row-span-2">
            <p className="text-[13px] font-semibold text-ink/60">Миний өдөр</p>
            <ol className="relative mt-5 space-y-5 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-ink/15">
              {extras.day.map((d, i) => (
                <li key={i} className="relative pl-6">
                  <span className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border-2 border-brand bg-paper" />
                  {d.time && <p className="text-[15px] font-bold tabular-nums">{d.time}</p>}
                  <p className="text-[13px] text-ink/65">{d.label}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        )}

        {has.plans && (
          <Reveal delay={0.05} className="rounded-3xl border border-ink/10 bg-surface/70 p-6 md:col-span-4">
            <p className="flex items-center justify-between text-[13px] font-semibold text-ink/60">
              Зорилгууд <span className="rounded-full bg-ink/10 px-2.5 py-0.5 text-[11px] text-ink/70">{extras.plans.filter(p => planStatus(p) === 'done').length}/{extras.plans.length}</span>
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {plans.map((p, i) => {
                const st = STATUS[planStatus(p)];
                return (
                  <li key={i} className="flex items-center justify-between gap-3 rounded-2xl bg-ink/[0.04] px-4 py-3 text-[13px] font-semibold">
                    <span className={cn(planStatus(p) === 'done' && 'text-ink/50 line-through decoration-ink/30')}>{p.text}</span>
                    <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold', st.cls)}>{st.label}</span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        )}

        {has.song && (
          <Reveal delay={0.1} className="md:col-span-2">
            <SongCard song={extras.song} />
          </Reveal>
        )}

        {has.counters && (
          <Reveal delay={0.1} className={cn('grid grid-cols-2 gap-4', has.song ? 'md:col-span-2' : 'md:col-span-4', extras.counters.length > 4 && 'sm:grid-cols-3')}>
            {extras.counters.map((c, i) => {
              const n = Number(c.value.replace(/[^\d.]/g, ''));
              return (
                <div key={i} className="rounded-3xl border border-ink/10 bg-surface/70 p-5">
                  <p className="text-3xl font-bold text-brand">{Number.isFinite(n) && n > 0 ? <>+<CountUp value={n} /></> : c.value}</p>
                  <p className="mt-1 text-[12px] text-ink/60">{c.label}</p>
                </div>
              );
            })}
          </Reveal>
        )}

      </div>
    </section>
  );
}

/** Favourite song: plays an audio file in place, otherwise opens the link (YouTube, Spotify…). */
function SongCard({ song }: { song: Song }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState({ at: 0, len: 0 });
  const isFile = /\.(mp3|m4a|ogg|wav|aac)(\?|$)/i.test(song.url);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  };

  return (
    <div className="flex h-full flex-col rounded-3xl border border-ink/10 bg-linear-to-br from-brand/20 via-surface/80 to-surface p-5">
      <p className="text-[13px] font-semibold text-ink/60">Одоо сонсож байгаа</p>
      <div className="mt-4 flex items-center gap-4">
        <div className={cn('relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 border-black/40 shadow-xl', playing && 'animate-[spin_6s_linear_infinite]')}>
          {song.cover ? <Photo src={song.cover} alt={song.title} sizes="80px" className="object-cover" /> : <Disc3 className="h-full w-full p-3 text-ink/40" />}
          <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[16px] font-bold">{song.title}</p>
          {song.artist && <p className="truncate text-[13px] text-ink/60">{song.artist}</p>}
        </div>
      </div>
      {isFile ? (
        <>
          <audio ref={audio} src={song.url} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={e => setT({ at: e.currentTarget.currentTime, len: e.currentTarget.duration || 0 })} onLoadedMetadata={e => setT(x => ({ ...x, len: e.currentTarget.duration || 0 }))} />
          <div className="mt-5 h-1 overflow-hidden rounded-full bg-ink/15">
            <div className="h-full bg-brand" style={{ width: `${t.len ? (t.at / t.len) * 100 : 0}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums text-ink/50">
            <span>{fmt(t.at)}</span>
            <button onClick={toggle} aria-label={playing ? 'Зогсоох' : 'Тоглуулах'} className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white transition hover:scale-105">
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-px" />}
            </button>
            <span>{fmt(t.len)}</span>
          </div>
        </>
      ) : (
        song.url && (
          <a href={song.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 text-[12.5px] font-semibold text-white transition hover:brightness-110">
            <Play className="h-4 w-4" /> Сонсох
          </a>
        )
      )}
    </div>
  );
}
