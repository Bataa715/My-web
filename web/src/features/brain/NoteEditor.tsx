'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Bold,
  Check,
  CheckSquare,
  Code,
  Columns2,
  Eye,
  Heading1,
  Heading2,
  History,
  Italic,
  Link,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Paperclip,
  PenLine,
  Pin,
  Quote,
  SquareCode,
  Star,
  Strikethrough,
  Table,
  Trash2,
} from 'lucide-react';
import { useSupabase } from '@/supabase';
import { getDownloadURL, ref as storageRef, uploadBytes } from '@/supabase/storage';
import { TagInput, iconButton } from '@/components/common/workspace-ui';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { backlinks, relatedNotes, type Note } from './notes-model';
import { applyFormat, attachmentMarkdown, continueList, textStats, toggleTask, type Edit, type Format } from './note-editing';
import { useNoteVersions } from './note-versions';

type Mode = 'write' | 'split' | 'read';
const MODE_KEY = 'notes-editor-mode';
const MAX_FILE = 10 * 1024 * 1024;
/** while editing, keep a version at most this often */
const SNAPSHOT_EVERY = 10 * 60 * 1000;

const TOOLS: { f: Format; icon: typeof Bold; label: string; key?: string }[] = [
  { f: 'h1', icon: Heading1, label: 'Гарчиг 1' },
  { f: 'h2', icon: Heading2, label: 'Гарчиг 2' },
  { f: 'bold', icon: Bold, label: 'Тод (Ctrl+B)', key: 'b' },
  { f: 'italic', icon: Italic, label: 'Налуу (Ctrl+I)', key: 'i' },
  { f: 'strike', icon: Strikethrough, label: 'Зураастай' },
  { f: 'bullet', icon: List, label: 'Жагсаалт' },
  { f: 'number', icon: ListOrdered, label: 'Дугаартай жагсаалт' },
  { f: 'task', icon: CheckSquare, label: 'Хийх зүйлс' },
  { f: 'quote', icon: Quote, label: 'Ишлэл' },
  { f: 'code', icon: Code, label: 'Код (Ctrl+E)', key: 'e' },
  { f: 'codeblock', icon: SquareCode, label: 'Кодын блок' },
  { f: 'link', icon: Link, label: 'Холбоос (Ctrl+K)', key: 'k' },
  { f: 'wiki', icon: Link2, label: '[[Тэмдэглэл]] холбох' },
  { f: 'table', icon: Table, label: 'Хүснэгт' },
  { f: 'hr', icon: Minus, label: 'Хуваагч зураас' },
];

/** Turn [[Title]] into markdown links the renderer can intercept. */
const withWikiLinks = (body: string) => body.replace(/\[\[([^\]\n]{1,120})\]\]/g, (_m, t: string) => `[${t}](#wiki:${encodeURIComponent(t.trim())})`);

function readMode(hasBody: boolean): Mode {
  try {
    const m = localStorage.getItem(MODE_KEY);
    if (m === 'split' || m === 'write') return m;
  } catch {
    /* ignore */
  }
  return hasBody ? 'read' : 'write';
}

