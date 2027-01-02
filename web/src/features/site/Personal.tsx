'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Brain, Cake, CalendarDays, Disc3, Info, Mail, Pause, Play, Ruler, Star, type LucideIcon } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { useHobbies } from '@/features/portfolio/context/HobbyContext';
import type { Hobby } from '@/lib/types';
import { planStatus, type Favorite, type PlanStatus, type SiteExtras, type Song } from '@/lib/site-extras';
import { SITE_NAME } from '@/lib/brand';
import { cn } from '@/lib/utils';
import { CardTag, CountUp, EASE, Magnetic, Reveal, SectionHead, SigCard } from './motion';
import { Coverflow } from './Coverflow';
import { useExtras, useProfile, usePublishSnapshot, type Profile } from './data';
import { useEducation } from '@/features/portfolio/context/EducationContext';
import { useExperience } from '@/features/portfolio/context/ExperienceContext';
import { EditProvider, Editable, SaveStatus, useCanEdit } from './Editable';
import { ReplaceImage } from './Career';
import { AddButton, AddWithImage, EditDock, RemoveButton, dropAt, setAt, useEditMode } from './Inline';
import { Photo } from './Hobbies';
import { LocalTime, NextPage, PageGrid, SiteData, SiteFooter, SocialEdit, TopGlow, UB_COORDS, socialLinks } from './shared';
import { Spotlights } from '@/components/motion/fx';
import TiltCard from '@/components/motion/TiltCard';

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
  const { profile, loading, update } = useProfile();
  const { extras, save } = useExtras();
  const { hobbies, loading: l3 } = useHobbies();
  const { experiences, loading: l1 } = useExperience();
  const { education, loading: l2 } = useEducation();
  const owner = !!user;
  const { editing, toggle } = useEditMode(owner);
  // keep the public copy in step when the owner edits here too
  usePublishSnapshot({ enabled: owner, ready: !loading && !l1 && !l2 && !l3, profile, experiences: experiences as never, education: education as never, hobbies: hobbies as never });
  const onExtras = (patch: Partial<SiteExtras>) => save(patch);
  const info = profile.personalInfo ?? [];

  return (
    <EditProvider on={editing}>
      <div className="relative isolate overflow-x-clip">
        <PageGrid />
        <TopGlow />
        <Spotlights />

        <Hero profile={profile} extras={extras} onProfile={update} onExtras={onExtras} />
        <Facts info={info} onSave={next => update({ personalInfo: next })} />
        <LifeCarousel hobbies={hobbies} />
        <Favorites items={extras.favorites} onSave={favorites => onExtras({ favorites })} />
        <Widgets extras={extras} onExtras={onExtras} />

        <NextPage href="/" label="Мэргэжлийн профайл" eyebrow="Буцах" />

        <SiteFooter profile={profile} />
        <SaveStatus />
        <EditDock owner={owner} editing={editing} onToggle={toggle} />
      </div>
    </EditProvider>
  );
}

// ---------------------------------------------------------------- hero

function factIcon(label: string): LucideIcon {
  if (/орд|zodiac/i.test(label)) return Star;
  if (/төрсөн|bday|birth/i.test(label)) return Cake;
  if (/нас|age/i.test(label)) return CalendarDays;
  if (/өндөр|height/i.test(label)) return Ruler;
  if (/mbti/i.test(label)) return Brain;
  return Info;
}

const TICKS = ['left-3 top-3 border-l border-t', 'right-3 top-3 border-r border-t', 'left-3 bottom-3 border-l border-b', 'right-3 bottom-3 border-r border-b'] as const;

