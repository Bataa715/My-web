'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
import { CountUp, EASE, FlowLine, Magnetic, Reveal, Ripples, SectionHead, WordCycle } from './motion';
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
        <h1 className="font-semibold leading-[0.86] tracking-[-0.06em] text-[clamp(3.4rem,12.5vw,11.5rem)]">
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
      <div className={cn('grid gap-y-8', COLS[shown.length])}>
        {shown.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="flex items-center gap-4">
            <p className="text-[clamp(2.6rem,5.5vw,3.8rem)] font-extrabold leading-none tabular-nums">
              <CountUp value={s.value} suffix={s.suffix} />
            </p>
            <p className="max-w-[8.5rem] text-[13px] leading-snug text-ink/75">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- education


// ---------------------------------------------------------------- bento

function Card({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <Reveal delay={delay} className={cn('group relative isolate overflow-hidden rounded-3xl border border-ink/10 bg-surface p-6 transition-colors duration-500 hover:border-brand/35 md:p-7', className)}>
      {children}
    </Reveal>
  );
}

function Bento({ profile, extras, jobs, schools, stack, roles, hobbies, onExtras }: { profile: Profile; extras: SiteExtras; jobs: Job[]; schools: School[]; stack: string[]; roles: string[]; hobbies: Hobby[]; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const current = jobs.find(j => j.current) ?? jobs[0];
  const cover = extras.nowImage || profile.homeHeroImage || hobbies.find(h => h.image)?.image || profile.aboutHeroImage || '';
  const cert = extras.certifications[0];
  const school = schools[0];
  const [copied, setCopied] = useState(false);
  const canEdit = useCanEdit();

  return (
    <section id="about" aria-label="Товч танилцуулга" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
      <div className="grid auto-rows-[minmax(190px,auto)] gap-5 md:grid-cols-6">
        {/* big picture card */}
        <Card className="min-h-[340px] p-0 md:col-span-4 md:row-span-2 md:p-0">
          {cover ? (
            <Photo src={cover} alt="" sizes="(min-width: 768px) 66vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
          ) : (
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_srgb,var(--brand)_35%,transparent),transparent_55%),radial-gradient(circle_at_85%_80%,#4f46e555,transparent_50%)]" />
          )}
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-transparent" />
          <ReplaceImage folder="now" onDone={url => onExtras({ nowImage: url })} className="absolute right-4 top-4 z-10" />
          <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/60">{current?.current ? 'Одоо' : 'Сүүлд'}</p>
            {extras.nowTitle || canEdit ? (
              <Editable as="p" value={extras.nowTitle || (current ? `${current.title} @ ${current.company}` : roles.join(' · '))} onSave={v => onExtras({ nowTitle: v })} className="mt-2 block max-w-xl text-[clamp(1.4rem,3vw,2.2rem)] font-bold leading-tight text-white" />
            ) : (
              <p className="mt-2 max-w-xl text-[clamp(1.4rem,3vw,2.2rem)] font-bold leading-tight text-white">
                {current ? (
                  <>
                    {current.title} <span className="text-brand">@</span> {current.company}
                  </>
                ) : (
                  roles.join(' · ')
                )}
              </p>
            )}
          </div>
        </Card>

        {/* languages / location */}
        <Card delay={0.08} className="md:col-span-2">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 flex flex-wrap content-center gap-x-4 gap-y-1 p-3 text-[26px] font-bold leading-tight text-ink/[0.05]">
            {[...GREETINGS, ...GREETINGS].map((g, i) => (
              <span key={i}>{g}</span>
            ))}
          </div>
          {extras.languages.length > 0 || canEdit ? (
            <>
              <p className="text-[13px] text-ink/60">Харилцдаг хэлүүд</p>
              <p className="mt-2 text-2xl font-bold text-brand">
                <WordCycle words={GREETINGS.slice(0, 5)} />
              </p>
              {canEdit ? (
                <div className="mt-5 rounded-2xl border border-dashed border-ink/20 px-3 py-2 text-[12px]">
                  <Editable value={extras.languages.join(', ')} placeholder="Монгол, English, 日本語" onSave={v => onExtras({ languages: v.split(',').map(x => x.trim()).filter(Boolean) })} />
                </div>
              ) : (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {extras.languages.map(l => (
                    <li key={l} className="rounded-full border border-ink/15 bg-paper/70 px-3 py-1 text-[12px]">
                      {l}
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
              <p className="text-[13px] text-ink/60">Байршил</p>
              <p className="mt-3 flex items-center gap-2 text-2xl font-bold">
                <MapPin className="h-6 w-6 shrink-0 text-brand" /> <Editable value={extras.location || 'Монгол Улс'} onSave={v => onExtras({ location: v })} />
              </p>
              {(extras.status || canEdit) && (
                <p className="mt-4 text-[13px] text-emerald-400">
                  ● <Editable value={extras.status} placeholder="Одоогийн байдал…" onSave={v => onExtras({ status: v })} />
                </p>
              )}
            </>
          )}
        </Card>

        {/* tech stack */}
        <Card delay={0.12} className="md:col-span-2">
          <p className="text-[13px] text-ink/60">Гол ашигладаг</p>
          <p className="text-xl font-bold">технологиуд</p>
          {canEdit ? (
            <div className="mt-5 rounded-2xl border border-dashed border-ink/20 px-3 py-2 text-[12px]">
              <Editable multiline value={(extras.skills.length ? extras.skills : stack).join(', ')} placeholder="SQL, Power BI, Python, React…" onSave={v => onExtras({ skills: v.split(',').map(x => x.trim()).filter(Boolean).slice(0, 40) })} />
            </div>
          ) : stack.length > 0 ? (
            <ul className="mt-5 flex flex-wrap items-center gap-y-2">
              {stack.slice(0, 10).map((t, i) => (
                <li key={t} className="flex items-center">
                  {i > 0 && <FlowLine delay={(i % 4) * 0.22} />}
                  <span className="rounded-[10px] border border-ink/15 bg-paper/70 px-2.5 py-1 text-[12px] transition group-hover:border-brand/40">{t}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[13px] text-ink/50">—</p>
          )}
        </Card>

        {/* certificate or school */}
        <Card delay={0.04} className="md:col-span-2">
          {canEdit ? (
            <>
              <p className="text-[13px] text-ink/60">Гэрчилгээ</p>
              <ul className="mt-3 space-y-2">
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
              <Ripples className="-z-10 [&>span]:left-[48px] [&>span]:top-[52px]" />
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/15 text-sm font-extrabold text-brand ring-1 ring-brand/30">{cert.issuer && cert.issuer.length <= 4 ? cert.issuer.toUpperCase() : initials(cert.issuer || cert.name)}</span>
              <p className="mt-4 text-lg font-bold leading-snug">{cert.name}</p>
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-paper/70 px-4 py-3">
                <span className="text-[12px] text-ink/60">
                  {cert.issuer}
                  {cert.year && ` · ${cert.year}`}
                </span>
                {cert.url ? (
                  <a href={cert.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[12px] font-bold text-emerald-400">
                    <BadgeCheck className="h-4 w-4" /> Баталгаажсан
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold text-emerald-400">
                    <BadgeCheck className="h-4 w-4" /> Баталгаажсан
                  </span>
                )}
              </div>
              {extras.certifications.length > 1 && <p className="mt-3 text-[12px] text-ink/45">+ {extras.certifications.length - 1} гэрчилгээ доорх аялалд</p>}
            </>
          ) : school ? (
            <>
              <GraduationCap className="h-9 w-9 text-brand" />
              <p className="mt-4 text-lg font-bold leading-snug">{school.degree}</p>
              <p className="mt-1 text-[13px] text-ink/60">{school.school}</p>
              {school.score && <p className="mt-4 inline-block rounded-full border border-ink/15 px-3 py-1 text-[12px]">{school.score}</p>}
            </>
          ) : (
            <>
              <ShieldCheck className="h-9 w-9 text-brand" />
              <p className="mt-4 text-lg font-bold">{roles[0]}</p>
            </>
          )}
        </Card>

        {/* question card */}
        <Reveal delay={0.1} className="relative overflow-hidden rounded-3xl bg-linear-to-br from-brand to-brand-strong p-6 text-white md:col-span-2 md:p-7">
          <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <p className="relative text-xl font-bold leading-snug">Хамтарч ажиллах уу?</p>
          <p className="relative mt-2 text-[13px] text-white/75">Аудит, дата анализ эсвэл вэб төслийн санал байвал имэйлээр бичээрэй.</p>
          {profile.email ? (
            <button
              onClick={() =>
                navigator.clipboard?.writeText(profile.email!).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                })
              }
              className="relative mt-6 inline-flex items-center gap-2 rounded-full bg-black/30 px-5 py-2.5 text-[12px] font-bold backdrop-blur transition hover:bg-black/45"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Хуулагдлаа!' : 'Имэйл хаягийг хуулах'}
            </button>
          ) : (
            <a href="#contact" className="relative mt-6 inline-flex items-center gap-2 rounded-full bg-black/30 px-5 py-2.5 text-[12px] font-bold backdrop-blur transition hover:bg-black/45">
              Холбогдох <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </Reveal>

        {/* code card */}
        <Card delay={0.16} className="md:col-span-2">
          <pre aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden p-5 pt-28 text-[11px] leading-5 text-ink/[0.09] transition-colors duration-700 [mask-image:linear-gradient(to_bottom,transparent,#000_45%)] group-hover:text-ink/[0.16]">
            {codeCard(profile, roles, extras, stack, current)}
          </pre>
          <p className="text-[13px] text-ink/60">Одоогийн</p>
          <p className="text-xl font-bold">ажил</p>
          <Editable as="p" multiline value={extras.status || (current ? `${current.company}-д ${current.title.toLowerCase()} — өгөгдөл, систем, аудит.` : 'Шинэ төсөл, суралцах зүйлс.')} onSave={v => onExtras({ status: v })} className="mt-4 block text-[13px] leading-relaxed text-ink/75" />
        </Card>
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

type Event = { key: string; title: string; sub: string; text?: string; icon: typeof Briefcase; url?: string };

function Journey({ jobs, schools, extras, onExtras }: { jobs: Job[]; schools: School[]; extras: SiteExtras; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const groups = useMemo(() => {
    const by = new Map<string, Event[]>();
    const add = (year: string | number | undefined, e: Event) => {
      const y = String(year ?? '').match(/\d{4}/)?.[0];
      if (!y) return;
      by.set(y, [...(by.get(y) ?? []), e]);
    };
    jobs.forEach((j, i) => add(j.start?.getFullYear(), { key: `j${i}`, title: j.title, sub: `${j.company} · ${j.current ? 'одоо ч ажиллаж байна' : duration(j.start, j.end)}`, text: j.description, icon: jobIcon(j.title) }));
    schools.forEach((s, i) => add(s.start?.getFullYear(), { key: `s${i}`, title: s.degree, sub: [s.school, s.score].filter(Boolean).join(' · '), icon: GraduationCap }));
    extras.certifications.forEach((c, i) => add(c.year, { key: `c${i}`, title: c.name, sub: c.issuer, icon: BadgeCheck, url: c.url }));
    extras.journey.forEach(j => {
      const y = j.year.match(/\d{4}/)?.[0];
      if (y && !by.has(y)) by.set(y, []);
    });
    return [...by.entries()].sort((a, b) => Number(b[0]) - Number(a[0]));
  }, [jobs, schools, extras.certifications, extras.journey]);

  if (!groups.length) return null;

  return (
    <section id="journey" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
      <div className="md:pl-[9%]">
        <SectionHead index="05" label="Он цаг" title="Он цагийн" accent="хэлхээс" sub="Ажил, сургууль, гэрчилгээ, дурсамжаа он дарааллаар нь нэг дор харуулав." />
      </div>
      <JourneyList groups={groups} extras={extras} onExtras={onExtras} />
    </section>
  );
}

/** The timeline itself: owns the scroll-linked trace so its ref always exists when the hook runs. */
function JourneyList({ groups, extras, onExtras }: { groups: [string, Event[]][]; extras: SiteExtras; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
  const trace = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const traceTip = useTransform(trace, v => `calc(${(v * 100).toFixed(2)}% - 4px)`);
  return (
      <ol ref={listRef} className="relative mt-10">
        <span aria-hidden className="absolute bottom-0 left-[19px] top-2 w-px bg-linear-to-b from-ink/25 via-ink/15 to-transparent" />
        <motion.span aria-hidden style={{ scaleY: trace }} className="fx-trace absolute bottom-0 left-[18.5px] top-2 w-[2px] rounded-full bg-linear-to-b from-[#a855f7] via-brand to-brand shadow-[0_0_12px_var(--brand)]" />
        <motion.span aria-hidden style={{ top: traceTip }} className="absolute left-[19.5px] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-brand shadow-[0_0_14px_3px_var(--brand)]" />
        {groups.map(([year, events], gi) => (
          <li key={year} className="relative grid gap-6 pb-20 pl-14 last:pb-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-12">
            <span aria-hidden className="absolute left-0 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-black ring-1 ring-ink/10">
              <span className={cn('h-3.5 w-3.5 rounded-full', gi === 0 ? 'bg-brand shadow-[0_0_14px_var(--brand)]' : 'bg-ink/40')} />
            </span>
            <Reveal>
              <p className="text-[clamp(2.6rem,6vw,4rem)] font-bold leading-none tracking-tight text-ink/45 md:sticky md:top-28">{year}</p>
            </Reveal>
            <div className="space-y-5">
              {events.map((e, i) => (
                <Reveal key={e.key} delay={i * 0.06}>
                  <div className="flex gap-4">
                    <e.icon className="mt-1 h-5 w-5 shrink-0 text-brand" />
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold leading-snug">
                        {e.url ? (
                          <a href={e.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                            {e.title} <ArrowUpRight className="inline h-4 w-4" />
                          </a>
                        ) : (
                          e.title
                        )}
                      </p>
                      {e.sub && <p className="mt-0.5 text-[12.5px] text-ink/55">{e.sub}</p>}
                      {e.text && <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed text-ink/75">{e.text}</p>}
                    </div>
                  </div>
                </Reveal>
              ))}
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
