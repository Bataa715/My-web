'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, GitFork, Github, Globe, Plus, Star, Tag, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { useGithub } from './data';
import { EASE, Reveal, SectionHead } from './motion';
import { PinCard } from '@/components/motion/fx';
import type { Project, SiteExtras } from '@/lib/site-extras';
import { Editable, useCanEdit } from './Editable';
import { Photo } from './Hobbies';
import { ReplaceImage } from './Career';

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

type Repo = NonNullable<ReturnType<typeof useGithub>['data']>['repos'][number];

/** One card: my own project, or a GitHub repo with my edits on top. */
interface Card {
  key: string;
  custom?: Project;
  repo?: Repo;
  title: string;
  text: string;
  image: string;
  url: string;
  code: string;
  tags: string[];
  lang: string | null;
}

const blank = (): Project => ({ id: `p${Date.now().toString(36)}`, repo: '', title: 'Шинэ төсөл', text: '', image: '', url: '', code: '', tags: [] });

export function Projects({ gh, extras, onExtras }: { gh: ReturnType<typeof useGithub>; extras: SiteExtras; onExtras: (p: Partial<SiteExtras>) => Promise<void> }) {
  const reduce = useReducedMotion();
  const canEdit = useCanEdit();
  const [[page, dir], setPage] = useState<[number, number]>([0, 0]);
  const repos = useMemo(() => gh.data?.repos ?? [], [gh.data]);

  const cards: Card[] = useMemo(() => {
    const own = extras.projects.filter(p => !p.repo).map<Card>(p => ({ key: p.id, custom: p, title: p.title, text: p.text, image: p.image, url: p.url, code: p.code, tags: p.tags, lang: null }));
    const fromGh = repos
      .filter(r => !extras.hiddenRepos.includes(r.name))
      .map<Card>(r => {
        const o = extras.projects.find(p => p.repo === r.name);
        return {
          key: `gh-${r.name}`,
          repo: r,
          title: o?.title || pretty(r.name),
          text: o?.text || r.description || '',
          image: o?.image || '',
          url: o?.url || r.homepage || '',
          code: o?.code || r.url,
          tags: o?.tags.length ? o.tags : ([r.language, ...r.topics].filter(Boolean) as string[]).slice(0, 4),
          lang: r.language,
        };
      });
    return [...own, ...fromGh];
  }, [extras.projects, extras.hiddenRepos, repos]);

  const pages = Math.max(1, Math.ceil(cards.length / PER_PAGE));
  const cur = Math.min(page, pages - 1);
  const shown = cards.slice(cur * PER_PAGE, cur * PER_PAGE + PER_PAGE);
  const go = (n: number) => setPage(([p]) => [Math.max(0, Math.min(pages - 1, n)), n > p ? 1 : -1]);

  const save = (c: Card, patch: Partial<Project>) => {
    if (c.custom) return onExtras({ projects: extras.projects.map(p => (p.id === c.custom!.id ? { ...p, ...patch } : p)) });
    const name = c.repo!.name;
    const had = extras.projects.find(p => p.repo === name);
    const base: Project = had ?? { id: `gh-${name}`.slice(0, 40), repo: name, title: '', text: '', image: '', url: '', code: '', tags: [] };
    return onExtras({ projects: [...extras.projects.filter(p => p.repo !== name), { ...base, ...patch }] });
  };
  const remove = (c: Card) => {
    if (!window.confirm(`«${c.title}» төслийг устгах уу?`)) return;
    if (c.custom) void onExtras({ projects: extras.projects.filter(p => p.id !== c.custom!.id) });
    else void onExtras({ hiddenRepos: [...extras.hiddenRepos, c.repo!.name], projects: extras.projects.filter(p => p.repo !== c.repo!.name) });
  };
  const add = async () => {
    await onExtras({ projects: [blank(), ...extras.projects] });
    setPage([0, -1]);
  };

  if (!cards.length && !canEdit && !gh.loading) return null;

  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHead title="Миний" accent="төслүүд" sub="Хийсэн ажлууд — өөрийн төсөл болон GitHub." />
        {canEdit && (
          <span className="flex items-center gap-2 rounded-full border border-dashed border-ink/20 px-4 py-2 text-[12px] text-ink/60">
            <Github className="h-4 w-4" /> <Editable value={extras.github || gh.login || ''} placeholder="GitHub нэр" onSave={v => onExtras({ github: v })} />
          </span>
        )}
        {canEdit && (
          <button onClick={() => void add()} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[13px] font-semibold text-[var(--brand-fg)] transition hover:brightness-110">
            <Plus className="h-4 w-4" /> Төсөл нэмэх
          </button>
        )}
      </div>

      {gh.loading && !cards.length && (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-[420px] animate-pulse rounded-3xl border border-ink/10 bg-surface/60" />
          ))}
        </div>
      )}
      {gh.error && !cards.length && <p className="mt-10 rounded-2xl border border-ink/15 bg-surface p-6 text-sm text-ink/60">{gh.error}</p>}

      {cards.length > 0 && (
        <>
          <div className="relative mt-10 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div
                key={cur}
                custom={dir}
                variants={{
                  enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d >= 0 ? 80 : -80 }),
                  center: { opacity: 1, x: 0 },
                  exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d >= 0 ? -80 : 80 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5, ease: EASE }}
                drag={pages > 1 && !canEdit ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.15}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) go(cur + 1);
                  else if (info.offset.x > 70) go(cur - 1);
                }}
                className="grid gap-6 md:grid-cols-2"
              >
                {shown.map(c => (
                  <ProjectCard key={c.key} card={c} canEdit={canEdit} onSave={p => save(c, p)} onRemove={() => remove(c)} />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {pages > 1 && (
              <span className="flex items-center gap-3">
                <button onClick={() => go(cur - 1)} disabled={cur === 0} aria-label="Өмнөх" className="fx-arrow h-11 w-11">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span className="flex items-center gap-1.5">
                  {Array.from({ length: pages }, (_, i) => (
                    <button key={i} onClick={() => go(i)} aria-label={`${i + 1}-р хуудас`} className={cn('h-2 rounded-full transition-all duration-500', i === cur ? 'w-7 bg-brand' : 'w-2 bg-ink/25 hover:bg-ink/50')} />
                  ))}
                </span>
                <button onClick={() => go(cur + 1)} disabled={cur >= pages - 1} aria-label="Дараах" className="fx-arrow h-11 w-11">
                  <ArrowRight className="h-4 w-4" />
                </button>
              </span>
            )}
            {gh.data && (
              <a href={gh.data.user.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 rounded-full border border-ink/20 py-1.5 pl-1.5 pr-5 text-[13px] font-semibold transition hover:border-brand">
                <Image src={gh.data.user.avatar} alt="" width={32} height={32} className="h-8 w-8 rounded-full" unoptimized />
                GitHub ({gh.data.user.repos})
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </Reveal>
        </>
      )}
    </section>
  );
}

function ProjectCard({ card: c, canEdit, onSave, onRemove }: { card: Card; canEdit: boolean; onSave: (p: Partial<Project>) => unknown; onRemove: () => void }) {
  const r = c.repo;
  return (
    <PinCard label={c.url || c.code || c.title}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-surface transition-colors duration-500 hover:border-brand/40">
        <div className="relative">
          {c.image ? (
            <div className="relative h-52 overflow-hidden border-b border-ink/10 bg-paper">
              <Photo src={c.image} alt="" sizes="(min-width: 768px) 560px, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
            </div>
          ) : (
            <Cover name={c.title} lang={c.lang} />
          )}
          {canEdit && (
            <div className="absolute right-3 top-3 z-10 flex gap-2">
              <ReplaceImage folder="projects" onDone={url => onSave({ image: url })} />
              <button onClick={onRemove} aria-label="Төсөл устгах" className="grid h-9 w-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6 md:p-7">
          <div className="flex items-start justify-between gap-4">
            <Editable as="h3" value={c.title} onSave={v => onSave({ title: v })} className="block text-xl font-bold leading-tight tracking-tight" />
            {r && (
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
            )}
          </div>
          <Editable as="p" multiline value={c.text} placeholder="Төслийн тухай товч…" onSave={v => onSave({ text: v })} className="mt-3 block line-clamp-3 text-[13.5px] leading-relaxed text-ink/60" />
          {canEdit && (
            <div className="mt-4 grid gap-1.5 rounded-2xl border border-dashed border-ink/15 p-3 text-[12px] text-ink/55">
              <span className="flex gap-2">
                <Globe className="h-3.5 w-3.5 shrink-0" /> <Editable value={c.url} placeholder="https://… сайтын холбоос" onSave={v => onSave({ url: v })} />
              </span>
              <span className="flex gap-2">
                <Github className="h-3.5 w-3.5 shrink-0" /> <Editable value={c.code} placeholder="https://github.com/… кодын холбоос" onSave={v => onSave({ code: v })} />
              </span>
              <span className="flex gap-2">
                <Tag className="h-3.5 w-3.5 shrink-0" /> <Editable value={c.tags.join(', ')} placeholder="React, Next.js, …" onSave={v => onSave({ tags: v.split(',').map(t => t.trim()).filter(Boolean).slice(0, 6) })} />
              </span>
            </div>
          )}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
            <span className="flex flex-wrap items-center gap-1.5">
              {c.tags.slice(0, 4).map(t => (
                <span key={t} className="flex h-9 items-center gap-1.5 rounded-full border border-ink/12 bg-paper px-3 text-[11px] text-ink/70">
                  {LANG_COLOR[t] && <span className="h-2 w-2 rounded-full" style={{ background: LANG_COLOR[t] }} />}
                  {t}
                </span>
              ))}
              {r && <span className="pl-1 text-[11px] text-ink/35">{ago(r.pushedAt)}</span>}
            </span>
            <span className="flex items-center gap-4 text-[13px] font-semibold">
              {c.code && (
                <a href={c.code} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-ink/70 transition hover:text-ink">
                  <Github className="h-4 w-4" /> Код
                </a>
              )}
              {c.url && (
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand">
                  Сайт үзэх <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </span>
          </div>
        </div>
      </article>
    </PinCard>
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