function Hero({ profile, extras, onProfile, onExtras }: { profile: Profile; extras: SiteExtras; onProfile: (p: Profile) => Promise<void>; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const canEdit = useCanEdit();
  const facts = (profile.personalInfo ?? []).filter(i => i.label && i.value);
  const reduce = useReducedMotion();
  const name = (profile.name || SITE_NAME).trim();
  const nick = (extras.nickname || name.split(/\s+/).pop() || name).trim();
  const photo = profile.profileImage || profile.homeHeroImage || '';
  const socials = socialLinks(profile);
  const chips = facts.filter(f => /mbti|орд/i.test(f.label)).slice(0, 2);
  const enter = (d: number) => ({ initial: reduce ? false : { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, ease: EASE, delay: d } });
  const rise = (d: number) => ({ initial: reduce ? false : { y: '108%' }, animate: { y: '0%' }, transition: { duration: 1.25, ease: EASE, delay: d } });
  // "Б.Батмягмар" → a quiet "Б." and the given name
  const split = nick.match(/^([^\s.]{1,3}\.)\s*(.+)$/);

  return (
    <section id="hero" className="relative mx-auto flex min-h-[calc(92svh-80px)] max-w-[1400px] flex-col px-5 pb-12 pt-6 sm:px-8">
      {/* HUD line */}
      <motion.div {...enter(0.1)} className="mono flex flex-wrap items-center justify-between gap-3 text-[11px] uppercase tracking-[0.2em] text-ink/50">
        <span className="flex items-center gap-3">
          <span className="relative flex h-2 w-2">
            <span className="site-motion absolute inset-0 animate-ping rounded-full bg-brand/60 [animation-duration:2.4s]" />
            <span className="relative h-2 w-2 rounded-full bg-brand" />
          </span>
          Хувийн амьдрал · {new Date().getFullYear()}
        </span>
        <span className="hidden items-center gap-3 sm:flex">
          <span>УБ · {UB_COORDS}</span>
          <span aria-hidden className="h-px w-6 bg-ink/25" />
          <LocalTime />
        </span>
      </motion.div>

      <div className="mt-auto grid items-end gap-12 pt-20 md:grid-cols-[minmax(0,1fr)_auto] md:pt-28">
        <div>
          <motion.p {...enter(0.2)} className="mono mb-6 flex items-center gap-3 text-[12px] uppercase tracking-[0.22em] text-ink/55">
            <span className="h-px w-10 bg-ink/40" /> Ажлын гадна талд
          </motion.p>
          <h1 className="font-semibold leading-[0.88] tracking-[-0.06em] text-[clamp(2.9rem,8.4vw,7.6rem)]">
            {canEdit ? (
              <Editable value={extras.nickname || nick} onSave={v => onExtras({ nickname: v })} className="block" />
            ) : (
              <span className="block overflow-hidden pb-[0.05em]">
                <motion.span {...rise(0.3)} className="block">
                  {split ? (
                    <>
                      <span className="text-ink/30">{split[1]}</span>
                      {split[2]}
                    </>
                  ) : (
                    nick
                  )}
                  <span className="text-brand">.</span>
                </motion.span>
              </span>
            )}
          </h1>
          {(profile.role || canEdit) && (
            <motion.div {...enter(0.5)} className="mono mt-6 text-[12px] uppercase tracking-[0.22em] text-brand">
              <Editable value={profile.role ?? ''} placeholder="Мэргэжил" onSave={v => onProfile({ role: v })} />
            </motion.div>
          )}
          {(profile.bio || canEdit) && (
            <motion.div {...enter(0.6)} className="mt-6 max-w-xl text-[clamp(1rem,1.5vw,1.15rem)] leading-relaxed text-ink/70">
              <Editable as="p" multiline value={profile.bio ?? ''} placeholder="Өөрийнхөө тухай хэдэн өгүүлбэр…" onSave={v => onProfile({ bio: v })} />
            </motion.div>
          )}
          <motion.div {...enter(0.72)} className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Link href="/contact" className="sig-btn sig-btn-solid group">
                <span>Мэндчилгээ илгээх</span>
                <span className="sig-btn-icon">
                  <Mail className="h-4 w-4" />
                </span>
              </Link>
            </Magnetic>
            <span className="ml-1 flex flex-wrap items-center gap-2">
              {socials.map(s => (
                <Magnetic key={s.label} strength={0.4}>
                  <a href={s.href} target={s.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" aria-label={s.label} className="sig-icon">
                    <s.icon className="h-[17px] w-[17px]" />
                  </a>
                </Magnetic>
              ))}
              <SocialEdit profile={profile} onProfile={onProfile} />
            </span>
          </motion.div>
        </div>

        <motion.div {...(reduce ? {} : { initial: { opacity: 0, scale: 0.94 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 1.1, ease: EASE, delay: 0.3 } })} className="relative mx-auto w-[260px] sm:w-[300px] md:mx-0">
          <TiltCard max={7} radius="24px">
            <figure className="relative overflow-hidden rounded-[24px] border border-ink/15 bg-surface/80 p-2 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-ink/5">
                {photo ? <Photo src={photo} alt={name} sizes="300px" priority className="object-cover grayscale-[30%] transition duration-700 hover:grayscale-0" /> : <div className="grid h-full place-items-center text-7xl font-semibold text-ink/20">{name[0]}</div>}
                <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-transparent" />
                {TICKS.map(c => (
                  <span key={c} aria-hidden className={cn('absolute h-3 w-3 border-white/70', c)} />
                ))}
                <ReplaceImage folder="profile" onDone={url => onProfile({ profileImage: url })} className="absolute left-1/2 top-4 -translate-x-1/2" />
              </div>
              <figcaption className="mono flex items-center justify-between px-1.5 pb-0.5 pt-2.5 text-[10px] uppercase tracking-[0.2em] text-ink/50">
                <span>{name}</span>
                <span className="text-brand">● Off-duty</span>
              </figcaption>
            </figure>
          </TiltCard>
          {chips.map((c, i) => {
            const Icon = factIcon(c.label);
            return (
              <motion.span
                key={c.label}
                animate={reduce ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
                className={cn('mono absolute flex items-center gap-2 rounded-full border border-ink/15 bg-surface/90 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] shadow-xl backdrop-blur', i === 0 ? '-left-8 top-10' : '-right-6 bottom-20')}
              >
                <Icon className="h-3.5 w-3.5 text-brand" /> {c.value}
              </motion.span>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- facts

type InfoItem = NonNullable<Profile['personalInfo']>[number];
const PRIVATE = /linkedin|утас|phone|гэрийн хаяг|address|имэйл|email/i;

function Facts({ info, onSave }: { info: InfoItem[]; onSave: (next: InfoItem[]) => Promise<void> }) {
  const canEdit = useCanEdit();
  // private rows stay in the profile but never show here
  const rows = info.map((f, i) => ({ f, i })).filter(({ f }) => !PRIVATE.test(f.label) && (canEdit || (f.label && f.value)));
  if (!rows.length && !canEdit) return null;
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
      <SectionHead index="01" label="Танилцуулга" title="Миний тухай" accent="товчхон" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {rows.map(({ f, i }, k) => {
          const Icon = factIcon(f.label);
          return (
            <SigCard key={i} delay={Math.min(k, 5) * 0.06} className="p-5 md:p-6">
              <RemoveButton onClick={() => onSave(dropAt(info, i))} />
              <CardTag index={String(k + 1).padStart(2, '0')} aside={<Icon className="h-4 w-4 text-ink/40 transition duration-500 group-hover:rotate-12 group-hover:text-brand" />} />
              <Editable as="p" value={f.label} placeholder="Гарчиг" onSave={v => onSave(setAt(info, i, { label: v }))} className="mono mt-10 block text-[10.5px] uppercase tracking-[0.2em] text-ink/50" />
              <Editable as="p" value={f.value} placeholder="Утга" onSave={v => onSave(setAt(info, i, { value: v }))} className="mt-2 block text-[clamp(1.35rem,2vw,1.7rem)] font-semibold leading-tight tracking-[-0.03em]" />
            </SigCard>
          );
        })}
        <AddButton label="Мэдээлэл нэмэх" onClick={() => onSave([...info, { label: 'Шинэ', value: '…' }])} className="min-h-[170px] rounded-[28px]" />
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- hobbies carousel

function HobbySlide({ h, i, active }: { h: Hobby; i: number; active: boolean }) {
  return (
    <article className="relative h-full overflow-hidden rounded-[28px] border border-ink/10 bg-surface shadow-[0_50px_100px_-50px_rgba(0,0,0,0.9)]">
      {h.image ? (
        <Photo src={h.image} alt={h.title} sizes="420px" className={cn('object-cover transition duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)]', active ? 'scale-100 grayscale-0' : 'scale-[1.08] grayscale-[60%]')} />
      ) : (
        <div className="flex h-full items-center justify-center text-8xl">{h.emoji ?? '★'}</div>
      )}
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-black/25" />
      {TICKS.map(c => (
        <span key={c} aria-hidden className={cn('absolute h-3.5 w-3.5 border-white/60', c)} />
      ))}
      <CardTag index={String(i + 1).padStart(2, '0')} className="absolute inset-x-7 top-7 text-white/60 [&_span]:text-white/85" aside={h.emoji && <span className="font-emoji text-base">{h.emoji}</span>}>
        Хобби
      </CardTag>
      <div className="absolute inset-x-0 bottom-0 p-7 text-white">
        <h3 className="text-[clamp(1.8rem,3vw,2.4rem)] font-semibold leading-[1.02] tracking-[-0.04em]">{h.title}</h3>
        {h.description && h.description !== h.title && <p className={cn('mt-3 line-clamp-3 text-[13.5px] leading-relaxed text-white/75 transition duration-700', active ? 'opacity-100' : 'opacity-0')}>{h.description}</p>}
      </div>
    </article>
  );
}

function LifeCarousel({ hobbies }: { hobbies: Hobby[] }) {
  const canEdit = useCanEdit();
  const { addHobby, updateHobby, deleteHobby } = useHobbies();

  if (!hobbies.length && !canEdit) return null;

  return (
    <section className="overflow-x-clip py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHead index="02" label="Хобби" title="Чөлөөт" accent="цагаараа" sub="Ажлаас гадуур цагаа юунд зарцуулдаг вэ." />
      </div>
      {canEdit ? (
        // while editing every card stands still so it can be reached
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
          {hobbies.map((h, i) => (
            <article key={h.id ?? i} className="relative h-[420px] overflow-hidden rounded-[28px] border border-ink/10 bg-surface">
              <RemoveButton label="Хобби устгах" className="right-4 top-4 h-8 w-8" onClick={() => h.id && window.confirm(`«${h.title}» устгах уу?`) && deleteHobby(h.id)} />
              {h.id && <ReplaceImage folder="hobbies" onDone={url => updateHobby(h.id!, { image: url })} className="absolute right-14 top-4 z-10" />}
              {h.image ? <Photo src={h.image} alt={h.title} sizes="360px" className="object-cover" /> : <div className="flex h-full items-center justify-center text-8xl">{h.emoji ?? '★'}</div>}
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-black/10" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <h3 className="text-2xl font-semibold leading-tight">
                  {h.emoji && <span className="mr-2 font-emoji">{h.emoji}</span>}
                  <Editable value={h.title} placeholder="Нэр" onSave={v => h.id && updateHobby(h.id, { title: v })} />
                </h3>
                <Editable as="p" multiline value={h.description} placeholder="Товч тайлбар…" onSave={v => h.id && updateHobby(h.id, { description: v })} className="mt-2 block text-[13px] leading-relaxed text-white/85" />
              </div>
            </article>
          ))}
          <AddWithImage label="Хобби нэмэх" folder="hobbies" onAdd={url => addHobby({ title: 'Шинэ хобби', description: '', image: url, imageHint: '' })} className="h-[420px]" />
        </div>
      ) : (
        <Reveal className="px-5 sm:px-8">
          <Coverflow
            items={hobbies}
            getKey={h => h.id ?? h.title}
            label="Хобби"
            slideClassName="w-[min(78vw,400px)]"
            stageClassName="h-[500px] sm:h-[560px]"
            caption={h => h.title}
            render={(h, { active }) => <HobbySlide h={h} i={hobbies.indexOf(h)} active={active} />}
          />
        </Reveal>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- favourites strip

function Favorites({ items, onSave }: { items: Favorite[]; onSave: (next: Favorite[]) => Promise<void> }) {
  const canEdit = useCanEdit();
  if (!items.length && !canEdit) return null;
  // repeat so the strip is always wider than the screen, then loop it twice for a seamless marquee
  const row = items.length ? Array.from({ length: Math.max(1, Math.ceil(10 / items.length)) }, () => items).flat() : [];
  const card = (f: Favorite, i: number, edit: boolean) => (
    <figure className="group/f relative h-72 w-48 shrink-0 overflow-hidden rounded-[22px] border border-ink/10 bg-surface transition duration-500 hover:-translate-y-2 hover:rotate-[-1.5deg] hover:border-ink/30">
      <Photo src={f.image} alt={f.title} sizes="192px" className="object-cover grayscale-[30%] transition duration-700 group-hover/f:grayscale-0" />
      {edit && (
        <>
          <RemoveButton onClick={() => onSave(dropAt(items, i))} />
          <ReplaceImage folder="favorites" onDone={url => onSave(setAt(items, i, { image: url }))} className="absolute left-2 top-2 z-10 px-3 py-1.5 text-[11px]" />
        </>
      )}
      <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent p-3 pt-10 text-white">
        {edit ? (
          <>
            <Editable value={f.kind} placeholder="Төрөл (ном, кино…)" onSave={v => onSave(setAt(items, i, { kind: v }))} className="block text-[10px] font-semibold uppercase tracking-wider text-white/60" />
            <Editable as="p" value={f.title} placeholder="Нэр" onSave={v => onSave(setAt(items, i, { title: v }))} className="block text-[13px] font-bold leading-tight" />
          </>
        ) : (
          <>
            {f.kind && <span className="mono text-[9.5px] uppercase tracking-[0.2em] text-white/60">{f.kind}</span>}
            <p className="mt-0.5 line-clamp-2 text-[14px] font-semibold leading-tight tracking-[-0.01em]">{f.title}</p>
          </>
        )}
      </figcaption>
    </figure>
  );
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHead index="03" label="Дуртай" title="Дуртай" accent="зүйлс" sub="Уншсан ном, үзсэн кино, тоглосон тоглоомоос." />
      </div>
      {canEdit ? (
        // while editing the strip stands still so every cover can be reached
        <div className="mx-auto flex max-w-6xl flex-wrap gap-4 px-5 sm:px-8">
          {items.map((f, i) => (
            <div key={i}>{card(f, i, true)}</div>
          ))}
          <AddWithImage label="Нэмэх" folder="favorites" onAdd={url => onSave([...items, { title: 'Нэр', image: url, kind: '' }])} className="h-72 w-48" />
        </div>
      ) : (
        <div className="group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div className="flex w-max gap-4 [animation:site-marquee_40s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:[animation:none]">
            {[0, 1].map(k => (
              <div key={k} className="flex gap-4" aria-hidden={k === 1}>
                {row.map((f, i) => (
                  <div key={`${k}-${i}`}>{card(f, i, false)}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- bento widgets

const STATUS: Record<PlanStatus, { label: string; cls: string; dot: string }> = {
  doing: { label: 'Үргэлжилж буй', cls: 'text-amber-300', dot: 'bg-amber-400' },
  planned: { label: 'Төлөвлөсөн', cls: 'text-sky-300', dot: 'bg-sky-400' },
  always: { label: 'Үргэлж', cls: 'text-fuchsia-300', dot: 'bg-fuchsia-400' },
  done: { label: 'Дууссан', cls: 'text-emerald-300', dot: 'bg-emerald-400' },
};
const STATUS_ORDER: PlanStatus[] = ['doing', 'planned', 'always', 'done'];

const NEXT_STATUS: Record<PlanStatus, PlanStatus> = { planned: 'doing', doing: 'done', done: 'always', always: 'planned' };

function Widgets({ extras, onExtras }: { extras: SiteExtras; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const canEdit = useCanEdit();
  const has = { day: extras.day.length > 0 || canEdit, plans: extras.plans.length > 0 || canEdit, counters: extras.counters.length > 0 || canEdit, song: !!extras.song.title || canEdit };
  if (!Object.values(has).some(Boolean)) return null;
  // keep the stored order while editing so rows don't jump under the cursor
  const plans = extras.plans.map((p, i) => ({ p, i }));
  if (!canEdit) plans.sort((a, b) => STATUS_ORDER.indexOf(planStatus(a.p)) - STATUS_ORDER.indexOf(planStatus(b.p)));
  const done = extras.plans.filter(p => planStatus(p) === 'done').length;
  const pct = extras.plans.length ? Math.round((done / extras.plans.length) * 100) : 0;

  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
      <SectionHead index="04" label="Өдөр" title="Өдөр тутмын" accent="хэмнэл" />
      <div className="grid gap-4 md:grid-cols-6 md:gap-5">
        {has.day && (
          <SigCard index="01" tag="Миний өдөр" aside={<LocalTime className="text-ink/60" />} className="md:col-span-2 md:row-span-2">
            <ol className="relative space-y-6 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-ink/15">
              {extras.day.map((d, i) => (
                <li key={i} className="group/d relative pl-7 pr-8">
                  <span className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border border-ink/40 bg-paper transition group-hover/d:border-brand group-hover/d:bg-brand" />
                  <RemoveButton className="right-0 top-0 h-6 w-6" onClick={() => onExtras({ day: dropAt(extras.day, i) })} />
                  {(d.time || canEdit) && <Editable as="p" value={d.time} placeholder="07:00" onSave={v => onExtras({ day: setAt(extras.day, i, { time: v }) })} className="mono block text-[13px] tabular-nums text-ink/55" />}
                  <Editable as="p" value={d.label} placeholder="Юу хийдэг вэ" onSave={v => onExtras({ day: setAt(extras.day, i, { label: v }) })} className="mt-0.5 block text-[15px] font-medium tracking-[-0.01em]" />
                </li>
              ))}
            </ol>
            <AddButton label="Цаг нэмэх" className="mt-5" onClick={() => onExtras({ day: [...extras.day, { time: '', label: 'Шинэ' }] })} />
          </SigCard>
        )}

        {has.plans && (
          <SigCard
            delay={0.05}
            index="02"
            tag="Зорилгууд"
            aside={
              <span className="tabular-nums text-ink/70">
                {String(done).padStart(2, '0')} / {String(extras.plans.length).padStart(2, '0')}
              </span>
            }
            className="md:col-span-4"
          >
            <div className="mb-5 flex items-end justify-between gap-4">
              <p className="text-[clamp(2.4rem,4.5vw,3.4rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums">
                {pct}
                <span className="text-ink/35">%</span>
              </p>
              <div className="mb-2 h-[2px] flex-1 overflow-hidden rounded-full bg-ink/10">
                <motion.div className="h-full bg-brand" initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }} />
              </div>
            </div>
            <ul className="grid sm:grid-cols-2 sm:gap-x-6">
              {plans.map(({ p, i }) => {
                const st = STATUS[planStatus(p)];
                return (
                  <li key={i} className="relative flex items-center justify-between gap-3 border-t border-ink/10 py-3 text-[14px] font-medium">
                    <Editable value={p.text} placeholder="Зорилго" onSave={v => onExtras({ plans: setAt(extras.plans, i, { text: v }) })} className={cn('min-w-0', planStatus(p) === 'done' && !canEdit && 'text-ink/45 line-through decoration-ink/30')} />
                    <span className="flex shrink-0 items-center gap-1.5">
                      {canEdit ? (
                        <button
                          type="button"
                          title="Төлөв солих"
                          onClick={() => {
                            const next = NEXT_STATUS[planStatus(p)];
                            void onExtras({ plans: setAt(extras.plans, i, { status: next, done: next === 'done' }) });
                          }}
                          className={cn('mono inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] transition hover:border-ink/40', st.cls)}
                        >
                          <span className={cn('h-1.5 w-1.5 rounded-full', st.dot)} /> {st.label}
                        </button>
                      ) : (
                        <span className={cn('mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em]', st.cls)}>
                          <span className={cn('h-1.5 w-1.5 rounded-full', st.dot)} /> {st.label}
                        </span>
                      )}
                      <RemoveButton className="static h-6 w-6" onClick={() => onExtras({ plans: dropAt(extras.plans, i) })} />
                    </span>
                  </li>
                );
              })}
            </ul>
            <AddButton label="Зорилго нэмэх" className="mt-4" onClick={() => onExtras({ plans: [...extras.plans, { text: 'Шинэ зорилго', done: false, status: 'planned' }] })} />
          </SigCard>
        )}

        {has.song && (
          <SigCard delay={0.1} index="03" tag="Одоо сонсож байгаа" className="md:col-span-2">
            <SongCard song={extras.song} onSave={patch => onExtras({ song: { ...extras.song, ...patch } })} />
          </SigCard>
        )}

        {has.counters && (
          <Reveal delay={0.1} className={cn('grid grid-cols-2 content-start gap-4', has.song ? 'md:col-span-2' : 'md:col-span-4', extras.counters.length > 4 && 'sm:grid-cols-3')}>
            {extras.counters.map((c, i) => {
              const n = Number(c.value.replace(/[^\d.]/g, ''));
              return (
                <SigCard key={i} className="p-5 md:p-5">
                  <RemoveButton onClick={() => onExtras({ counters: dropAt(extras.counters, i) })} />
                  {canEdit ? (
                    <Editable as="p" value={c.value} placeholder="12" onSave={v => onExtras({ counters: setAt(extras.counters, i, { value: v }) })} className="block text-3xl font-semibold tracking-[-0.04em]" />
                  ) : (
                    <p className="text-[2.2rem] font-semibold leading-none tracking-[-0.05em] tabular-nums transition-colors duration-500 group-hover:text-brand">{Number.isFinite(n) && n > 0 ? <>+<CountUp value={n} /></> : c.value}</p>
                  )}
                  <Editable as="p" value={c.label} placeholder="Юуны тоо" onSave={v => onExtras({ counters: setAt(extras.counters, i, { label: v }) })} className="mono mt-3 block text-[10.5px] uppercase tracking-[0.18em] text-ink/50" />
                </SigCard>
              );
            })}
            <AddButton label="Тоо нэмэх" className="min-h-[110px] rounded-[28px]" onClick={() => onExtras({ counters: [...extras.counters, { label: 'Шинэ', value: '0' }] })} />
          </Reveal>
        )}
      </div>
    </section>
  );
}

/** Favourite song: plays an audio file in place, otherwise opens the link (YouTube, Spotify…). */
function SongCard({ song, onSave }: { song: Song; onSave: (p: Partial<Song>) => Promise<void> }) {
  const canEdit = useCanEdit();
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
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-4">
        <div className={cn('group/c relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-ink/20 shadow-xl', playing && 'animate-[spin_6s_linear_infinite]')}>
          {canEdit && <ReplaceImage folder="song" onDone={url => onSave({ cover: url })} className="absolute inset-0 z-10 justify-center rounded-full bg-black/50 p-0 text-[0px] opacity-0 transition group-hover/c:opacity-100 [&_svg]:h-5 [&_svg]:w-5" />}
          {song.cover ? <Photo src={song.cover} alt={song.title} sizes="80px" className="object-cover" /> : <Disc3 className="h-full w-full p-3 text-ink/40" />}
          <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/20 bg-paper" />
        </div>
        <div className="min-w-0">
          <Editable as="p" value={song.title} placeholder="Дууны нэр" onSave={v => onSave({ title: v })} className="block truncate text-[1.15rem] font-semibold tracking-[-0.02em]" />
          {(song.artist || canEdit) && <Editable as="p" value={song.artist} placeholder="Дуучин" onSave={v => onSave({ artist: v })} className="mono block truncate text-[11px] uppercase tracking-[0.14em] text-ink/50" />}
          {canEdit && <Editable as="p" value={song.url} placeholder="https://… (YouTube, Spotify, mp3)" onSave={v => onSave({ url: v })} className="mt-1 block truncate text-[11px] text-ink/45" />}
        </div>
      </div>
      {/* a quiet equaliser */}
      <div aria-hidden className="mt-6 flex h-6 items-end gap-[3px]">
        {Array.from({ length: 28 }, (_, i) => (
          <span key={i} className={cn('w-full rounded-full bg-ink/20', playing && 'site-motion animate-pulse bg-brand/70')} style={{ height: `${25 + ((i * 37) % 75)}%`, animationDelay: `${(i % 7) * 0.12}s` }} />
        ))}
      </div>
      {isFile ? (
        <>
          <audio ref={audio} src={song.url} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={e => setT({ at: e.currentTarget.currentTime, len: e.currentTarget.duration || 0 })} onLoadedMetadata={e => setT(x => ({ ...x, len: e.currentTarget.duration || 0 }))} />
          <div className="mt-4 h-[2px] overflow-hidden rounded-full bg-ink/15">
            <div className="h-full bg-brand" style={{ width: `${t.len ? (t.at / t.len) * 100 : 0}%` }} />
          </div>
          <div className="mono mt-3 flex items-center justify-between text-[11px] tabular-nums text-ink/50">
            <span>{fmt(t.at)}</span>
            <button type="button" onClick={toggle} aria-label={playing ? 'Зогсоох' : 'Тоглуулах'} className="grid h-11 w-11 place-items-center rounded-full bg-ink text-paper transition hover:bg-brand hover:text-white">
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-px" />}
            </button>
            <span>{fmt(t.len)}</span>
          </div>
        </>
      ) : (
        song.url && (
          <a href={song.url} target="_blank" rel="noopener noreferrer" className="sig-btn group mt-5 self-start">
            <span>Сонсох</span>
            <span className="sig-btn-icon">
              <Play className="h-4 w-4" />
            </span>
          </a>
        )
      )}
    </div>
  );
}
