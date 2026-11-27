'use client';

import { useState } from 'react';
import { Pencil, Target } from 'lucide-react';
import { useSyncedState } from '@/hooks/use-synced-state';
import { fieldClass, ghostButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { budgetStatus, type Tx } from './budget';

const fmt = (n: number) => `${Math.round(n).toLocaleString('mn-MN')}₮`;

/** Monthly budget per expense category, saved to the account. */
export default function BudgetPanel({ txs, month, categories }: { txs: Tx[]; month: string; categories: string[] }) {
  const [budgets, setBudgets] = useSyncedState<Record<string, number>>('finance-budgets', {});
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const rows = budgetStatus(txs, budgets, month);

  const open = () => {
    setDraft(Object.fromEntries(categories.map(c => [c, budgets[c] ? String(budgets[c]) : ''])));
    setEditing(true);
  };

  return (
    <section className="border border-ink bg-surface/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Target className="h-4 w-4 text-brand" aria-hidden />
        <h2 className="flex-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">Сарын төсөв</h2>
        {!editing && <button type="button" onClick={open} className={ghostButton}><Pencil className="h-3.5 w-3.5" /> Тохируулах</button>}
      </div>

      {editing ? (
        <form
          onSubmit={e => {
            e.preventDefault();
            const next: Record<string, number> = {};
            for (const [c, v] of Object.entries(draft)) if (Number(v) > 0) next[c] = Number(v);
            setBudgets(next);
            setEditing(false);
          }}
          className="grid gap-2 sm:grid-cols-2"
        >
          {categories.map(c => (
            <label key={c} className="flex items-center gap-2 text-sm">
              <span className="w-40 shrink-0 truncate">{c}</span>
              <input type="number" min={0} step={1000} value={draft[c] ?? ''} onChange={e => setDraft(d => ({ ...d, [c]: e.target.value }))} placeholder="—" aria-label={`${c} төсөв`} className={cn(fieldClass, 'py-1.5')} />
            </label>
          ))}
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className={primaryButton}>Хадгалах</button>
            <button type="button" onClick={() => setEditing(false)} className={ghostButton}>Болих</button>
          </div>
        </form>
      ) : rows.length === 0 ? (
        <p className="text-sm text-ink/55">Ангилал бүрт сарын дээд хэмжээ тогтоовол зарцуулалт энд харагдана.</p>
      ) : (
        <ul className="space-y-2.5">
          {rows.map(r => (
            <li key={r.category}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate">{r.category}</span>
                <span className={cn('shrink-0 text-xs tabular-nums', r.over ? 'text-brand' : 'text-ink/60')}>
                  {fmt(r.spent)} / {fmt(r.budget)}{r.over && ` · ${fmt(r.spent - r.budget)} хэтэрсэн`}
                </span>
              </div>
              <div className="mt-1 h-1.5 bg-ink/10" role="progressbar" aria-label={r.category} aria-valuenow={Math.round(r.ratio * 100)} aria-valuemin={0} aria-valuemax={100}>
                <div className={cn('h-full', r.over ? 'bg-brand' : r.ratio > 0.8 ? 'bg-[#b45309]' : 'bg-[#15803d]')} style={{ width: `${Math.min(1, r.ratio) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
