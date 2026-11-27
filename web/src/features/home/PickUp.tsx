'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RotateCcw, Settings2 } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { useSyncedState } from '@/hooks/use-synced-state';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DEFAULT_PICKUP,
  HOME_SECTIONS,
  PICKUP_SLOTS,
  QUICK_TARGET_BY_ID,
  TOOLS,
  type ToolEntry,
} from '@/lib/tools';

function scrollToHash(href: string, event: React.MouseEvent) {
  if (!href.startsWith('/#')) return;
  const el = document.getElementById(href.slice(2));
  if (!el) return;
  event.preventDefault();
  el.scrollIntoView({ behavior: 'smooth' });
  window.history.replaceState(null, '', href);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

/** Saved ids → exactly PICKUP_SLOTS known targets (unknown or missing ones fall back to the defaults). */
function resolve(ids: string[]): ToolEntry[] {
  return Array.from({ length: PICKUP_SLOTS }, (_, i) => {
    return QUICK_TARGET_BY_ID.get(ids[i]) ?? QUICK_TARGET_BY_ID.get(DEFAULT_PICKUP[i])!;
  });
}

/**
 * Pick up — four quick-access tiles. Signed-in owners choose what goes in each
 * slot; the choice is saved to their account (and this browser).
 */
export default function PickUp() {
  const { user } = useSupabase();
  const [ids, setIds] = useSyncedState<string[]>('home-pickup', DEFAULT_PICKUP);
  const [editing, setEditing] = useState(false);
  const items = resolve(ids);

  return (
    <section id="featured" className="px-4 py-20 sm:px-8">
      <h2 className="portal-title">Pick up</h2>

      <div className="mx-auto mt-12 max-w-5xl">
        {user && (
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111]/55 hover:text-[#c41212]"
            >
              <Settings2 className="h-3.5 w-3.5" aria-hidden /> Тохируулах
            </button>
          </div>
        )}

        <ul className="reveal-stagger grid grid-cols-2 border-l border-t border-[#111] md:grid-cols-4">
          {items.map((item, i) => {
            const Icon = item.icon;
            return (
              <li key={`${i}-${item.id}`} className="border-b border-r border-[#111]">
                <Link
                  href={item.href}
                  onClick={event => scrollToHash(item.href, event)}
                  className="group relative flex aspect-square flex-col justify-between overflow-hidden p-4 outline-none transition-colors duration-300 hover:text-white focus-visible:text-white sm:aspect-[4/5] sm:p-6"
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 origin-bottom scale-y-0 bg-[#c41212] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100 motion-reduce:transition-none"
                  />
                  <span className="relative flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c41212] transition-colors group-hover:text-white/80 group-focus-visible:text-white/80">
                    <span className="tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    <span className="truncate pl-2">{item.tag}</span>
                  </span>
                  <span className="relative flex flex-1 items-center justify-center">
                    <Icon
                      className="h-12 w-12 transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110 sm:h-16 sm:w-16"
                      strokeWidth={1.2}
                      aria-hidden
                    />
                  </span>
                  <span className="relative text-center">
                    <span className="block text-base leading-tight sm:text-lg">{item.title}</span>
                    <span className="mt-1 hidden truncate text-[11px] text-[#111]/55 transition-colors group-hover:text-white/75 sm:block">
                      {item.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <PickUpEditor
        open={editing}
        onOpenChange={setEditing}
        value={items.map(t => t.id)}
        onSave={setIds}
      />
    </section>
  );
}

function PickUpEditor({
  open,
  onOpenChange,
  value,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string[];
  onSave: (ids: string[]) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [lastOpen, setLastOpen] = useState(false);
  // Start from the saved choice each time the dialog opens.
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setDraft(value);
  }

  const option = (t: ToolEntry) => {
    const Icon = t.icon;
    return (
      <SelectItem key={t.id} value={t.id}>
        <span className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-[#c41212]" aria-hidden />
          {t.title}
        </span>
      </SelectItem>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Pick up тохируулах</DialogTitle>
          <DialogDescription>Нүүр хуудасны 4 хурдан холбоосыг сонгоно уу.</DialogDescription>
        </DialogHeader>

        <ol className="space-y-3">
          {draft.map((id, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="w-6 text-[11px] font-semibold tabular-nums text-[#c41212]">{String(i + 1).padStart(2, '0')}</span>
              <Select value={id} onValueChange={next => setDraft(d => d.map((x, j) => (j === i ? next : x)))}>
                <SelectTrigger className="flex-1" aria-label={`${i + 1}-р нүд`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Нүүр хуудас</SelectLabel>
                    {HOME_SECTIONS.map(option)}
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel>Хэрэгслүүд</SelectLabel>
                    {TOOLS.map(option)}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </li>
          ))}
        </ol>

        <DialogFooter className="gap-2 sm:justify-between">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_PICKUP)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs text-[#111]/60 hover:text-[#c41212]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Анхны байдал
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onOpenChange(false);
            }}
            className="bg-[#c41212] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#a50f0f]"
          >
            Хадгалах
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
