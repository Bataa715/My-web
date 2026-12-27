'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, BadgeCheck, Briefcase, Check, Copy, Facebook, FileText, Github, GraduationCap, Instagram, Linkedin, Mail, MapPin, PencilLine } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { PublicPortfolioProvider } from '@/features/portfolio/public';
import HomeProviders from '@/features/portfolio/context/HomeProviders';
import { useEducation } from '@/features/portfolio/context/EducationContext';
import { useHobbies } from '@/features/portfolio/context/HobbyContext';
import type { Education, Experience, Hobby } from '@/lib/types';
import type { SiteExtras } from '@/lib/site-extras';
import { useExperience } from '@/features/portfolio/context/ExperienceContext';
import { SITE_NAME } from '@/lib/brand';
import { cn } from '@/lib/utils';
import { CountUp, EASE, Marquee, Reveal, SectionHead, SplitText, Spotlight, WordCycle } from './motion';
import { duration, fmtMonth, toDate, useExtras, useGithub, useProfile, yearsOfExperience, type Profile } from './data';
import { Projects } from './Projects';
import { HobbiesPreview } from './Hobbies';

const ExtrasEditor = dynamic(() => import('./ExtrasEditor'), { ssr: false });

const display = { fontFamily: 'var(--font-display), ui-serif, Georgia, serif' };
const GREETINGS = ['Сайн байна уу', 'Hello', 'こんにちは', 'Bonjour', '안녕하세요', 'Hola'];

/**
 * The public face of the site: a professional portfolio. Visitors see the
 * published profile; the owner sees live data and can edit it. Everything
 * private (tools, AI companies, dashboard) sits behind the owner login.
 */
export default function Portfolio() {
  const { user } = useSupabase();
  const inner = (
    <HomeProviders>
      <PortfolioInner />
    </HomeProviders>
  );
  return user ? inner : <PublicPortfolioProvider>{inner}</PublicPortfolioProvider>;
}

function PortfolioInner() {
  const { user } = useSupabase();
  const { profile } = useProfile();
  const { extras, save } = useExtras();
  const { experiences } = useExperience();
  const { education } = useEducation();
  const { hobbies } = useHobbies();
  const gh = useGithub(extras.github || profile.github);
  return <PortfolioView owner={!!user} profile={profile} extras={extras} onSaveExtras={save} experiences={experiences} education={education} hobbies={hobbies} gh={gh} />;
}

export interface PortfolioViewProps {
  owner: boolean;
  profile: Profile;
  extras: SiteExtras;
  onSaveExtras: (v: SiteExtras) => Promise<void>;
  experiences: Experience[];
  education: Education[];
  hobbies: Hobby[];
  gh: ReturnType<typeof useGithub>;
}

