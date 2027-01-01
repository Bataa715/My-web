'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TOOL_GROUPS, TOOLS } from '@/lib/tools';

export interface Breadcrumb {
  label: string;
  href?: string;
}

interface ToolPageShellProps {
  title: string;
  description?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  breadcrumbs?: Breadcrumb[];
  headerAlign?: 'left' | 'center';
  particles?: boolean;
  /** wide apps (dashboards) use a 7xl column instead of 5xl */
  wide?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Shared frame for every tool page, in the case-study layout: a small back
 * link, an accent eyebrow, a large left-aligned title and a muted lead, then
 * the tool itself. `classic-ui` switches on the soft, rounded component layer
 * in globals.css for everything rendered inside.
 */
export default function ToolPageShell({ title, description, eyebrow, breadcrumbs = [], wide, className, children }: ToolPageShellProps) {
  const column = wide ? 'max-w-7xl' : 'max-w-5xl';
  const pathname = usePathname() ?? '';
  const tool = TOOLS.find(t => pathname === t.href || pathname.startsWith(t.href + '/'));

  // Back goes one level up: the nearest crumb with a link, else the tools list.
  const back = [...breadcrumbs].reverse().find(c => c.href) ?? { label: 'Хэрэгсэл', href: '/dashboard#tools' };
  const trail = breadcrumbs.filter(c => !c.href).slice(0, -1);
  const group = tool ? TOOL_GROUPS.find(g => g.id === tool.group)?.title : undefined;
  // parts stay separate text nodes so the UI translator can swap each one
  const kicker: string[] = eyebrow ? [eyebrow] : ([group, tool && tool.title !== title ? tool.title : undefined, ...trail.map(c => c.label)].filter(Boolean) as string[]);

  return (
    <div className="classic-ui relative min-h-screen pb-28 text-ink">
      <header className={cn('mx-auto px-5 pt-6 sm:px-8 sm:pt-10', column)}>
        <Link href={back.href!} className="group inline-flex items-center gap-2 text-[12.5px] text-ink/50 transition-colors hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />
          {back.label}
        </Link>

        {kicker.length > 0 && (
          <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.3em] text-brand">
            {kicker.map((k, i) => (
              <span key={`${k}-${i}`}>
                {i > 0 && <span aria-hidden> · </span>}
                <span>{k}</span>
              </span>
            ))}
          </p>
        )}
        <h1 className={cn('text-[clamp(2.1rem,5vw,3.4rem)] font-bold leading-[1.08] tracking-tight', kicker.length ? 'mt-3' : 'mt-8')}>{title}</h1>
        {description && <p className="mt-5 max-w-2xl text-[14.5px] leading-relaxed text-ink/60">{description}</p>}
      </header>

      <div className={cn('mx-auto px-5 pt-10 sm:px-8', column, className)}>{children}</div>
    </div>
  );
}
