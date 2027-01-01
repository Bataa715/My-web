'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { MousePointerClick, ArrowUpRight, BookOpen, Globe2, GraduationCap, Heart, LayoutGrid, Lock, Newspaper, PencilLine, UserRound } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { doc, getDoc } from '@/supabase/db';
import { TOOLS } from '@/lib/tools';
import { useUserCollection } from './data';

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

const card = 'rounded-3xl border border-ink/10 bg-surface/80 backdrop-blur-sm';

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

  const first = p?.name.split(/\s+/)[0] ?? '';

  return (
    <section className={`${card} relative overflow-hidden p-5 sm:p-8`}>
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/15 blur-3xl" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-brand/60 bg-ink/5 sm:h-24 sm:w-24">
            {p?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt="" className="h-full w-full object-cover" />
            ) : (
              <UserRound className="absolute inset-0 m-auto h-10 w-10 text-ink/30" aria-hidden />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brand">
              {now ? (
              <>
                <span>{`${now.getMonth() + 1}-р сарын ${now.getDate()}`}</span>, <span>{WEEKDAYS[now.getDay()]}</span>
              </>
            ) : (
              '\u00a0'
            )}
            </p>
            <h1 className="mt-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {now ? greeting(now.getHours()) : '\u00a0'}
              {first && <span className="text-brand">, {first}</span>}
            </h1>
            {p?.role && <p className="mt-1 truncate text-sm text-ink/60">{p.role}</p>}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 md:justify-end">
          <Link href="/" className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-strong">
            <PencilLine className="h-4 w-4" /> Портфолио засах
          </Link>
          <Link href="/personal" className="fx-outline h-10 px-5 text-[13px]">
            <UserRound className="h-4 w-4" /> Хувийн амьдрал
          </Link>
        </div>
      </div>
      {p && (
        <p className="relative mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-ink/10 bg-paper/60 px-4 py-2 text-xs text-ink/65">
          {p.isPublic ? <Globe2 className="h-3.5 w-3.5 text-state-ok" aria-hidden /> : <Lock className="h-3.5 w-3.5" aria-hidden />}
          Портфолио {p.isPublic ? 'нийтэд нээлттэй — зочид харж чадна.' : 'хувийн — зөвхөн чи харна.'}
        </p>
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
      {tiles.map(t => (
        <Link key={t.label} href={t.href} className={`${card} group flex items-center gap-4 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/50`}>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand/12 text-brand">
            <t.icon className="h-5 w-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-3xl font-bold leading-none tabular-nums">{t.loading ? '…' : t.value}</span>
            <span className="mt-1.5 block truncate text-[12px] text-ink/55">{t.label}</span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-ink/25 transition group-hover:text-brand" aria-hidden />
        </Link>
      ))}
    </div>
  );
}

/** One click into any tool. */
function ToolLauncher() {
  return (
    <section id="tools" className={`${card} scroll-mt-24 overflow-hidden p-5 sm:p-6`}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-bold">Хэрэгсэл</h2>
        <p className="hidden items-center gap-2 text-[11.5px] text-ink/45 lg:flex">
          <MousePointerClick className="h-4 w-4" /> Гараг дээр дарж нээ · хулганаар эргүүл
        </p>
      </div>
      <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative h-[320px] sm:h-[400px] lg:h-[440px]">
          <div aria-hidden className="pointer-events-none absolute inset-[14%] rounded-full bg-brand/15 blur-3xl" />
          <Hub3D dark />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {TOOLS.map(t => (
            <Link
              key={t.id}
              href={t.href}
              className="group flex flex-col items-start gap-3 rounded-2xl border border-ink/10 bg-paper/50 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[color:var(--c)]"
              style={{ ['--c' as string]: t.color }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl text-white transition group-hover:scale-110" style={{ background: `linear-gradient(135deg, ${t.color}, color-mix(in srgb, ${t.color} 55%, #000))` }}>
                <t.icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-[13px] font-semibold leading-tight">{t.title}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
