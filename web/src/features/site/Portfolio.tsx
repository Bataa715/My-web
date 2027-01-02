'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import TiltCard from '@/components/motion/TiltCard';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Briefcase,
  Check,
  Code2,
  Copy,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { useSupabase } from '@/supabase';
import { useEducation } from '@/features/portfolio/context/EducationContext';
import { useHobbies } from '@/features/portfolio/context/HobbyContext';
import { useExperience } from '@/features/portfolio/context/ExperienceContext';
import type { Education, Experience, Hobby } from '@/lib/types';
import type { SiteExtras } from '@/lib/site-extras';
import { SITE_NAME } from '@/lib/brand';
import { cn } from '@/lib/utils';
import { CardTag, CountUp, EASE, FlowLine, Magnetic, Reveal, Ripples, SectionHead, SigCard, WordCycle } from './motion';
import { duration, toDate, useExtras, useGithub, useProfile, usePublishSnapshot, yearsOfExperience, type Profile, type PublishState } from './data';
import { Projects } from './Projects';
import { Photo } from './Hobbies';
import { AddButton, EditDock, RemoveButton, dropAt, setAt, useEditMode } from './Inline';
import { CareerSection, ExpertiseSection, ReplaceImage, YearPhotos } from './Career';
import { initials, LocalTime, NextPage, PageGrid, SiteData, SiteFooter, SocialEdit, socialLinks, UB_COORDS } from './shared';

const SignalField = dynamic(() => import('./SignalField'), { ssr: false });
import { EditProvider, Editable, SaveStatus, useCanEdit } from './Editable';


const GREETINGS = ['Сайн байна уу', 'Hello', 'こんにちは', 'Bonjour', '안녕하세요', 'Hola', 'Привет', 'Hallo', '你好'];

/**
 * The public face of the site: a professional portfolio. Visitors see the
 * published copy; the owner sees live data, can edit it, and every visit by
 * the owner republishes the public copy.
 */
export default function Portfolio() {
  return (
    <SiteData>
      <PortfolioInner />
    </SiteData>
  );
}

function PortfolioInner() {
  const { user } = useSupabase();
  const { profile, loading, update } = useProfile();
  const { extras, save } = useExtras();
  const { experiences, loading: l1 } = useExperience();
  const { education, loading: l2 } = useEducation();
  const { hobbies, loading: l3 } = useHobbies();
  const gh = useGithub(extras.github || profile.github);
  const publish = usePublishSnapshot({
    enabled: !!user,
    ready: !loading && !l1 && !l2 && !l3,
    profile,
    experiences: experiences as never,
    education: education as never,
    hobbies: hobbies as never,
  });
  return <PortfolioView owner={!!user} profile={profile} onProfile={update} extras={extras} onSaveExtras={save} experiences={experiences} education={education} hobbies={hobbies} gh={gh} publish={publish} />;
}

export interface PortfolioViewProps {
  owner: boolean;
  profile: Profile;
  extras: SiteExtras;
  onSaveExtras: (patch: Partial<SiteExtras>) => Promise<void>;
  onProfile?: (patch: Profile) => Promise<void>;
  experiences: Experience[];
  education: Education[];
  hobbies: Hobby[];
  gh: ReturnType<typeof useGithub>;
  publish?: { state: PublishState; message: string };
}

type Job = Experience & { start: Date | null; end: Date | null };
type School = Education & { start: Date | null; end: Date | null };

