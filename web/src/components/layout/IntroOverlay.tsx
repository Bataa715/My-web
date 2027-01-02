'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

const EASE = [0.76, 0, 0.24, 1] as const;
const CURTAIN = 0.7;
/** time until the curtain has fully covered the screen */
const SWEEP_MS = Math.round(CURTAIN * 1000);

/** What the curtain says while it covers the screen. */
const PAGE_NAMES: [RegExp, string][] = [
  [/^\/$/, 'Мэргэжлийн профайл'],
  [/^\/personal/, 'Хувийн амьдрал'],
  [/^\/contact/, 'Холбоо барих'],
  [/^\/dashboard/, 'Самбар'],
  [/^\/news/, 'Мэдээ'],
  [/^\/settings/, 'Тохиргоо'],
  [/^\/tools\/english/, 'Англи хэл'],
  [/^\/tools\/japanese/, 'Япон хэл'],
  [/^\/tools\/fullstack/, 'Full Stack'],
  [/^\/tools\/cyber/, 'Кибер аюулгүй байдал'],
  [/^\/tools\/trading/, 'Трейдинг'],
];
const nameFor = (path: string) => PAGE_NAMES.find(([re]) => re.test(path.split(/[?#]/)[0]))?.[1] ?? 'Batmyagmar';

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
 * Page transition: a graphite curtain with a curved leading edge rises over
 * the page while the destination's name lifts out of a mask; the route
 * changes underneath and the curtain carries on up and away. It also plays
 * the reveal half once on first load.
 */
export default function IntroOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>('hold');
  const [cycle, setCycle] = useState(0);
  const [label, setLabel] = useState('Batmyagmar');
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
    later(() => setPhase('idle'), 1050);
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
      setLabel(nameFor(href));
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

  const up = phase === 'reveal';
  return (
    <div aria-hidden className="route-wipe pointer-events-none fixed inset-0 z-[101] overflow-hidden" data-phase={phase}>
      <motion.div
        key={`curtain-${cycle}`}
        className="absolute inset-x-0 -bottom-[12vh] -top-[12vh] bg-[#050506]"
        initial={phase === 'cover' ? { y: '100%', borderTopLeftRadius: '50% 12vh', borderTopRightRadius: '50% 12vh', borderBottomLeftRadius: '0% 0vh', borderBottomRightRadius: '0% 0vh' } : { y: '0%' }}
        animate={
          up
            ? { y: '-100%', borderBottomLeftRadius: '50% 12vh', borderBottomRightRadius: '50% 12vh', borderTopLeftRadius: '0% 0vh', borderTopRightRadius: '0% 0vh' }
            : { y: '0%', borderTopLeftRadius: '0% 0vh', borderTopRightRadius: '0% 0vh' }
        }
        transition={{ duration: up ? 0.85 : CURTAIN, ease: EASE, delay: up ? 0.12 : 0 }}
      >
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
          <span className="block overflow-hidden">
            <motion.span
              className="block text-[clamp(2.2rem,7vw,6rem)] font-semibold tracking-[-0.05em] text-[#ededeb]"
              initial={phase === 'cover' ? { y: '110%' } : { y: '0%' }}
              animate={{ y: up ? '-110%' : '0%' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: up ? 0 : 0.18 }}
            >
              {label}
              <span className="text-brand">.</span>
            </motion.span>
          </span>
          <motion.span
            className="mono mt-5 block text-[11px] uppercase tracking-[0.3em] text-white/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: up ? 0 : 1 }}
            transition={{ duration: 0.4, delay: up ? 0 : 0.3 }}
          >
            Ачаалж байна
          </motion.span>
        </div>
      </motion.div>
      <motion.div
        key={`bar-${cycle}`}
        className="absolute left-0 top-0 z-10 h-[2px] bg-brand"
        initial={{ width: '0%', opacity: 1 }}
        animate={up ? { width: '100%', opacity: 0 } : { width: '72%', opacity: 1 }}
        transition={up ? { duration: 0.35 } : { duration: 1.6, ease: [0.1, 0.6, 0.2, 1] }}
      />
    </div>
  );
}
