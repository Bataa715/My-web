'use client';

import { useMemo, useState } from 'react';
import { BookOpen, Loader2, Plus, Quote, Star, Trash2, X } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { num, str, strList, useCollection, type Stored } from '@/hooks/use-collection';
import { recordActivity } from '@/features/progress/recorder';
import { dayKey } from '@/features/study/dates';
import { Chip, ConfirmDelete, EmptyState, fieldClass, ghostButton, iconButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { readingProgress, type BookStatus } from './model';

interface Book extends Stored {
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  status: BookStatus;
  rating: number;
  notes: string;
  quotes: string[];
  finishedOn: string;
}

const toBook = (id: string, d: Record<string, unknown>): Book => ({
  id,
  title: str(d.title),
  author: str(d.author),
  totalPages: num(d.totalPages),
  currentPage: num(d.currentPage),
  status: (['want', 'reading', 'done'].includes(str(d.status)) ? d.status : 'want') as BookStatus,
  rating: num(d.rating),
  notes: str(d.notes),
  quotes: strList(d.quotes),
  finishedOn: str(d.finishedOn),
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

const STATUS: Record<BookStatus, string> = { reading: 'Уншиж байгаа', want: 'Унших', done: 'Уншсан' };

export default function ReadingApp() {
  const { items, loading, add, update, remove } = useCollection<Book>('books', toBook);
  const [filter, setFilter] = useState<BookStatus | 'all'>('reading');
  const [form, setForm] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Book | null>(null);
  const year = String(new Date().getFullYear());

  const shown = useMemo(() => items.filter(b => filter === 'all' || b.status === filter).sort((a, b) => b.updatedAt - a.updatedAt), [items, filter]);
  const doneThisYear = items.filter(b => b.status === 'done' && b.finishedOn.startsWith(year)).length;
  const pagesRead = items.reduce((s, b) => s + (b.status === 'done' ? b.totalPages : b.currentPage), 0);
  const opened = items.find(b => b.id === openId) ?? null;

  const setStatus = (b: Book, status: BookStatus) => {
    const patch: Partial<Book> = { status };
    if (status === 'done') {
      patch.finishedOn = dayKey();
      if (b.totalPages) patch.currentPage = b.totalPages;
      recordActivity('book.finished', b.id, { label: `Ном дуусгасан: ${b.title}` });
    }
    update(b.id, patch, true);
  };

  return (
    <ToolPageShell title="Ном унших" description="Номын сан, уншсан хуудас, тэмдэглэл, ишлэл, үнэлгээ." breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Ном унших' }]}>
      <div className="grid grid-cols-3 border border-ink bg-surface/70">
        {[
          ['Уншиж байгаа', items.filter(b => b.status === 'reading').length],
          [`${year} онд уншсан`, doneThisYear],
          ['Уншсан хуудас', pagesRead],
        ].map(([k, v]) => (
          <div key={k} className="border-ink/10 p-4 [&:not(:last-child)]:border-r">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/50">{k}</p>
            <p className="mt-1 text-2xl tabular-nums">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        {(['reading', 'want', 'done', 'all'] as const).map(f => <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>{f === 'all' ? 'Бүгд' : STATUS[f]}</Chip>)}
        {!form && <button type="button" onClick={() => setForm(true)} className={cn(primaryButton, 'ml-auto')}><Plus className="h-4 w-4" /> Ном</button>}
      </div>

      {form && (
        <form
          onSubmit={async e => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const title = String(f.get('title') ?? '').trim();
            if (!title) return;
            const id = await add({ title, author: String(f.get('author') ?? '').trim(), totalPages: Number(f.get('pages')) || 0, currentPage: 0, status: f.get('status') as BookStatus, rating: 0, notes: '', quotes: [], finishedOn: '' });
            if (id) {
              setForm(false);
              setOpenId(id);
            }
          }}
          className="mt-4 grid gap-3 border border-ink bg-surface/80 p-4 sm:grid-cols-4"
        >
          <input name="title" autoFocus required placeholder="Номын нэр" aria-label="Номын нэр" className={cn(fieldClass, 'sm:col-span-2')} />
          <input name="author" placeholder="Зохиолч" aria-label="Зохиолч" className={fieldClass} />
          <input name="pages" type="number" min={0} placeholder="Хуудас" aria-label="Нийт хуудас" className={fieldClass} />
          <select name="status" defaultValue="reading" aria-label="Төлөв" className={fieldClass}>{(['reading', 'want', 'done'] as const).map(s => <option key={s} value={s}>{STATUS[s]}</option>)}</select>
          <div className="flex gap-2 sm:col-span-3">
            <button type="submit" className={primaryButton}>Нэмэх</button>
            <button type="button" onClick={() => setForm(false)} className={ghostButton}>Болих</button>
          </div>
        </form>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Ачаалж байна" /></div>
          ) : shown.length === 0 ? (
            <EmptyState icon={BookOpen} text={items.length ? 'Энэ ангилалд ном алга.' : 'Анхны номоо нэмээрэй.'} />
          ) : (
            <ul className="space-y-2">
              {shown.map(b => {
                const p = readingProgress(b.status === 'done' ? b.totalPages : b.currentPage, b.totalPages);
                return (
                  <li key={b.id}>
                    <button type="button" onClick={() => setOpenId(b.id)} className={cn('block w-full border bg-surface/70 p-4 text-left', b.id === openId ? 'border-brand' : 'border-ink/15 hover:border-ink/40')}>
                      <p className="text-base">{b.title}</p>
                      <p className="text-xs text-ink/55">{b.author || '—'} · {STATUS[b.status]}{b.rating ? ` · ${'★'.repeat(b.rating)}` : ''}</p>
                      {b.totalPages > 0 && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-1.5 flex-1 bg-ink/10"><div className="h-full bg-brand" style={{ width: `${p * 100}%` }} /></div>
                          <span className="text-[11px] tabular-nums text-ink/55">{b.status === 'done' ? b.totalPages : b.currentPage}/{b.totalPages}</span>
                        </div>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {opened && (
          <section className="border border-ink bg-surface/80 p-5">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>{opened.title}</p>
                <p className="text-sm text-ink/55">{opened.author}</p>
              </div>
              <button type="button" onClick={() => setConfirm(opened)} className={cn(iconButton, 'hover:text-brand')} aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
              <button type="button" onClick={() => setOpenId(null)} className={iconButton} aria-label="Хаах"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">{(['want', 'reading', 'done'] as const).map(s => <Chip key={s} active={opened.status === s} onClick={() => setStatus(opened, s)}>{STATUS[s]}</Chip>)}</div>
            {opened.status === 'reading' && (
              <label className="mt-4 block text-xs text-ink/60">
                Одоогийн хуудас
                <div className="mt-1 flex items-center gap-2">
                  <input type="number" min={0} max={opened.totalPages || undefined} value={opened.currentPage} onChange={e => update(opened.id, { currentPage: Math.max(0, Number(e.target.value) || 0) })} className={cn(fieldClass, 'w-28')} />
                  <span>/ {opened.totalPages || '?'}</span>
                </div>
              </label>
            )}
            <div className="mt-4 flex items-center gap-1" role="radiogroup" aria-label="Үнэлгээ">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} type="button" role="radio" aria-checked={opened.rating === n} onClick={() => update(opened.id, { rating: opened.rating === n ? 0 : n }, true)} aria-label={`${n} од`}>
                  <Star className={cn('h-5 w-5', n <= opened.rating ? 'fill-brand text-brand' : 'text-ink/25')} />
                </button>
              ))}
            </div>
            <label className="mt-4 block text-xs text-ink/60">
              Тэмдэглэл / шүүмж
              <textarea value={opened.notes} onChange={e => update(opened.id, { notes: e.target.value })} rows={4} className={cn(fieldClass, 'mt-1 resize-y')} />
            </label>
            <div className="mt-4">
              <p className="text-xs text-ink/60">Ишлэлүүд</p>
              <ul className="mt-2 space-y-2">
                {opened.quotes.map((q, i) => (
                  <li key={i} className="group flex gap-2 border-l-2 border-brand pl-3 text-sm italic">
                    <span className="flex-1">{q}</span>
                    <button type="button" onClick={() => update(opened.id, { quotes: opened.quotes.filter((_, j) => j !== i) }, true)} className="text-ink/30 opacity-0 hover:text-brand group-hover:opacity-100 focus:opacity-100" aria-label="Ишлэл хасах"><X className="h-3.5 w-3.5" /></button>
                  </li>
                ))}
              </ul>
              <form
                onSubmit={e => {
                  e.preventDefault();
                  const input = e.currentTarget.elements.namedItem('quote') as HTMLInputElement;
                  if (input.value.trim()) update(opened.id, { quotes: [...opened.quotes, input.value.trim()] }, true);
                  input.value = '';
                }}
                className="mt-2 flex gap-2"
              >
                <input name="quote" placeholder="Шинэ ишлэл…" aria-label="Шинэ ишлэл" className={cn(fieldClass, 'py-1.5')} />
                <button type="submit" className={ghostButton} aria-label="Ишлэл нэмэх"><Quote className="h-3.5 w-3.5" /></button>
              </form>
            </div>
          </section>
        )}
      </div>
      <ConfirmDelete open={!!confirm} onOpenChange={o => !o && setConfirm(null)} title="Номыг устгах уу?" description={confirm?.title ?? ''} onConfirm={() => { if (confirm) { if (confirm.id === openId) setOpenId(null); void remove(confirm.id); } }} />
    </ToolPageShell>
  );
}
