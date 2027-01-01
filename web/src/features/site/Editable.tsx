'use client';

import { createContext, useContext, useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import { Check, Loader2, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Whether the page is in place-editing mode (the owner is signed in). */
const EditCtx = createContext(false);
export const EditProvider = ({ on, children }: { on: boolean; children: ReactNode }) => <EditCtx.Provider value={on}>{children}</EditCtx.Provider>;
export const useCanEdit = () => useContext(EditCtx);

type SaveState = 'idle' | 'saving' | 'saved' | 'error';
const listeners = new Set<(s: SaveState) => void>();
const announce = (s: SaveState) => listeners.forEach(l => l(s));

/**
 * Text the owner edits right where it is shown: click, type, and it saves on
 * blur (or Enter for one-line fields). Esc puts the old text back. Visitors
 * just see `children` (or the value).
 */
export function Editable({
  value,
  onSave,
  multiline,
  placeholder = 'Энд бичнэ үү…',
  className,
  as: Tag = 'span',
  children,
}: {
  value: string;
  onSave: (next: string) => unknown;
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  as?: ElementType;
  /** what visitors see (e.g. an animated version); defaults to the value */
  children?: ReactNode;
}) {
  const can = useCanEdit();
  const ref = useRef<HTMLElement>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (ref.current && !focused && ref.current.innerText !== value) ref.current.innerText = value;
  }, [value, focused, can]);

  if (!can) return <Tag className={className}>{children ?? value}</Tag>;

  const commit = async () => {
    const el = ref.current;
    if (!el) return;
    const next = (multiline ? el.innerText : el.innerText.replace(/\s+/g, ' ')).trim();
    if (next === value.trim()) return;
    announce('saving');
    try {
      await onSave(next);
      announce('saved');
    } catch {
      el.innerText = value;
      announce('error');
    }
  };

  return (
    <Tag
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      role="textbox"
      aria-multiline={multiline || undefined}
      aria-label={placeholder}
      data-placeholder={placeholder}
      data-no-translate
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        void commit();
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Escape') {
          e.currentTarget.innerText = value;
          e.currentTarget.blur();
        } else if (e.key === 'Enter' && !multiline) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onPaste={(e: React.ClipboardEvent<HTMLElement>) => {
        // plain text only
        e.preventDefault();
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
      }}
      className={cn('site-editable', multiline && 'whitespace-pre-line', className)}
    />
  );
}

/** Small status pill in the corner: «Хадгалж байна… / Хадгалагдлаа». */
export function SaveStatus() {
  const can = useCanEdit();
  const [s, setS] = useState<SaveState>('idle');
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (v: SaveState) => {
      setS(v);
      clearTimeout(t);
      if (v === 'saved' || v === 'error') t = setTimeout(() => setS('idle'), 1800);
    };
    listeners.add(on);
    return () => {
      listeners.delete(on);
      clearTimeout(t);
    };
  }, []);
  if (!can || s === 'idle') return null;
  const m = {
    saving: { icon: Loader2, text: 'Хадгалж байна…', cls: 'text-ink/75', spin: true },
    saved: { icon: Check, text: 'Хадгалагдлаа', cls: 'text-state-ok', spin: false },
    error: { icon: TriangleAlert, text: 'Хадгалж чадсангүй', cls: 'text-state-err', spin: false },
  }[s];
  return (
    <span role="status" className={cn('fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-surface/95 px-4 py-2 text-[12px] font-semibold shadow-lg backdrop-blur', m.cls)}>
      <m.icon className={cn('h-4 w-4', m.spin && 'animate-spin')} /> {m.text}
    </span>
  );
}
