'use client';

import { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Loader2, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { num, str, strList, useCollection, type Stored } from '@/hooks/use-collection';
import { Chip, ConfirmDelete, EmptyState, SearchBox, TagInput, fieldClass, ghostButton, iconButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';

export interface BookmarkItem extends Stored {
  url: string;
  title: string;
  description: string;
  tags: string[];
  favorite: boolean;
}

const toBookmark = (id: string, d: Record<string, unknown>): BookmarkItem => ({
  id,
  url: str(d.url),
  title: str(d.title),
  description: str(d.description),
  tags: strList(d.tags),
  favorite: Boolean(d.favorite),
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

/** Accept "example.com/x" as well as full URLs; reject anything that is not http(s). */
export function normalizeUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

const EMPTY = { url: '', title: '', description: '', tags: [] as string[] };

export default function BookmarksApp() {
  const { items, loading, add, update, remove } = useCollection<BookmarkItem>('bookmarks', toBookmark);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [favOnly, setFavOnly] = useState(false);
  const [confirm, setConfirm] = useState<BookmarkItem | null>(null);

  const tags = useMemo(() => [...new Set(items.flatMap(b => b.tags))].sort(), [items]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter(b => (!favOnly || b.favorite) && (!tag || b.tags.includes(tag)))
      .filter(b => !q || `${b.title} ${b.description} ${b.url} ${b.tags.join(' ')}`.toLowerCase().includes(q))
      .sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.createdAt - a.createdAt);
  }, [items, query, tag, favOnly]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = normalizeUrl(form.url);
    if (!url) {
      setError('Зөв холбоос оруулна уу (http эсвэл https).');
      return;
    }
    setError('');
    const data = { url, title: form.title.trim() || host(url), description: form.description.trim(), tags: form.tags };
    if (editing) update(editing, data, true);
    else await add({ ...data, favorite: false });
    setForm(EMPTY);
    setEditing(null);
  };

  return (
    <ToolPageShell title="Bookmark" description="Хэрэгтэй холбоосоо тайлбар, шошготой нь хадгал." breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Bookmark' }]}>
      <form onSubmit={submit} className="grid gap-3 border border-[#111] bg-white/70 p-4 sm:grid-cols-2">
        <input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} placeholder="https://…" aria-label="Холбоос" className={fieldClass} required />
        <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Гарчиг (заавал биш)" aria-label="Гарчиг" className={fieldClass} />
        <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Тайлбар (заавал биш)" aria-label="Тайлбар" className={cn(fieldClass, 'sm:col-span-2')} />
        <div className={cn(fieldClass, 'sm:col-span-2')}><TagInput tags={form.tags} onChange={t => setForm(f => ({ ...f, tags: t }))} /></div>
        {error && <p className="text-xs text-[#c41212] sm:col-span-2" role="alert">{error}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" className={primaryButton}><Plus className="h-4 w-4" /> {editing ? 'Хадгалах' : 'Нэмэх'}</button>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm(EMPTY); }} className={ghostButton}><X className="h-3.5 w-3.5" /> Болих</button>}
        </div>
      </form>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBox value={query} onChange={setQuery} className="sm:w-64" />
        <div className="flex flex-wrap gap-1.5">
          <Chip active={favOnly} onClick={() => setFavOnly(f => !f)}>★ Дуртай</Chip>
          {tags.map(t => <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? null : t)}>#{t}</Chip>)}
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-[#c41212]" aria-label="Ачаалж байна" /></div>
        ) : shown.length === 0 ? (
          <EmptyState icon={Bookmark} text={items.length ? 'Тохирох холбоос алга.' : 'Анхны холбоосоо хадгалаарай.'} />
        ) : (
          <ul className="divide-y divide-[#111]/10 border border-[#111]/20 bg-white/70">
            {shown.map(b => (
              <li key={b.id} className="flex items-start gap-3 p-4">
                <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border border-[#111]/20 text-xs font-semibold uppercase text-[#c41212]">
                  {host(b.url).charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <a href={b.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 text-sm font-medium hover:text-[#c41212]">
                    <span className="truncate">{b.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden />
                  </a>
                  <p className="truncate text-xs text-[#111]/45">{host(b.url)}</p>
                  {b.description && <p className="mt-1 text-sm text-[#111]/70">{b.description}</p>}
                  {b.tags.length > 0 && <p className="mt-1 text-[11px] text-[#111]/50">{b.tags.map(t => `#${t}`).join(' ')}</p>}
                </div>
                <button type="button" onClick={() => update(b.id, { favorite: !b.favorite }, true)} className={iconButton} aria-pressed={b.favorite} aria-label="Дуртай">
                  <Star className={cn('h-4 w-4', b.favorite && 'fill-[#c41212] text-[#c41212]')} />
                </button>
                <button type="button" onClick={() => { setEditing(b.id); setForm({ url: b.url, title: b.title, description: b.description, tags: b.tags }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={iconButton} aria-label="Засах"><Pencil className="h-4 w-4" /></button>
                <button type="button" onClick={() => setConfirm(b)} className={cn(iconButton, 'hover:text-[#c41212]')} aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDelete open={!!confirm} onOpenChange={o => !o && setConfirm(null)} title="Холбоосыг устгах уу?" description={confirm?.title ?? ''} onConfirm={() => confirm && remove(confirm.id)} />
    </ToolPageShell>
  );
}
