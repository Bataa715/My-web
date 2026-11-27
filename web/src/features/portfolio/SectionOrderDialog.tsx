'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, LayoutList } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ghostButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { moveSection, PORTFOLIO_SECTIONS, type SectionId } from './layout';

const LABEL = Object.fromEntries(PORTFOLIO_SECTIONS.map(s => [s.id, s.label])) as Record<SectionId, string>;

/** Edit-mode button + dialog: reorder and hide home page sections. */
export default function SectionOrderDialog({ order, hidden, onSave }: { order: SectionId[]; hidden: SectionId[]; onSave: (o: SectionId[], h: SectionId[]) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(order);
  const [off, setOff] = useState(hidden);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(order);
      setOff(hidden);
    }
  }, [open, order, hidden]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-50 inline-flex items-center gap-2 border border-ink bg-paper px-3 py-2 text-xs font-semibold shadow-[3px_3px_0_0_var(--ink)] hover:bg-ink hover:text-paper"
      >
        <LayoutList className="h-4 w-4" /> Хэсгүүдийн дараалал
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-none border-ink">
          <DialogHeader>
            <DialogTitle>Нүүр хуудасны хэсгүүд</DialogTitle>
            <DialogDescription>Дарааллыг сумаар солих, нүдний тэмдгээр нуух. Зочид ч мөн ийм дарааллаар харна.</DialogDescription>
          </DialogHeader>
          <ol className="divide-y divide-ink/10 border border-ink/15">
            {draft.map((id, i) => {
              const hiddenNow = off.includes(id);
              return (
                <li key={id} className="flex items-center gap-2 px-3 py-2">
                  <span className="w-5 text-[11px] tabular-nums text-ink/40">{i + 1}</span>
                  <span className={cn('flex-1 text-sm', hiddenNow && 'text-ink/40 line-through')}>{LABEL[id]}</span>
                  <button type="button" onClick={() => setOff(hiddenNow ? off.filter(x => x !== id) : [...off, id])} className="p-1.5 text-ink/60 hover:text-ink" aria-label={hiddenNow ? `${LABEL[id]} харуулах` : `${LABEL[id]} нуух`} aria-pressed={hiddenNow}>
                    {hiddenNow ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button type="button" disabled={i === 0} onClick={() => setDraft(moveSection(draft, id, -1))} className="p-1.5 text-ink/60 hover:text-ink disabled:opacity-25" aria-label={`${LABEL[id]} дээш`}><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" disabled={i === draft.length - 1} onClick={() => setDraft(moveSection(draft, id, 1))} className="p-1.5 text-ink/60 hover:text-ink disabled:opacity-25" aria-label={`${LABEL[id]} доош`}><ArrowDown className="h-4 w-4" /></button>
                </li>
              );
            })}
          </ol>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={ghostButton}>Болих</button>
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                try {
                  await onSave(draft, off);
                  setOpen(false);
                } finally {
                  setSaving(false);
                }
              }}
              className={primaryButton}
            >
              Хадгалах
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
