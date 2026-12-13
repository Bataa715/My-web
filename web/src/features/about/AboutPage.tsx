'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSupabase } from '@/supabase';
import HomeProviders from '@/features/portfolio/context/HomeProviders';
import { PublicPortfolioProvider, usePublicPortfolio } from '@/features/portfolio/public';

const PortfolioHero = dynamic(() => import('@/features/home/PortfolioHero'), {
  loading: () => <div className="min-h-[88svh] w-full" />,
});
const About = dynamic(() => import('@/features/portfolio/sections/About'), {
  loading: () => <div className="min-h-[400px] w-full" />,
});
const Education = dynamic(() => import('@/features/portfolio/sections/Education'), {
  loading: () => <div className="min-h-[400px] w-full" />,
});

const SECTIONS = [
  { id: 'hero', label: 'Танилцуулга' },
  { id: 'about', label: 'Миний тухай' },
  { id: 'education', label: 'Боловсрол' },
];

/**
 * «Миний тухай»: the introduction (hero), about me with hobbies, and
 * education / experience. Visitors see it only when the owner has made the
 * profile public; the owner edits it in place (Alt+E).
 */
export default function AboutPage() {
  const { user } = useSupabase();
  if (!user) {
    return (
      <PublicPortfolioProvider>
        <HomeProviders>
          <VisitorGate>
            <AboutInner />
          </VisitorGate>
        </HomeProviders>
      </PublicPortfolioProvider>
    );
  }
  return (
    <HomeProviders>
      <AboutInner />
    </HomeProviders>
  );
}

function VisitorGate({ children }: { children: ReactNode }) {
  const pub = usePublicPortfolio();
  if (!pub || pub.status === 'loading') {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-brand" aria-label="Ачаалж байна" />
      </div>
    );
  }
  if (pub.status !== 'ready') {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="max-w-md border border-ink bg-surface p-8 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand">Хувийн сайт</p>
          <p className="mt-3 text-xl">Энэ хуудас одоогоор нийтэд нээлттэй биш байна.</p>
          <p className="mt-2 text-sm text-ink/65">Эзэмшигч бол нэвтэрч орно уу.</p>
          <Link href="/login" className="mt-6 inline-flex bg-brand px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
            Нэвтрэх
          </Link>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

function AboutInner() {
  // follow #education etc. once the lazy sections have rendered
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (!hash) return;
    let tries = 0;
    const id = window.setInterval(() => {
      const el = document.getElementById(hash);
      tries += 1;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.clearInterval(id);
      } else if (tries > 30) window.clearInterval(id);
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative isolate overflow-x-clip">
      <ScrollProgressBar />
      <section id="hero" data-section="hero" className="relative">
        <Suspense fallback={<div className="min-h-[88svh] w-full" />}>
          <PortfolioHero />
        </Suspense>
      </section>
      <div>
        <Suspense fallback={<div className="min-h-[400px] w-full" />}>
          <About />
        </Suspense>
      </div>
      <div data-section="education" className="relative scroll-mt-24">
        <Suspense fallback={<div className="min-h-[400px] w-full" />}>
          <Education />
        </Suspense>
      </div>
      <BackToTop />
      <SectionDots sections={SECTIONS} />
    </div>
  );
}

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  return <motion.div style={{ scaleX }} className="fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left bg-brand" aria-hidden />;
}

function SectionDots({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id ?? '');
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const id = visible[0] && ((visible[0].target as HTMLElement).dataset.section ?? visible[0].target.id);
        if (id) setActive(id);
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    sections.forEach(s => {
      const el = document.querySelector<HTMLElement>(`[data-section="${s.id}"]`) ?? document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label="Хэсгийн жагсаалт" className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 2xl:flex">
      {sections.map(s => {
        const on = active === s.id;
        return (
          <a key={s.id} href={`#${s.id}`} className="group relative flex items-center justify-end">
            <span className={cn('mr-3 whitespace-nowrap bg-paper/80 px-2.5 py-1 text-[11px] text-ink/60 opacity-0 backdrop-blur transition-all group-hover:opacity-100', on && 'text-ink opacity-100')}>
              {s.label}
            </span>
            <span className={cn('inline-block h-2.5 w-2.5 rounded-full border border-ink/30 bg-paper transition-all group-hover:border-brand', on && 'h-3 w-3 border-brand bg-brand')} />
          </a>
        );
      })}
    </nav>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Дээш буцах"
      className={cn(
        'fixed bottom-20 right-6 z-40 inline-flex h-11 w-11 items-center justify-center border border-ink/20 bg-paper/90 text-ink shadow-lg backdrop-blur transition-all hover:border-brand hover:text-brand',
        show ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      )}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
