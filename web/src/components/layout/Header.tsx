'use client';

import Link from 'next/link';
import { SITE_NAME } from '@/lib/brand';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet';
import {
  Briefcase,
  Mail,
  Shapes,
  ShieldAlert,
  Menu,
  PencilRuler,
  Eye,
  Settings,
  LogOut,
  Check,
  Home,
  Globe,
  LayoutDashboard,
  Search,
  UserRound,
  ChevronDown,
} from 'lucide-react';
import { openCommandPalette } from '@/features/workspace/CommandPalette';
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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
        { href: '/', label: 'Портфолио', icon: Home },
        { href: '/hub', label: 'Хэрэгслүүд', icon: Shapes },
        { href: '/dashboard', label: 'Самбар', icon: LayoutDashboard },
        { href: '/news', label: 'Мэдээ', icon: ShieldAlert },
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
            scrolled ? 'border-ink/10 bg-paper/75 backdrop-blur-xl md:h-20' : 'border-transparent bg-transparent md:h-24'
          )}
        >
          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="pr-0">
                <SheetHeader>
                  <SheetTitle>
                    <SheetClose asChild>
                      <Link
                        href="/"
                        className="flex items-center space-x-2 text-left pl-4"
                      >
                        <span className="brand-mark text-xl">{SITE_NAME}</span>
                      </Link>
                    </SheetClose>
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col space-y-2 mt-6 pl-4">
                  {mainLinks.map(link => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={event => handleNavClick(event, link.href)}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-lg transition-colors hover:text-primary',
                        isLinkActive(link.href)
                          ? 'bg-muted text-primary font-semibold'
                          : 'text-muted-foreground'
                      )}
                    >
                      <link.icon className="h-5 w-5" />
                      {link.label}
                    </Link>
                  ))}
                </nav>
                {user && (
                  <nav className="mt-4 space-y-4 overflow-y-auto pb-8 pl-4 pr-4" aria-label="Workspace">
                    {[{ id: 'more', items: ACCOUNT_LINKS }].map(group => (
                      <div key={group.id}>
                        {group.items.map(item => (
                          <SheetClose asChild key={item.id}>
                            <Link
                              href={item.href}
                              className={cn(
                                'flex items-center gap-3 px-3 py-2 text-base transition-colors',
                                isActive(pathname, item.href) ? 'text-brand' : 'text-ink/70 hover:text-ink'
                              )}
                            >
                              <item.icon className="h-4 w-4" />
                              {item.title}
                            </Link>
                          </SheetClose>
                        ))}
                      </div>
                    ))}
                  </nav>
                )}
              </SheetContent>
            </Sheet>
            <Link
              href="/"
              onClick={onBrandClick}
              className="brand-mark group flex select-none items-baseline gap-1.5 text-xl font-bold text-ink md:text-[28px]"
            >
              {SITE_NAME}
              <span aria-hidden className="h-2 w-2 rounded-full bg-brand transition-transform duration-500 group-hover:scale-150" />
            </Link>

          </div>


          <div className="flex items-center gap-2">
            <nav className="mr-2 hidden items-center gap-1 md:flex">
              {mainLinks.map(link => {
                const isActive = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={event => handleNavClick(event, link.href)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group relative px-3 py-2 text-[14px] font-semibold transition-colors duration-300',
                      isActive
                        ? 'text-brand'
                        : 'text-ink hover:text-brand'
                    )}
                  >
                    {link.label}
                    <span
                      aria-hidden
                      className={cn(
                        'absolute -bottom-0.5 left-3 right-3 h-[2px] origin-left bg-brand transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      )}
                    />
                  </Link>
                );
              })}
            </nav>
            {user && (
              <Button variant="ghost" size="icon" onClick={openCommandPalette} aria-label="Хайх (Ctrl+K)" title="Хайх (Ctrl+K)">
                <Search className="h-5 w-5" />
              </Button>
            )}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    'relative inline-flex h-10 items-center gap-2 rounded-full bg-brand px-3.5 text-[13px] font-bold text-white shadow-[0_0_24px_-6px_var(--brand)] transition hover:brightness-110 sm:h-11 sm:px-5',
                    isEditMode && 'badge-pulse'
                  )}
                >
                  <Globe className="h-[18px] w-[18px]" />
                  <span className="hidden sm:inline">{languages.find(l => l.code === langCode)?.name ?? 'Монгол'}</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span className="sr-only">{t('common.settings')}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="min-w-[200px] rounded-xl border-brand/70 bg-[#0e0e17]/95 p-2 backdrop-blur-xl">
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
                {user && !isUserLoading && <DropdownMenuSeparator className="my-2" />}
                {user && !isUserLoading && (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Settings className="h-4 w-4" />
                      Тохиргоо
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="min-w-[200px]">
                      {ACCOUNT_LINKS.map(item => (
                        <DropdownMenuItem key={item.id} onClick={() => router.push(item.href)}>
                          <item.icon className="h-4 w-4" />
                          <span className="flex-1">{item.title}</span>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setIsEditMode(!isEditMode)}>
                        {isEditMode ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <PencilRuler className="h-4 w-4" />
                        )}
                        <span className="flex-1">
                          {isEditMode ? t('common.view') : t('common.edit')}
                        </span>
                        <kbd className="rounded border border-border/60 px-1.5 text-[10px] font-mono text-muted-foreground">
                          Alt+E
                        </kbd>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="h-4 w-4" />
                        <span>{t('common.logout')}</span>
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};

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
