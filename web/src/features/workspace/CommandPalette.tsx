'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CornerDownLeft, Search, Timer } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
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

const norm = (s: string) => s.toLowerCase().trim();

/** Ctrl/⌘ + K: jump to any page or tool. */
export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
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

  useEffect(() => {
    if (open) return;
    setQuery('');
    setActive(0);
  }, [open]);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router]
  );

  const entries = useMemo<Entry[]>(() => {
    const q = norm(query);
    const out: Entry[] = [];

    const actions: Entry[] = [
      { id: 'act-pomodoro', group: 'Үйлдэл', title: 'Pomodoro эхлүүлэх', icon: Timer, run: () => go('/tools/pomodoro') },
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

    return out;
  }, [query, go]);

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
        <DialogDescription className="sr-only">Хуудас болон хэрэгсэл хайх.</DialogDescription>
        <div className="flex items-center gap-2 border-b border-ink/15 px-4">
          <Search className="h-4 w-4 shrink-0 text-ink/40" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Хуудас, хэрэгсэл хайх…"
            aria-label="Хайх"
            role="combobox"
            aria-expanded
            aria-controls="command-list"
            aria-activedescendant={entries[active] ? `cmd-${entries[active].id}` : undefined}
            className="h-12 w-full bg-transparent text-sm outline-none"
          />
        </div>

        <ul id="command-list" ref={listRef} role="listbox" className="max-h-[55vh] overflow-y-auto py-2">
          {entries.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink/50">Илэрц олдсонгүй.</li>}
          {entries.map((entry, i) => {
            const header = entry.group !== lastGroup ? entry.group : null;
            lastGroup = entry.group;
            const Icon = entry.icon;
            return (
              <li key={entry.id} role="presentation">
                {header && (
                  <p className="px-4 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">{header}</p>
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
                    i === active ? 'bg-brand text-white' : 'text-ink'
                  )}
                >
                  <Icon className={cn('h-4 w-4 shrink-0', i === active ? 'text-white' : 'text-brand')} />
                  <span className="min-w-0 flex-1 truncate">{entry.title}</span>
                  {entry.hint && <span className="text-[11px] opacity-70">{entry.hint}</span>}
                  {i === active && <CornerDownLeft className="h-3.5 w-3.5 opacity-80" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex gap-4 border-t border-ink/10 px-4 py-2 text-[11px] text-ink/45">
          <span>↑↓ сонгох</span>
          <span>Enter нээх</span>
          <span>Esc хаах</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
