'use client';

import type { ReactNode } from 'react';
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

/** The faint graph-paper grid behind a whole page. */
export function PageGrid() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 opacity-70 [background-image:linear-gradient(color-mix(in_srgb,var(--ink)_4%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--ink)_4%,transparent)_1px,transparent_1px)] [background-size:96px_96px] [mask-image:linear-gradient(to_bottom,#000,transparent_900px,transparent_calc(100%-900px),#000)]"
    />
  );
}

/** Soft spotlight beams at the top of a page. */
export function TopGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] overflow-hidden">
      <div className="absolute -left-40 -top-40 h-[640px] w-[520px] rotate-[25deg] rounded-full bg-[#3b4a8a]/25 blur-[110px]" />
      <div className="absolute -right-40 -top-40 h-[640px] w-[520px] -rotate-[25deg] rounded-full bg-[#3b4a8a]/25 blur-[110px]" />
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
