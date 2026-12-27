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
  FolderGit2,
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
  const { toast } = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const { language, setLanguage, languages } = useLanguage();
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
        { href: '/', label: 'Нүүр', icon: Home },
        { href: '/#experience', label: 'Туршлага', icon: Briefcase },
        { href: '/#projects', label: 'Төслүүд', icon: FolderGit2 },
        { href: '/about', label: 'Миний тухай', icon: UserRound },
        { href: '/#contact', label: 'Холбоо барих', icon: Mail },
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
          className="grid h-16 grid-cols-[1fr_auto_1fr] items-center border-b border-ink/10 bg-paper/90 px-4 backdrop-blur-md md:h-20 md:px-8"
        >
          <div className="flex justify-self-start items-center gap-1 sm:gap-2">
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

            <nav className="hidden md:flex items-center gap-1">
              {mainLinks.map(link => {
                const isActive = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={event => handleNavClick(event, link.href)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'relative px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-200',
                      isActive
                        ? 'text-ink'
                        : 'text-ink/50 hover:text-ink'
                    )}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-px bg-primary" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="justify-self-center min-w-0 px-2">
            <Link
              href="/"
              onClick={onBrandClick}
              className="brand-mark block select-none text-base text-ink hover:text-brand sm:text-lg md:text-xl"
            >
              {SITE_NAME}
            </Link>
          </div>

          <div className="flex items-center gap-2 justify-self-end">
            {user && (
              <Button variant="ghost" size="icon" onClick={openCommandPalette} aria-label="Хайх (Ctrl+K)" title="Хайх (Ctrl+K)">
                <Search className="h-5 w-5" />
              </Button>
            )}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn('relative', isEditMode && 'badge-pulse')}
                >
                  <SplitChoiceIcon
                    className={cn(
                      'h-5 w-5 transition-colors duration-200',
                      isEditMode && 'text-primary'
                    )}
                  />
                  <span className="sr-only">{t('common.settings')}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[200px]">
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Globe className="h-4 w-4" />
                    Хэл солих
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="min-w-[180px]">
                    {languages.map(lang => (
                      <DropdownMenuItem
                        key={lang.code}
                        onClick={() => setLanguage(lang.code)}
                        className={cn(
                          'flex items-center gap-3',
                          language === lang.code && 'bg-primary/15'
                        )}
                      >
                        <span
                          className="text-xl leading-none font-emoji"
                          style={{
                            fontFamily:
                              '"Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif',
                          }}
                        >
                          {lang.flag}
                        </span>
                        <span className="flex-1">{lang.name}</span>
                        {language === lang.code && (
                          <Check className="h-4 w-4 text-primary" />
                        )}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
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

function SplitChoiceIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <path d="M4 8h16" />
      <path d="M4 16h16" />
      <path d="M7.5 4.5 16.5 19.5" />
      <path d="M16.5 4.5 7.5 19.5" />
    </svg>
  );
}

export default Header;
