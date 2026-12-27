'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, GitFork, Github, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { useGithub } from './data';
import { EASE, Reveal, SectionHead, Spotlight } from './motion';

const PER_PAGE = 6;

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

export function Projects({ index, gh }: { index: string; gh: ReturnType<typeof useGithub> }) {
  const reduce = useReducedMotion();
  const [lang, setLang] = useState<string>('Бүгд');
  const [page, setPage] = useState(0);
  const repos = useMemo(() => gh.data?.repos ?? [], [gh.data]);

  const langs = useMemo(() => {
    const count = new Map<string, number>();
    for (const r of repos) if (r.language) count.set(r.language, (count.get(r.language) ?? 0) + 1);
    return ['Бүгд', ...[...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([l]) => l)];
  }, [repos]);
  const list = lang === 'Бүгд' ? repos : repos.filter(r => r.language === lang);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  useEffect(() => setPage(0), [lang]);
  const shown = list.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  if (!gh.login) return null;

  return (
    <section id="projects" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 md:py-32">
      <SectionHead index={index} kicker="GitHub-аас шууд" title="Төслүүд">
        {gh.data && (
          <a href={gh.data.user.url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 border border-ink/15 bg-surface py-2 pl-2 pr-4 transition hover:border-ink">
            <Image src={gh.data.user.avatar} alt="" width={40} height={40} className="h-10 w-10 rounded-full" unoptimized />
            <span className="text-sm">
              <b className="block">@{gh.data.user.login}</b>
              <span className="text-ink/55">
                {gh.data.user.repos} repo · {gh.data.user.followers} дагагч
              </span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-ink/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
          </a>
        )}
      </SectionHead>

      {gh.loading && !gh.data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-64 animate-pulse border border-ink/10 bg-surface/60" />
          ))}
        </div>
      )}
      {gh.error && <p className="border border-ink/15 bg-surface p-6 text-sm text-ink/60">{gh.error}</p>}

      {repos.length > 0 && (
        <>
          <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Хэлээр шүүх">
            {langs.map(l => (
              <button
                key={l}
                role="tab"
                aria-selected={lang === l}
                onClick={() => setLang(l)}
                className={cn('inline-flex items-center gap-2 border px-4 py-2 text-[12px] font-semibold transition', lang === l ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-ink/65 hover:border-ink/50 hover:text-ink')}
              >
                {l !== 'Бүгд' && <span className="h-2 w-2 rounded-full" style={{ background: LANG_COLOR[l] ?? 'currentColor' }} />}
                {l}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${lang}-${page}`}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {shown.map((r, i) => (
                <Spotlight key={r.name} className="flex min-h-64 flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-[11px] font-semibold tabular-nums text-ink/35">{String(page * PER_PAGE + i + 1).padStart(2, '0')}</span>
                    <div className="flex items-center gap-3 text-[12px] text-ink/55">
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
                    </div>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold leading-tight tracking-tight">
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0">
                      {pretty(r.name)}
                    </a>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-ink/60">{r.description || 'Тайлбаргүй төсөл — кодыг GitHub дээр үзнэ үү.'}</p>
                  {r.topics.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {r.topics.map(t => (
                        <span key={t} className="bg-ink/5 px-2 py-0.5 text-[11px] text-ink/60">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/10 pt-4 text-[12px] text-ink/55">
                    <span className="flex items-center gap-2">
                      {r.language && (
                        <span className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: LANG_COLOR[r.language] ?? 'var(--ink)' }} />
                          {r.language}
                        </span>
                      )}
                      <span className="text-ink/35">{r.language ? '· ' : ''}{ago(r.pushedAt)}</span>
                    </span>
                    <span className="relative z-10 flex items-center gap-2">
                      {r.homepage && (
                        <a href={r.homepage} target="_blank" rel="noopener noreferrer" aria-label={`${r.name} сайт`} className="flex h-8 w-8 items-center justify-center border border-ink/15 transition hover:border-ink hover:text-ink">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`${r.name} GitHub`} className="flex h-8 w-8 items-center justify-center border border-ink/15 transition hover:border-ink hover:text-ink">
                        <Github className="h-3.5 w-3.5" />
                      </a>
                    </span>
                  </div>
                </Spotlight>
              ))}
            </motion.div>
          </AnimatePresence>

          {pages > 1 && (
            <Reveal className="mt-10 flex items-center justify-between gap-4">
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="inline-flex items-center gap-2 border border-ink/20 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.16em] transition hover:border-ink disabled:opacity-30"
              >
                <ArrowLeft className="h-4 w-4" /> Өмнөх
              </button>
              <div className="flex items-center gap-1.5" aria-label="Хуудас">
                {Array.from({ length: pages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i)}
                    aria-label={`${i + 1}-р хуудас`}
                    aria-current={i === page}
                    className={cn('h-9 min-w-9 border px-2 text-[12px] font-semibold tabular-nums transition', i === page ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-ink/60 hover:border-ink/50')}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPage(p => Math.min(pages - 1, p + 1))}
                disabled={page >= pages - 1}
                className="inline-flex items-center gap-2 border border-ink/20 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.16em] transition hover:border-ink disabled:opacity-30"
              >
                Дараах <ArrowRight className="h-4 w-4" />
              </button>
            </Reveal>
          )}
        </>
      )}
    </section>
  );
}
