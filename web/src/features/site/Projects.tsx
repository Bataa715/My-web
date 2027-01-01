'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, GitFork, Github, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { useGithub } from './data';
import { EASE, Reveal, SectionHead } from './motion';
import TiltCard from '@/components/motion/TiltCard';

const PER_PAGE = 4;

/** GitHub's own language colours for the common ones. */
const LANG_COLOR: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  'Jupyter Notebook': '#DA5B0B',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SCSS: '#c6538c',
  Java: '#b07219',
  'C#': '#178600',
  'C++': '#f34b7d',
  C: '#555555',
  Go: '#00ADD8',
  Rust: '#dea584',
  PHP: '#4F5D95',
  Ruby: '#701516',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  Dart: '#00B4AB',
  Shell: '#89e051',
  R: '#198CE7',
  SQL: '#e38c00',
  TSQL: '#e38c00',
  PLpgSQL: '#336790',
  Vue: '#41b883',
  Svelte: '#ff3e00',
};

const ago = (iso: string) => {
  const d = Math.max(0, Date.now() - Date.parse(iso));
  const day = Math.floor(d / 86_400_000);
  if (day < 1) return 'өнөөдөр';
  if (day < 30) return `${day} өдрийн өмнө`;
  if (day < 365) return `${Math.floor(day / 30)} сарын өмнө`;
  return `${Math.floor(day / 365)} жилийн өмнө`;
};
const pretty = (name: string) => name.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

