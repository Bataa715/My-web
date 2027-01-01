'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

const ROWS = 6;
const EASE = [0.76, 0, 0.24, 1] as const;
const ROW_DURATION = 0.42;
const STAGGER = 0.055;
/** time until the last row has finished moving */
const SWEEP_MS = Math.round((ROW_DURATION + STAGGER * (ROWS - 1)) * 1000);

type Phase = 'idle' | 'cover' | 'hold' | 'reveal';

/** Internal, same-tab navigation to another page: the only clicks we animate. */
function shouldAnimate(e: MouseEvent, a: HTMLAnchorElement): string | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.dataset.noTransition !== undefined) return null;
  const raw = a.getAttribute('href');
  if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:')) return null;
  let url: URL;
  try {
    url = new URL(a.href, location.href);
  } catch {
    return null;
  }
  if (url.origin !== location.origin) return null;
  // Same page (only the hash or query differs): let the browser / Link handle it.
  if (url.pathname === location.pathname) return null;
  return url.pathname + url.search + url.hash;
}

/**
 * Page transition: a thin accent progress line, then stepped rows sweep in
 * from the right to cover the screen, the route changes underneath, and the
 * rows sweep out to the left. It also plays the reveal half once on first load.
 */
export default function IntroOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>('hold');
  const [cycle, setCycle] = useState(0);
  const lastPath = useRef(pathname);
  const timers = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const reveal = useCallback(() => {
    clear();
    setPhase('reveal');
    later(() => setPhase('idle'), SWEEP_MS + 40);
  }, [later, clear]);

  // First paint: start covered, then reveal.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPhase('idle');
      return;
    }
    later(reveal, 180);
    return clear;
  }, [later, reveal, clear]);

  // Intercept internal link clicks (capture phase, before next/link).
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = shouldAnimate(e, a);
      if (!href) return;
      e.preventDefault();
      clear();
      setCycle(c => c + 1);
      setPhase('cover');
      later(() => {
        setPhase('hold');
        router.push(href);
        // Safety net: never leave the screen covered if the route never commits.
        later(reveal, 6000);
      }, SWEEP_MS);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [later, reveal, router, clear]);

  // The new route has committed: sweep the rows away.
  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    if (phase === 'hold' || phase === 'cover') later(reveal, 90);
  }, [pathname, phase, later, reveal]);

  if (phase === 'idle') return null;

  return (
    <div aria-hidden className="route-wipe pointer-events-none fixed inset-0 z-[101]" data-phase={phase}>
      <motion.div
        key={`bar-${cycle}`}
        className="absolute left-0 top-0 z-10 h-[2px] bg-brand shadow-[0_0_10px_var(--brand)]"
        initial={{ width: '0%', opacity: 1 }}
        animate={phase === 'reveal' ? { width: '100%', opacity: 0 } : { width: '72%', opacity: 1 }}
        transition={phase === 'reveal' ? { duration: 0.35 } : { duration: 1.6, ease: [0.1, 0.6, 0.2, 1] }}
      />
      {Array.from({ length: ROWS }, (_, i) => (
        <motion.div
          key={`${cycle}-${i}`}
          className="absolute left-0 w-full"
          style={{
            top: `${(i * 100) / ROWS}%`,
            height: `${100 / ROWS + 0.3}%`,
            background: 'color-mix(in srgb, var(--brand) 62%, #0e0e17)',
          }}
          initial={phase === 'cover' ? { x: '101%' } : { x: '0%' }}
          animate={{ x: phase === 'reveal' ? '-101%' : '0%' }}
          transition={{
            duration: ROW_DURATION,
            ease: EASE,
            // in: bottom row first; out: top row first (a stepped edge both ways)
            delay: (phase === 'reveal' ? i : ROWS - 1 - i) * STAGGER,
          }}
        />
      ))}
    </div>
  );
}