/** The page itself, from plain data (also used for previews). */
export function PortfolioView({ owner, profile, onProfile, extras, onSaveExtras: save, experiences, education, hobbies, gh }: PortfolioViewProps) {
  const { editing, toggle } = useEditMode(owner);
  const saveExtras = (patch: Partial<SiteExtras>) => save(patch);
  const saveProfile = async (patch: Profile) => {
    if (onProfile) await onProfile(patch);
  };

  const jobs: Job[] = useMemo(
    () =>
      experiences
        .map(e => ({ ...e, start: toDate(e.startDate), end: e.current ? null : toDate(e.endDate) }))
        .sort((a, b) => (b.start?.getTime() ?? 0) - (a.start?.getTime() ?? 0)),
    [experiences]
  );
  const schools: School[] = useMemo(
    () => education.map(e => ({ ...e, start: toDate(e.startDate), end: toDate(e.endDate) })).sort((a, b) => (b.start?.getTime() ?? 0) - (a.start?.getTime() ?? 0)),
    [education]
  );
  const years = yearsOfExperience(jobs);
  const companies = new Set(jobs.map(j => j.company.trim().toLowerCase()).filter(Boolean)).size;
  const roles = (extras.headline || profile.role || 'Data Analyst · Full Stack Developer')
    .split(/\s*[·|•,]\s*/)
    .filter(Boolean);
  const stack = extras.skills.length ? extras.skills : [...new Set(gh.data?.repos.map(r => r.language).filter((l): l is string => !!l) ?? [])];

  return (
    <EditProvider on={editing}>
    <div className="relative isolate overflow-x-clip pb-6">
      <ScrollBar />
      <PageGrid />
      <Hero profile={profile} roles={roles} tagline={extras.tagline} cert={extras.certifications[0]?.name} onProfile={saveProfile} onExtras={saveExtras} headline={extras.headline || profile.role || ''} />

      <Stats
        items={[
          { value: Math.max(1, Math.floor(years)), suffix: '+', label: 'Жилийн туршлага', show: jobs.length > 0 },
          { value: companies, label: 'Ажилласан байгууллага', show: companies > 0 },
          { value: gh.data?.user.repos ?? 0, suffix: '+', label: 'GitHub дээрх төсөл', show: !!gh.data },
          { value: extras.certifications.length, label: 'Мэргэжлийн гэрчилгээ', show: extras.certifications.length > 0 },
          { value: schools.length, label: 'Сургууль, хөтөлбөр', show: schools.length > 0 },
        ]}
      />

      <Bento profile={profile} extras={extras} jobs={jobs} schools={schools} stack={stack} roles={roles} hobbies={hobbies} onExtras={saveExtras} />

      <ExpertiseSection extras={extras} onExtras={saveExtras} />

      <CareerSection jobs={jobs} schools={schools} />

      <Projects gh={gh} extras={extras} onExtras={saveExtras} />

      <Journey jobs={jobs} schools={schools} extras={extras} onExtras={saveExtras} />

      <Contact profile={profile} />

      <SaveStatus />
      <EditDock owner={owner} editing={editing} onToggle={toggle} />
    </div>
    </EditProvider>
  );
}

function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-brand" style={{ scaleX: x }} />;
}

// ---------------------------------------------------------------- hero

