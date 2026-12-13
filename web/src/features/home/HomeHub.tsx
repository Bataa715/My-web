'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, LayoutDashboard, MousePointerClick, UserRound } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { doc, getDoc } from '@/supabase/db';
import { useTheme } from '@/providers/ThemeProvider';
import { TOOL_GROUPS, TOOLS } from '@/lib/tools';

const Hub3D = dynamic(() => import('./Hub3D'), { ssr: false, loading: () => <div className="h-full w-full" /> });

const WEEKDAYS = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];

function greeting(h: number) {
  if (h < 5) return 'Шөнө оройтлоо';
  if (h < 12) return 'Өглөөний мэнд';
  if (h < 18) return 'Өдрийн мэнд';
  return 'Оройн мэнд';
}

/**
 * Home: a personal hub. A 3D orbit of every tool up top, the same tools as a
 * plain grid below (#tools) for quick, accessible access.
 */
export default function HomeHub() {
  const { user, firestore } = useSupabase();
  const { isDark } = useTheme();
  const reduce = useReducedMotion();
  const [now, setNow] = useState<Date | null>(null);
  const [name, setName] = useState('');

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!firestore || !user) return;
    getDoc(doc(firestore, 'users', user.uid))
      .then(s => s.exists() && setName(String(s.data()?.name ?? '').split(/\s+/)[0] ?? ''))
      .catch(() => {});
  }, [firestore, user]);

  // honour /#tools links from the tool pages
  useEffect(() => {
    if (window.location.hash === '#tools') setTimeout(() => document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth' }), 150);
  }, []);

  const fade = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay } });

  return (
    <div className="relative isolate overflow-x-clip">
      {/* ---------------- hero with the 3D hub */}
      <section className="relative mx-auto grid max-w-7xl lg:min-h-[calc(100svh-80px)] items-center gap-6 px-4 pb-10 pt-6 sm:px-8 lg:grid-cols-[0.9fr_1.4fr]">
        <div className="relative z-10 order-2 lg:order-1">
          <motion.p {...fade(0)} className="text-[10px] font-semibold uppercase tracking-[0.3em] text-brand">
            MyWord · {now ? `${now.getMonth() + 1}-р сарын ${now.getDate()}, ${WEEKDAYS[now.getDay()]}` : ' '}
          </motion.p>
          <motion.h1 {...fade(0.08)} className="mt-3 text-[clamp(2.6rem,6vw,4.8rem)] leading-[0.95]" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
            {now ? greeting(now.getHours()) : ' '}
            {name && (
              <>
                ,<br />
                <span className="italic text-brand">{name}</span>
              </>
            )}
          </motion.h1>
          <motion.p {...fade(0.16)} className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/65">
            Өнөөдөр юу хийх вэ? Хэл сурах, код бичих, AI компаниа удирдах, эсвэл зүгээр л төвлөрөх — бүгд нэг дор.
          </motion.p>
          <motion.div {...fade(0.24)} className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <Link href="/dashboard" className="group inline-flex items-center gap-2 bg-brand px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-brand-strong">
                <LayoutDashboard className="h-4 w-4" /> Самбар
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            ) : (
              <Link href="/login" className="group inline-flex items-center gap-2 bg-brand px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-brand-strong">
                Нэвтрэх <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
            <Link href="/about" className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-ink hover:text-paper">
              <UserRound className="h-4 w-4" /> Миний тухай
            </Link>
          </motion.div>
          <motion.p {...fade(0.32)} className="mt-6 hidden items-center gap-2 text-xs text-ink/45 lg:flex">
            <MousePointerClick className="h-4 w-4" /> Гараг дээр дарж хэрэгслээ нээ · хулганаа хөдөлгөж эргүүл
          </motion.p>
        </div>

        <div className="relative order-1 h-[44svh] min-h-[300px] lg:order-2 lg:h-[78svh]">
          {/* soft glow behind the scene */}
          <div aria-hidden className="pointer-events-none absolute inset-[12%] rounded-full bg-brand/15 blur-3xl" />
          <Hub3D dark={isDark} />
        </div>
      </section>

      {/* ---------------- the same tools as a grid */}
      <section id="tools" className="relative mx-auto max-w-7xl scroll-mt-24 px-4 pb-24 sm:px-8">
        <div className="mb-8 flex items-end justify-between gap-4 border-b border-ink/15 pb-4">
          <h2 className="text-3xl sm:text-4xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
            Хэрэгслүүд
          </h2>
          <span className="text-xs text-ink/50">{TOOLS.length} хэрэгсэл</span>
        </div>
        <div className="grid gap-10 lg:grid-cols-3">
          {TOOL_GROUPS.map(g => (
            <div key={g.id}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brand">{g.title}</p>
              <p className="mb-4 mt-1 text-xs text-ink/50">{g.blurb}</p>
              <ul className="space-y-2">
                {TOOLS.filter(t => t.group === g.id).map(t => (
                  <li key={t.id}>
                    <Link href={t.href} className="group flex items-center gap-3 border border-ink/12 bg-surface/70 p-3 transition hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-md">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white" style={{ background: t.color }}>
                        <t.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{t.title}</span>
                        <span className="block truncate text-xs text-ink/55">{t.description}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-ink/30 transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
