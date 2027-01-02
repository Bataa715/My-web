'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Facebook, Github, Instagram, Linkedin, Mail, Pencil, X } from 'lucide-react';
import { Editable, useCanEdit } from './Editable';
import { useSupabase } from '@/supabase';
import { PublicPortfolioProvider } from '@/features/portfolio/public';
import HomeProviders from '@/features/portfolio/context/HomeProviders';
import { SITE_NAME } from '@/lib/brand';
import type { Profile } from './data';
import { LocalTime, UB_COORDS } from '@/components/motion/LocalTime';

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

/** A stored link or bare handle ("iam_onigiri.exe", "@me", "github.com/me") → a full https URL. */
export function profileUrl(v: string | undefined, site: string): string {
  const x = (v ?? '').trim();
  if (!x) return '';
  if (/^https?:\/\//i.test(x)) return x;
  if (/^[\w-]+(\.[\w-]+)+\//.test(x)) return `https://${x}`;
  return `https://${site}/${x.replace(/^@/, '')}`;
}

export function socialLinks(p: Profile) {
  const linkedin = p.personalInfo?.find(x => /linkedin/i.test(x.label) || /linkedin\.com/i.test(x.value))?.value;
  return [
    { href: profileUrl(p.github, 'github.com'), label: 'GitHub', icon: Github },
    { href: linkedin ? profileUrl(linkedin, 'linkedin.com/in') : '', label: 'LinkedIn', icon: Linkedin },
    { href: profileUrl(p.instagram, 'instagram.com'), label: 'Instagram', icon: Instagram },
    { href: profileUrl(p.facebook, 'facebook.com'), label: 'Facebook', icon: Facebook },
    { href: p.email ? `mailto:${p.email}` : '', label: 'Имэйл', icon: Mail },
  ].filter((s): s is { href: string; label: string; icon: typeof Github } => !!s.href);
}

/**
 * The owner's pencil next to the social icons: opens a small panel where each
 * link (GitHub, LinkedIn, Instagram, Facebook, email) is typed in place.
 */
export function SocialEdit({ profile, onProfile, className }: { profile: Profile; onProfile: (patch: Profile) => Promise<void> | unknown; className?: string }) {
  const canEdit = useCanEdit();
  const [open, setOpen] = useState(false);
  if (!canEdit) return null;
  const info = profile.personalInfo ?? [];
  const li = info.findIndex(x => /linkedin/i.test(x.label) || /linkedin\.com/i.test(x.value));
  const setLinkedin = (v: string) => {
    const next = [...info];
    if (li >= 0) {
      if (v) next[li] = { ...next[li], value: v };
      else next.splice(li, 1);
    } else if (v) next.push({ label: 'LinkedIn', value: v });
    return onProfile({ personalInfo: next });
  };
  const rows: { icon: typeof Github; label: string; value: string; placeholder: string; save: (v: string) => unknown }[] = [
    { icon: Github, label: 'GitHub', value: profile.github ?? '', placeholder: 'https://github.com/…', save: v => onProfile({ github: v }) },
    { icon: Linkedin, label: 'LinkedIn', value: li >= 0 ? info[li].value : '', placeholder: 'https://linkedin.com/in/…', save: setLinkedin },
    { icon: Instagram, label: 'Instagram', value: profile.instagram ?? '', placeholder: 'https://instagram.com/…', save: v => onProfile({ instagram: v }) },
    { icon: Facebook, label: 'Facebook', value: profile.facebook ?? '', placeholder: 'https://facebook.com/…', save: v => onProfile({ facebook: v }) },
    { icon: Mail, label: 'Имэйл', value: profile.email ?? '', placeholder: 'name@example.com', save: v => onProfile({ email: v }) },
  ];
  const url = (v: string) => (!v || /^(https?:\/\/|[^\s@]+@[^\s@]+$)/.test(v) ? v : `https://${v}`);
  return (
    <span className={cn('relative inline-flex', className)}>
      <button type="button" onClick={() => setOpen(o => !o)} aria-label="Холбоосуудыг засах" className="grid h-11 w-11 place-items-center rounded-full border border-dashed border-brand/60 text-brand transition hover:bg-brand/15">
        {open ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
      </button>
      {open && (
        <span className="absolute left-0 top-full z-40 mt-3 w-[min(86vw,340px)] rounded-2xl border border-ink/15 bg-surface p-3 text-left shadow-2xl">
          <span className="block px-1 pb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/50">Холбоосууд</span>
          {rows.map(r => (
            <span key={r.label} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-ink/5">
              <r.icon className="h-4 w-4 shrink-0 text-brand" />
              <span className="w-[70px] shrink-0 text-[12px] text-ink/60">{r.label}</span>
              <Editable value={r.value} placeholder={r.placeholder} onSave={v => r.save(r.label === 'Имэйл' ? v : url(v))} className="min-w-0 flex-1 truncate text-[12.5px]" />
            </span>
          ))}
          <span className="block px-1 pt-2 text-[11px] text-ink/45">Хоосон үлдээвэл тэр дүрс харагдахгүй.</span>
        </span>
      )}
    </span>
  );
}

export { LocalTime, UB_COORDS };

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

/** The editorial hand-off to the next page: a huge line that slides and fills on hover. */
export function NextPage({ href, label, eyebrow = 'Дараагийн хуудас' }: { href: string; label: string; eyebrow?: string }) {
  return (
    <Link href={href} className="group relative mx-auto block max-w-[1400px] px-5 py-20 sm:px-8 md:py-28">
      <span className="mono flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-ink/45">
        <span className="h-2 w-2 rounded-full bg-brand" /> {eyebrow}
      </span>
      <span className="mt-6 flex items-end justify-between gap-6">
        <span className="relative block overflow-hidden text-[clamp(2.6rem,9vw,8rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
          <span className="block text-ink/25 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">{label}</span>
          <span aria-hidden className="absolute inset-0 block translate-y-full text-ink transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0">{label}</span>
        </span>
        <span className="mb-3 grid h-16 w-16 shrink-0 place-items-center rounded-full border border-ink/20 text-2xl transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 group-hover:border-brand group-hover:bg-brand group-hover:text-white md:h-24 md:w-24 md:text-3xl">
          ↗
        </span>
      </span>
      <span aria-hidden className="mt-10 block h-px origin-left scale-x-[0.2] bg-ink/30 transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
    </Link>
  );
}

export function SiteFooter({ profile }: { profile: Profile }) {
  const socials = socialLinks(profile);
  const name = (profile.name || SITE_NAME).trim();
  // the given name alone ("Б.Батмягмар" → "Батмягмар"), sized to fit one line
  const word = (name.split(/\s+/).pop() || SITE_NAME).replace(/^[^.]{1,3}\./, '') || SITE_NAME;
  return (
    <footer className="relative mx-auto max-w-[1400px] overflow-hidden px-5 pt-16 sm:px-8">
      <div className="mono grid gap-8 border-t border-ink/10 pt-8 text-[11px] uppercase tracking-[0.2em] text-ink/45 sm:grid-cols-3">
        <p>
          <span className="block text-ink/80">{name}</span>© {new Date().getFullYear()}
        </p>
        <p>
          <span className="block text-ink/80">Улаанбаатар</span>
          {UB_COORDS} · <LocalTime seconds={false} />
        </p>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {socials.map(s => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="sig-icon h-10 w-10">
              <s.icon className="h-4 w-4" />
            </a>
          ))}
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Дээш буцах" className="sig-icon h-10 w-10">
            ↑
          </button>
        </div>
      </div>
      <p aria-hidden className="pointer-events-none mt-6 select-none whitespace-nowrap bg-linear-to-b from-ink/25 to-transparent bg-clip-text text-center font-semibold leading-[0.8] tracking-[-0.07em] text-transparent" style={{ fontSize: `min(${(150 / Math.max(6, word.length)).toFixed(1)}vw, 17rem)` }}>
        {word}
      </p>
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
              <Link key={t.href} href={t.href} className={cn('relative rounded-full px-4 py-2 text-[12px] font-medium transition-colors', on ? 'text-paper' : 'text-ink/65 hover:text-ink')}>
                {on && <motion.span layoutId="site-switch" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{t.label}</span>
              </Link>
            );
          })}
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