function Hero({ profile, roles, tagline, cert, headline, onProfile, onExtras }: { profile: Profile; roles: string[]; tagline: string; cert?: string; headline: string; onProfile: (p: Profile) => Promise<void>; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const canEdit = useCanEdit();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const fieldY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 160]);
  const fieldScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.82]);
  const nameY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const name = (profile.name || SITE_NAME).trim();
  // "Б.Батмягмар" → a quiet "Б." and the given name; "First Last" → two lines
  const initial = name.match(/^([^\s.]{1,3}\.)\s*(.+)$/);
  const [first, ...rest] = initial ? [initial[2]] : name.split(/\s+/);
  const bio = tagline || profile.bio || '';
  const socials = socialLinks(profile);
  const show3D = useDesktopMotion();
  const enter = (d: number) => ({ initial: reduce ? false : { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, ease: EASE, delay: d } });
  const rise = (d: number) => ({ initial: reduce ? false : { y: '108%' }, animate: { y: '0%' }, transition: { duration: 1.25, ease: EASE, delay: d } });

  return (
    <section ref={ref} id="top" className="relative isolate mx-auto flex min-h-[calc(100svh-64px)] max-w-[1400px] flex-col px-5 pb-10 pt-6 sm:px-8 md:min-h-[calc(100svh-96px)]">
      {/* the 3D data field, or a quiet dotted orb where 3D is off */}
      <motion.div aria-hidden style={{ y: fieldY, scale: fieldScale }} className="pointer-events-none absolute inset-x-0 top-[6%] -z-10 mx-auto h-[min(92vw,760px)] w-[min(92vw,760px)] md:left-auto md:right-[-4%] md:top-[2%]">
        {show3D ? <SignalField className="h-full w-full" /> : <DotOrb />}
      </motion.div>

      {/* HUD line */}
      <motion.div {...enter(0.1)} className="mono flex flex-wrap items-center justify-between gap-3 text-[11px] uppercase tracking-[0.2em] text-ink/50">
        <span className="flex items-center gap-3">
          <span className="relative flex h-2 w-2">
            <span className="site-motion absolute inset-0 animate-ping rounded-full bg-emerald-400/60 [animation-duration:2.4s]" />
            <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Мэргэжлийн профайл · {new Date().getFullYear()}
        </span>
        <span className="hidden items-center gap-3 sm:flex">
          <span>УБ · {UB_COORDS}</span>
          <span aria-hidden className="h-px w-6 bg-ink/25" />
          <LocalTime />
        </span>
      </motion.div>

      <motion.div style={{ y: nameY, opacity: fade }} className="mt-auto pt-24 md:pt-32">
        <motion.p {...enter(0.25)} className="mono mb-6 flex items-center gap-3 text-[12px] uppercase tracking-[0.22em] text-brand">
          <span className="h-px w-10 bg-brand" />
          <Editable value={headline} onSave={v => onExtras({ headline: v })} placeholder="Мэргэжил (· тусгаарлана)">
            <WordCycle words={roles.length ? roles : ['Data Analyst']} />
          </Editable>
        </motion.p>
        <h1 className="font-semibold leading-[0.86] tracking-[-0.06em] text-[clamp(2.9rem,9vw,8.2rem)]">
          {canEdit ? (
            <Editable as="span" value={name} onSave={v => onProfile({ name: v })} className="block" />
          ) : (
            <>
              <span className="block overflow-hidden pb-[0.04em]">
                <motion.span {...rise(0.35)} className="block">
                  {initial && <span className="text-ink/30">{initial[1]}</span>}
                  {first}
                  {!rest.length && <span className="text-brand">.</span>}
                </motion.span>
              </span>
              {rest.length > 0 && (
                <span className="block overflow-hidden pb-[0.06em]">
                  <motion.span {...rise(0.48)} className="block text-ink/30">
                    {rest.join(' ')}
                    <span className="text-brand">.</span>
                  </motion.span>
                </span>
              )}
            </>
          )}
        </h1>

        <div className="mt-10 grid items-end gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-xl">
            {cert && (
              <motion.p {...enter(0.7)} className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-surface/60 px-3.5 py-1.5 text-[12px] font-medium text-ink/80 backdrop-blur">
                <BadgeCheck className="h-4 w-4 text-brand" /> {cert}
              </motion.p>
            )}
            {(bio || canEdit) && (
              <motion.p {...enter(0.78)} className="text-[clamp(1rem,1.5vw,1.2rem)] leading-relaxed text-ink/70">
                <Editable value={bio} onSave={v => onExtras({ tagline: v })} multiline placeholder="Өөрийгөө товч танилцуул…" />
              </motion.p>
            )}
            <motion.div {...enter(0.9)} className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a href={profile.cvUrl || '#projects'} target={profile.cvUrl ? '_blank' : undefined} rel="noopener noreferrer" className="sig-btn sig-btn-solid group">
                  <span>{profile.cvUrl ? 'CV үзэх' : 'Төслүүд үзэх'}</span>
                  <span className="sig-btn-icon"><ArrowUpRight className="h-4 w-4" /></span>
                </a>
              </Magnetic>
              <Magnetic>
                <Link href="/contact" className="sig-btn group">
                  <span>Холбогдох</span>
                  <span className="sig-btn-icon"><ArrowUpRight className="h-4 w-4" /></span>
                </Link>
              </Magnetic>
              <span className="ml-1 flex flex-wrap items-center gap-2">
                {socials.map(s => (
                  <Magnetic key={s.label} strength={0.4}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="sig-icon">
                      <s.icon className="h-[17px] w-[17px]" />
                    </a>
                  </Magnetic>
                ))}
                <SocialEdit profile={profile} onProfile={onProfile} />
              </span>
            </motion.div>
          </div>
          <motion.div {...enter(1)} className="justify-self-start md:justify-self-end">
            <Portrait src={profile.profileImage} name={name} onProfile={onProfile} />
          </motion.div>
        </div>
      </motion.div>

      <motion.a {...enter(1.2)} href="#about" aria-label="Доош гүйлгэх" className="mono mt-12 hidden items-center gap-3 self-start text-[11px] uppercase tracking-[0.22em] text-ink/45 transition hover:text-ink md:flex">
        <span className="relative block h-10 w-px overflow-hidden bg-ink/15">
          <span className="site-motion absolute inset-x-0 top-0 h-1/2 bg-ink/70 [animation:site-scrollcue_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite]" />
        </span>
        Гүйлгэх
      </motion.a>
    </section>
  );
}

/** 3D only on wide screens with a fine pointer and motion allowed. */
function useDesktopMotion() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const set = () => setOn(q.matches);
    set();
    q.addEventListener('change', set);
    return () => q.removeEventListener('change', set);
  }, []);
  return on;
}

/** The light fallback for the 3D field: a sphere drawn with dots, masked to a soft edge. */
function DotOrb() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-[12%] rounded-full opacity-60 [background-image:radial-gradient(color-mix(in_srgb,var(--ink)_55%,transparent)_1px,transparent_1.3px)] [background-size:11px_11px] [mask-image:radial-gradient(circle,#000_30%,transparent_70%)]" />
      <div className="absolute inset-[30%] rounded-full bg-brand/20 blur-3xl" />
    </div>
  );
}

