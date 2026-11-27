'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Feather,
  Loader2,
  PenLine,
  Plus,
  Printer,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { usePoems } from './usePoems';
import { UNTITLED, firstLine, formatDate, isEmptyPoem, matchesQuery, poemStats, sortPoems, type Poem } from './poem-utils';

const POEM_FONT = { fontFamily: 'var(--font-display), ui-serif, Georgia, serif' };

export default function PoemNotebook() {
  const { poems, loading, saving, update, create, remove, flush } = usePoems();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [reading, setReading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [collection, setCollection] = useState<string | null>(null);

  const sorted = useMemo(() => sortPoems(poems), [poems]);
  const shown = useMemo(() => sorted.filter(p => matchesQuery(p, query) && (!collection || p.collection === collection)), [sorted, query, collection]);
  const collections = useMemo(() => [...new Set(poems.map(p => p.collection).filter(Boolean))].sort(), [poems]);
  const totals = useMemo(
    () => poems.reduce((s, p) => { const st = poemStats(p.body); return { lines: s.lines + st.lines, words: s.words + st.words }; }, { lines: 0, words: 0 }),
    [poems]
  );
  const selected = poems.find(p => p.id === selectedId) ?? null;

  // Desktop starts on the latest poem; phones start on the list.
  useEffect(() => {
    if (selectedId || loading || !sorted.length) return;
    if (window.matchMedia('(min-width: 768px)').matches) setSelectedId(sorted[0].id);
  }, [loading, sorted, selectedId]);

  /** Leave the current poem: an untouched blank one is thrown away. */
  const leave = async (next: string | null) => {
    if (selected && isEmptyPoem(selected) && selected.id !== next) await remove(selected.id);
    else await flush();
    setSelectedId(next);
    setReading(false);
  };

  const newPoem = async () => {
    if (selected && isEmptyPoem(selected)) return; // already on a blank page
    await flush();
    const id = await create();
    if (id) {
      setSelectedId(id);
      setReading(false);
      setQuery('');
    }
  };

  return (
    <ToolPageShell
      title="Шүлгийн дэвтэр"
      description="Санаа орж ирсэн мөчид бичээд хадгал. Бүх шүлэг таны бүртгэлд хадгалагдана."
      breadcrumbs={[{ label: 'Нүүр', href: '/' }, { label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Шүлгийн дэвтэр' }]}
      className="max-w-6xl"
    >
      <div className="grid min-h-[70vh] border border-ink bg-surface/60 md:grid-cols-[300px_minmax(0,1fr)]">
        {/* ── List ─────────────────────────────────────────── */}
        <aside className={cn('flex min-w-0 flex-col border-ink md:border-r', selected && 'hidden md:flex')}>
          <div className="flex items-center gap-2 border-b border-ink/15 p-3">
            <label className="flex flex-1 items-center gap-2 border border-ink/20 bg-surface px-2.5 py-2 focus-within:border-ink">
              <Search className="h-4 w-4 shrink-0 text-ink/40" aria-hidden />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Хайх…"
                aria-label="Шүлэг хайх"
                className="w-full min-w-0 bg-transparent text-sm outline-none"
              />
            </label>
            <button
              type="button"
              onClick={newPoem}
              aria-label="Шинэ шүлэг"
              title="Шинэ шүлэг"
              className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand text-white hover:bg-brand-strong"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>

          <p className="px-4 pt-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/50">
            {poems.length} шүлэг · {totals.lines} мөр · {poems.filter(p => p.favorite).length} дуртай
          </p>
          {collections.length > 0 && (
            <div className="flex flex-wrap gap-1.5 px-3 pt-2">
              <button type="button" onClick={() => setCollection(null)} className={cn('border px-2 py-0.5 text-[11px]', !collection ? 'border-brand bg-brand text-white' : 'border-ink/20')}>Бүгд</button>
              {collections.map(c => (
                <button key={c} type="button" onClick={() => setCollection(collection === c ? null : c)} className={cn('border px-2 py-0.5 text-[11px]', collection === c ? 'border-brand bg-brand text-white' : 'border-ink/20')}>{c}</button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="flex flex-1 items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Ачаалж байна" />
            </div>
          ) : shown.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center text-sm text-ink/55">
              <Feather className="h-8 w-8 text-brand" strokeWidth={1.4} aria-hidden />
              {poems.length === 0 ? 'Дэвтэр хоосон байна. Анхны шүлгээ бичээрэй.' : 'Хайлтад тохирох шүлэг алга.'}
              {poems.length === 0 && (
                <button type="button" onClick={newPoem} className="mt-1 border border-ink px-4 py-2 text-xs hover:bg-ink hover:text-paper">
                  Шинэ шүлэг бичих
                </button>
              )}
            </div>
          ) : (
            <ul className="flex-1 overflow-y-auto py-1 md:max-h-[70vh]">
              {shown.map(p => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => p.id !== selectedId && leave(p.id)}
                    aria-current={p.id === selectedId}
                    className={cn(
                      'relative block w-full border-l-2 px-4 py-3 text-left transition-colors',
                      p.id === selectedId ? 'border-brand bg-paper' : 'border-transparent hover:bg-paper/70'
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      {p.favorite && <Star className="h-3 w-3 shrink-0 fill-brand text-brand" aria-label="Дуртай" />}
                      <span className={cn('truncate text-[15px]', !p.title.trim() && 'text-ink/45')} style={POEM_FONT}>
                        {p.title.trim() || UNTITLED}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-ink/55">{firstLine(p.body) || '…'}</span>
                    <span className="mt-1 block text-[10px] tabular-nums text-ink/40">{formatDate(p.updatedAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        {/* ── Editor / reader ─────────────────────────────── */}
        <section className={cn('min-w-0 flex-col', selected ? 'flex' : 'hidden md:flex')}>
          {selected ? (
            <PoemEditor
              key={selected.id}
              poem={selected}
              reading={reading}
              saving={saving}
              onReadingChange={setReading}
              onChange={patch => update(selected.id, patch)}
              collections={collections}
              onBack={() => leave(null)}
              onDelete={() => setConfirmDelete(true)}
              onSave={flush}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center text-sm text-ink/50">
              <BookOpen className="h-10 w-10 text-ink/25" strokeWidth={1.2} aria-hidden />
              Зүүн талаас шүлэг сонго эсвэл шинээр бич.
            </div>
          )}
        </section>
      </div>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Шүлгийг устгах уу?</AlertDialogTitle>
            <AlertDialogDescription>
              «{selected?.title.trim() || UNTITLED}» бүр мөсөн устна. Буцаах боломжгүй.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Болих</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!selected) return;
                const id = selected.id;
                setSelectedId(null);
                await remove(id);
              }}
            >
              Устгах
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ToolPageShell>
  );
}

function PoemEditor({
  poem,
  reading,
  saving,
  onReadingChange,
  onChange,
  onBack,
  onDelete,
  onSave,
  collections,
}: {
  poem: Poem;
  reading: boolean;
  saving: boolean;
  onReadingChange: (v: boolean) => void;
  onChange: (patch: Partial<Pick<Poem, 'title' | 'body' | 'favorite' | 'collection'>>) => void;
  collections: string[];
  onBack: () => void;
  onDelete: () => void;
  onSave: () => void;
}) {
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const stats = poemStats(poem.body);

  // Grow the text area with the poem so the page, not the box, scrolls.
  useEffect(() => {
    const ta = bodyRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.max(ta.scrollHeight, 320)}px`;
  }, [poem.body, reading]);

  // A brand-new poem starts with the cursor in the title.
  useEffect(() => {
    if (isEmptyPoem(poem)) titleRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${poem.title.trim() || UNTITLED}\n\n${poem.body.trim()}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked — nothing to do */
    }
  };

  const toolButton = 'flex h-9 w-9 items-center justify-center border border-transparent text-ink/60 hover:border-ink/20 hover:text-ink';

  return (
    <div
      className="flex flex-1 flex-col"
      onKeyDown={e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          onSave();
        }
      }}
    >
      <div className="flex items-center gap-1 border-b border-ink/15 px-2 py-2 sm:px-4">
        <button type="button" onClick={onBack} className={cn(toolButton, 'md:hidden')} aria-label="Жагсаалт руу буцах">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <span className="flex items-center gap-1.5 px-2 text-[11px] text-ink/50" aria-live="polite">
          {saving ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> Хадгалж байна…
            </>
          ) : (
            <>
              <Check className="h-3 w-3" aria-hidden /> Хадгалагдсан
            </>
          )}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => onReadingChange(!reading)}
            className={cn(toolButton, reading && 'border-ink/20 text-brand')}
            aria-pressed={reading}
            aria-label={reading ? 'Засах горим' : 'Унших горим'}
            title={reading ? 'Засах' : 'Унших'}
          >
            {reading ? <PenLine className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => onChange({ favorite: !poem.favorite })}
            className={toolButton}
            aria-pressed={poem.favorite}
            aria-label="Дуртай"
            title="Дуртай"
          >
            <Star className={cn('h-4 w-4', poem.favorite && 'fill-brand text-brand')} />
          </button>
          <button type="button" onClick={() => window.print()} className={toolButton} aria-label="PDF болгох / хэвлэх" title="PDF болгох / хэвлэх">
            <Printer className="h-4 w-4" />
          </button>
          <button type="button" onClick={copy} className={toolButton} aria-label="Хуулах" title="Хуулах">
            {copied ? <Check className="h-4 w-4 text-[#15803d]" /> : <Copy className="h-4 w-4" />}
          </button>
          <button type="button" onClick={onDelete} className={cn(toolButton, 'hover:text-brand')} aria-label="Устгах" title="Устгах">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Only this is printed (PDF export via the browser's print dialog). */}
      <article className="print-area hidden text-center" style={POEM_FONT} aria-hidden>
        <h1 style={{ fontSize: 28 }}>{poem.title.trim() || UNTITLED}</h1>
        <div style={{ whiteSpace: 'pre-wrap', fontSize: 16, lineHeight: 1.9, marginTop: 24 }}>{poem.body.trim()}</div>
        <p style={{ marginTop: 32, fontSize: 11, opacity: 0.6 }}>{formatDate(poem.createdAt)}</p>
      </article>

      <AnimatePresence mode="wait" initial={false}>
        {reading ? (
          <motion.article
            key="read"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex-1 px-6 py-12 text-center sm:px-12"
            style={POEM_FONT}
          >
            <h2 className="text-3xl sm:text-4xl">{poem.title.trim() || UNTITLED}</h2>
            <span aria-hidden className="mx-auto mt-4 block h-[2px] w-12 bg-brand" />
            <div className="mx-auto mt-8 max-w-xl whitespace-pre-wrap text-lg leading-[1.9] sm:text-xl">
              {poem.body.trim() || '…'}
            </div>
            <p className="mt-10 font-sans text-[11px] uppercase tracking-[0.22em] text-ink/40">{formatDate(poem.createdAt)}</p>
          </motion.article>
        ) : (
          <motion.div
            key="edit"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-1 flex-col px-5 py-6 sm:px-10"
          >
            <input
              ref={titleRef}
              value={poem.title}
              onChange={e => onChange({ title: e.target.value })}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  bodyRef.current?.focus();
                }
              }}
              placeholder="Гарчиг"
              aria-label="Шүлгийн гарчиг"
              className="w-full bg-transparent text-3xl outline-none placeholder:text-ink/25 sm:text-4xl"
              style={POEM_FONT}
            />
            <textarea
              ref={bodyRef}
              value={poem.body}
              onChange={e => onChange({ body: e.target.value })}
              placeholder={'Энд бичнэ үү…\n\nБадаг хооронд хоосон мөр үлдээгээрэй.'}
              aria-label="Шүлгийн текст"
              spellCheck={false}
              className="mt-6 w-full flex-1 resize-none overflow-hidden bg-transparent text-lg leading-[1.9] outline-none placeholder:text-ink/25 sm:text-xl"
              style={POEM_FONT}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-ink/15 px-5 py-2.5 text-[11px] tabular-nums text-ink/50 sm:px-10">
        <span>{stats.stanzas} бадаг</span>
        <span>{stats.lines} мөр</span>
        <span>{stats.words} үг</span>
        <label className="flex items-center gap-1.5">
          <span className="sr-only">Цуглуулга</span>
          <input
            list="poem-collections"
            value={poem.collection}
            onChange={e => onChange({ collection: e.target.value.slice(0, 40) })}
            placeholder="+ цуглуулга"
            className="w-28 border-b border-ink/20 bg-transparent text-[11px] outline-none focus:border-ink"
          />
          <datalist id="poem-collections">{collections.map(c => <option key={c} value={c} />)}</datalist>
        </label>
        <span className="ml-auto">Бичсэн: {formatDate(poem.createdAt)}</span>
      </div>
    </div>
  );
}
