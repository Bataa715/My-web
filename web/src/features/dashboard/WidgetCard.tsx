'use client';

import Link from 'next/link';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Frame shared by every dashboard widget. */
export function WidgetCard({
  title,
  icon: Icon,
  href,
  className,
  children,
}: {
  title: string;
  icon: LucideIcon;
  href?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn('flex h-full min-w-0 flex-col border border-ink/15 bg-surface/70 p-4 sm:p-5', className)}>
      <header className="mb-3 flex items-center gap-2">
        <Icon className="h-4 w-4 text-brand" aria-hidden />
        <h2 className="flex-1 truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">{title}</h2>
        {href && (
          <Link href={href} className="text-ink/40 hover:text-brand" aria-label={`${title} нээх`}>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        )}
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  );
}

export function WidgetSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2" aria-busy="true" aria-label="Ачаалж байна">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-4 animate-pulse bg-ink/[0.07]" style={{ width: `${90 - i * 15}%` }} />
      ))}
    </div>
  );
}

/** Empty state with a single clear next step. */
export function WidgetEmpty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-1 flex-col items-start justify-center gap-3 py-2 text-sm text-ink/55">
      <p>{text}</p>
      <Link href={href} className="border border-ink px-3 py-1.5 text-xs text-ink hover:bg-ink hover:text-paper">
        {cta}
      </Link>
    </div>
  );
}

export function Stat({ label, value, sub, accent }: { label: string; value: React.ReactNode; sub?: string; accent?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/45">{label}</p>
      <p className={cn('mt-0.5 truncate text-2xl tabular-nums', accent && 'text-brand')}>{value}</p>
      {sub && <p className="truncate text-[11px] text-ink/50">{sub}</p>}
    </div>
  );
}

export function Meter({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div className="h-1.5 bg-ink/10" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct * 100)}>
      <div className="h-full bg-brand transition-[width] duration-500" style={{ width: `${pct * 100}%` }} />
    </div>
  );
}
