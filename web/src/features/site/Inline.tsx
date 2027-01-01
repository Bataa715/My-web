'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, ImagePlus, Loader2, PencilLine, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCanEdit } from './Editable';
import { useImageUpload } from './upload';

const KEY = 'site:edit-mode';

/** The owner can switch place-editing off to see the page as visitors do. */
export function useEditMode(owner: boolean) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === '0') setOn(false);
    } catch {
      /* storage unavailable */
    }
  }, []);
  const toggle = () =>
    setOn(v => {
      try {
        localStorage.setItem(KEY, v ? '0' : '1');
      } catch {
        /* storage unavailable */
      }
      return !v;
    });
  return { editing: owner && on, toggle };
}

/** Floating switch in the corner, only for the owner. */
export function EditDock({ owner, editing, onToggle }: { owner: boolean; editing: boolean; onToggle: () => void }) {
  if (!owner) return null;
  return (
    <div className="fixed bottom-5 left-5 z-50 flex items-center gap-3">
      <button
        onClick={onToggle}
        aria-pressed={editing}
        className={cn('inline-flex items-center gap-2.5 rounded-full border py-2 pl-2 pr-4 text-[12.5px] font-semibold shadow-xl backdrop-blur transition', editing ? 'border-brand/50 bg-brand text-white shadow-brand/30' : 'border-ink/15 bg-surface/90 text-ink/80')}
      >
        <span className={cn('relative h-6 w-10 rounded-full transition-colors', editing ? 'bg-white/30' : 'bg-ink/15')}>
          <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 32 }} className={cn('absolute top-0.5 grid h-5 w-5 place-items-center rounded-full bg-white text-brand shadow', editing ? 'right-0.5' : 'left-0.5')}>
            {editing ? <PencilLine className="h-3 w-3" /> : <Eye className="h-3 w-3 text-ink/60" />}
          </motion.span>
        </span>
        {editing ? 'Засах горим' : 'Зочны харагдац'}
      </button>
      <AnimatePresence>
        {editing && (
          <motion.span initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} className="hidden rounded-full bg-surface/90 px-3 py-1.5 text-[11.5px] text-ink/60 shadow backdrop-blur md:inline">
            Текст дээр дарж засна · зургийн товчоор солино
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Dashed "+ add" pill, shown only while editing. */
export function AddButton({ label, onClick, className }: { label: string; onClick: () => unknown; className?: string }) {
  const can = useCanEdit();
  if (!can) return null;
  return (
    <button type="button" onClick={() => void onClick()} className={cn('inline-flex items-center justify-center gap-2 rounded-full border border-dashed border-ink/25 px-4 py-2 text-[12px] font-semibold text-ink/60 transition hover:border-brand hover:bg-brand/10 hover:text-ink', className)}>
      <Plus className="h-4 w-4" /> {label}
    </button>
  );
}

/** Small round × in a corner, shown only while editing. */
export function RemoveButton({ onClick, className, label = 'Устгах' }: { onClick: () => unknown; className?: string; label?: string }) {
  const can = useCanEdit();
  if (!can) return null;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={e => {
        e.stopPropagation();
        e.preventDefault();
        void onClick();
      }}
      className={cn('absolute right-2 top-2 z-10 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white opacity-80 backdrop-blur transition hover:bg-red-600 hover:opacity-100', className)}
    >
      <X className="h-3.5 w-3.5" />
    </button>
  );
}

/** "+ add" that first asks for a picture (for things that need one, like favourites). */
export function AddWithImage({ label, folder, onAdd, className }: { label: string; folder: string; onAdd: (url: string) => unknown; className?: string }) {
  const can = useCanEdit();
  const upload = useImageUpload();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  if (!can) return null;
  return (
    <>
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className={cn('inline-flex items-center justify-center gap-2 rounded-2xl border border-dashed border-ink/25 text-[12px] font-semibold text-ink/60 transition hover:border-brand hover:bg-brand/10 hover:text-ink', className)}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {label}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async e => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          setBusy(true);
          try {
            await onAdd(await upload(f, folder));
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}

/** Replace one item of a list; helpers so list edits stay one-liners. */
export const setAt = <T,>(list: T[], i: number, patch: Partial<T>) => list.map((x, k) => (k === i ? { ...x, ...patch } : x));
export const dropAt = <T,>(list: T[], i: number) => list.filter((_, k) => k !== i);
