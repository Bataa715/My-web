'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CornerDownLeft, Feather, Lightbulb, ListChecks, Loader2, NotebookPen, Plus, Search, Timer, Wallet } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useSupabase } from '@/supabase';
import { addDoc, collection, getDocs, serverTimestamp } from '@/supabase/db';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ALL_NAV_ITEMS } from './nav';

const OPEN_EVENT = 'myword:command-palette';

/** Open the palette from anywhere (header button, sidebar, …). */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

interface Entry {
  id: string;
  group: string;
  title: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void | Promise<void>;
}

interface Found {
  todos: { id: string; task: string; completed: boolean }[];
  poems: { id: string; title: string; body: string }[];
  notes: { id: string; title: string; body: string }[];
}

const norm = (s: string) => s.toLowerCase().trim();

/**
 * Ctrl/⌘ + K: jump to any page, search your tasks and poems, or capture a
 * task / poem straight from the box.
 */
export default function CommandPalette() {
  const { firestore, user } = useSupabase();
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [found, setFound] = useState<Found | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(o => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  // Load searchable data once per opening.
  useEffect(() => {
    if (!open) {
      setQuery('');
      setActive(0);
      setFound(null);
      return;
    }
    if (!firestore || !user) return;
    let cancelled = false;
    (async () => {
      try {
        const [todos, poems, notes] = await Promise.all([
          getDocs(collection(firestore, `users/${user.uid}/todos`)),
          getDocs(collection(firestore, `users/${user.uid}/poems`)),
          getDocs(collection(firestore, `users/${user.uid}/notes`)),
        ]);
        if (cancelled) return;
        setFound({
          todos: todos.docs.map(d => ({ id: d.id, task: String(d.data().task ?? ''), completed: Boolean(d.data().completed) })),
          poems: poems.docs.map(d => ({ id: d.id, title: String(d.data().title ?? ''), body: String(d.data().body ?? '') })),
          notes: notes.docs.filter(d => !d.data().archived).map(d => ({ id: d.id, title: String(d.data().title ?? ''), body: String(d.data().body ?? '') })),
        });
      } catch (e) {
        console.error('Command palette search failed:', e);
        if (!cancelled) setFound({ todos: [], poems: [], notes: [] });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, firestore, user]);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router]
  );

  const addTask = useCallback(
    async (text: string) => {
      if (!firestore || !user) return;
      try {
        await addDoc(collection(firestore, `users/${user.uid}/todos`), {
          task: text,
          completed: false,
          priority: 'medium',
          dueDate: null,
          category: null,
          createdAt: serverTimestamp(),
        });
        toast({ title: 'Даалгавар нэмэгдлээ', description: text });
        setOpen(false);
      } catch {
        toast({ title: 'Нэмж чадсангүй', variant: 'destructive' });
      }
    },
    [firestore, user, toast]
  );

  const addIdea = useCallback(
    async (text: string) => {
      if (!firestore || !user) return;
      const now = Date.now();
      try {
        await addDoc(collection(firestore, `users/${user.uid}/ideas`), { text, category: 'Бусад', archived: false, convertedTo: '', createdAt: now, updatedAt: now });
        toast({ title: 'Санааны санд хадгаллаа' });
        setOpen(false);
      } catch {
        toast({ title: 'Хадгалж чадсангүй', variant: 'destructive' });
      }
    },
    [firestore, user, toast]
  );

  const addPoem = useCallback(
    async (text: string) => {
      if (!firestore || !user) return;
      const now = Date.now();
      try {
        await addDoc(collection(firestore, `users/${user.uid}/poems`), { title: '', body: text, favorite: false, createdAt: now, updatedAt: now });
        toast({ title: 'Шүлгийн дэвтэрт хадгаллаа' });
        setOpen(false);
      } catch {
        toast({ title: 'Хадгалж чадсангүй', variant: 'destructive' });
      }
    },
    [firestore, user, toast]
  );

  const entries = useMemo<Entry[]>(() => {
    const q = norm(query);
    const out: Entry[] = [];

    if (q && user) {
      const text = query.trim();
      out.push(
        { id: 'add-task', group: 'Хурдан нэмэх', title: `Даалгавар нэмэх: “${text}”`, icon: Plus, run: () => addTask(text) },
        { id: 'add-idea', group: 'Хурдан нэмэх', title: `Санаа болгон хадгалах: “${text}”`, icon: Lightbulb, run: () => addIdea(text) },
        { id: 'add-poem', group: 'Хурдан нэмэх', title: `Шүлгийн дэвтэрт хадгалах: “${text}”`, icon: Feather, run: () => addPoem(text) }
      );
    }

    const actions: Entry[] = [
      { id: 'act-pomodoro', group: 'Үйлдэл', title: 'Pomodoro эхлүүлэх', icon: Timer, run: () => go('/tools/pomodoro') },
      { id: 'act-expense', group: 'Үйлдэл', title: 'Зарлага бүртгэх', icon: Wallet, run: () => go('/tools/finance') },
      { id: 'act-poem', group: 'Үйлдэл', title: 'Шинэ шүлэг бичих', icon: Feather, run: () => go('/tools/poems') },
      { id: 'act-note', group: 'Үйлдэл', title: 'Тэмдэглэл бичих', icon: NotebookPen, run: () => go('/tools/notes') },
      { id: 'act-journal', group: 'Үйлдэл', title: 'Өнөөдрийн тэмдэглэл', icon: NotebookPen, run: () => go('/tools/journal') },
    ];
    out.push(...actions.filter(a => !q || norm(a.title).includes(q)));

    out.push(
      ...ALL_NAV_ITEMS.filter(i => !q || norm(`${i.title} ${i.keywords ?? ''}`).includes(q)).map(i => ({
        id: `nav-${i.id}`,
        group: 'Хуудас',
        title: i.title,
        icon: i.icon,
        run: () => go(i.href),
      }))
    );

    if (q && found) {
      out.push(
        ...found.todos
          .filter(t => norm(t.task).includes(q))
          .slice(0, 6)
          .map(t => ({
            id: `todo-${t.id}`,
            group: 'Даалгаврууд',
            title: t.task,
            hint: t.completed ? 'дууссан' : undefined,
            icon: ListChecks,
            run: () => go('/tools/todo'),
          })),
        ...found.notes
          .filter(n => norm(`${n.title} ${n.body}`).includes(q))
          .slice(0, 6)
          .map(n => ({
            id: `note-${n.id}`,
            group: 'Тэмдэглэл',
            title: n.title.trim() || n.body.split('\n').find(l => l.trim()) || 'Гарчиггүй',
            icon: NotebookPen,
            run: () => go('/tools/notes'),
          })),
        ...found.poems
          .filter(p => norm(`${p.title} ${p.body}`).includes(q))
          .slice(0, 6)
          .map(p => ({
            id: `poem-${p.id}`,
            group: 'Шүлгүүд',
            title: p.title.trim() || p.body.split('\n').find(l => l.trim()) || 'Гарчиггүй',
            icon: Feather,
            run: () => go('/tools/poems'),
          }))
      );
    }
    return out;
  }, [query, found, user, go, addTask, addPoem, addIdea]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(a => Math.min(entries.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(a => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      void entries[active]?.run();
    }
  };

  let lastGroup = '';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="top-[12vh] w-[calc(100%-2rem)] max-w-xl translate-y-0 gap-0 overflow-hidden p-0 [&>button]:hidden">
        <DialogTitle className="sr-only">Командын самбар</DialogTitle>
        <DialogDescription className="sr-only">Хуудас хайх, даалгавар болон шүлэг хайх, хурдан нэмэх.</DialogDescription>
        <div className="flex items-center gap-2 border-b border-[#111]/15 px-4">
          <Search className="h-4 w-4 shrink-0 text-[#111]/40" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Хуудас, даалгавар, шүлэг хайх эсвэл шинээр бичих…"
            aria-label="Хайх"
            role="combobox"
            aria-expanded
            aria-controls="command-list"
            aria-activedescendant={entries[active] ? `cmd-${entries[active].id}` : undefined}
            className="h-12 w-full bg-transparent text-sm outline-none"
          />
          {query && user && !found && <Loader2 className="h-4 w-4 animate-spin text-[#111]/40" aria-label="Хайж байна" />}
        </div>

        <ul id="command-list" ref={listRef} role="listbox" className="max-h-[55vh] overflow-y-auto py-2">
          {entries.length === 0 && <li className="px-4 py-8 text-center text-sm text-[#111]/50">Илэрц олдсонгүй.</li>}
          {entries.map((entry, i) => {
            const header = entry.group !== lastGroup ? entry.group : null;
            lastGroup = entry.group;
            const Icon = entry.icon;
            return (
              <li key={entry.id} role="presentation">
                {header && (
                  <p className="px-4 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#111]/40">{header}</p>
                )}
                <button
                  type="button"
                  id={`cmd-${entry.id}`}
                  role="option"
                  aria-selected={i === active}
                  data-index={i}
                  onMouseMove={() => setActive(i)}
                  onClick={() => void entry.run()}
                  className={cn(
                    'flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm',
                    i === active ? 'bg-[#c41212] text-white' : 'text-[#111]'
                  )}
                >
                  <Icon className={cn('h-4 w-4 shrink-0', i === active ? 'text-white' : 'text-[#c41212]')} />
                  <span className="min-w-0 flex-1 truncate">{entry.title}</span>
                  {entry.hint && <span className="text-[11px] opacity-70">{entry.hint}</span>}
                  {i === active && <CornerDownLeft className="h-3.5 w-3.5 opacity-80" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex gap-4 border-t border-[#111]/10 px-4 py-2 text-[11px] text-[#111]/45">
          <span>↑↓ сонгох</span>
          <span>Enter нээх</span>
          <span>Esc хаах</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
