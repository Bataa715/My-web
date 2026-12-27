'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Hobby } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Reveal, SectionHead } from './motion';

/** Hosts next/image may optimise (keep in step with next.config.ts). */
const OPTIMIZABLE = [/\.supabase\.co$/, /^images\.unsplash\.com$/, /^picsum\.photos$/, /^i\.pinimg\.com$/];
export function canOptimize(src: string): boolean {
  try {
    const u = new URL(src);
    return u.protocol === 'https:' && OPTIMIZABLE.some(r => r.test(u.hostname));
  } catch {
    return false;
  }
}

/** A sharp photo at any size: AVIF/WebP at quality 90 sized for the screen, or the original file. */
export function Photo({ src, alt, sizes, className, priority }: { src: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  if (canOptimize(src)) return <Image src={src} alt={alt} fill sizes={sizes} quality={90} priority={priority} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} decoding="async" loading={priority ? 'eager' : 'lazy'} className={cn('absolute inset-0 h-full w-full', className)} />;
}

/** Bento layouts on a 4-column grid that leave no holes for 1–6 photos. */
const BIG = 'md:col-span-2 md:row-span-2';
const LAYOUTS: Record<number, string[]> = {
  1: ['md:col-span-4 md:row-span-2'],
  2: [BIG, BIG],
  3: [BIG, 'md:col-span-2', 'md:col-span-2'],
  4: [BIG, '', '', 'md:col-span-2'],
  5: [BIG, '', '', '', ''],
  6: [BIG, '', '', '', '', 'md:col-span-4'],
};

export function HobbiesPreview({ hobbies }: { hobbies: Hobby[] }) {
  if (!hobbies.length) return null;
  const list = hobbies.slice(0, 6);
  return (
    <section id="life" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
      <SectionHead title="Ажлаас гадуурх" accent="сонирхол">
        <Link href="/about" className="group inline-flex items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-[12px] font-semibold text-ink/75 transition hover:border-brand hover:text-brand">
          Хувийн амьдрал <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </SectionHead>
      <div className="grid auto-rows-[220px] grid-cols-1 gap-3 sm:grid-cols-2 md:auto-rows-[240px] md:grid-cols-4">
        {list.map((h, i) => (
          <Reveal key={h.id ?? i} delay={(i % 3) * 0.08} className={cn('group relative overflow-hidden rounded-3xl border border-ink/10 bg-surface', LAYOUTS[list.length][i] ?? '')}>
            {h.image ? (
              <Photo
                src={h.image}
                alt={h.title}
                sizes={i === 0 ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 25vw, (min-width: 640px) 50vw, 100vw'}
                className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-6xl">{h.emoji ?? '★'}</div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/60">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-1 text-lg font-semibold tracking-tight md:text-xl">
                {h.emoji ? `${h.emoji} ` : ''}
                {h.title}
              </h3>
              {h.description && <p className="mt-1 line-clamp-2 max-w-md text-[13px] text-white/75 opacity-0 transition-opacity duration-500 group-hover:opacity-100">{h.description}</p>}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
