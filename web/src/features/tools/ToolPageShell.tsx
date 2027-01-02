'use client';

import { usePathname } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { TOOL_GROUPS, TOOLS } from '@/lib/tools';
import { ToolHud, ToolTitle } from './LearningShell';

const EASE = [0.16, 1, 0.3, 1] as const;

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
  const reduce = useReducedMotion();
  const pathname = usePathname() ?? '';
  const tool = TOOLS.find(t => pathname === t.href || pathname.startsWith(t.href + '/'));

  // Back goes one level up: the nearest crumb with a link, else the tools list.
  const back = [...breadcrumbs].reverse().find(c => c.href) ?? { label: 'Хэрэгсэл', href: '/dashboard#tools' };
  const trail = breadcrumbs.filter(c => !c.href).slice(0, -1);
  const group = tool ? TOOL_GROUPS.find(g => g.id === tool.group)?.title : undefined;
  // parts stay separate text nodes so the UI translator can swap each one
  const kicker: string[] = eyebrow ? [eyebrow] : ([group, tool && tool.title !== title ? tool.title : undefined, ...trail.map(c => c.label)].filter(Boolean) as string[]);

  return (
    <div className="classic-ui relative min-h-screen pb-28 text-ink" style={tool ? { ['--course' as string]: tool.color } : undefined}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px] bg-[radial-gradient(50%_70%_at_85%_0%,color-mix(in_srgb,var(--course,var(--brand))_13%,transparent),transparent_70%)]" />
      <header className={cn('mx-auto px-5 pt-6 sm:px-8 sm:pt-8', column)}>
        <ToolHud back={{ label: back.label, href: back.href! }} right={tool && <span className="hidden sm:inline">{tool.tag}</span>} />

        {kicker.length > 0 && (
          <motion.p initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="mono mt-12 flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-ink/50 md:mt-16">
            <span aria-hidden className="relative flex h-2 w-2">
              <span className="site-motion absolute inset-0 animate-ping rounded-full bg-[color:var(--course,var(--brand))] opacity-60 [animation-duration:2.4s]" />
              <span className="relative h-2 w-2 rounded-full bg-[color:var(--course,var(--brand))]" />
            </span>
            {kicker.map((k, i) => (
              <span key={`${k}-${i}`} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden className="h-px w-5 bg-ink/25" />}
                <span className={i === 0 ? 'text-ink/80' : undefined}>{k}</span>
              </span>
            ))}
          </motion.p>
        )}
        <ToolTitle title={title} className={cn('text-[clamp(2.3rem,6vw,4.6rem)]', kicker.length ? 'mt-6' : 'mt-12 md:mt-16')} />
        {description && (
          <motion.p initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.25 }} className="mt-6 max-w-2xl text-[clamp(0.98rem,1.4vw,1.08rem)] leading-relaxed text-ink/60">
            {description}
          </motion.p>
        )}
        <motion.span aria-hidden initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.4, ease: EASE, delay: 0.3 }} className="mt-10 block h-px origin-left bg-linear-to-r from-ink/20 via-ink/10 to-transparent" />
      </header>

      <div className={cn('mx-auto px-5 pt-10 sm:px-8', column, className)}>{children}</div>
    </div>
  );
}
