'use client';

import { useMemo, useState } from 'react';
import { Loader2, Network, NotebookPen, Pin, Plus, Star } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { deleteObject, ref as storageRef } from '@/supabase/storage';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useCollection } from '@/hooks/use-collection';
import { recordActivity } from '@/features/progress/recorder';
import { Chip, ConfirmDelete, EmptyState, SearchBox } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { findByTitle, matchesNote, sortNotes, toNote, type Note } from './notes-model';
import NoteGraph from './NoteGraph';
import NoteEditor from './NoteEditor';
import { deleteAllVersions } from './note-versions';

type View = 'active' | 'favorite' | 'archived';

export default function NotesApp() {
  const { items, loading, saving, add, update, remove, flush } = useCollection<Note>('notes', toNote);
  const { firestore, storage, user } = useSupabase();

  /** Delete a note together with its uploaded files and stored versions. */
  const destroy = async (note: Note) => {
    await remove(note.id);
    if (storage) for (const a of note.attachments) await deleteObject(storageRef(storage, a.path)).catch(() => {});
    if (firestore && user) await deleteAllVersions(firestore, user.uid, note.id).catch(() => {});
  };
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [view, setView] = useState<View>('active');
  const [graph, setGraph] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const selected = items.find(n => n.id === selectedId) ?? null;
  const allTags = useMemo(() => [...new Set(items.flatMap(n => n.tags))].sort(), [items]);
  const shown = useMemo(
    () =>
      sortNotes(
        items.filter(n => (view === 'archived' ? n.archived : !n.archived) && (view !== 'favorite' || n.favorite) && matchesNote(n, query, tag))
      ),
    [items, view, query, tag]
  );

  const open = async (id: string | null) => {
    if (selected && !selected.title.trim() && !selected.body.trim() && !selected.attachments.length && selected.id !== id) await remove(selected.id);
    else await flush();
    setSelectedId(id);
    setGraph(false);
  };

  const create = async (title = '') => {
    await flush();
    const id = await add({ title, body: '', tags: tag ? [tag] : [], pinned: false, favorite: false, archived: false, attachments: [] });
    if (id) {
      setSelectedId(id);
      setView('active');
      setGraph(false);
    }
  };

  /** [[Title]] link: open the note, or create it if it does not exist yet. */
  const followLink = (title: string) => {
    const target = findByTitle(title, items);
    if (target) void open(target.id);
    else void create(title);
  };

  return (
    <ToolPageShell
      title="Тэмдэглэл"
      description="Мэдлэгээ бичиж, шошголж, [[Гарчиг]] хэлбэрээр хооронд нь холбоорой."
      breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Тэмдэглэл' }]}
      className="max-w-6xl"
    >
      <div className="grid min-h-[70vh] border border-ink bg-surface/60 md:grid-cols-[300px_minmax(0,1fr)]">
        <aside className={cn('flex min-w-0 flex-col border-ink md:border-r', (selected || graph) && 'hidden md:flex')}>
          <div className="flex items-center gap-2 border-b border-ink/15 p-3">
            <SearchBox value={query} onChange={setQuery} className="flex-1" />
            <button type="button" onClick={() => create()} className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand text-white hover:bg-brand-strong" aria-label="Шинэ тэмдэглэл">
              <Plus className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 border-b border-ink/10 px-3 py-2">
            <Chip active={view === 'active'} onClick={() => setView('active')}>Бүгд</Chip>
            <Chip active={view === 'favorite'} onClick={() => setView('favorite')}>★ Дуртай</Chip>
            <Chip active={view === 'archived'} onClick={() => setView('archived')}>Архив</Chip>
            <Chip active={graph} onClick={() => setGraph(g => !g)}>
              <span className="inline-flex items-center gap-1"><Network className="h-3 w-3" /> Зураглал</span>
            </Chip>
          </div>
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-b border-ink/10 px-3 py-2">
              {allTags.map(t => (
                <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? null : t)}>#{t}</Chip>
              ))}
            </div>
          )}
          {loading ? (
            <div className="flex flex-1 items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Ачаалж байна" /></div>
          ) : shown.length === 0 ? (
            <EmptyState
              icon={NotebookPen}
              text={items.length === 0 ? 'Анхны тэмдэглэлээ бичээрэй.' : 'Тохирох тэмдэглэл алга.'}
              action={items.length === 0 ? <button type="button" onClick={() => create()} className="border border-ink px-4 py-2 text-xs hover:bg-ink hover:text-paper">Тэмдэглэл нэмэх</button> : undefined}
            />
          ) : (
            <ul className="flex-1 overflow-y-auto py-1 md:max-h-[70vh]">
              {shown.map(n => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => n.id !== selectedId && open(n.id)}
                    aria-current={n.id === selectedId}
                    className={cn('block w-full border-l-2 px-4 py-3 text-left', n.id === selectedId ? 'border-brand bg-paper' : 'border-transparent hover:bg-paper/70')}
                  >
                    <span className="flex items-center gap-1.5">
                      {n.pinned && <Pin className="h-3 w-3 shrink-0 text-brand" aria-label="Тогтоосон" />}
                      {n.favorite && <Star className="h-3 w-3 shrink-0 fill-brand text-brand" aria-label="Дуртай" />}
                      <span className={cn('truncate text-sm font-medium', !n.title.trim() && 'text-ink/45')}>{n.title.trim() || 'Гарчиггүй'}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-ink/55">{n.body.replace(/[#*`>\[\]]/g, '').trim().slice(0, 80) || '…'}</span>
                    {n.tags.length > 0 && <span className="mt-1 block truncate text-[10px] text-ink/45">{n.tags.map(t => `#${t}`).join(' ')}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className={cn('min-w-0 flex-col', selected || graph ? 'flex' : 'hidden md:flex')}>
          {graph ? (
            <NoteGraph notes={items.filter(n => !n.archived)} onOpen={id => open(id)} onClose={() => setGraph(false)} />
          ) : selected ? (
            <NoteEditor
              key={selected.id}
              note={selected}
              all={items}
              saving={saving}
              onChange={(patch, immediate) => {
                update(selected.id, patch, immediate);
                if (patch.body?.trim()) recordActivity('note.create', selected.id);
              }}
              onBack={() => open(null)}
              onDelete={() => setConfirm(true)}
              onFollow={followLink}
              onOpen={id => open(id)}
            />
          ) : (
            <EmptyState icon={NotebookPen} text="Зүүн талаас тэмдэглэл сонго эсвэл шинээр бич." />
          )}
        </section>
      </div>

      <ConfirmDelete
        open={confirm}
        onOpenChange={setConfirm}
        title="Тэмдэглэлийг устгах уу?"
        description={`«${selected?.title.trim() || 'Гарчиггүй'}» хавсралт, засварын түүхтэйгээ бүр мөсөн устна.`}
        onConfirm={async () => {
          if (!selected) return;
          const note = selected;
          setSelectedId(null);
          await destroy(note);
        }}
      />
    </ToolPageShell>
  );
}
