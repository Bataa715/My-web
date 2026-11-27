'use client';

import { useMemo, useState } from 'react';
import { Check, Code2, Copy, Loader2, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { num, str, strList, useCollection, type Stored } from '@/hooks/use-collection';
import { Chip, ConfirmDelete, EmptyState, SearchBox, TagInput, fieldClass, ghostButton, iconButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';

export const LANGUAGES = ['javascript', 'typescript', 'python', 'sql', 'html', 'css', 'bash', 'other'] as const;

interface Snippet extends Stored {
  title: string;
  language: string;
  code: string;
  description: string;
  tags: string[];
  favorite: boolean;
}

const toSnippet = (id: string, d: Record<string, unknown>): Snippet => ({
  id,
  title: str(d.title),
  language: str(d.language) || 'other',
  code: str(d.code),
  description: str(d.description),
  tags: strList(d.tags),
  favorite: Boolean(d.favorite),
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

const EMPTY = { title: '', language: 'javascript', code: '', description: '', tags: [] as string[] };

export default function SnippetsApp() {
  const { items, loading, add, update, remove } = useCollection<Snippet>('snippets', toSnippet);
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Snippet | null>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter(s => (!lang || s.language === lang) && (!q || `${s.title} ${s.description} ${s.code} ${s.tags.join(' ')}`.toLowerCase().includes(q)))
      .sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.updatedAt - a.updatedAt);
  }, [items, query, lang]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !form.code.trim()) return;
    const data = { ...form, title: form.title.trim() || form.code.split('\n')[0].slice(0, 60) };
    if (editing) update(editing, data, true);
    else await add({ ...data, favorite: false });
    setForm(null);
    setEditing(null);
  };

  const copy = async (s: Snippet) => {
    try {
      await navigator.clipboard.writeText(s.code);
      setCopied(s.id);
      setTimeout(() => setCopied(null), 1200);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <ToolPageShell title="Snippet" description="Дахин ашиглах кодын хэсгүүдээ хадгал: SQL, Python, JavaScript, HTML/CSS…" breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Snippet' }]}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBox value={query} onChange={setQuery} className="sm:w-64" />
        <div className="flex flex-wrap gap-1.5">
          <Chip active={!lang} onClick={() => setLang(null)}>Бүгд</Chip>
          {LANGUAGES.map(l => <Chip key={l} active={lang === l} onClick={() => setLang(lang === l ? null : l)}>{l}</Chip>)}
        </div>
        {!form && <button type="button" onClick={() => setForm(EMPTY)} className={cn(primaryButton, 'sm:ml-auto')}><Plus className="h-4 w-4" /> Snippet</button>}
      </div>

      {form && (
        <form onSubmit={save} className="mt-4 grid gap-3 border border-ink bg-surface/80 p-4 sm:grid-cols-[1fr_160px]">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Гарчиг" aria-label="Гарчиг" className={fieldClass} />
          <select value={form.language} onChange={e => setForm({ ...form, language: e.target.value })} aria-label="Хэл" className={fieldClass}>{LANGUAGES.map(l => <option key={l}>{l}</option>)}</select>
          <textarea value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} required rows={8} placeholder="Код…" aria-label="Код" spellCheck={false} className={cn(fieldClass, 'font-mono text-xs sm:col-span-2')} />
          <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Тайлбар (заавал биш)" aria-label="Тайлбар" className={cn(fieldClass, 'sm:col-span-2')} />
          <div className={cn(fieldClass, 'sm:col-span-2')}><TagInput tags={form.tags} onChange={tags => setForm({ ...form, tags })} /></div>
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className={primaryButton}>Хадгалах</button>
            <button type="button" onClick={() => { setForm(null); setEditing(null); }} className={ghostButton}><X className="h-3.5 w-3.5" /> Болих</button>
          </div>
        </form>
      )}

      <div className="mt-5">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Ачаалж байна" /></div>
        ) : shown.length === 0 ? (
          <EmptyState icon={Code2} text={items.length ? 'Тохирох snippet алга.' : 'Анхны snippet-ээ хадгалаарай.'} />
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {shown.map(s => (
              <li key={s.id} className="flex min-w-0 flex-col border border-ink/20 bg-surface/70">
                <div className="flex items-center gap-2 border-b border-ink/10 px-3 py-2">
                  <span className="bg-ink px-1.5 py-0.5 font-mono text-[10px] uppercase text-paper">{s.language}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{s.title}</span>
                  <button type="button" onClick={() => update(s.id, { favorite: !s.favorite }, true)} className={iconButton} aria-pressed={s.favorite} aria-label="Дуртай"><Star className={cn('h-4 w-4', s.favorite && 'fill-brand text-brand')} /></button>
                  <button type="button" onClick={() => copy(s)} className={iconButton} aria-label="Хуулах">{copied === s.id ? <Check className="h-4 w-4 text-[#15803d]" /> : <Copy className="h-4 w-4" />}</button>
                  <button type="button" onClick={() => { setEditing(s.id); setForm({ title: s.title, language: s.language, code: s.code, description: s.description, tags: s.tags }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={iconButton} aria-label="Засах"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setConfirm(s)} className={cn(iconButton, 'hover:text-brand')} aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
                </div>
                <pre className="max-h-64 overflow-auto bg-ink/[0.04] p-3 font-mono text-xs leading-relaxed">{s.code}</pre>
                {(s.description || s.tags.length > 0) && (
                  <p className="border-t border-ink/10 px-3 py-2 text-xs text-ink/60">{s.description} {s.tags.map(t => `#${t}`).join(' ')}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <ConfirmDelete open={!!confirm} onOpenChange={o => !o && setConfirm(null)} title="Snippet устгах уу?" description={confirm?.title ?? ''} onConfirm={() => confirm && remove(confirm.id)} />
    </ToolPageShell>
  );
}
