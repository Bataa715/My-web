'use client';

import { useMemo, useState } from 'react';
import { BellRing, CreditCard, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { num, str, useCollection, type Stored } from '@/hooks/use-collection';
import { formatMnt } from '@/features/dashboard/data';
import { dayKey } from '@/features/study/dates';
import { ConfirmDelete, EmptyState, fieldClass, ghostButton, iconButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { daysUntil, monthlyCost, nextRenewal, type Cycle } from './model';

interface Subscription extends Stored {
  name: string;
  amount: number;
  cycle: Cycle;
  /** first billing date */
  startDate: string;
  category: string;
  active: boolean;
}

const toSub = (id: string, d: Record<string, unknown>): Subscription => ({
  id,
  name: str(d.name),
  amount: num(d.amount),
  cycle: d.cycle === 'yearly' ? 'yearly' : 'monthly',
  startDate: str(d.startDate),
  category: str(d.category) || 'Бусад',
  active: d.active !== false,
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

const CATEGORIES = ['Кино/хөгжим', 'Програм', 'Сургалт', 'Утас/интернэт', 'Спорт', 'Бусад'];
const EMPTY = { name: '', amount: '', cycle: 'monthly' as Cycle, startDate: '', category: CATEGORIES[0] };

export default function SubscriptionsApp() {
  const { items, loading, add, update, remove } = useCollection<Subscription>('subscriptions', toSub);
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Subscription | null>(null);
  const today = dayKey();

  const rows = useMemo(
    () =>
      items
        .map(s => ({ ...s, next: s.active ? nextRenewal(s.startDate, s.cycle, today) : '' }))
        .sort((a, b) => Number(b.active) - Number(a.active) || (a.next || '9999').localeCompare(b.next || '9999')),
    [items, today]
  );
  const active = rows.filter(r => r.active);
  const perMonth = active.reduce((s, r) => s + monthlyCost(r.amount, r.cycle), 0);
  const soon = active.filter(r => r.next && daysUntil(r.next, today) <= 7);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const amount = Number(form.amount);
    if (!form.name.trim() || !(amount > 0) || !form.startDate) return;
    const data = { name: form.name.trim(), amount, cycle: form.cycle, startDate: form.startDate, category: form.category };
    if (editing) update(editing, data, true);
    else await add({ ...data, active: true });
    setForm(null);
    setEditing(null);
  };

  return (
    <ToolPageShell title="Subscription" description="Сар, жилийн төлбөрт үйлчилгээнүүд, дараагийн төлбөрийн өдөр, нийт зардал." breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Subscription' }]}>
      <div className="grid grid-cols-3 border border-ink bg-surface/70">
        {[
          ['Сард', formatMnt(perMonth)],
          ['Жилд', formatMnt(perMonth * 12)],
          ['Идэвхтэй', active.length],
        ].map(([k, v]) => (
          <div key={k} className="border-ink/10 p-4 [&:not(:last-child)]:border-r">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/50">{k}</p>
            <p className="mt-1 text-xl tabular-nums sm:text-2xl">{v}</p>
          </div>
        ))}
      </div>

      {soon.length > 0 && (
        <p className="mt-4 flex items-start gap-2 border border-brand/40 bg-brand/5 px-3 py-2 text-sm">
          <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          7 хоногт төлөгдөх: {soon.map(s => `${s.name} (${s.next.slice(5)}, ${formatMnt(s.amount)})`).join(', ')}
        </p>
      )}

      <div className="mt-5 flex">
        {!form && <button type="button" onClick={() => setForm(EMPTY)} className={cn(primaryButton, 'ml-auto')}><Plus className="h-4 w-4" /> Нэмэх</button>}
      </div>
      {form && (
        <form onSubmit={save} className="mt-3 grid gap-3 border border-ink bg-surface/80 p-4 sm:grid-cols-3">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Нэр (Netflix, Spotify…)" aria-label="Нэр" className={fieldClass} />
          <input value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} type="number" min={1} required placeholder="Дүн (₮)" aria-label="Дүн" className={fieldClass} />
          <select value={form.cycle} onChange={e => setForm({ ...form, cycle: e.target.value as Cycle })} aria-label="Давтамж" className={fieldClass}><option value="monthly">Сар бүр</option><option value="yearly">Жил бүр</option></select>
          <label className="text-xs text-ink/60 sm:col-span-1">Анх төлсөн өдөр<input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required className={cn(fieldClass, 'mt-1')} /></label>
          <label className="text-xs text-ink/60">Ангилал<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={cn(fieldClass, 'mt-1')}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
          <div className="flex items-end gap-2">
            <button type="submit" className={primaryButton}>Хадгалах</button>
            <button type="button" onClick={() => { setForm(null); setEditing(null); }} className={ghostButton}><X className="h-3.5 w-3.5" /></button>
          </div>
        </form>
      )}

      <div className="mt-4">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-brand" aria-label="Ачаалж байна" /></div>
        ) : rows.length === 0 ? (
          <EmptyState icon={CreditCard} text="Subscription бүртгээгүй байна." />
        ) : (
          <ul className="divide-y divide-ink/10 border border-ink/20 bg-surface/70">
            {rows.map(r => {
              const left = r.next ? daysUntil(r.next, today) : null;
              return (
                <li key={r.id} className={cn('flex flex-wrap items-center gap-3 p-4', !r.active && 'opacity-50')}>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="text-xs text-ink/55">{r.category} · {r.cycle === 'monthly' ? 'сар бүр' : 'жил бүр'}{r.cycle === 'yearly' && ` · сард ${formatMnt(monthlyCost(r.amount, r.cycle))}`}</p>
                  </div>
                  <p className="text-sm tabular-nums">{formatMnt(r.amount)}</p>
                  <p className={cn('w-28 text-right text-xs', left !== null && left <= 7 ? 'text-brand' : 'text-ink/55')}>
                    {r.active ? (left === 0 ? 'Өнөөдөр' : `${r.next} · ${left} хоног`) : 'Зогссон'}
                  </p>
                  <label className="flex items-center gap-1 text-xs text-ink/60"><input type="checkbox" checked={r.active} onChange={e => update(r.id, { active: e.target.checked }, true)} className="accent-[var(--brand)]" /> идэвхтэй</label>
                  <button type="button" onClick={() => { setEditing(r.id); setForm({ name: r.name, amount: String(r.amount), cycle: r.cycle, startDate: r.startDate, category: r.category }); }} className={iconButton} aria-label="Засах"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setConfirm(r)} className={cn(iconButton, 'hover:text-brand')} aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <p className="mt-3 text-xs text-ink/50">Төлбөрийн өдрийн сануулга энд болон хянах самбар дээр харагдана. Утсанд мэдэгдэл ирүүлэх нь тусдаа тохиргоо шаардана.</p>
      <ConfirmDelete open={!!confirm} onOpenChange={o => !o && setConfirm(null)} title="Устгах уу?" description={confirm?.name ?? ''} onConfirm={() => confirm && remove(confirm.id)} />
    </ToolPageShell>
  );
}