/** The page itself, from plain data (also used for previews). */
export function PortfolioView({ owner, profile, extras, onSaveExtras: save, experiences, education, hobbies, gh }: PortfolioViewProps) {
  const user = owner;
  const [editing, setEditing] = useState(false);

  const jobs = useMemo(
    () =>
      experiences
        .map(e => ({ ...e, start: toDate(e.startDate), end: e.current ? null : toDate(e.endDate) }))
        .sort((a, b) => (b.start?.getTime() ?? 0) - (a.start?.getTime() ?? 0)),
    [experiences]
  );
  const schools = useMemo(
    () => education.map(e => ({ ...e, start: toDate(e.startDate), end: toDate(e.endDate) })).sort((a, b) => (b.start?.getTime() ?? 0) - (a.start?.getTime() ?? 0)),
    [education]
  );
  const years = yearsOfExperience(jobs);
  const companies = new Set(jobs.map(j => j.company.trim().toLowerCase()).filter(Boolean)).size;

  const roles = (extras.headline || profile.role || 'Data Analyst · Full Stack Developer')
    .split(/\s*[·|•,]\s*/)
    .filter(Boolean);

  return (
    <div className="relative isolate overflow-x-clip text-ink">
      <ScrollBar />
      <Hero profile={profile} roles={roles} tagline={extras.tagline} location={extras.location} status={extras.status} />

      <Stats
        items={[
          { value: Math.max(1, Math.floor(years)), suffix: '+', label: 'Жилийн туршлага', show: jobs.length > 0 },
          { value: companies, label: 'Байгууллага', show: companies > 0 },
          { value: gh.data?.user.repos ?? 0, suffix: '+', label: 'GitHub төсөл', show: !!gh.data },
          { value: extras.certifications.length, label: 'Мэргэжлийн гэрчилгээ', show: extras.certifications.length > 0 },
          { value: schools.length, label: 'Боловсрол', show: schools.length > 0 },
        ]}
      />

      {jobs.length > 0 && (
        <section id="experience" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 md:py-32">
          <SectionHead index="01" kicker="Ажлын туршлага" title="Туршлага" />
          <ol className="relative">
            <span aria-hidden className="absolute left-[7px] top-2 bottom-2 w-px bg-linear-to-b from-brand via-ink/20 to-transparent md:left-[calc(25%+7px)]" />
            {jobs.map((j, i) => (
              <Reveal as="li" key={j.id ?? i} delay={i * 0.05} className="relative grid gap-3 pb-14 pl-8 last:pb-0 md:grid-cols-[25%_1fr] md:gap-10 md:pl-0">
                <span aria-hidden className={cn('absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 bg-paper md:left-[25%]', j.current ? 'border-brand' : 'border-ink/40')}>
                  {j.current && <span className="absolute inset-0.5 animate-ping rounded-full bg-brand/60" />}
                </span>
                <div className="text-[12px] uppercase tracking-[0.18em] text-ink/50 md:pr-10 md:text-right">
                  <p className="tabular-nums">
                    {fmtMonth(j.start)} — {j.current ? 'Одоог хүртэл' : fmtMonth(j.end)}
                  </p>
                  <p className="mt-1 normal-case tracking-normal text-ink/40">{duration(j.start, j.end)}</p>
                </div>
                <div className="md:pl-10">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">{j.title}</h3>
                    {j.current && <span className="border border-brand/40 bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand">Одоо</span>}
                  </div>
                  <p className="mt-1 flex items-center gap-2 text-[15px] text-ink/70">
                    <Briefcase className="h-4 w-4 text-brand" aria-hidden />
                    {j.company}
                  </p>
                  {j.description && <p className="mt-4 max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-ink/65">{j.description}</p>}
                </div>
              </Reveal>
            ))}
          </ol>
        </section>
      )}

      {extras.certifications.length > 0 && (
        <section id="certifications" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 md:py-32">
          <SectionHead index="02" kicker="Баталгаажсан мэдлэг" title="Гэрчилгээ" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {extras.certifications.map((c, i) => (
              <Reveal key={`${c.name}-${i}`} delay={(i % 3) * 0.08}>
                <Spotlight className="flex h-full flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-ink/15 bg-paper text-sm font-bold tracking-wider text-brand">
                      {initials(c.issuer || c.name)}
                    </span>
                    {c.year && <span className="text-[12px] tabular-nums text-ink/45">{c.year}</span>}
                  </div>
                  <h3 className="mt-6 text-lg font-semibold leading-snug">{c.name}</h3>
                  <p className="mt-1 text-sm text-ink/60">{c.issuer}</p>
                  <div className="mt-auto pt-6">
                    {c.url ? (
                      <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-brand">
                        <BadgeCheck className="h-4 w-4" /> Баталгаажуулах <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/spot:-translate-y-0.5 group-hover/spot:translate-x-0.5" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/45">
                        <BadgeCheck className="h-4 w-4" /> Гэрчилгээтэй
                      </span>
                    )}
                  </div>
                </Spotlight>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <Projects index="03" gh={gh} />

      <Skills skills={extras.skills} languages={[...new Set(gh.data?.repos.map(r => r.language).filter(Boolean) ?? [])]} spoken={extras.languages} />

      {schools.length > 0 && (
        <section id="education" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 md:py-32">
          <SectionHead index="04" kicker="Суурь мэдлэг" title="Боловсрол" />
          <div className="border-t border-ink/12">
            {schools.map((s, i) => (
              <Reveal key={s.id ?? i} delay={i * 0.05}>
                <div className="group grid gap-2 border-b border-ink/12 py-8 transition-colors hover:bg-surface/60 md:grid-cols-[1fr_2fr_auto] md:items-center md:gap-8 md:px-4">
                  <p className="text-[12px] uppercase tracking-[0.18em] tabular-nums text-ink/50">
                    {s.start?.getFullYear() ?? ''} — {s.end?.getFullYear() ?? ''}
                  </p>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight md:text-2xl">{s.degree}</h3>
                    <p className="mt-1 flex items-center gap-2 text-ink/65">
                      <GraduationCap className="h-4 w-4 text-brand" aria-hidden />
                      {s.school}
                    </p>
                  </div>
                  {s.score && <p className="text-sm font-semibold text-ink/70 md:text-right">{s.score}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <HobbiesPreview index="05" hobbies={hobbies} />

      <Contact profile={profile} />

      {user && (
        <>
          <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
            <button onClick={() => setEditing(true)} className="inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-paper shadow-lg transition hover:bg-brand hover:border-brand">
              <PencilLine className="h-4 w-4" /> Портфолио засах
            </button>
            <Link href="/about" className="border border-ink/20 bg-surface/90 px-3 py-1.5 text-[11px] text-ink/70 backdrop-blur hover:text-ink">
              Туршлага, боловсрол засах →
            </Link>
          </div>
          {editing && <ExtrasEditor value={extras} onClose={() => setEditing(false)} onSave={save} githubFallback={profile.github ?? ''} />}
        </>
      )}
    </div>
  );
}

const initials = (s: string) =>
  s
    .split(/\s+/)
    .filter(w => /\p{L}/u.test(w))
    .slice(0, 2)
    .map(w => w.match(/\p{L}/u)![0].toUpperCase())
    .join('') || '★';

function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-brand" style={{ scaleX: x }} />;
}

// ---------------------------------------------------------------- hero

function Hero({ profile, roles, tagline, location, status }: { profile: Profile; roles: string[]; tagline: string; location: string; status: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const imgY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 90]);
  const textY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : -60]);
  const name = (profile.name || SITE_NAME).trim();
  const [first, ...rest] = name.split(/\s+/);
  const bio = tagline || profile.bio || '';
  const socials = socialLinks(profile);

  return (
    <section id="top" className="relative mx-auto flex min-h-[calc(100svh-72px)] max-w-7xl flex-col justify-center px-5 pb-16 pt-10 sm:px-8">
      {/* drafting grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] [background-image:linear-gradient(color-mix(in_srgb,var(--ink)_7%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--ink)_7%,transparent)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_at_40%_40%,#000_20%,transparent_75%)]" />

      <div className="grid items-center gap-12 lg:grid-cols-[1.35fr_1fr]">
        <motion.div style={{ y: textY }}>
          <motion.p initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-ink/55">
            <span className="text-brand">
              <WordCycle words={GREETINGS} />
            </span>
            <span className="h-px w-8 bg-ink/25" />
            <span>Портфолио</span>
          </motion.p>

          <h1 className="mt-6 text-[clamp(3.2rem,9.5vw,8.5rem)] font-semibold leading-[0.88] tracking-[-0.03em]" style={display}>
            <SplitText text={first} delay={0.15} />
            {rest.length > 0 && (
              <>
                <br />
                <SplitText text={rest.join(' ')} delay={0.3} className="italic text-brand" />
              </>
            )}
          </h1>

          <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}>
            <p className="mt-8 flex flex-wrap items-center gap-2 text-lg font-medium sm:text-xl">
              {roles.map((r, i) => (
                <span key={r} className="flex items-center gap-2">
                  {i > 0 && <span className="h-1.5 w-1.5 rotate-45 bg-brand" aria-hidden />}
                  {r}
                </span>
              ))}
            </p>
            {bio && <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-ink/65">{bio}</p>}

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#projects" className="group inline-flex items-center gap-2 bg-ink px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-paper transition hover:bg-brand">
                Төслүүд үзэх <ArrowDownRight className="h-4 w-4 transition-transform group-hover:rotate-[-45deg]" />
              </a>
              {profile.cvUrl && (
                <a href={profile.cvUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-ink/30 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition hover:border-ink">
                  <FileText className="h-4 w-4" /> CV
                </a>
              )}
              <a href="#contact" className="inline-flex items-center gap-2 px-3 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/70 underline-offset-8 hover:text-ink hover:underline">
                Холбогдох
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-5 text-[13px] text-ink/60">
              {status && (
                <span className="inline-flex items-center gap-2 border border-emerald-600/30 bg-emerald-600/5 px-3 py-1.5 text-emerald-700 dark:text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/70" />
                    <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  {status}
                </span>
              )}
              {location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> {location}
                </span>
              )}
              <span className="flex items-center gap-1">
                {socials.map(s => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex h-9 w-9 items-center justify-center border border-transparent text-ink/60 transition hover:border-ink/20 hover:text-ink">
                    <s.icon className="h-4 w-4" />
                  </a>
                ))}
              </span>
            </div>
          </motion.div>
        </motion.div>

        <motion.div style={{ y: imgY }} className="relative mx-auto mb-6 w-full max-w-[300px] sm:max-w-[420px] lg:mb-0">
          <Portrait src={profile.profileImage} name={name} roles={roles} />
        </motion.div>
      </div>

      <a href="#experience" aria-label="Доош гүйлгэх" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-ink/40 md:flex">
        <span className="relative h-10 w-px overflow-hidden bg-ink/15">
          <span className="absolute inset-x-0 top-0 h-1/2 bg-brand motion-safe:animate-[site-scrollcue_1.8s_ease-in-out_infinite]" />
        </span>
        Scroll
      </a>
    </section>
  );
}

/** Arched portrait with a slowly turning text ring. */
function Portrait({ src, name, roles }: { src?: string; name: string; roles: string[] }) {
  const reduce = useReducedMotion();
  const ring = `${roles.join(' • ')} • ${name} • `.toUpperCase();
  return (
    <motion.div initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3, ease: EASE, delay: 0.2 }} className="relative">
      <motion.div
        initial={reduce ? false : { clipPath: 'inset(100% 0 0 0)' }}
        animate={{ clipPath: 'inset(0% 0 0 0)' }}
        transition={{ duration: 1.3, ease: EASE, delay: 0.2 }}
        className="relative aspect-[4/5] overflow-hidden rounded-t-full border border-ink/15 bg-surface"
      >
        {src ? (
          <Image src={src} alt={name} fill priority quality={90} sizes="(min-width: 1024px) 420px, 80vw" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-8xl font-semibold text-ink/15" style={display}>
            {initials(name)}
          </div>
        )}
        {src && <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent" />}
      </motion.div>
      <svg aria-hidden viewBox="0 0 200 200" className="absolute -bottom-6 -left-3 h-28 w-28 text-ink motion-safe:animate-[spin_24s_linear_infinite] sm:-bottom-10 sm:-left-10 sm:h-40 sm:w-40">
        <defs>
          <path id="site-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="96" className="fill-paper" />
        <text className="fill-current text-[13px] font-semibold tracking-[0.2em]">
          <textPath href="#site-ring">{ring.slice(0, 64)}</textPath>
        </text>
        <circle cx="100" cy="100" r="6" className="fill-brand" />
      </svg>
    </motion.div>
  );
}

function socialLinks(p: Profile) {
  const linkedin = p.personalInfo?.find(x => /linkedin/i.test(x.label) || /linkedin\.com/i.test(x.value))?.value;
  return [
    { href: p.github, label: 'GitHub', icon: Github },
    { href: linkedin && /^https?:\/\//.test(linkedin) ? linkedin : '', label: 'LinkedIn', icon: Linkedin },
    { href: p.instagram, label: 'Instagram', icon: Instagram },
    { href: p.facebook, label: 'Facebook', icon: Facebook },
    { href: p.email ? `mailto:${p.email}` : '', label: 'Имэйл', icon: Mail },
  ].filter((s): s is { href: string; label: string; icon: typeof Github } => !!s.href);
}

// ---------------------------------------------------------------- stats

const COLS: Record<number, string> = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-2 md:grid-cols-4' };

function Stats({ items }: { items: { value: number; label: string; suffix?: string; decimals?: number; show: boolean }[] }) {
  const shown = items.filter(i => i.show);
  if (!shown.length) return null;
  return (
    <section aria-label="Товч үзүүлэлт" className="border-y border-ink/12 bg-surface/50">
      <div className={cn('mx-auto grid max-w-7xl divide-ink/12 px-5 sm:px-8', COLS[Math.min(4, shown.length)], 'divide-x')}>
        {shown.slice(0, 4).map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="px-4 py-10 first:pl-0 md:px-8 md:py-14">
            <p className="text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-none tracking-tight" style={display}>
              <CountUp value={s.value} suffix={s.suffix} decimals={s.decimals} />
            </p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/50">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- skills

function Skills({ skills, languages, spoken }: { skills: string[]; languages: string[]; spoken: string[] }) {
  const tech = skills.length ? skills : languages;
  if (!tech.length && !spoken.length) return null;
  const chip = (t: string, k: number, accent = false) => (
    <span key={`${t}-${k}`} className={cn('whitespace-nowrap border px-5 py-2.5 text-sm font-medium', accent ? 'border-brand/30 bg-brand/5 text-brand' : 'border-ink/15 bg-surface')}>
      {t}
    </span>
  );
  return (
    <section id="skills" aria-label="Ур чадвар" className="scroll-mt-24 py-16">
      <div className="mx-auto mb-8 max-w-7xl px-5 sm:px-8">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-ink/50">Ур чадвар ба хэрэгслүүд</p>
        </Reveal>
      </div>
      {tech.length > 0 && <Marquee speed={Math.max(24, tech.length * 3)}>{tech.map((t, k) => chip(t, k))}</Marquee>}
      {(spoken.length > 0 || languages.length > 0) && (
        <Marquee speed={Math.max(28, (spoken.length + languages.length) * 4)} reverse className="mt-3">
          {[...spoken.map((t, k) => chip(t, k, true)), ...(skills.length ? languages.map((t, k) => chip(t, k + 100)) : [])]}
        </Marquee>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- contact

function Contact({ profile }: { profile: Profile }) {
  const [copied, setCopied] = useState(false);
  const socials = socialLinks(profile);
  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden border-t border-ink/12 bg-ink text-paper">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand/25 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-36">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-paper/50">06 — Холбоо барих</p>
          <h2 className="mt-6 max-w-4xl text-[clamp(2.6rem,7vw,6.5rem)] font-semibold leading-[0.92] tracking-[-0.02em]" style={display}>
            Хамтдаа <span className="italic text-brand">өгөгдлөөс</span> үнэ цэн бүтээе.
          </h2>
        </Reveal>
        <Reveal delay={0.12}>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            {profile.email && (
              <>
                <a href={`mailto:${profile.email}`} className="group inline-flex items-center gap-3 bg-paper px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-brand hover:text-white">
                  <Mail className="h-4 w-4" /> Имэйл илгээх <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(profile.email!).then(() => {
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    });
                  }}
                  className="inline-flex items-center gap-2 border border-paper/25 px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.2em] text-paper/80 transition hover:border-paper"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Хуулагдлаа' : profile.email}
                </button>
              </>
            )}
          </div>
          {socials.length > 0 && (
            <div className="mt-16 grid border-t border-paper/15 sm:grid-cols-2 lg:grid-cols-4">
              {socials.map(s => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between border-b border-paper/15 py-6 pr-6 text-lg transition-colors hover:text-brand sm:[&:nth-child(odd)]:border-r lg:border-r lg:pl-6 lg:first:pl-0 lg:last:border-r-0">
                  <span className="flex items-center gap-3">
                    <s.icon className="h-5 w-5" /> {s.label}
                  </span>
                  <ArrowUpRight className="h-5 w-5 opacity-40 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
