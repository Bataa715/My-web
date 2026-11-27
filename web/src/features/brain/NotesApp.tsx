'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Check,
  Eye,
  Link2,
  Loader2,
  Network,
  NotebookPen,
  PenLine,
  Pin,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useCollection } from '@/hooks/use-collection';
import { recordActivity } from '@/features/progress/recorder';
import { Chip, ConfirmDelete, EmptyState, SearchBox, TagInput, iconButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import {
  backlinks,
  findByTitle,
  matchesNote,
  relatedNotes,
  sortNotes,
  toNote,
  type Note,
} from './notes-model';
import NoteGraph from './NoteGraph';

type View = 'active' | 'favorite' | 'archived';

export default function NotesApp() {
  const { items, loading, saving, add, update, remove, flush } = useCollection<Note>('notes', toNote);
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
    if (selected && !selected.title.trim() && !selected.body.trim() && selected.id !== id) await remove(selected.id);
    else await flush();
    setSelectedId(id);
    setGraph(false);
  };

  const create = async (title = '') => {
    await flush();
    const id = await add({ title, body: '', tags: tag ? [tag] : [], pinned: false, favorite: false, archived: false });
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
      <div className="grid min-h-[70vh] border border-[#111] bg-white/60 md:grid-cols-[300px_minmax(0,1fr)]">
        <aside className={cn('flex min-w-0 flex-col border-[#111] md:border-r', (selected || graph) && 'hidden md:flex')}>
          <div className="flex items-center gap-2 border-b border-[#111]/15 p-3">
            <SearchBox value={query} onChange={setQuery} className="flex-1" />
            <button type="button" onClick={() => create()} className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#c41212] text-white hover:bg-[#a50f0f]" aria-label="Шинэ тэмдэглэл">
              <Plus className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 border-b border-[#111]/10 px-3 py-2">
            <Chip active={view === 'active'} onClick={() => setView('active')}>Бүгд</Chip>
            <Chip active={view === 'favorite'} onClick={() => setView('favorite')}>★ Дуртай</Chip>
            <Chip active={view === 'archived'} onClick={() => setView('archived')}>Архив</Chip>
            <Chip active={graph} onClick={() => setGraph(g => !g)}>
              <span className="inline-flex items-center gap-1"><Network className="h-3 w-3" /> Зураглал</span>
            </Chip>
          </div>
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-b border-[#111]/10 px-3 py-2">
              {allTags.map(t => (
                <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? null : t)}>#{t}</Chip>
              ))}
            </div>
          )}
          {loading ? (
            <div className="flex flex-1 items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-[#c41212]" aria-label="Ачаалж байна" /></div>
          ) : shown.length === 0 ? (
            <EmptyState
              icon={NotebookPen}
              text={items.length === 0 ? 'Анхны тэмдэглэлээ бичээрэй.' : 'Тохирох тэмдэглэл алга.'}
              action={items.length === 0 ? <button type="button" onClick={() => create()} className="border border-[#111] px-4 py-2 text-xs hover:bg-[#111] hover:text-white">Тэмдэглэл нэмэх</button> : undefined}
            />
          ) : (
            <ul className="flex-1 overflow-y-auto py-1 md:max-h-[70vh]">
              {shown.map(n => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => n.id !== selectedId && open(n.id)}
                    aria-current={n.id === selectedId}
                    className={cn('block w-full border-l-2 px-4 py-3 text-left', n.id === selectedId ? 'border-[#c41212] bg-[#f3f1ee]' : 'border-transparent hover:bg-[#f3f1ee]/70')}
                  >
                    <span className="flex items-center gap-1.5">
                      {n.pinned && <Pin className="h-3 w-3 shrink-0 text-[#c41212]" aria-label="Тогтоосон" />}
                      {n.favorite && <Star className="h-3 w-3 shrink-0 fill-[#c41212] text-[#c41212]" aria-label="Дуртай" />}
                      <span className={cn('truncate text-sm font-medium', !n.title.trim() && 'text-[#111]/45')}>{n.title.trim() || 'Гарчиггүй'}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-[#111]/55">{n.body.replace(/[#*`>\[\]]/g, '').trim().slice(0, 80) || '…'}</span>
                    {n.tags.length > 0 && <span className="mt-1 block truncate text-[10px] text-[#111]/45">{n.tags.map(t => `#${t}`).join(' ')}</span>}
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
        description={`«${selected?.title.trim() || 'Гарчиггүй'}» бүр мөсөн устна.`}
        onConfirm={async () => {
          if (!selected) return;
          const id = selected.id;
          setSelectedId(null);
          await remove(id);
        }}
      />
    </ToolPageShell>
  );
}

/** Turn [[Title]] into markdown links the renderer can intercept. */
const withWikiLinks = (body: string) => body.replace(/\[\[([^\]\n]{1,120})\]\]/g, (_m, t: string) => `[${t}](#wiki:${encodeURIComponent(t.trim())})`);

function NoteEditor({
  note,
  all,
  saving,
  onChange,
  onBack,
  onDelete,
  onFollow,
  onOpen,
}: {
  note: Note;
  all: Note[];
  saving: boolean;
  onChange: (patch: Partial<Note>, immediate?: boolean) => void;
  onBack: () => void;
  onDelete: () => void;
  onFollow: (title: string) => void;
  onOpen: (id: string) => void;
}) {
  const [preview, setPreview] = useState(Boolean(note.body.trim()));
  const titleRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const links = useMemo(() => backlinks(note, all), [note, all]);
  const related = useMemo(() => relatedNotes(note, all), [note, all]);

  useEffect(() => {
    if (!note.title && !note.body) titleRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const ta = bodyRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.max(ta.scrollHeight, 360)}px`;
  }, [note.body, preview]);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center gap-1 border-b border-[#111]/15 px-2 py-2 sm:px-4">
        <button type="button" onClick={onBack} className={cn(iconButton, 'md:hidden')} aria-label="Жагсаалт руу буцах"><ArrowLeft className="h-4 w-4" /></button>
        <span className="flex items-center gap-1.5 px-2 text-[11px] text-[#111]/50" aria-live="polite">
          {saving ? <><Loader2 className="h-3 w-3 animate-spin" /> Хадгалж байна…</> : <><Check className="h-3 w-3" /> Хадгалагдсан</>}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => setPreview(p => !p)} className={cn(iconButton, preview && 'text-[#c41212]')} aria-pressed={preview} title={preview ? 'Засах' : 'Харах'} aria-label={preview ? 'Засах' : 'Харах'}>
            {preview ? <PenLine className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => onChange({ pinned: !note.pinned }, true)} className={cn(iconButton, note.pinned && 'text-[#c41212]')} aria-pressed={note.pinned} title="Тогтоох" aria-label="Тогтоох"><Pin className="h-4 w-4" /></button>
          <button type="button" onClick={() => onChange({ favorite: !note.favorite }, true)} className={iconButton} aria-pressed={note.favorite} title="Дуртай" aria-label="Дуртай">
            <Star className={cn('h-4 w-4', note.favorite && 'fill-[#c41212] text-[#c41212]')} />
          </button>
          <button type="button" onClick={() => onChange({ archived: !note.archived }, true)} className={iconButton} title={note.archived ? 'Архиваас гаргах' : 'Архивлах'} aria-label={note.archived ? 'Архиваас гаргах' : 'Архивлах'}>
            {note.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
          </button>
          <button type="button" onClick={onDelete} className={cn(iconButton, 'hover:text-[#c41212]')} title="Устгах" aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 py-5 sm:px-8">
        <input
          ref={titleRef}
          value={note.title}
          onChange={e => onChange({ title: e.target.value })}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              setPreview(false);
              setTimeout(() => bodyRef.current?.focus(), 0);
            }
          }}
          placeholder="Гарчиг"
          aria-label="Тэмдэглэлийн гарчиг"
          className="w-full bg-transparent text-2xl outline-none placeholder:text-[#111]/25 sm:text-3xl"
          style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}
        />
        <div className="mt-3">
          <TagInput tags={note.tags} onChange={tags => onChange({ tags }, true)} />
        </div>

        {preview ? (
          <div
            className="prose prose-neutral mt-6 max-w-none flex-1 cursor-text text-[15px] prose-a:text-[#c41212]"
            onDoubleClick={() => setPreview(false)}
            title="Засахын тулд давхар товш"
          >
            {note.body.trim() ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ href, children }) =>
                    href?.startsWith('#wiki:') ? (
                      <button type="button" onClick={() => onFollow(decodeURIComponent(href.slice(6)))} className="inline text-[#c41212] underline decoration-dotted underline-offset-2">
                        {children}
                      </button>
                    ) : (
                      <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
                    ),
                }}
              >
                {withWikiLinks(note.body)}
              </ReactMarkdown>
            ) : (
              <p className="text-[#111]/40">Хоосон. Засахын тулд давхар товш.</p>
            )}
          </div>
        ) : (
          <textarea
            ref={bodyRef}
            value={note.body}
            onChange={e => onChange({ body: e.target.value })}
            placeholder={'Markdown дэмжинэ: # гарчиг, **тод**, - жагсаалт, `код`\nӨөр тэмдэглэл рүү холбох: [[Гарчиг]]'}
            aria-label="Тэмдэглэлийн текст"
            className="mt-6 w-full flex-1 resize-none overflow-hidden bg-transparent font-mono text-sm leading-relaxed outline-none placeholder:text-[#111]/30"
          />
        )}

        {(links.length > 0 || related.length > 0) && (
          <div className="mt-8 grid gap-4 border-t border-[#111]/10 pt-4 sm:grid-cols-2">
            {links.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/50"><Link2 className="h-3 w-3" /> Энд холбогдсон</p>
                <ul className="space-y-1">
                  {links.map(n => (
                    <li key={n.id}><button type="button" onClick={() => onOpen(n.id)} className="text-sm text-[#c41212] hover:underline">{n.title || 'Гарчиггүй'}</button></li>
                  ))}
                </ul>
              </div>
            )}
            {related.length > 0 && (
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/50">Ижил шошготой</p>
                <ul className="space-y-1">
                  {related.map(n => (
                    <li key={n.id}><button type="button" onClick={() => onOpen(n.id)} className="text-sm hover:text-[#c41212]">{n.title || 'Гарчиггүй'}</button></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
