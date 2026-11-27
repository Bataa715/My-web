'use client';

import { useState } from 'react';
import { Search, X, type LucideIcon } from 'lucide-react';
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

/** Building blocks shared by the workspace tools (notes, ideas, goals, …). */

export function SearchBox({ value, onChange, placeholder = 'Хайх…', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <label className={cn('flex items-center gap-2 border border-ink/20 bg-surface px-2.5 py-2 focus-within:border-ink', className)}>
      <Search className="h-4 w-4 shrink-0 text-ink/40" aria-hidden />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="w-full min-w-0 bg-transparent text-sm outline-none" />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Цэвэрлэх" className="text-ink/40 hover:text-ink">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </label>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'border px-2 py-1 text-[11px] transition-colors',
        active ? 'border-brand bg-brand text-white' : 'border-ink/20 text-ink/70 hover:border-ink/50'
      )}
    >
      {children}
    </button>
  );
}

export function TagInput({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [draft, setDraft] = useState('');
  const commit = () => {
    const t = draft.trim().replace(/^#/, '').toLowerCase();
    if (t && !tags.includes(t)) onChange([...tags, t]);
    setDraft('');
  };
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tags.map(t => (
        <span key={t} className="inline-flex items-center gap-1 border border-ink/20 bg-surface px-1.5 py-0.5 text-[11px]">
          #{t}
          <button type="button" onClick={() => onChange(tags.filter(x => x !== t))} aria-label={`${t} шошго хасах`} className="text-ink/40 hover:text-brand">
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Backspace' && !draft && tags.length) onChange(tags.slice(0, -1));
        }}
        onBlur={commit}
        placeholder={tags.length ? '' : '#шошго нэмэх'}
        aria-label="Шошго нэмэх"
        className="min-w-[90px] flex-1 bg-transparent py-0.5 text-xs outline-none"
      />
    </div>
  );
}

export function EmptyState({ icon: Icon, text, action }: { icon: LucideIcon; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center text-sm text-ink/55">
      <Icon className="h-8 w-8 text-brand" strokeWidth={1.4} aria-hidden />
      <p>{text}</p>
      {action}
    </div>
  );
}

export function ConfirmDelete({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  confirmLabel = 'Устгах',
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  confirmLabel?: string;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Болих</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export const primaryButton =
  'inline-flex items-center justify-center gap-1.5 bg-brand px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-brand-strong disabled:opacity-50';
export const ghostButton =
  'inline-flex items-center justify-center gap-1.5 border border-ink/25 px-3 py-2 text-xs transition-colors hover:border-ink disabled:opacity-50';
export const iconButton =
  'flex h-9 w-9 items-center justify-center border border-transparent text-ink/60 hover:border-ink/20 hover:text-ink';
export const fieldClass = 'w-full border border-ink/20 bg-surface px-3 py-2 text-sm outline-none focus:border-ink';