/** The portrait as an ID card: photo in a framed plate with corner ticks, tilting with the pointer. */
function Portrait({ src, name, onProfile }: { src?: string; name: string; onProfile: (p: Profile) => Promise<void> }) {
  return (
    <TiltCard max={7} radius="22px" className="w-[220px] sm:w-[250px]">
      <figure className="relative overflow-hidden rounded-[22px] border border-ink/15 bg-surface/80 p-2 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-ink/5">
          {src ? (
            <Photo src={src} alt={name} priority sizes="250px" className="object-cover grayscale-[35%] transition duration-700 hover:grayscale-0" />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl font-semibold text-ink/15">{initials(name)}</div>
          )}
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-transparent" />
          {(['left-2 top-2 border-l border-t', 'right-2 top-2 border-r border-t', 'left-2 bottom-2 border-l border-b', 'right-2 bottom-2 border-r border-b'] as const).map(c => (
            <span key={c} aria-hidden className={cn('absolute h-3 w-3 border-white/70', c)} />
          ))}
          <ReplaceImage folder="profile" onDone={url => onProfile({ profileImage: url })} className="absolute left-1/2 top-3 -translate-x-1/2" />
        </div>
        <figcaption className="mono flex items-center justify-between px-1.5 pb-0.5 pt-2.5 text-[10px] uppercase tracking-[0.2em] text-ink/50">
          <span>ID · {initials(name)}</span>
          <span className="text-brand">● Verified</span>
        </figcaption>
      </figure>
    </TiltCard>
  );
}

// ---------------------------------------------------------------- stats

const COLS: Record<number, string> = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-2 md:grid-cols-4' };

