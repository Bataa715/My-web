'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, CheckCircle2, Flag, Loader2, Pause, Play, Plus, Target, Trash2, X } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useCollection } from '@/hooks/use-collection';
import { recordActivity } from '@/features/progress/recorder';
import { dayKey } from '@/features/study/dates';
import { Chip, ConfirmDelete, EmptyState, fieldClass, ghostButton, iconButton, primaryButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import {
  GOAL_TEMPLATES,
  LIFE_AREAS,
  daysLeft,
  goalProgress,
  goalStats,
  isOverdue,
  sortGoals,
  toGoal,
  type Goal,
  type GoalStatus,
  type Priority,
} from './goals-model';

const PRIORITY_LABEL: Record<Priority, string> = { high: 'Өндөр', medium: 'Дунд', low: 'Бага' };
const uid = () => Math.random().toString(36).slice(2, 10);

export default function GoalsApp() {
  const { items, loading, add, update, remove } = useCollection<Goal>('goals', toGoal);
  const today = dayKey();
  const [filter, setFilter] = useState<GoalStatus | 'all'>('active');
  const [area, setArea] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirm, setConfirm] = useState<Goal | null>(null);

  const stats = useMemo(() => goalStats(items, today), [items, today]);
  const shown = useMemo(
    () => sortGoals(items.filter(g => (filter === 'all' || g.status === filter) && (!area || g.area === area)), today),
    [items, filter, area, today]
  );
  const opened = items.find(g => g.id === openId) ?? null;

  const createGoal = async (data: { title: string; area: string; deadline: string; priority: Priority; milestones: string[]; notes?: string }) => {
    const id = await add({
      title: data.title,
      area: data.area,
      deadline: data.deadline,
      priority: data.priority,
      notes: data.notes ?? '',
      status: 'active',
      milestones: data.milestones.map(t => ({ id: uid(), title: t, done: false, doneAt: 0 })),
      completedAt: 0,
    });
    if (id) {
      setCreating(false);
      setOpenId(id);
      setFilter('active');
    }
  };

  const setStatus = (g: Goal, status: GoalStatus) => {
    update(g.id, { status, completedAt: status === 'done' ? Date.now() : 0 }, true);
    if (status === 'done') recordActivity('goal.done', g.id, { label: `Зорилго биелсэн: ${g.title}` });
  };

  const toggleMilestone = (g: Goal, msId: string) => {
    const milestones = g.milestones.map(m => (m.id === msId ? { ...m, done: !m.done, doneAt: m.done ? 0 : Date.now() } : m));
    const ms = milestones.find(m => m.id === msId)!;
    if (ms.done) recordActivity('goal.milestone', `${g.id}:${msId}`, { label: `${g.title}: ${ms.title}` });
    update(g.id, { milestones }, true);
  };

  return (
    <ToolPageShell
      title="Зорилго"
      description="Амьдралын чиглэл → зорилго → алхам. Алхам бүрээ биелүүлэхэд явц автоматаар тооцогдоно."
      breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Зорилго' }]}
      className="max-w-6xl"
    >
      <div className="grid grid-cols-2 border border-[#111] bg-white/70 sm:grid-cols-4">
        {[
          { k: 'Идэвхтэй', v: stats.active },
          { k: 'Биелсэн', v: stats.done },
          { k: 'Хугацаа хэтэрсэн', v: stats.overdue, red: stats.overdue > 0 },
          { k: 'Дундаж явц', v: `${Math.round(stats.avgProgress * 100)}%` },
        ].map(s => (
          <div key={s.k} className="border-[#111]/10 p-4 [&:not(:last-child)]:border-r">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/50">{s.k}</p>
            <p className={cn('mt-1 text-2xl tabular-nums', s.red && 'text-[#c41212]')}>{s.v}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {(['active', 'paused', 'done', 'all'] as const).map(f => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {{ active: 'Идэвхтэй', paused: 'Түр зогссон', done: 'Биелсэн', all: 'Бүгд' }[f]}
          </Chip>
        ))}
        <span className="mx-1 h-4 w-px bg-[#111]/15" />
        {LIFE_AREAS.map(a => <Chip key={a} active={area === a} onClick={() => setArea(area === a ? null : a)}>{a}</Chip>)}
        <button type="button" onClick={() => setCreating(true)} className={cn(primaryButton, 'ml-auto')}><Plus className="h-4 w-4" /> Зорилго</button>
      </div>

      {creating && <GoalForm onCancel={() => setCreating(false)} onSave={createGoal} />}

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-[#c41212]" aria-label="Ачаалж байна" /></div>
          ) : shown.length === 0 ? (
            <div className="border border-dashed border-[#111]/30 bg-white/50">
              <EmptyState icon={Target} text={items.length ? 'Энэ шүүлтүүрт зорилго алга.' : 'Зорилгоо тодорхойлж эхлээрэй. Доорх загвараас сонгож болно.'} />
              {items.length === 0 && (
                <ul className="grid gap-2 px-4 pb-5 sm:grid-cols-2">
                  {GOAL_TEMPLATES.map(t => (
                    <li key={t.title}>
                      <button
                        type="button"
                        onClick={() => createGoal({ title: t.title, area: t.area, deadline: '', priority: 'medium', milestones: t.milestones, notes: t.href ? `Холбогдох хэрэгсэл: ${t.href}` : '' })}
                        className="flex w-full items-center gap-2 border border-[#111]/20 bg-white px-3 py-2 text-left text-sm hover:border-[#c41212]"
                      >
                        <Plus className="h-3.5 w-3.5 shrink-0 text-[#c41212]" />
                        <span className="truncate">{t.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <ul className="space-y-2">
              {shown.map(g => {
                const p = goalProgress(g);
                const left = daysLeft(g.deadline, today);
                const overdue = isOverdue(g, today);
                return (
                  <li key={g.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(g.id)}
                      aria-current={g.id === openId}
                      className={cn('block w-full border bg-white/70 p-4 text-left transition-colors', g.id === openId ? 'border-[#c41212]' : 'border-[#111]/15 hover:border-[#111]/40')}
                    >
                      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#111]/50">
                        <span className="text-[#c41212]">{g.area}</span>
                        {g.priority === 'high' && <Flag className="h-3 w-3 text-[#c41212]" aria-label="Өндөр ач холбогдол" />}
                        {g.status === 'paused' && <span>· түр зогссон</span>}
                        <span className={cn('ml-auto normal-case tracking-normal', overdue && 'text-[#c41212]')}>
                          {g.status === 'done' ? '✓ биелсэн' : left === null ? '' : overdue ? `${-left} хоног хэтэрсэн` : `${left} хоног үлдсэн`}
                        </span>
                      </div>
                      <p className={cn('mt-1 text-base', g.status === 'done' && 'text-[#111]/50 line-through')}>{g.title}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 bg-[#111]/10"><div className="h-full bg-[#c41212]" style={{ width: `${p * 100}%` }} /></div>
                        <span className="text-[11px] tabular-nums text-[#111]/55">{Math.round(p * 100)}%</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          {opened ? (
            <GoalDetail
              key={opened.id}
              goal={opened}
              today={today}
              onChange={(patch, now) => update(opened.id, patch, now)}
              onToggleMilestone={id => toggleMilestone(opened, id)}
              onStatus={s => setStatus(opened, s)}
              onDelete={() => setConfirm(opened)}
              onClose={() => setOpenId(null)}
            />
          ) : (
            <p className="hidden border border-dashed border-[#111]/25 p-10 text-center text-sm text-[#111]/50 lg:block">Зорилго сонгоод алхмуудаа удирдана уу.</p>
          )}
        </div>
      </div>

      <ConfirmDelete
        open={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title="Зорилгыг устгах уу?"
        description={confirm?.title ?? ''}
        onConfirm={() => {
          if (!confirm) return;
          if (confirm.id === openId) setOpenId(null);
          void remove(confirm.id);
        }}
      />
    </ToolPageShell>
  );
}

function GoalForm({ onCancel, onSave }: { onCancel: () => void; onSave: (d: { title: string; area: string; deadline: string; priority: Priority; milestones: string[] }) => void }) {
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<string>(LIFE_AREAS[0]);
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [milestones, setMilestones] = useState('');
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        if (!title.trim()) return;
        onSave({ title: title.trim(), area, deadline, priority, milestones: milestones.split('\n').map(s => s.trim()).filter(Boolean) });
      }}
      className="mt-4 grid gap-3 border border-[#111] bg-white/80 p-4 sm:grid-cols-3"
    >
      <input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="Зорилго (жишээ нь: JLPT N4 өгөх)" aria-label="Зорилгын нэр" className={cn(fieldClass, 'sm:col-span-3')} required />
      <select value={area} onChange={e => setArea(e.target.value)} aria-label="Чиглэл" className={fieldClass}>{LIFE_AREAS.map(a => <option key={a}>{a}</option>)}</select>
      <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} aria-label="Дуусах хугацаа" className={fieldClass} />
      <select value={priority} onChange={e => setPriority(e.target.value as Priority)} aria-label="Ач холбогдол" className={fieldClass}>
        {(['high', 'medium', 'low'] as const).map(p => <option key={p} value={p}>{PRIORITY_LABEL[p]} ач холбогдол</option>)}
      </select>
      <textarea value={milestones} onChange={e => setMilestones(e.target.value)} rows={3} placeholder={'Алхмууд — мөр бүрт нэг (заавал биш)'} aria-label="Алхмууд" className={cn(fieldClass, 'sm:col-span-3')} />
      <div className="flex gap-2 sm:col-span-3">
        <button type="submit" className={primaryButton}>Үүсгэх</button>
        <button type="button" onClick={onCancel} className={ghostButton}>Болих</button>
      </div>
    </form>
  );
}

function GoalDetail({
  goal,
  today,
  onChange,
  onToggleMilestone,
  onStatus,
  onDelete,
  onClose,
}: {
  goal: Goal;
  today: string;
  onChange: (patch: Partial<Goal>, immediate?: boolean) => void;
  onToggleMilestone: (id: string) => void;
  onStatus: (s: GoalStatus) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState('');
  const p = goalProgress(goal);
  const link = goal.notes.match(/\/tools\/[a-z-]+/)?.[0];

  return (
    <section className="border border-[#111] bg-white/80 p-5">
      <div className="flex items-start gap-2">
        <input value={goal.title} onChange={e => onChange({ title: e.target.value })} aria-label="Зорилгын нэр" className="min-w-0 flex-1 bg-transparent text-xl outline-none" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }} />
        <button type="button" onClick={onDelete} className={cn(iconButton, 'hover:text-[#c41212]')} aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
        <button type="button" onClick={onClose} className={iconButton} aria-label="Хаах"><X className="h-4 w-4" /></button>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <select value={goal.area} onChange={e => onChange({ area: e.target.value }, true)} aria-label="Чиглэл" className={fieldClass}>{LIFE_AREAS.map(a => <option key={a}>{a}</option>)}</select>
        <input type="date" value={goal.deadline} onChange={e => onChange({ deadline: e.target.value }, true)} aria-label="Дуусах хугацаа" className={cn(fieldClass, isOverdue(goal, today) && 'border-[#c41212] text-[#c41212]')} />
        <select value={goal.priority} onChange={e => onChange({ priority: e.target.value as Priority }, true)} aria-label="Ач холбогдол" className={fieldClass}>
          {(['high', 'medium', 'low'] as const).map(x => <option key={x} value={x}>{PRIORITY_LABEL[x]}</option>)}
        </select>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <div className="h-2 flex-1 bg-[#111]/10"><div className="h-full bg-[#c41212] transition-[width]" style={{ width: `${p * 100}%` }} /></div>
        <span className="text-sm tabular-nums">{Math.round(p * 100)}%</span>
      </div>

      <h3 className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/55">Алхмууд</h3>
      <ul className="mt-2 space-y-1">
        {goal.milestones.map(m => (
          <li key={m.id} className="group flex items-center gap-2">
            <button type="button" onClick={() => onToggleMilestone(m.id)} aria-pressed={m.done} aria-label={m.title} className={cn('flex h-5 w-5 shrink-0 items-center justify-center border', m.done ? 'border-[#c41212] bg-[#c41212] text-white' : 'border-[#111]/40')}>
              {m.done && <Check className="h-3 w-3" />}
            </button>
            <span className={cn('flex-1 text-sm', m.done && 'text-[#111]/45 line-through')}>{m.title}</span>
            <button type="button" onClick={() => onChange({ milestones: goal.milestones.filter(x => x.id !== m.id) }, true)} className="text-[#111]/30 opacity-0 hover:text-[#c41212] group-hover:opacity-100 focus:opacity-100" aria-label={`${m.title} хасах`}><X className="h-3.5 w-3.5" /></button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={e => {
          e.preventDefault();
          if (!draft.trim()) return;
          onChange({ milestones: [...goal.milestones, { id: uid(), title: draft.trim(), done: false, doneAt: 0 }] }, true);
          setDraft('');
        }}
        className="mt-2 flex gap-2"
      >
        <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Шинэ алхам…" aria-label="Шинэ алхам" className={cn(fieldClass, 'py-1.5')} />
        <button type="submit" disabled={!draft.trim()} className={ghostButton}><Plus className="h-3.5 w-3.5" /></button>
      </form>

      <label className="mt-5 block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/55">Тэмдэглэл</span>
        <textarea value={goal.notes} onChange={e => onChange({ notes: e.target.value })} rows={3} className={cn(fieldClass, 'mt-1.5 resize-y')} placeholder="Яагаад энэ зорилго чухал вэ, хэрхэн хэмжих вэ…" />
      </label>
      {link && (
        <Link href={link} className="mt-2 inline-flex items-center gap-1 text-xs text-[#c41212] hover:underline">
          Холбогдох хэрэгсэл нээх <ArrowUpRight className="h-3 w-3" />
        </Link>
      )}

      <div className="mt-5 flex flex-wrap gap-2 border-t border-[#111]/10 pt-4">
        {goal.status !== 'done' ? (
          <>
            <button type="button" onClick={() => onStatus('done')} className={primaryButton}><CheckCircle2 className="h-4 w-4" /> Биелсэн</button>
            {goal.status === 'active' ? (
              <button type="button" onClick={() => onStatus('paused')} className={ghostButton}><Pause className="h-3.5 w-3.5" /> Түр зогсоох</button>
            ) : (
              <button type="button" onClick={() => onStatus('active')} className={ghostButton}><Play className="h-3.5 w-3.5" /> Үргэлжлүүлэх</button>
            )}
          </>
        ) : (
          <button type="button" onClick={() => onStatus('active')} className={ghostButton}>Дахин нээх</button>
        )}
        {goal.completedAt > 0 && <span className="self-center text-xs text-[#111]/50">Биелсэн: {new Date(goal.completedAt).toLocaleDateString('mn-MN')}</span>}
      </div>
    </section>
  );
}
