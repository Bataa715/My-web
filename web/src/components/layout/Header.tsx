'use client';

import Link from 'next/link';
import { SITE_NAME } from '@/lib/brand';
import { AnimatePresence, motion } from 'framer-motion';
import { LocalTime } from '@/components/motion/LocalTime';
import {
  Briefcase,
  Mail,
  Menu,
  LogOut,
  Check,
  Globe,
  LayoutDashboard,
  UserRound,
  ChevronDown,
  X,
} from 'lucide-react';
import { ACCOUNT_LINKS, isActive } from '@/features/workspace/nav';
import { useEditMode } from '@/providers/EditModeContext';
import { useState, useEffect, type MouseEvent } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { usePathname, useRouter } from 'next/navigation';
import { useSupabase } from '@/supabase';
import { signOut } from '@/supabase/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/providers/I18nContext';
import { useTranslation } from 'react-i18next';

const Header = () => {
  const { isEditMode, setIsEditMode, toggleEditMode } = useEditMode();
  const [isOpen, setIsOpen] = useState(false);
  const [hash, setHash] = useState('');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const { toast } = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const { language, setLanguage, languages } = useLanguage();
  const langCode = (language || 'mn').split('-')[0];
  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [pathname]);

  const { user, isUserLoading, auth } = useSupabase();

  // Visitors see only the portfolio; the private area (tools, AI, dashboard) is for the owner.
  const mainLinks = user
    ? [
        { href: '/', label: 'Мэргэжлийн профайл', icon: Briefcase },
        { href: '/personal', label: 'Хувийн амьдрал', icon: UserRound },
        { href: '/dashboard', label: 'Самбар', icon: LayoutDashboard },
      ]
    : [
        { href: '/', label: 'Мэргэжлийн профайл', icon: Briefcase },
        { href: '/personal', label: 'Хувийн амьдрал', icon: UserRound },
        { href: '/contact', label: 'Холбоо барих', icon: Mail },
      ];

  const isLinkActive = (href: string) => {
    if (href.startsWith('/#')) return pathname === '/' && hash === href.slice(1);
    return href === '/' ? pathname === '/' && !hash : isActive(pathname, href);
  };

  const handleNavClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (pathname !== '/' || !(href === '/' || href.startsWith('/#'))) return;
    event.preventDefault();
    const id = href.startsWith('/#') ? href.slice(2) : '';
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    window.history.replaceState(null, '', id ? `/#${id}` : '/');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    setHash(id ? `#${id}` : '');
    setIsOpen(false);
  };

  // The way in to the private area: Ctrl/⌘ + Shift + L, or three quick clicks on the name.
  useEffect(() => {
    if (user) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyL') {
        e.preventDefault();
        router.push('/login');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [user, router]);
  const onBrandClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!user && e.detail === 3) {
      e.preventDefault();
      router.push('/login');
    }
  };

  useEffect(() => {
    if (!user) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyE') {
        e.preventDefault();
        toggleEditMode();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [user, toggleEditMode]);

  const handleLogout = async () => {
    try {
      if (auth) {
        if (!(await signOut(auth))) return;
        setIsEditMode(false);
        toast({ title: 'Амжилттай гарлаа.' });
        router.push('/');
      }
    } catch (error) {
      console.error('Logout error:', error);
      toast({ title: 'Гарахад алдаа гарлаа.', variant: 'destructive' });
    }
  };


  return (
    <header className="sticky top-0 left-0 w-full z-50 pt-[env(safe-area-inset-top,0px)]">
      <div className="relative">
        <div
          className={cn(
            'flex h-16 items-center justify-between gap-3 border-b px-4 transition-[background-color,border-color,height] duration-500 md:px-9',
            scrolled ? 'border-ink/[0.08] bg-paper/70 backdrop-blur-xl md:h-[72px]' : 'border-transparent bg-transparent md:h-24'
          )}
        >
          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Цэс нээх"
              aria-expanded={isOpen}
              className="mono -ml-1 inline-flex h-10 items-center gap-2 rounded-full px-2 text-[11px] uppercase tracking-[0.2em] text-ink/80 md:hidden"
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>
            <Link
              href="/"
              onClick={onBrandClick}
              className="brand-mark group flex select-none items-baseline gap-1 text-[22px] font-semibold text-ink md:text-[26px]"
            >
              {SITE_NAME}
              <span aria-hidden className="h-[7px] w-[7px] rounded-full bg-brand transition-transform duration-500 group-hover:scale-[1.8]" />
            </Link>
            <span className="mono ml-4 hidden items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-ink/40 lg:flex">
              <span aria-hidden className="h-px w-5 bg-ink/25" /> УБ <LocalTime seconds={false} />
            </span>

          </div>


          <div className="flex items-center gap-2">
            <nav className="mr-3 hidden items-center gap-1 rounded-full border border-ink/10 bg-surface/40 p-1 backdrop-blur-md md:flex">
              {mainLinks.map((link, li) => {
                const isActive = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={event => handleNavClick(event, link.href)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group relative flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-medium transition-colors duration-300',
                      isActive ? 'bg-ink text-paper' : 'text-ink/75 hover:bg-ink/[0.07] hover:text-ink'
                    )}
                  >
                    <span className={cn('mono text-[9.5px] tracking-normal', isActive ? 'text-paper/50' : 'text-ink/35')}>0{li + 1}</span>
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    'relative inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 bg-surface/40 px-3 text-[13px] font-medium text-ink/85 backdrop-blur-md transition hover:border-ink/40 hover:text-ink sm:h-11 sm:px-4',
                    isEditMode && 'badge-pulse'
                  )}
                >
                  <Globe className="h-[18px] w-[18px]" />
                  <span className="mono hidden text-[11px] uppercase tracking-[0.16em] sm:inline">{langCode}</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span className="sr-only">Тохиргоо</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="min-w-[210px] rounded-2xl border-ink/15 bg-surface/95 p-2 backdrop-blur-xl">
                <DropdownMenuLabel className="px-3 pb-2 pt-1.5 text-[14px] font-bold">Хэл</DropdownMenuLabel>
                {languages.map(lang => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className="flex cursor-pointer items-center gap-4 rounded-lg px-3 py-2 text-[14px] transition-colors focus:bg-brand/15"
                  >
                    <LangFlag code={lang.code} />
                    <span className="flex-1">{lang.name}</span>
                    {langCode === lang.code && <Check className="h-4 w-4" />}
                  </DropdownMenuItem>
                ))}
                {user && !isUserLoading && (
                  <>
                    <DropdownMenuSeparator className="my-2" />
                    <DropdownMenuLabel className="px-3 pb-2 pt-1.5 text-[14px] font-bold">Бүртгэл</DropdownMenuLabel>
                    {ACCOUNT_LINKS.map(item => (
                      <DropdownMenuItem key={item.id} onClick={() => router.push(item.href)} className="flex cursor-pointer items-center gap-4 rounded-lg px-3 py-2 text-[14px] focus:bg-brand/15">
                        <item.icon className="h-4 w-4" />
                        <span className="flex-1">{item.title}</span>
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuItem onClick={handleLogout} className="flex cursor-pointer items-center gap-4 rounded-lg px-3 py-2 text-[14px] focus:bg-brand/15">
                      <LogOut className="h-4 w-4" />
                      <span>{t('common.logout')}</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      <MobileMenu
        open={isOpen}
        onClose={() => setIsOpen(false)}
        links={mainLinks}
        extra={user ? ACCOUNT_LINKS.map(i => ({ href: i.href, label: i.title })) : []}
        isLinkActive={isLinkActive}
        onNav={handleNavClick}
      />
    </header>
  );
};

/** Full-screen index menu for phones: numbered links rise in one after another. */
function MobileMenu({ open, onClose, links, extra, isLinkActive, onNav }: { open: boolean; onClose: () => void; links: { href: string; label: string }[]; extra: { href: string; label: string }[]; isLinkActive: (h: string) => boolean; onNav: (e: MouseEvent<HTMLAnchorElement>, h: string) => void }) {
  const pathname = usePathname();
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', k);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', k);
    };
  }, [open, onClose]);
  useEffect(() => onClose(), [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Цэс"
          className="fixed inset-0 z-[70] flex flex-col bg-paper px-6 pb-8 pt-[calc(env(safe-area-inset-top,0px)+18px)] md:hidden"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex items-center justify-between">
            <span className="brand-mark text-[22px] font-semibold">{SITE_NAME}<span className="text-brand">.</span></span>
            <button type="button" onClick={onClose} className="mono inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 px-4 text-[11px] uppercase tracking-[0.2em]">
              Хаах <X className="h-4 w-4" />
            </button>
          </div>
          <nav className="mt-14 flex flex-col">
            {[...links, ...extra].map((l, i) => (
              <span key={l.href} className="block overflow-hidden border-b border-ink/10">
                <motion.span className="block" initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.25 + i * 0.06 }}>
                  <Link href={l.href} onClick={e => { onNav(e, l.href); onClose(); }} className={cn('flex items-baseline gap-4 py-4 text-[2.1rem] font-semibold tracking-[-0.04em]', isLinkActive(l.href) ? 'text-ink' : 'text-ink/45')}>
                    <span className="mono text-[11px] tracking-normal text-brand">[ {String(i + 1).padStart(2, '0')} ]</span>
                    {l.label}
                  </Link>
                </motion.span>
              </span>
            ))}
          </nav>
          <div className="mono mt-auto flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-ink/45">
            <span>УБ · 47°55′N</span>
            <LocalTime />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Small flat flags: emoji flags don't render on Windows. */
function LangFlag({ code }: { code: string }) {
  const cls = 'h-[14px] w-5 shrink-0 rounded-[2px] ring-1 ring-white/10';
  if (code === 'mn')
    return (
      <svg viewBox="0 0 30 20" className={cls} aria-hidden>
        <rect width="30" height="20" fill="#c4272f" />
        <rect x="10" width="10" height="20" fill="#015197" />
        <circle cx="5" cy="6" r="1.6" fill="#f9cf02" />
        <rect x="3.4" y="8.5" width="3.2" height="7" fill="#f9cf02" />
      </svg>
    );
  if (code === 'ja')
    return (
      <svg viewBox="0 0 30 20" className={cls} aria-hidden>
        <rect width="30" height="20" fill="#fff" />
        <circle cx="15" cy="10" r="6" fill="#bc002d" />
      </svg>
    );
  if (code === 'ko')
    return (
      <svg viewBox="0 0 30 20" className={cls} aria-hidden>
        <rect width="30" height="20" fill="#fff" />
        <circle cx="15" cy="10" r="5" fill="#cd2e3a" />
        <path d="M10 10a5 5 0 0 0 10 0a2.5 2.5 0 0 0-5 0a2.5 2.5 0 0 1-5 0" fill="#0047a0" />
      </svg>
    );
  return (
    <svg viewBox="0 0 30 20" className={cls} aria-hidden>
      <rect width="30" height="20" fill="#b22234" />
      {[1, 3, 5, 7, 9, 11].map(i => (
        <rect key={i} y={(i * 20) / 13} width="30" height={20 / 13} fill="#fff" />
      ))}
      <rect width="13" height={(20 / 13) * 7} fill="#3c3b6e" />
    </svg>
  );
}

export default Header;