function Stats({ items }: { items: { value: number; label: string; suffix?: string; show: boolean }[] }) {
  const shown = items.filter(i => i.show).slice(0, 4);
  if (!shown.length) return null;
  return (
    <section aria-label="Товч үзүүлэлт" className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className={cn('grid border-t border-ink/10', COLS[shown.length])}>
        {shown.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="group border-b border-ink/10 py-7 pr-4 md:border-l md:pl-6 md:first:border-l-0 md:first:pl-0">
            <p className="mono text-[10.5px] uppercase tracking-[0.22em] text-ink/45">
              <span className="text-ink/75">[ {String(i + 1).padStart(2, '0')} ]</span> {s.label}
            </p>
            <p className="mt-4 text-[clamp(2.8rem,6vw,4.4rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums transition-colors duration-500 group-hover:text-brand">
              <CountUp value={s.value} suffix={s.suffix} />
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- bento

const TICKS = ['left-4 top-4 border-l border-t', 'right-4 top-4 border-r border-t', 'left-4 bottom-4 border-l border-b', 'right-4 bottom-4 border-r border-b'] as const;

function Bento({ profile, extras, jobs, schools, stack, roles, hobbies, onExtras }: { profile: Profile; extras: SiteExtras; jobs: Job[]; schools: School[]; stack: string[]; roles: string[]; hobbies: Hobby[]; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const current = jobs.find(j => j.current) ?? jobs[0];
  const cover = extras.nowImage || profile.homeHeroImage || hobbies.find(h => h.image)?.image || profile.aboutHeroImage || '';
  const cert = extras.certifications[0];
  const school = schools[0];
  const [copied, setCopied] = useState(false);
  const canEdit = useCanEdit();
  const since = current?.start?.getFullYear();

  return (
    <section id="about" aria-label="Товч танилцуулга" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
      <SectionHead index="01" label="Тойм" title="Товч" accent="танилцуулга" />
      <div className="grid auto-rows-[minmax(200px,auto)] gap-4 md:grid-cols-6 md:gap-5">
        {/* big picture: a framed plate with a HUD */}
        <SigCard className="min-h-[380px] p-0 md:col-span-4 md:row-span-2 md:p-0">
          {cover ? (
            <Photo src={cover} alt="" sizes="(min-width: 768px) 66vw, 100vw" className="object-cover grayscale-[40%] transition duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-hover:grayscale-0" />
          ) : (
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_srgb,var(--brand)_35%,transparent),transparent_55%)]" />
          )}
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/20" />
          {TICKS.map(c => (
            <span key={c} aria-hidden className={cn('absolute z-[1] h-4 w-4 border-white/60 transition-all duration-500 group-hover:h-6 group-hover:w-6', c)} />
          ))}
          <CardTag index="01" className="absolute inset-x-8 top-8 z-[2] text-white/70 [&_span]:text-white/85" aside={<span className="mono hidden text-white/60 sm:inline">{UB_COORDS}</span>}>
            {current?.current ? 'Одоо' : 'Сүүлд'}
          </CardTag>
          <ReplaceImage folder="now" onDone={url => onExtras({ nowImage: url })} className="absolute right-8 top-16 z-10" />
          <div className="absolute inset-x-0 bottom-0 z-[2] p-8 md:p-10">
            {since && <p className="mono text-[11px] uppercase tracking-[0.22em] text-white/55">Since {since}</p>}
            {extras.nowTitle || canEdit ? (
              <Editable as="p" value={extras.nowTitle || (current ? `${current.title} @ ${current.company}` : roles.join(' · '))} onSave={v => onExtras({ nowTitle: v })} className="mt-3 block max-w-xl text-[clamp(1.7rem,3.6vw,2.9rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white" />
            ) : (
              <p className="mt-3 max-w-xl text-[clamp(1.7rem,3.6vw,2.9rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">
                {current ? (
                  <>
                    {current.title} <span className="text-white/45">@</span> {current.company}
                  </>
                ) : (
                  roles.join(' · ')
                )}
              </p>
            )}
            <span aria-hidden className="mt-6 block h-px w-16 bg-white/50 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-40 group-hover:bg-brand" />
          </div>
        </SigCard>

        {/* languages / location */}
        <SigCard
          delay={0.08}
          index="02"
          tag={extras.languages.length > 0 || canEdit ? 'Хэл' : 'Байршил'}
          aside={extras.location && <span className="flex items-center gap-1.5 normal-case tracking-normal"><MapPin className="h-3 w-3 text-brand" />{extras.location}</span>}
          className="md:col-span-2"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 flex flex-wrap content-center gap-x-4 gap-y-1 p-3 text-[26px] font-semibold leading-tight text-ink/[0.04]">
            {[...GREETINGS, ...GREETINGS].map((g, i) => (
              <span key={i}>{g}</span>
            ))}
          </div>
          {extras.languages.length > 0 || canEdit ? (
            <>
              <p className="text-[clamp(1.7rem,2.6vw,2.1rem)] font-semibold leading-tight tracking-[-0.03em] text-brand">
                <WordCycle words={GREETINGS.slice(0, 5)} />
              </p>
              {canEdit ? (
                <div className="mt-5 rounded-2xl border border-dashed border-ink/20 px-3 py-2 text-[12px]">
                  <Editable value={extras.languages.join(', ')} placeholder="Монгол, English, 日本語" onSave={v => onExtras({ languages: v.split(',').map(x => x.trim()).filter(Boolean) })} />
                </div>
              ) : (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {extras.languages.map((l, i) => (
                    <li key={l} className="mono flex items-center gap-2 rounded-full border border-ink/15 bg-paper/60 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-ink/80">
                      <span className="text-ink/40">{String(i + 1).padStart(2, '0')}</span> {l}
                    </li>
                  ))}
                </ul>
              )}
              {canEdit && (
                <p className="mt-3 flex items-center gap-1.5 text-[12px] text-ink/60">
                  <MapPin className="h-3.5 w-3.5 text-brand" /> <Editable value={extras.location} placeholder="Байршил" onSave={v => onExtras({ location: v })} />
                </p>
              )}
            </>
          ) : (
            <>
              <p className="flex items-center gap-2 text-[1.9rem] font-semibold tracking-[-0.03em]">
                <Editable value={extras.location || 'Монгол Улс'} onSave={v => onExtras({ location: v })} />
              </p>
              {(extras.status || canEdit) && (
                <p className="mt-4 text-[13px] text-emerald-400">
                  ● <Editable value={extras.status} placeholder="Одоогийн байдал…" onSave={v => onExtras({ status: v })} />
                </p>
              )}
            </>
          )}
        </SigCard>

        {/* tech stack */}
        <SigCard delay={0.12} index="03" tag="Стек" aside={stack.length > 0 && <span>{String(Math.min(stack.length, 10)).padStart(2, '0')}</span>} className="md:col-span-2">
          <p className="text-[1.35rem] font-semibold leading-tight tracking-[-0.02em]">
            Гол ашигладаг <span className="text-ink/40">технологиуд</span>
          </p>
          {canEdit ? (
            <div className="mt-5 rounded-2xl border border-dashed border-ink/20 px-3 py-2 text-[12px]">
              <Editable multiline value={(extras.skills.length ? extras.skills : stack).join(', ')} placeholder="SQL, Power BI, Python, React…" onSave={v => onExtras({ skills: v.split(',').map(x => x.trim()).filter(Boolean).slice(0, 40) })} />
            </div>
          ) : stack.length > 0 ? (
            <ul className="mt-6 flex flex-wrap items-center gap-y-2">
              {stack.slice(0, 10).map((t, i) => (
                <li key={t} className="flex items-center">
                  {i > 0 && <FlowLine delay={(i % 4) * 0.22} />}
                  <span className="mono rounded-full border border-ink/15 bg-paper/60 px-3 py-1.5 text-[11px] tracking-[0.04em] text-ink/85 transition duration-300 hover:border-brand hover:text-ink">{t}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[13px] text-ink/50">—</p>
          )}
        </SigCard>

        {/* certificate or school */}
        <SigCard
          delay={0.04}
          index="04"
          tag={canEdit || cert ? 'Гэрчилгээ' : school ? 'Боловсрол' : 'Чиглэл'}
          aside={!canEdit && cert && <span className="text-emerald-400">● Verified</span>}
          className="md:col-span-2"
        >
          {canEdit ? (
            <>
              <ul className="space-y-2">
                {extras.certifications.map((c, i) => (
                  <li key={i} className="relative rounded-2xl border border-ink/10 bg-paper/60 p-3 pr-9 text-[12px]">
                    <RemoveButton onClick={() => onExtras({ certifications: dropAt(extras.certifications, i) })} className="h-6 w-6" />
                    <Editable as="p" value={c.name} placeholder="Гэрчилгээний нэр" onSave={v => onExtras({ certifications: setAt(extras.certifications, i, { name: v }) })} className="block text-[13px] font-bold" />
                    <p className="mt-1 flex flex-wrap gap-x-2 text-ink/55">
                      <Editable value={c.issuer} placeholder="Байгууллага" onSave={v => onExtras({ certifications: setAt(extras.certifications, i, { issuer: v }) })} />·
                      <Editable value={c.year} placeholder="Он" onSave={v => onExtras({ certifications: setAt(extras.certifications, i, { year: v }) })} />
                    </p>
                    <Editable as="p" value={c.url} placeholder="https://… баталгаажуулах холбоос" onSave={v => onExtras({ certifications: setAt(extras.certifications, i, { url: v }) })} className="mt-1 block truncate text-[11px] text-ink/40" />
                  </li>
                ))}
              </ul>
              <AddButton label="Гэрчилгээ нэмэх" className="mt-3" onClick={() => onExtras({ certifications: [...extras.certifications, { name: 'Шинэ гэрчилгээ', issuer: '', year: '', url: '' }] })} />
            </>
          ) : cert ? (
            <>
              <Ripples className="-z-10 [&>span]:left-[52px] [&>span]:top-[96px]" />
              <span className="mono grid h-12 w-12 place-items-center rounded-full border border-brand/40 bg-brand/10 text-[12px] font-semibold text-brand">{cert.issuer && cert.issuer.length <= 4 ? cert.issuer.toUpperCase() : initials(cert.issuer || cert.name)}</span>
              <p className="mt-5 text-[1.2rem] font-semibold leading-snug tracking-[-0.02em]">{cert.name}</p>
              <div className="mono mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-4 text-[11px] uppercase tracking-[0.16em] text-ink/50">
                <span>
                  {cert.issuer}
                  {cert.year && ` · ${cert.year}`}
                </span>
                {cert.url && (
                  <a href={cert.url} target="_blank" rel="noopener noreferrer" aria-label="Баталгаажсан" className="inline-flex items-center gap-1.5 text-ink/70 transition hover:text-brand">
                    <BadgeCheck className="h-4 w-4 text-emerald-400" /> <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              {extras.certifications.length > 1 && <p className="mt-3 text-[12px] text-ink/45">+ {extras.certifications.length - 1} гэрчилгээ доорх аялалд</p>}
            </>
          ) : school ? (
            <>
              <GraduationCap className="h-9 w-9 text-brand" />
              <p className="mt-4 text-lg font-semibold leading-snug">{school.degree}</p>
              <p className="mt-1 text-[13px] text-ink/60">{school.school}</p>
              {school.score && <p className="mono mt-4 inline-block rounded-full border border-ink/15 px-3 py-1 text-[11px]">{school.score}</p>}
            </>
          ) : (
            <>
              <ShieldCheck className="h-9 w-9 text-brand" />
              <p className="mt-4 text-lg font-semibold">{roles[0]}</p>
            </>
          )}
        </SigCard>

        {/* the ask: an inverted card */}
        <SigCard delay={0.1} index="05" tag="Хамтын ажил" tagClassName="text-paper/50 [&_span]:text-paper/70" className="border-ink bg-ink text-paper hover:border-ink md:col-span-2">
          <span aria-hidden className="pointer-events-none absolute -bottom-12 -right-3 select-none text-[12rem] font-semibold leading-none tracking-[-0.08em] text-paper/[0.07] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2 group-hover:rotate-[-6deg]">@</span>
          <p className="relative text-[1.65rem] font-semibold leading-[1.05] tracking-[-0.035em]">Хамтарч ажиллах уу?</p>
          <p className="relative mt-3 max-w-[26ch] text-[13px] leading-relaxed text-paper/60">Аудит, дата анализ эсвэл вэб төслийн санал байвал имэйлээр бичээрэй.</p>
          {profile.email ? (
            <button
              type="button"
              onClick={() =>
                navigator.clipboard?.writeText(profile.email!).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                })
              }
              className="group/b relative mt-7 inline-flex items-center gap-3 rounded-full bg-paper py-1.5 pl-5 pr-1.5 text-[13px] font-medium text-ink transition hover:bg-white"
            >
              {copied ? 'Хуулагдлаа!' : 'Имэйл хаягийг хуулах'}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white transition-transform duration-500 group-hover/b:rotate-[-12deg]">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</span>
            </button>
          ) : (
            <Link href="/contact" className="group/b relative mt-7 inline-flex items-center gap-3 rounded-full bg-paper py-1.5 pl-5 pr-1.5 text-[13px] font-medium text-ink transition hover:bg-white">
              Холбогдох
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white transition-transform duration-500 group-hover/b:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          )}
        </SigCard>

        {/* now: a terminal */}
        <SigCard delay={0.16} index="06" tag="Одоогийн ажил" aside={<span className="flex gap-1.5" aria-hidden><i className="h-2 w-2 rounded-full bg-ink/20" /><i className="h-2 w-2 rounded-full bg-ink/20" /><i className="h-2 w-2 rounded-full bg-brand" /></span>} className="md:col-span-2">
          <pre aria-hidden className="mono pointer-events-none absolute inset-0 -z-10 overflow-hidden p-6 pt-44 text-[11px] leading-5 text-ink/[0.1] transition-colors duration-700 [mask-image:linear-gradient(to_bottom,transparent,#000_45%)] group-hover:text-ink/[0.2]">
            {codeCard(profile, roles, extras, stack, current)}
          </pre>
          <Editable as="p" multiline value={extras.status || (current ? `${current.company}-д ${current.title.toLowerCase()} — өгөгдөл, систем, аудит.` : 'Шинэ төсөл, суралцах зүйлс.')} onSave={v => onExtras({ status: v })} className="block text-[1.05rem] font-medium leading-snug tracking-[-0.01em] text-ink/85" />
          <p className="mono mt-4 flex items-center gap-2 text-[11px] text-ink/45">
            <span className="text-brand">$</span> whoami<span className="site-motion inline-block h-3.5 w-[7px] animate-pulse bg-brand/80" />
          </p>
        </SigCard>
      </div>
    </section>
  );
}

function codeCard(profile: Profile, roles: string[], extras: SiteExtras, stack: string[], current?: Job) {
  const q = (s: string) => `'${s.replace(/'/g, '’')}'`;
  return [
    'const me = {',
    `  name: ${q(profile.name || SITE_NAME)},`,
    `  roles: [${roles.map(q).join(', ')}],`,
    current ? `  at: ${q(current.company)},` : '',
    extras.location ? `  location: ${q(extras.location)},` : '',
    `  stack: [${stack.slice(0, 6).map(q).join(', ')}],`,
    '  coffee: Infinity,',
    '};',
    '',
    'while (me.curious) {',
    '  learn(); build(); ship();',
    '}',
  ]
    .filter(Boolean)
    .join('\n');
}

// ---------------------------------------------------------------- experience

function jobIcon(title: string) {
  if (/анали|analy|data|өгөгд/i.test(title)) return BarChart3;
  if (/аудит|audit|эрсдэл|risk|хяналт/i.test(title)) return ShieldCheck;
  if (/dev|хөгжүүл|engineer|инженер|stack|программ/i.test(title)) return Code2;
  return Briefcase;
}


// ---------------------------------------------------------------- journey

type Event = { key: string; kind: string; title: string; sub: string; text?: string; icon: typeof Briefcase; url?: string };

function Journey({ jobs, schools, extras, onExtras }: { jobs: Job[]; schools: School[]; extras: SiteExtras; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const groups = useMemo(() => {
    const by = new Map<string, Event[]>();
    const add = (year: string | number | undefined, e: Event) => {
      const y = String(year ?? '').match(/\d{4}/)?.[0];
      if (!y) return;
      by.set(y, [...(by.get(y) ?? []), e]);
    };
    jobs.forEach((j, i) => add(j.start?.getFullYear(), { key: `j${i}`, kind: 'Ажил', title: j.title, sub: `${j.company} · ${j.current ? 'одоо ч ажиллаж байна' : duration(j.start, j.end)}`, text: j.description, icon: jobIcon(j.title) }));
    schools.forEach((s, i) => add(s.start?.getFullYear(), { key: `s${i}`, kind: 'Боловсрол', title: s.degree, sub: [s.school, s.score].filter(Boolean).join(' · '), icon: GraduationCap }));
    extras.certifications.forEach((c, i) => add(c.year, { key: `c${i}`, kind: 'Гэрчилгээ', title: c.name, sub: c.issuer, icon: BadgeCheck, url: c.url }));
    extras.journey.forEach(j => {
      const y = j.year.match(/\d{4}/)?.[0];
      if (y && !by.has(y)) by.set(y, []);
    });
    return [...by.entries()].sort((a, b) => Number(b[0]) - Number(a[0]));
  }, [jobs, schools, extras.certifications, extras.journey]);

  if (!groups.length) return null;

  return (
    <section id="journey" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
      <SectionHead index="05" label="Он цаг" title="Он цагийн" accent="хэлхээс" sub="Ажил, сургууль, гэрчилгээ, дурсамжаа он дарааллаар нь нэг дор харуулав.">
        <p className="mono text-[11px] uppercase tracking-[0.22em] text-ink/45">
          {groups[groups.length - 1][0]} <span className="text-ink/25">—</span> {groups[0][0]}
        </p>
      </SectionHead>
      <JourneyList groups={groups} extras={extras} onExtras={onExtras} />
    </section>
  );
}

/** The timeline itself: owns the scroll-linked trace so its ref always exists when the hook runs. */
function JourneyList({ groups, extras, onExtras }: { groups: [string, Event[]][]; extras: SiteExtras; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
  const trace = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const traceTip = useTransform(trace, v => `calc(${(v * 100).toFixed(2)}% - 5px)`);
  let n = 0;
  return (
    <ol ref={listRef} className="relative">
      <span aria-hidden className="absolute bottom-0 left-[11px] top-3 w-px bg-ink/12 md:left-[calc(30%+11px)]" />
      <motion.span aria-hidden style={{ scaleY: trace }} className="absolute bottom-0 left-[10.5px] top-3 w-[2px] origin-top bg-linear-to-b from-brand via-brand to-brand/30 md:left-[calc(30%+10.5px)]" />
      <motion.span aria-hidden style={{ top: traceTip }} className="absolute left-[11.5px] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-brand shadow-[0_0_0_6px_color-mix(in_srgb,var(--brand)_18%,transparent),0_0_18px_var(--brand)] md:left-[calc(30%+11.5px)]" />
      {groups.map(([year, events], gi) => (
        <li key={year} className="relative grid gap-6 pb-16 pl-10 last:pb-0 md:grid-cols-[30%_minmax(0,1fr)] md:gap-0 md:pl-0">
          {/* the year, sticky while its events scroll past */}
          <Reveal className="md:pr-10">
            <div className="md:sticky md:top-28">
              <p className={cn('text-[clamp(3rem,7.5vw,5.6rem)] font-semibold leading-[0.9] tracking-[-0.06em] tabular-nums transition-colors', gi === 0 ? 'text-ink' : 'text-ink/20')}>{year}</p>
              <p className="mono mt-3 text-[10.5px] uppercase tracking-[0.22em] text-ink/40">
                {gi === 0 ? 'Сүүлийн' : `−${Number(groups[0][0]) - Number(year)} жил`} · {String(events.length).padStart(2, '0')} үйл явдал
              </p>
            </div>
          </Reveal>
          <span aria-hidden className="absolute left-0 top-3 grid h-[23px] w-[23px] place-items-center rounded-full border border-ink/20 bg-paper md:left-[30%]">
            <span className={cn('h-2 w-2 rounded-full', gi === 0 ? 'bg-brand' : 'bg-ink/35')} />
          </span>
          <div className="md:pl-16">
            {events.map((e, i) => {
              const idx = String(++n).padStart(2, '0');
              return (
                <Reveal key={e.key} delay={i * 0.06}>
                  <article className={cn('group relative py-6', i > 0 ? 'border-t border-ink/10' : 'pt-1')}>
                    <div className="mono flex items-center gap-3 text-[10.5px] uppercase tracking-[0.22em] text-ink/40">
                      <span className="text-ink/70">[ {idx} ]</span>
                      <span aria-hidden className="h-px w-5 bg-ink/20 transition-all duration-500 group-hover:w-10 group-hover:bg-brand" />
                      {e.kind}
                    </div>
                    <div className="mt-4 flex gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink/15 text-ink/70 transition duration-500 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                        <e.icon className="h-[18px] w-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[clamp(1.1rem,1.8vw,1.35rem)] font-semibold leading-snug tracking-[-0.02em] transition-transform duration-500 group-hover:translate-x-1">
                          {e.url ? (
                            <a href={e.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                              {e.title} <ArrowUpRight className="inline h-4 w-4" />
                            </a>
                          ) : (
                            e.title
                          )}
                        </h3>
                        {e.sub && <p className="mt-1 text-[13px] text-ink/55">{e.sub}</p>}
                        {e.text && <p className="mt-3 max-w-2xl whitespace-pre-line text-[14px] leading-relaxed text-ink/70">{e.text}</p>}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
            <YearPhotos year={year} extras={extras} onExtras={onExtras} />
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------- contact + footer

function Contact({ profile }: { profile: Profile }) {
  return (
    <section id="contact" className="relative scroll-mt-24">
      <NextPage href="/personal" label="Хувийн амьдрал" />
      <SiteFooter profile={profile} />
    </section>
  );
}
