'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Facebook, Github, Instagram, Linkedin, Mail } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { PublicPortfolioProvider } from '@/features/portfolio/public';
import HomeProviders from '@/features/portfolio/context/HomeProviders';
import { SITE_NAME } from '@/lib/brand';
import type { Profile } from './data';

/** Owner: live data. Visitor: the published copy. */
export function SiteData({ children }: { children: ReactNode }) {
  const { user } = useSupabase();
  const inner = <HomeProviders>{children}</HomeProviders>;
  return user ? inner : <PublicPortfolioProvider>{inner}</PublicPortfolioProvider>;
}

export const initials = (s: string) =>
  s
    .split(/\s+/)
    .filter(w => /\p{L}/u.test(w))
    .slice(0, 2)
    .map(w => w.match(/\p{L}/u)![0].toUpperCase())
    .join('') || '★';

export function socialLinks(p: Profile) {
  const linkedin = p.personalInfo?.find(x => /linkedin/i.test(x.label) || /linkedin\.com/i.test(x.value))?.value;
  return [
    { href: p.github, label: 'GitHub', icon: Github },
    { href: linkedin && /^https?:\/\//.test(linkedin) ? linkedin : '', label: 'LinkedIn', icon: Linkedin },
    { href: p.instagram, label: 'Instagram', icon: Instagram },
    { href: p.facebook, label: 'Facebook', icon: Facebook },
    { href: p.email ? `mailto:${p.email}` : '', label: 'Имэйл', icon: Mail },
  ].filter((s): s is { href: string; label: string; icon: typeof Github } => !!s.href);
}

/** The grid now lives in the global SiteBackground; kept so pages can still mark where it belongs. */
export function PageGrid() {
  return null;
}

/** Soft spotlight beams at the top of a page. */
export function TopGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] overflow-hidden">
      <div className="absolute left-1/2 top-24 h-[360px] w-[640px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />
    </div>
  );
}

export function SiteFooter({ profile }: { profile: Profile }) {
  const socials = socialLinks(profile);
  const name = (profile.name || SITE_NAME).trim();
  return (
    <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 border-t border-ink/10 px-5 py-6 sm:flex-row sm:px-8">
      <p className="text-[13px] font-semibold">
        {name}
        <span className="text-brand">.</span> <span className="font-normal text-ink/40">© {new Date().getFullYear()}</span>
      </p>
      <span className="flex items-center gap-3">
        {socials.map(s => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex h-9 w-9 items-center justify-center rounded-full border border-brand/70 text-brand transition hover:bg-brand hover:text-white">
            <s.icon className="h-4 w-4" />
          </a>
        ))}
      </span>
    </footer>
  );
}

/** The floating "Мэргэжлийн профайл | Хувийн амьдрал" switch at the bottom of the page. */
export function SiteSwitch() {
  const pathname = usePathname();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const on = () => setShown(window.scrollY > 320);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const tabs = [
    { href: '/', label: 'Мэргэжлийн профайл' },
    { href: '/personal', label: 'Хувийн амьдрал' },
  ];
  return (
    <AnimatePresence>
      {shown && (
        <motion.nav
          aria-label="Хуудас солих"
          initial={{ y: 40, opacity: 0, x: '-50%' }}
          animate={{ y: 0, opacity: 1, x: '-50%' }}
          exit={{ y: 40, opacity: 0, x: '-50%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="fixed bottom-5 left-1/2 z-40 flex gap-1 rounded-full border border-ink/10 bg-surface/80 p-1 shadow-[0_12px_40px_-12px_#000] backdrop-blur-xl"
        >
          {tabs.map(t => {
            const on = pathname === t.href;
            return (
              <Link key={t.href} href={t.href} className={cn('relative rounded-full px-4 py-2 text-[12px] font-bold transition-colors', on ? 'text-white' : 'text-ink/65 hover:text-ink')}>
                {on && <motion.span layoutId="site-switch" className="absolute inset-0 rounded-full bg-linear-to-r from-[#7c3aed] to-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{t.label}</span>
              </Link>
            );
          })}
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
