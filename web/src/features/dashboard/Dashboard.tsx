'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { MousePointerClick, ArrowUpRight, BookOpen, Globe2, GraduationCap, Heart, LayoutGrid, Lock, Newspaper, PencilLine, UserRound } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { doc, getDoc } from '@/supabase/db';
import { TOOLS } from '@/lib/tools';
import { useUserCollection } from './data';
import { EASE, Eyebrow, SigCard } from '@/features/site/motion';
import { LocalTime, UB_COORDS } from '@/components/motion/LocalTime';

const Hub3D = dynamic(() => import('@/features/home/Hub3D'), { ssr: false, loading: () => <div className="h-full w-full" /> });

const ControlPanel = dynamic(() => import('@/features/control/ControlPanel'), { ssr: false });

const WEEKDAYS = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];

function greeting(h: number) {
  if (h < 5) return 'Шөнө оройтлоо';
  if (h < 12) return 'Өглөөний мэнд';
  if (h < 18) return 'Өдрийн мэнд';
  return 'Оройн мэнд';
}

interface Profile {
  name: string;
  role: string;
  image: string;
  isPublic: boolean;
}

/** The owner's dashboard: greeting, site numbers, tool launcher and the AI switchboard. */
export default function Dashboard() {
  return (
    <div className="classic-ui mx-auto w-full max-w-6xl space-y-5 px-4 pb-24 pt-6 sm:px-8">
      <ProfileHero />
      <MySite />
      <ToolLauncher />
      <ControlPanel />
    </div>
  );
}

function ProfileHero() {
  const { firestore, user } = useSupabase();
  const reduce = useReducedMotion();
  const [p, setP] = useState<Profile | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!firestore || !user) return;
    getDoc(doc(firestore, 'users', user.uid))
      .then(s => {
        const d = (s.exists() ? s.data() : {}) ?? {};
        setP({ name: String(d.name ?? ''), role: String(d.role ?? ''), image: String(d.profileImage ?? ''), isPublic: !!d.portfolioPublic });
      })
      .catch(() => setP({ name: '', role: '', image: '', isPublic: false }));
  }, [firestore, user]);

  const full = p?.name.trim() ?? '';
  // "Б.Батмягмар" → "Батмягмар"; "First Last" → "First"
  const first = full.replace(/^[^\s.]{1,3}\.\s*/, '').split(/\s+/)[0] ?? '';
  const enter = (d: number) => ({ initial: reduce ? false : { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, ease: EASE, delay: d } });

  return (
    <section className="relative pb-6 pt-4">
      {/* HUD line */}
      <motion.div {...enter(0.05)} className="mono flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4 text-[11px] uppercase tracking-[0.2em] text-ink/50">
        <span className="flex items-center gap-3">
          <span className="relative flex h-2 w-2">
            <span className="site-motion absolute inset-0 animate-ping rounded-full bg-brand/60 [animation-duration:2.4s]" />
            <span className="relative h-2 w-2 rounded-full bg-brand" />
          </span>
          Самбар
          <span aria-hidden className="h-px w-6 bg-ink/25" />
          {now ? (
            <span>
              <span>{`${now.getMonth() + 1}-р сарын ${now.getDate()}`}</span>, <span>{WEEKDAYS[now.getDay()]}</span>
            </span>
          ) : (
            '\u00a0'
          )}
        </span>
        <span className="flex items-center gap-3">
          <span className="hidden sm:inline">УБ · {UB_COORDS}</span>
          <span aria-hidden className="hidden h-px w-6 bg-ink/25 sm:block" />
          <LocalTime />
        </span>
      </motion.div>

      <div className="mt-12 flex flex-col gap-10 md:mt-16 md:flex-row md:items-end md:justify-between">
        <div className="flex items-end gap-6">
          <motion.div {...enter(0.15)} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[20px] border border-ink/15 bg-ink/5 p-1 sm:h-24 sm:w-24">
            <div className="relative h-full w-full overflow-hidden rounded-[15px]">
              {p?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <UserRound className="absolute inset-0 m-auto h-10 w-10 text-ink/30" aria-hidden />
              )}
            </div>
          </motion.div>
          <div className="min-w-0">
            <h1 className="text-[clamp(2.2rem,6vw,4.4rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span className="block" initial={reduce ? false : { y: '108%' }} animate={{ y: '0%' }} transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}>
                  {now ? greeting(now.getHours()) : '\u00a0'}
                  {!first && <span className="text-brand">.</span>}
                </motion.span>
              </span>
              {first && (
                <span className="block overflow-hidden pb-[0.06em]">
                  <motion.span className="block text-ink/35" initial={reduce ? false : { y: '108%' }} animate={{ y: '0%' }} transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}>
                    {first}
                    <span className="text-brand">.</span>
                  </motion.span>
                </span>
              )}
            </h1>
            {p?.role && <motion.p {...enter(0.45)} className="mono mt-4 truncate text-[11px] uppercase tracking-[0.22em] text-brand">{p.role}</motion.p>}
          </div>
        </div>

        <motion.div {...enter(0.5)} className="flex flex-wrap gap-3 md:justify-end">
          <Link href="/" className="sig-btn sig-btn-solid group">
            <span>Портфолио засах</span>
            <span className="sig-btn-icon">
              <PencilLine className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/personal" className="sig-btn group">
            <span>Хувийн амьдрал</span>
            <span className="sig-btn-icon">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </motion.div>
      </div>
      {p && (
        <motion.p {...enter(0.6)} className="mono mt-10 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-ink/12 bg-surface/50 px-4 py-2 text-[10.5px] uppercase tracking-[0.16em] text-ink/60">
          {p.isPublic ? <Globe2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden /> : <Lock className="h-3.5 w-3.5" aria-hidden />}
          Портфолио {p.isPublic ? 'нийтэд нээлттэй — зочид харж чадна.' : 'хувийн — зөвхөн чи харна.'}
        </motion.p>
      )}
    </section>
  );
}

