'use client';

import { useMemo } from 'react';
import { ArrowUpRight, GitFork, Github, Globe, Plus, Star, Tag, Trash2 } from 'lucide-react';
import type { useGithub } from './data';
import { Reveal, SectionHead } from './motion';
import { Coverflow } from './Coverflow';
import type { Project, SiteExtras } from '@/lib/site-extras';
import { Editable, useCanEdit } from './Editable';
import { Photo } from './Hobbies';
import { ReplaceImage } from './Career';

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
const initialsOf = (s: string) =>
  s
    .split(/[\s\-_.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]!.toUpperCase())
    .join('') || '•';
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
  const canEdit = useCanEdit();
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
  };

  if (!cards.length && !canEdit && !gh.loading) return null;

  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHead index="04" label="Төслүүд" title="Миний" accent="төслүүд" sub="Хийсэн ажлууд — өөрийн төсөл болон GitHub." />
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
        <Reveal y={40} className="mt-4">
          <Coverflow
            items={cards}
            getKey={c => c.key}
            paused={canEdit}
            label="Төсөл"
            caption={c => (c.tags.length ? c.tags.slice(0, 4).join(' · ') : c.title)}
            render={(c, { active }) => <ProjectCard card={c} canEdit={canEdit && active} onSave={p => save(c, p)} onRemove={() => remove(c)} />}
          />
        </Reveal>
      )}
    </section>
  );
}

function ProjectCard({ card: c, canEdit, onSave, onRemove }: { card: Card; canEdit: boolean; onSave: (p: Partial<Project>) => unknown; onRemove: () => void }) {
  const r = c.repo;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-ink/12 bg-surface shadow-[0_50px_100px_-50px_rgba(0,0,0,0.95)] transition-colors duration-500 hover:border-ink/30">
        <div className="relative">
          {c.image ? (
            <div className="relative h-60 overflow-hidden border-b border-ink/10 bg-paper">
              <Photo src={c.image} alt="" sizes="(min-width: 768px) 560px, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]" />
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
            <Editable as="h3" value={c.title} onSave={v => onSave({ title: v })} className="block text-[1.6rem] font-semibold leading-[1.05] tracking-[-0.03em]" />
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
  );
}

/** A cover drawn from the repo itself: its name, huge, over a glow in the language colour. */
function Cover({ name, lang }: { name: string; lang: string | null }) {
  const c = (lang && LANG_COLOR[lang]) || 'var(--brand)';
  return (
    <div className="relative h-60 overflow-hidden border-b border-ink/10 bg-paper">
      <div aria-hidden className="absolute -right-16 -top-24 h-80 w-80 rounded-full opacity-45 blur-3xl transition-all duration-1000 group-hover:scale-125 group-hover:opacity-70" style={{ background: c }} />
      <div aria-hidden className="absolute inset-0 opacity-40 [background-image:radial-gradient(color-mix(in_srgb,var(--ink)_40%,transparent)_1px,transparent_1.2px)] [background-size:14px_14px] [mask-image:linear-gradient(115deg,transparent_30%,#000_90%)]" />
      <div className="relative flex h-full flex-col justify-between p-7">
        <span className="mono flex items-center justify-between text-[10.5px] uppercase tracking-[0.2em] text-ink/45">
          <span>{lang ?? 'Project'}</span>
          <span aria-hidden>↗</span>
        </span>
        <p aria-hidden className="text-[7rem] font-semibold leading-[0.8] tracking-[-0.07em] text-ink/[0.13] transition-all duration-700 group-hover:translate-x-1 group-hover:text-ink/25">{initialsOf(name)}</p>
      </div>
    </div>
  );
}