export default function NoteEditor({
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
  const { storage, user } = useSupabase();
  const { toast } = useToast();
  const [mode, setModeState] = useState<Mode>(() => readMode(Boolean(note.body.trim())));
  const [uploading, setUploading] = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const links = useMemo(() => backlinks(note, all), [note, all]);
  const related = useMemo(() => relatedNotes(note, all), [note, all]);
  const stats = useMemo(() => textStats(note.body), [note.body]);
  const { versions, loaded: versionsLoaded, snapshot } = useNoteVersions(note.id);

  const setMode = (m: Mode) => {
    setModeState(m);
    try {
      if (m !== 'read') localStorage.setItem(MODE_KEY, m);
    } catch {
      /* ignore */
    }
  };

  // ── Version history: keep the state the note had when this editing session began,
  //    then a copy every 10 minutes of editing.
  const latest = useRef({ title: note.title, body: note.body });
  latest.current = { title: note.title, body: note.body };
  const base = useRef({ title: note.title, body: note.body });
  const baseSaved = useRef(false);
  const lastSnap = useRef(Date.now());
  useEffect(() => {
    if (!versionsLoaded) return;
    const changed = note.body !== base.current.body || note.title !== base.current.title;
    if (!changed) return;
    if (!baseSaved.current) {
      baseSaved.current = true;
      void snapshot(base.current).catch(() => {});
      lastSnap.current = Date.now();
    } else if (Date.now() - lastSnap.current > SNAPSHOT_EVERY) {
      lastSnap.current = Date.now();
      void snapshot(latest.current).catch(() => {});
    }
  }, [note.body, note.title, versionsLoaded, snapshot]);

  useEffect(() => {
    if (!note.title && !note.body) titleRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const ta = bodyRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.max(ta.scrollHeight, 360)}px`;
  }, [note.body, mode]);

  /** Apply an edit to the body and put the selection back after React re-renders. */
  const commit = useCallback(
    (e: Edit) => {
      onChange({ body: e.text });
      requestAnimationFrame(() => {
        const ta = bodyRef.current;
        if (!ta) return;
        ta.focus();
        ta.setSelectionRange(e.selStart, e.selEnd);
      });
    },
    [onChange]
  );

  const format = (f: Format) => {
    const ta = bodyRef.current;
    if (!ta) return;
    commit(applyFormat(note.body, ta.selectionStart, ta.selectionEnd, f));
  };

  const insertAtCaret = useCallback(
    (snippet: string) => {
      const ta = bodyRef.current;
      const body = latest.current.body;
      const at = ta ? ta.selectionEnd : body.length;
      const before = at > 0 && body[at - 1] !== '\n' ? '\n' : '';
      const text = `${body.slice(0, at)}${before}${snippet}\n${body.slice(at)}`;
      const caret = at + before.length + snippet.length + 1;
      commit({ text, selStart: caret, selEnd: caret });
    },
    [commit]
  );

  const upload = useCallback(
    async (files: File[]) => {
      if (!storage || !user) return;
      for (const file of files) {
        if (file.size > MAX_FILE) {
          toast({ title: `${file.name}: 10MB-аас том байна`, variant: 'destructive' });
          continue;
        }
        setUploading(n => n + 1);
        try {
          // Random path: files live in a public bucket, so the link itself must be unguessable
          const path = `users/${user.uid}/notes/${note.id}/${crypto.randomUUID()}-${file.name}`;
          const r = storageRef(storage, path);
          await uploadBytes(r, file, { contentType: file.type || 'application/octet-stream' });
          const url = await getDownloadURL(r);
          insertAtCaret(attachmentMarkdown(file.name, url, file.type));
          onChange({ attachments: [...note.attachments, { path: r.fullPath, name: file.name }] }, true);
        } catch {
          toast({ title: `${file.name}: хуулж чадсангүй`, variant: 'destructive' });
        } finally {
          setUploading(n => n - 1);
        }
      }
    },
    [storage, user, note.id, note.attachments, insertAtCaret, onChange, toast]
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
      const tool = TOOLS.find(t => t.key === e.key.toLowerCase());
      if (tool) {
        e.preventDefault();
        format(tool.f);
        return;
      }
    }
    if (e.key === 'Enter' && !e.shiftKey && ta.selectionStart === ta.selectionEnd) {
      const next = continueList(note.body, ta.selectionStart);
      if (next) {
        e.preventDefault();
        commit(next);
      }
    }
    if (e.key === 'Tab' && !e.shiftKey && ta.selectionStart === ta.selectionEnd) {
      e.preventDefault();
      const at = ta.selectionStart;
      commit({ text: `${note.body.slice(0, at)}  ${note.body.slice(at)}`, selStart: at + 2, selEnd: at + 2 });
    }
  };

  const preview = (
    <Preview body={note.body} onFollow={onFollow} onToggleTask={n => onChange({ body: toggleTask(note.body, n) }, true)} onEdit={() => setMode('write')} />
  );

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center gap-1 border-b border-ink/15 px-2 py-2 sm:px-4">
        <button type="button" onClick={onBack} className={cn(iconButton, 'md:hidden')} aria-label="Жагсаалт руу буцах"><ArrowLeft className="h-4 w-4" /></button>
        <span className="flex items-center gap-1.5 px-2 text-[11px] text-ink/50" aria-live="polite">
          {uploading > 0 ? <><Loader2 className="h-3 w-3 animate-spin" /> Файл хуулж байна…</> : saving ? <><Loader2 className="h-3 w-3 animate-spin" /> Хадгалж байна…</> : <><Check className="h-3 w-3" /> Хадгалагдсан</>}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <div className="mr-1 hidden border border-ink/15 sm:flex" role="radiogroup" aria-label="Харагдац">
            {([['write', PenLine, 'Бичих'], ['split', Columns2, 'Бичих + харах'], ['read', Eye, 'Унших']] as const).map(([m, Icon, label]) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={cn('p-1.5', mode === m ? 'bg-ink text-paper' : 'text-ink/60 hover:text-ink')} title={label} aria-label={label}>
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setMode(mode === 'read' ? 'write' : 'read')} className={cn(iconButton, 'sm:hidden', mode === 'read' && 'text-brand')} aria-label={mode === 'read' ? 'Засах' : 'Унших'}>
            {mode === 'read' ? <PenLine className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => setHistoryOpen(o => !o)} className={cn(iconButton, historyOpen && 'text-brand')} aria-pressed={historyOpen} title="Засварын түүх" aria-label="Засварын түүх"><History className="h-4 w-4" /></button>
          <button type="button" onClick={() => onChange({ pinned: !note.pinned }, true)} className={cn(iconButton, note.pinned && 'text-brand')} aria-pressed={note.pinned} title="Тогтоох" aria-label="Тогтоох"><Pin className="h-4 w-4" /></button>
          <button type="button" onClick={() => onChange({ favorite: !note.favorite }, true)} className={iconButton} aria-pressed={note.favorite} title="Дуртай" aria-label="Дуртай">
            <Star className={cn('h-4 w-4', note.favorite && 'fill-brand text-brand')} />
          </button>
          <button type="button" onClick={() => onChange({ archived: !note.archived }, true)} className={iconButton} title={note.archived ? 'Архиваас гаргах' : 'Архивлах'} aria-label={note.archived ? 'Архиваас гаргах' : 'Архивлах'}>
            {note.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
          </button>
          <button type="button" onClick={onDelete} className={cn(iconButton, 'hover:text-brand')} title="Устгах" aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>

      {historyOpen && (
        <VersionPanel
          versions={versions}
          loaded={versionsLoaded}
          onRestore={async v => {
            await snapshot(latest.current).catch(() => {});
            onChange({ title: v.title, body: v.body }, true);
            base.current = { title: v.title, body: v.body };
            setHistoryOpen(false);
            toast({ title: 'Сэргээлээ', description: 'Өмнөх хувилбар түүхэнд хадгалагдсан.' });
          }}
        />
      )}

      {mode !== 'read' && (
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-ink/10 bg-paper/95 px-2 py-1 backdrop-blur sm:px-4" role="toolbar" aria-label="Форматлах">
          {TOOLS.map(t => (
            <button key={t.f} type="button" onMouseDown={e => e.preventDefault()} onClick={() => format(t.f)} className="p-1.5 text-ink/60 hover:bg-ink/5 hover:text-ink" title={t.label} aria-label={t.label}>
              <t.icon className="h-4 w-4" />
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-ink/15" aria-hidden />
          <input ref={fileRef} type="file" multiple className="hidden" onChange={e => { const f = [...(e.target.files ?? [])]; e.target.value = ''; void upload(f); }} />
          <button type="button" onClick={() => fileRef.current?.click()} disabled={!storage} className="inline-flex items-center gap-1 p-1.5 text-xs text-ink/60 hover:bg-ink/5 hover:text-ink disabled:opacity-40" title="Зураг, файл хавсаргах (10MB хүртэл)">
            <Paperclip className="h-4 w-4" /> <span className="hidden sm:inline">Хавсаргах</span>
          </button>
        </div>
      )}

      <div className="flex flex-1 flex-col px-5 py-5 sm:px-8">
        <input
          ref={titleRef}
          value={note.title}
          onChange={e => onChange({ title: e.target.value })}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (mode === 'read') setMode('write');
              setTimeout(() => bodyRef.current?.focus(), 0);
            }
          }}
          placeholder="Гарчиг"
          aria-label="Тэмдэглэлийн гарчиг"
          className="w-full bg-transparent text-2xl outline-none placeholder:text-ink/25 sm:text-3xl"
          style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <TagInput tags={note.tags} onChange={tags => onChange({ tags }, true)} />
          <span className="ml-auto text-[11px] tabular-nums text-ink/45">{stats.words} үг · ~{stats.minutes} мин унших</span>
        </div>

        {mode === 'read' ? (
          preview
        ) : (
          <div className={cn('mt-6 flex-1', mode === 'split' && 'grid gap-6 lg:grid-cols-2')}>
            <textarea
              ref={bodyRef}
              value={note.body}
              onChange={e => onChange({ body: e.target.value })}
              onKeyDown={onKeyDown}
              onPaste={e => {
                const files = [...e.clipboardData.files];
                if (files.length) {
                  e.preventDefault();
                  void upload(files);
                }
              }}
              onDragOver={e => e.dataTransfer.types.includes('Files') && e.preventDefault()}
              onDrop={e => {
                const files = [...e.dataTransfer.files];
                if (files.length) {
                  e.preventDefault();
                  void upload(files);
                }
              }}
              placeholder={'Markdown: # гарчиг, **тод**, - жагсаалт, - [ ] хийх зүйл, `код`\nӨөр тэмдэглэл рүү холбох: [[Гарчиг]] · Зураг буулгах эсвэл чирж оруулах'}
              aria-label="Тэмдэглэлийн текст"
              className="w-full flex-1 resize-none overflow-hidden bg-transparent font-mono text-sm leading-relaxed outline-none placeholder:text-ink/30"
            />
            {mode === 'split' && <div className="hidden border-l border-ink/10 pl-6 lg:block">{preview}</div>}
          </div>
        )}

        {note.attachments.length > 0 && (
          <p className="mt-6 text-[11px] text-ink/45">
            <Paperclip className="mr-1 inline h-3 w-3" />
            {note.attachments.length} хавсралт · холбоос нь урьдчилан таашгүй боловч холбоосыг мэдэх хүн нээж чадна.
          </p>
        )}

        {(links.length > 0 || related.length > 0) && (
          <div className="mt-8 grid gap-4 border-t border-ink/10 pt-4 sm:grid-cols-2">
            {links.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/50"><Link2 className="h-3 w-3" /> Энд холбогдсон</p>
                <ul className="space-y-1">
                  {links.map(n => (
                    <li key={n.id}><button type="button" onClick={() => onOpen(n.id)} className="text-sm text-brand hover:underline">{n.title || 'Гарчиггүй'}</button></li>
                  ))}
                </ul>
              </div>
            )}
            {related.length > 0 && (
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/50">Ижил шошготой</p>
                <ul className="space-y-1">
                  {related.map(n => (
                    <li key={n.id}><button type="button" onClick={() => onOpen(n.id)} className="text-sm hover:text-brand">{n.title || 'Гарчиггүй'}</button></li>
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

function Preview({ body, onFollow, onToggleTask, onEdit }: { body: string; onFollow: (t: string) => void; onToggleTask: (n: number) => void; onEdit: () => void }) {
  if (!body.trim()) {
    return (
      <button type="button" onClick={onEdit} className="mt-6 text-left text-sm text-ink/40">
        Хоосон. Бичиж эхлэхийн тулд энд дар.
      </button>
    );
  }
  // Checkbox inputs render in document order, so a counter maps each to its "- [ ]" line
  let task = 0;
  return (
    <div className="prose prose-neutral mt-6 max-w-none flex-1 text-[15px] dark:prose-invert prose-a:text-brand prose-img:border prose-img:border-ink/10 [&_.contains-task-list]:list-none [&_.contains-task-list]:pl-0 [&_.task-list-item]:pl-0" onDoubleClick={onEdit} title="Засахын тулд давхар товш">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) =>
            href?.startsWith('#wiki:') ? (
              <button type="button" onClick={() => onFollow(decodeURIComponent(href.slice(6)))} className="inline text-brand underline decoration-dotted underline-offset-2">
                {children}
              </button>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
            ),
          input: ({ type, checked }) => {
            if (type !== 'checkbox') return null;
            const n = task++;
            return (
              <input
                type="checkbox"
                checked={!!checked}
                onChange={() => onToggleTask(n)}
                onDoubleClick={e => e.stopPropagation()}
                className="mr-1.5 h-4 w-4 cursor-pointer accent-[var(--brand)] align-middle"
                aria-label="Биелсэн гэж тэмдэглэх"
              />
            );
          },
          // eslint-disable-next-line @next/next/no-img-element
          img: ({ src, alt }) => <img src={typeof src === 'string' ? src : ''} alt={alt ?? ''} loading="lazy" className="max-h-[480px]" />,
        }}
      >
        {withWikiLinks(body)}
      </ReactMarkdown>
    </div>
  );
}

function VersionPanel({ versions, loaded, onRestore }: { versions: { id: string; title: string; body: string; at: number }[]; loaded: boolean; onRestore: (v: { title: string; body: string }) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const v = versions.find(x => x.id === selected) ?? null;
  return (
    <div className="border-b border-ink/15 bg-surface px-4 py-3 text-sm">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/50">Засварын түүх</p>
      {!loaded ? (
        <Loader2 className="h-4 w-4 animate-spin text-brand" aria-label="Ачаалж байна" />
      ) : versions.length === 0 ? (
        <p className="text-xs text-ink/55">Одоогоор хувилбар алга. Засах бүрт өмнөх төлөв нь энд автоматаар хадгалагдана (сүүлийн 30).</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-[220px_minmax(0,1fr)]">
          <ul className="max-h-56 overflow-y-auto border border-ink/10">
            {versions.map(x => (
              <li key={x.id}>
                <button type="button" onClick={() => setSelected(x.id)} className={cn('block w-full px-3 py-2 text-left text-xs', selected === x.id ? 'bg-ink text-paper' : 'hover:bg-ink/5')}>
                  {new Date(x.at).toLocaleString('mn-MN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  <span className={cn('block truncate', selected === x.id ? 'text-paper/70' : 'text-ink/50')}>{x.title || 'Гарчиггүй'} · {textStats(x.body).words} үг</span>
                </button>
              </li>
            ))}
          </ul>
          {v ? (
            <div className="min-w-0">
              <pre className="max-h-56 overflow-auto whitespace-pre-wrap border border-ink/10 bg-paper p-3 font-mono text-xs">{v.body || '(хоосон)'}</pre>
              <button type="button" onClick={() => onRestore(v)} className="mt-2 bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong">
                Энэ хувилбарыг сэргээх
              </button>
            </div>
          ) : (
            <p className="self-center text-xs text-ink/50">Харах хувилбараа сонго.</p>
          )}
        </div>
      )}
    </div>
  );
}
