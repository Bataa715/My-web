'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useTheme } from '@/providers/ThemeProvider';
import { isFestive } from '@/lib/appearance';
import { newYearInfo } from './countdown';

/** Pages with their own full-screen design (or a camera) stay undecorated. */
const QUIET = ['/tools/fullstack', '/tools/photobooth', '/tools/office', '/tools/voice', '/login', '/signup'];

/**
 * Site-wide New Year decorations: falling snow, a string of lights along the
 * top edge and a countdown pill. Shown when Settings → «Шинэ жилийн чимэглэл»
 * is on (or automatically 1 Dec – 15 Jan).
 */
export default function SeasonalLayer() {
  const { appearance, isDark } = useTheme();
  const pathname = usePathname() ?? '/';
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted || !isFestive(appearance.season)) return null;
  const quiet = QUIET.some(p => pathname.startsWith(p));
  if (quiet) return null;

  return (
    <>
      <Snowfall dark={isDark} />
      <Garland />
      <CountdownPill />
    </>
  );
}

// ---------------------------------------------------------------- snow

function Snowfall({ dark }: { dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0;
    let h = 0;
    let raf = 0;
    type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number };
    let flakes: Flake[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!dark) {
        ctx.shadowColor = 'rgba(80,100,135,0.55)';
        ctx.shadowBlur = 3;
      }
      const count = Math.round(Math.min(110, (w * h) / 16000));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.8 + Math.random() * 2.4,
        vy: 0.25 + Math.random() * 0.8,
        sway: 0.3 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    // white flakes everywhere; on the light paper theme a soft shadow makes them read as snow
    const color = '255,255,255';
    if (!dark) {
      ctx.shadowColor = 'rgba(80,100,135,0.55)';
      ctx.shadowBlur = 3;
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - last) / 16.7;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy * dt * (0.6 + f.r / 3);
        f.phase += 0.012 * dt;
        f.x += Math.sin(f.phase) * f.sway * 0.4 * dt;
        if (f.y > h + 4) {
          f.y = -4;
          f.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color},${dark ? 0.35 + f.r / 6 : 0.95})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState === 'visible') {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [dark]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[45] print:hidden" />;
}

// ---------------------------------------------------------------- lights

const BULBS = ['#ff4d5e', '#ffd166', '#3ddc97', '#4cc9f0', '#f72585'];

function Garland() {
  const n = 28;
  return (
    <div aria-hidden className="ny-garland pointer-events-none fixed inset-x-0 top-0 z-[60] h-6 overflow-hidden print:hidden">
      <svg viewBox="0 0 1000 24" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d={wire(n)} fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-0 flex justify-between px-[1.2%]">
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            className="ny-bulb"
            style={
              {
                '--bulb': BULBS[i % BULBS.length],
                '--delay': `${(i % 5) * 0.35}s`,
                marginTop: i % 2 ? 9 : 4,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

/** A sagging wire between the bulbs. */
function wire(n: number) {
  let d = 'M0 4';
  for (let i = 0; i < n; i++) {
    const x0 = (i / n) * 1000;
    const x1 = ((i + 1) / n) * 1000;
    d += ` Q${(x0 + x1) / 2} ${i % 2 ? 16 : 12} ${x1} 5`;
  }
  return d;
}

// ---------------------------------------------------------------- countdown

function CountdownPill() {
  const [info, setInfo] = useState(() => newYearInfo(new Date()));
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    try {
      setHidden(sessionStorage.getItem('ny-pill') === 'hide');
    } catch {
      setHidden(false);
    }
    const t = setInterval(() => setInfo(newYearInfo(new Date())), 30_000);
    return () => clearInterval(t);
  }, []);

  if (hidden) return null;
  const hide = () => {
    setHidden(true);
    try {
      sessionStorage.setItem('ny-pill', 'hide');
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-1 rounded-full border border-ink/15 bg-paper/90 py-1 pl-3 pr-1 text-xs shadow-lg backdrop-blur print:hidden">
      <Link href="/tools/voice" title="Шинэ жилийн дуу сонсох" className="flex items-center gap-2 py-1 font-semibold hover:text-brand">
        <span aria-hidden>🎄</span>
        {info.celebrating ? (
          <span>Шинэ оны мэнд, {info.year}!</span>
        ) : (
          <span>
            {info.year} хүртэл <b className="tabular-nums text-brand">{info.days}</b> өдөр
          </span>
        )}
      </Link>
      <button onClick={hide} aria-label="Нуух" className="rounded-full p-1.5 text-ink/40 hover:bg-ink/5 hover:text-ink">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
