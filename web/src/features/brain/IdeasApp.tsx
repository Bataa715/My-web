'use client';

import { useMemo, useState } from 'react';
import { Archive, ArchiveRestore, Lightbulb, ListChecks, Loader2, NotebookPen, Plus, Trash2 } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useSupabase } from '@/supabase';
import { addDoc, collection, serverTimestamp } from '@/supabase/db';
import { num, str, useCollection, type Stored } from '@/hooks/use-collection';
import { useToast } from '@/hooks/use-toast';
import { Chip, EmptyState, SearchBox, fieldClass, iconButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';

export interface Idea extends Stored {
  text: string;
  category: string;
  archived: boolean;
  /** what it became: 'task' | 'note' | '' */
  convertedTo: string;
}

export const IDEA_CATEGORIES = ['Төсөл', 'Суралцах', 'Бизнес', 'Бичих', 'Амьдрал', 'Бусад'];

const toIdea = (id: string, d: Record<string, unknown>): Idea => ({
  id,
  text: str(d.text),
  category: str(d.category) || 'Бусад',
  archived: Boolean(d.archived),
  convertedTo: str(d.convertedTo),
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

/** Capture ideas fast; later turn them into a task or a note, or archive them. */
export default function IdeasApp() {
  const { firestore, user } = useSupabase();
  const { toast } = useToast();
  const { items, loading, add, update, remove } = useCollection<Idea>('ideas', toIdea);
  const [text, setText] = useState('');
  const [category, setCategory] = useState(IDEA_CATEGORIES[0]);
  const [filter, setFilter] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter(i => i.archived === showArchived && (!filter || i.category === filter) && (!q || i.text.toLowerCase().includes(q)))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [items, showArchived, filter, query]);

  const capture = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    const id = await add({ text: t, category, archived: false, convertedTo: '' });
    if (id) setText('');
  };

  const toTask = async (idea: Idea) => {
    if (!firestore || !user) return;
    try {
      await addDoc(collection(firestore, `users/${user.uid}/todos`), {
        task: idea.text,
        completed: false,
        priority: 'medium',
        dueDate: null,
        category: idea.category,
        createdAt: serverTimestamp(),
      });
      update(idea.id, { convertedTo: 'task', archived: true }, true);
      toast({ title: 'Даалгавар боллоо', description: idea.text });
    } catch {
      toast({ title: 'Хөрвүүлж чадсангүй', variant: 'destructive' });
    }
  };

  const toNote = async (idea: Idea) => {
    if (!firestore || !user) return;
    const now = Date.now();
    try {
      await addDoc(collection(firestore, `users/${user.uid}/notes`), {
        title: idea.text.split('\n')[0].slice(0, 80),
        body: idea.text,
        tags: [idea.category.toLowerCase()],
        pinned: false,
        favorite: false,
        archived: false,
        createdAt: now,
        updatedAt: now,
      });
      update(idea.id, { convertedTo: 'note', archived: true }, true);
      toast({ title: 'Тэмдэглэл боллоо' });
    } catch {
      toast({ title: 'Хөрвүүлж чадсангүй', variant: 'destructive' });
    }
  };

  return (
    <ToolPageShell
      title="Санааны сан"
      description="Санаа орж ирэхэд нь шууд бич. Дараа нь даалгавар эсвэл тэмдэглэл болго."
      breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Санааны сан' }]}
    >
      <form onSubmit={capture} className="flex flex-col gap-2 border border-[#111] bg-white/70 p-4 sm:flex-row">
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Шинэ санаа…" aria-label="Шинэ санаа" className={cn(fieldClass, 'flex-1')} />
        <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Ангилал" className={cn(fieldClass, 'sm:w-36')}>
          {IDEA_CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <button type="submit" disabled={!text.trim()} className={primaryButton}><Plus className="h-4 w-4" /> Нэмэх</button>
      </form>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBox value={query} onChange={setQuery} className="sm:w-64" />
        <div className="flex flex-wrap gap-1.5">
          <Chip active={!filter} onClick={() => setFilter(null)}>Бүгд</Chip>
          {IDEA_CATEGORIES.map(c => <Chip key={c} active={filter === c} onClick={() => setFilter(filter === c ? null : c)}>{c}</Chip>)}
          <Chip active={showArchived} onClick={() => setShowArchived(a => !a)}>Архив</Chip>
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-[#c41212]" aria-label="Ачаалж байна" /></div>
        ) : shown.length === 0 ? (
          <EmptyState icon={Lightbulb} text={showArchived ? 'Архив хоосон.' : items.length ? 'Тохирох санаа алга.' : 'Анхны санаагаа бичээрэй.'} />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {shown.map(i => (
              <li key={i.id} className="flex flex-col border border-[#111]/20 bg-white/70 p-4">
                <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#111]/50">
                  <span className="text-[#c41212]">{i.category}</span>
                  <span>·</span>
                  <span>{new Date(i.createdAt).toLocaleDateString('mn-MN')}</span>
                  {i.convertedTo && <span className="ml-auto normal-case tracking-normal text-[#15803d]">→ {i.convertedTo === 'task' ? 'даалгавар' : 'тэмдэглэл'}</span>}
                </div>
                <p className="flex-1 whitespace-pre-wrap text-sm">{i.text}</p>
                <div className="mt-3 flex items-center gap-1 border-t border-[#111]/10 pt-2">
                  {!i.convertedTo && (
                    <>
                      <button type="button" onClick={() => toTask(i)} className="inline-flex items-center gap-1 px-2 py-1 text-xs hover:text-[#c41212]"><ListChecks className="h-3.5 w-3.5" /> Даалгавар</button>
                      <button type="button" onClick={() => toNote(i)} className="inline-flex items-center gap-1 px-2 py-1 text-xs hover:text-[#c41212]"><NotebookPen className="h-3.5 w-3.5" /> Тэмдэглэл</button>
                    </>
                  )}
                  <span className="ml-auto flex">
                    <button type="button" onClick={() => update(i.id, { archived: !i.archived }, true)} className={iconButton} aria-label={i.archived ? 'Архиваас гаргах' : 'Архивлах'}>
                      {i.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                    </button>
                    <button type="button" onClick={() => remove(i.id)} className={cn(iconButton, 'hover:text-[#c41212]')} aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ToolPageShell>
  );
}