export function Projects({ gh }: { gh: ReturnType<typeof useGithub> }) {
  const reduce = useReducedMotion();
  const [lang, setLang] = useState<string>('Бүгд');
  const [page, setPage] = useState(0);
  const repos = useMemo(() => gh.data?.repos ?? [], [gh.data]);

  const langs = useMemo(() => {
    const count = new Map<string, number>();
    for (const r of repos) if (r.language) count.set(r.language, (count.get(r.language) ?? 0) + 1);
    return ['Бүгд', ...[...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([l]) => l)];
  }, [repos]);
  const list = lang === 'Бүгд' ? repos : repos.filter(r => r.language === lang);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  useEffect(() => setPage(0), [lang]);
  const shown = list.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  if (!gh.login) return null;

  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
      <SectionHead title="Сүүлийн үеийн" accent="төслүүдээс дээж" sub="GitHub дээрх нээлттэй кодоос шууд татаж харуулж байна." />

      {gh.loading && !gh.data && (
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-[420px] animate-pulse rounded-3xl border border-ink/10 bg-surface/60" />
          ))}
        </div>
      )}
      {gh.error && <p className="rounded-2xl border border-ink/15 bg-surface p-6 text-sm text-ink/60">{gh.error}</p>}

      {repos.length > 0 && (
        <>
          {langs.length > 2 && (
            <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Хэлээр шүүх">
              {langs.map(l => (
                <button
                  key={l}
                  role="tab"
                  aria-selected={lang === l}
                  onClick={() => setLang(l)}
                  className={cn('inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[12px] font-semibold transition', lang === l ? 'border-brand bg-brand/15 text-brand' : 'border-ink/15 text-ink/60 hover:border-ink/40 hover:text-ink')}
                >
                  {l !== 'Бүгд' && <span className="h-2 w-2 rounded-full" style={{ background: LANG_COLOR[l] ?? 'currentColor' }} />}
                  {l}
                </button>
              ))}
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${lang}-${page}`}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="grid gap-6 md:grid-cols-2"
            >
              {shown.map(r => (
                <article key={r.name} className="group relative flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-surface transition duration-500 hover:-translate-y-1 hover:border-brand/40">
                  <div className="relative">
                    <TiltCard max={6}>
                      <Cover name={pretty(r.name)} lang={r.language} />
                    </TiltCard>
                    <span className="pointer-events-none absolute left-1/2 top-4 z-10 max-w-[85%] -translate-x-1/2 translate-y-2 truncate rounded-full bg-zinc-950 px-4 py-0.5 text-[11px] text-white/85 opacity-0 ring-1 ring-white/10 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      {(r.homepage || r.url).replace(/^https?:\/\//, '')}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6 md:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-xl font-bold leading-tight tracking-tight">{pretty(r.name)}</h3>
                      <span className="flex shrink-0 items-center gap-3 text-[12px] text-ink/50">
                        {r.stars > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3.5 w-3.5" /> {r.stars}
                          </span>
                        )}
                        {r.forks > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <GitFork className="h-3.5 w-3.5" /> {r.forks}
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 text-[13.5px] leading-relaxed text-ink/60">{r.description || 'Тайлбаргүй төсөл — кодыг GitHub дээр үзнэ үү.'}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
                      <span className="flex flex-wrap items-center gap-1.5">
                        {[r.language, ...r.topics].filter(Boolean).slice(0, 4).map(t => (
                          <span key={t} className="flex h-9 items-center gap-1.5 rounded-full border border-ink/12 bg-paper px-3 text-[11px] text-ink/70">
                            {t === r.language && <span className="h-2 w-2 rounded-full" style={{ background: LANG_COLOR[t] ?? 'var(--ink)' }} />}
                            {t}
                          </span>
                        ))}
                        <span className="pl-1 text-[11px] text-ink/35">{ago(r.pushedAt)}</span>
                      </span>
                      <span className="flex items-center gap-4 text-[13px] font-semibold">
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-ink/70 transition hover:text-ink">
                          <Github className="h-4 w-4" /> Код
                        </a>
                        {r.homepage && (
                          <a href={r.homepage} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand">
                            Сайт үзэх <ArrowUpRight className="h-4 w-4" />
                          </a>
                        )}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>

          <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {pages > 1 && (
              <span className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} aria-label="Өмнөх" className="fx-arrow h-11 w-11">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span className="min-w-14 text-center text-[12px] tabular-nums text-ink/55">
                  {page + 1} / {pages}
                </span>
                <button onClick={() => setPage(p => Math.min(pages - 1, p + 1))} disabled={page >= pages - 1} aria-label="Дараах" className="fx-arrow h-11 w-11">
                  <ArrowRight className="h-4 w-4" />
                </button>
              </span>
            )}
            {gh.data && (
              <a href={gh.data.user.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 rounded-full border border-ink/20 py-1.5 pl-1.5 pr-5 text-[13px] font-semibold transition hover:border-brand">
                <Image src={gh.data.user.avatar} alt="" width={32} height={32} className="h-8 w-8 rounded-full" unoptimized />
                Бүх төслийг GitHub дээр ({gh.data.user.repos})
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </Reveal>
        </>
      )}
    </section>
  );
}

/** A cover drawn from the repo itself: its name over a glow in the language colour. */
function Cover({ name, lang }: { name: string; lang: string | null }) {
  const c = (lang && LANG_COLOR[lang]) || 'var(--brand)';
  return (
    <div className="relative h-52 overflow-hidden border-b border-ink/10 bg-paper">
      <div aria-hidden className="absolute inset-0 opacity-60 [background-image:linear-gradient(color-mix(in_srgb,var(--ink)_6%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--ink)_6%,transparent)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div aria-hidden className="absolute -right-10 -top-16 h-64 w-64 rounded-full opacity-40 blur-3xl transition-opacity duration-700 group-hover:opacity-70" style={{ background: c }} />
      <div aria-hidden className="absolute -bottom-20 left-6 h-48 w-48 rounded-full bg-brand/30 blur-3xl" />
      <div className="relative flex h-full flex-col justify-between p-6">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
        </span>
        <p className="line-clamp-2 text-[clamp(1.5rem,3vw,2.2rem)] font-bold leading-[1.05] tracking-tight text-ink/90 transition-transform duration-700 group-hover:translate-x-1">{name}</p>
      </div>
    </div>
  );
}
