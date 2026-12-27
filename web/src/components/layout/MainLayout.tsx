'use client';

import { usePathname, useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useSupabase } from '@/supabase';
import { Fragment, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import IntroOverlay from '@/components/layout/IntroOverlay';
import { SiteSwitch } from '@/features/site/shared';
import TitleReveal from '@/components/motion/TitleReveal';
import CommandPalette from '@/features/workspace/CommandPalette';
import { ActivityProvider } from '@/features/progress/ActivityProvider';
import AppearanceSync from '@/features/settings/AppearanceSync';
import SyncIndicator from '@/features/pwa/SyncIndicator';
import { APPEARANCE_KEY, sanitizeAppearance } from '@/lib/appearance';

/** Page chosen in Settings → Workspace (read straight from storage so it is ready on first render). */
function savedLanding() {
  try {
    return sanitizeAppearance(JSON.parse(localStorage.getItem(APPEARANCE_KEY) || '{}')).landing;
  } catch {
    return '/hub';
  }
}

/** Set after the owner signs in on this device: only then do private URLs lead to the login. */
export const OWNER_DEVICE_KEY = 'owner-device';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isUserLoading } = useSupabase();

  /** The owner's sign-in: rendered bare, without the site shell. */
  const isAuthPage = pathname === '/login';
  /** Home and portfolio pages: open to visitors (read-only portfolio). */
  const isVisitorPage =
    pathname === '/' ||
    pathname === '/personal' ||
    pathname === '/contact' ||
    pathname === '/about';
  /** The portfolio pages share one dark, monospace look. */
  const isSitePage = pathname === '/' || pathname === '/personal' || pathname === '/contact';
  const isPublicPath = isAuthPage || isVisitorPage;

  // Hard-cap auth wait at 2.5s. If Supabase hasn't responded by then,
  // assume signed-out and redirect — prevents infinite spinner.
  const [authTimedOut, setAuthTimedOut] = useState(false);
  useEffect(() => {
    if (!isUserLoading) return;
    const t = setTimeout(() => setAuthTimedOut(true), 2500);
    return () => clearTimeout(t);
  }, [isUserLoading]);

  const stillWaitingForAuth = isUserLoading && !authTimedOut;

  useEffect(() => {
    if (stillWaitingForAuth) return;

    if (!user && !isPublicPath) {
      // Private area: strangers just land on the portfolio; the owner's own device goes to the sign-in.
      let owner = false;
      try {
        owner = localStorage.getItem(OWNER_DEVICE_KEY) === '1';
      } catch {
        /* storage blocked */
      }
      router.replace(owner ? `/login?next=${encodeURIComponent(pathname)}` : '/');
      return;
    }

    if (user && pathname === '/login') {
      const next = new URLSearchParams(window.location.search).get('next');
      router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : savedLanding());
      return;
    }
  }, [stillWaitingForAuth, user, isPublicPath, router, pathname]);

  if ((stillWaitingForAuth || !user) && !isPublicPath || (stillWaitingForAuth && isVisitorPage)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div
          className="h-8 w-8 rounded-full border-2 border-muted-foreground/20 border-t-primary animate-spin"
          aria-label="Loading"
        />
      </div>
    );
  }

  if (isAuthPage) {
    return <>{children}</>;
  }

  /* Transparent shell — the fixed AOT plate (z −10) is the backdrop. */
  const Wrap = user ? ActivityProvider : Fragment;
  return (
    <Wrap>
      <IntroOverlay />
      <TitleReveal />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg"
      >
        Үндсэн агуулга руу очих
      </a>
      <div className="relative min-h-screen">
        {/* Barely-there grid overlay for structure over the starfield */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.02]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
              backgroundSize: '50px 50px',
            }}
          />
        </div>

        <div className="relative z-50">
          <Header />
        </div>
        <main id="main-content" className="portal-page relative z-10">
          <AnimatePresence mode="wait" initial={false}>
            {children}
          </AnimatePresence>
        </main>
        {!isSitePage && <Footer />}
        {(pathname === '/' || pathname === '/personal') && <SiteSwitch />}
      </div>
      {user && <CommandPalette />}
      {user && <AppearanceSync />}
      {user && <SyncIndicator />}
    </Wrap>
  );
}
