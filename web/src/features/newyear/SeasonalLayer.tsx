'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/providers/ThemeProvider';
import { isFestive } from '@/lib/appearance';

/** Pages with their own full-screen design (or a camera) stay undecorated. */
const QUIET = ['/tools/fullstack', '/tools/photobooth', '/tools/office', '/login', '/signup'];

/**
 * Site-wide New Year decorations: falling snow and a string of lights along
 * the top edge. Shown when Settings → «Шинэ жилийн чимэглэл»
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
    </>
  );
}

// ---------------------------------------------------------------- snow

type Flake = { x: number; y: number; size: number; vy: number; sway: number; phase: number; spin: number; rot: number; alpha: number; crystal: boolean };

/** A soft, glowing dot: bright core fading out. */
function dotSprite(core: string, edge: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, core);
  grad.addColorStop(0.35, core);
  grad.addColorStop(1, edge);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/** A six-armed crystal with small side branches. */
function crystalSprite(color: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d')!;
  g.translate(48, 48);
  g.strokeStyle = color;
  g.lineCap = 'round';
  g.shadowColor = color;
  g.shadowBlur = 4;
  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate((i * Math.PI) / 3);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -40);
    g.stroke();
    g.lineWidth = 2.4;
    for (const [y, l] of [[-16, 10], [-27, 8]] as const) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(-l, y - l);
      g.moveTo(0, y);
      g.lineTo(l, y - l);
      g.stroke();
    }
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, 4, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  return c;
}

function Snowfall({ dark }: { dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    // white on dark; icy blue on light paper, so flakes read as snow instead of grey smudges
    const dot = dark ? dotSprite('rgba(255,255,255,0.95)', 'rgba(255,255,255,0)') : dotSprite('rgba(168,204,240,0.95)', 'rgba(168,204,240,0)');
    const crystal = crystalSprite(dark ? 'rgba(255,255,255,0.95)' : 'rgba(126,172,222,0.95)');
    let w = 0;
    let h = 0;
    let raf = 0;
    let flakes: Flake[] = [];

    const make = (anyY: boolean): Flake => {
      const near = Math.random() < 0.28; // a few bigger, faster flakes in front
      const crystalFlake = near && Math.random() < 0.55;
      const size = crystalFlake ? 12 + Math.random() * 10 : near ? 5 + Math.random() * 4 : 2.5 + Math.random() * 3;
      return {
        x: Math.random() * w,
        y: anyY ? Math.random() * h : -size,
        size,
        vy: (near ? 0.55 : 0.25) + Math.random() * 0.45,
        sway: 0.4 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        rot: Math.random() * Math.PI,
        alpha: near ? 0.75 + Math.random() * 0.25 : 0.35 + Math.random() * 0.35,
        crystal: crystalFlake,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, (w * h) / 22000));
      flakes = Array.from({ length: count }, () => make(true));
    };

    let last = performance.now();
    let wind = 0;
    const tick = (now: number) => {
      const dt = Math.min(50, now - last) / 16.7;
      last = now;
      wind = Math.sin(now / 9000) * 0.35; // a slow breeze that changes direction
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.phase += 0.01 * dt;
        f.rot += f.spin * dt;
        f.x += (Math.sin(f.phase) * f.sway * 0.35 + wind) * dt;
        if (f.y > h + f.size) flakes[i] = make(false);
        if (f.x > w + 20) f.x = -20;
        if (f.x < -20) f.x = w + 20;
        ctx.globalAlpha = f.alpha;
        if (f.crystal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(crystal, -f.size, -f.size, f.size * 2, f.size * 2);
          ctx.restore();
        } else {
          ctx.drawImage(dot, f.x - f.size, f.y - f.size, f.size * 2, f.size * 2);
        }
      }
      ctx.globalAlpha = 1;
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