/** Counts from the parts of the site that are about me. */
function MySite() {
  const hobbies = useUserCollection('hobbies');
  const education = useUserCollection('education');
  const experiences = useUserCollection('experiences');
  const blog = useUserCollection('blog');
  const posts = blog.docs.filter(d => d.data.published !== false).length;

  const tiles = [
    { label: 'Хэрэгсэл', value: TOOLS.length, icon: LayoutGrid, href: '/dashboard#tools' },
    { label: 'Хобби', value: hobbies.docs.length, icon: Heart, href: '/personal', loading: hobbies.loading },
    { label: 'Боловсрол, туршлага', value: education.docs.length + experiences.docs.length, icon: GraduationCap, href: '/#education', loading: education.loading || experiences.loading },
    { label: 'Блог нийтлэл', value: posts, icon: blog.docs.length ? Newspaper : BookOpen, href: '/blog', loading: blog.loading },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {tiles.map((t, i) => (
        <Link key={t.label} href={t.href} className="block">
          <SigCard delay={i * 0.06} index={String(i + 1).padStart(2, '0')} aside={<ArrowUpRight className="h-4 w-4 text-ink/30 transition duration-500 group-hover:rotate-45 group-hover:text-brand" aria-hidden />} className="h-full p-5 md:p-6">
            <t.icon className="h-5 w-5 text-ink/40 transition duration-500 group-hover:text-brand" aria-hidden />
            <p className="mt-6 text-[clamp(2.4rem,4vw,3.2rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums">{t.loading ? '…' : String(t.value).padStart(2, '0')}</p>
            <p className="mono mt-3 truncate text-[10.5px] uppercase tracking-[0.18em] text-ink/50">{t.label}</p>
          </SigCard>
        </Link>
      ))}
    </div>
  );
}

/** One click into any tool. */
function ToolLauncher() {
  // just the planets, centred, no frame: click one to open its tool
  return (
    <section id="tools" className="relative scroll-mt-24 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
        <div>
          <Eyebrow index="05">Хэрэгсэл</Eyebrow>
          <h2 className="mt-5 text-[clamp(2rem,4.6vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
            Хэрэгслийн <span className="text-ink/35">орчлон</span>
          </h2>
        </div>
        <p className="mono flex items-center gap-2 text-[10.5px] uppercase tracking-[0.18em] text-ink/45">
          <MousePointerClick className="h-4 w-4" /> Гараг дээр дарж нээ · хулганаар эргүүл
        </p>
      </div>
      <div className="relative mx-auto h-[360px] max-w-4xl sm:h-[460px] lg:h-[540px]">
        <div aria-hidden className="pointer-events-none absolute inset-[22%] rounded-full bg-brand/15 blur-3xl" />
        <Hub3D dark />
      </div>
    </section>
  );
}
