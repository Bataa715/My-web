'use client';

import { useMemo } from 'react';
import { ListChecks, Target } from 'lucide-react';
import { useSyncedState } from '@/hooks/use-synced-state';
import { useActivity } from '@/features/progress/ActivityProvider';
import { useUserCollection } from '@/features/dashboard/data';
import { dayKey, lastDays } from '@/features/study/dates';
import { fieldClass } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';

const WEEKDAY = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];

/** Daily focus goal, the task being worked on, and the last 7 days of sessions. */
export default function FocusPanel({ task, onTask }: { task: string; onTask: (t: string) => void }) {
  const { events } = useActivity();
  const todos = useUserCollection('todos', true);
  const [goal, setGoal] = useSyncedState<number>('focus-goal', 4);
  const today = dayKey();

  const week = useMemo(() => {
    const sessions = events.filter(e => e.type === 'focus.session');
    return lastDays(7).map(d => {
      const list = sessions.filter(e => e.day === d);
      return { day: d, count: list.length, minutes: list.reduce((s, e) => s + (e.amount ?? 25), 0) };
    });
  }, [events]);
  const todayCount = week.find(w => w.day === today)?.count ?? 0;
  const max = Math.max(goal, ...week.map(w => w.count), 1);
  const open = todos.docs.filter(d => !d.data.completed).map(d => String(d.data.task ?? '')).filter(Boolean);

  return (
    <section className="mt-8 grid gap-4 sm:grid-cols-2">
      <div className="border border-ink/20 bg-surface/70 p-4">
        <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/55"><ListChecks className="h-3.5 w-3.5" /> Одоо юун дээр ажиллаж байна</p>
        <select value={task} onChange={e => onTask(e.target.value)} className={fieldClass} aria-label="Холбох даалгавар">
          <option value="">— Даалгавар сонгоогүй —</option>
          {open.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <p className="mt-2 text-xs text-ink/50">Дуусгасан pomodoro бүр энэ даалгавартай хамт бүртгэгдэнэ.</p>
      </div>

      <div className="border border-ink/20 bg-surface/70 p-4">
        <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/55">
          <Target className="h-3.5 w-3.5" /> Өдрийн зорилт
          <input type="number" min={1} max={16} value={goal} onChange={e => setGoal(Math.max(1, Math.min(16, Number(e.target.value) || 1)))} className="ml-auto w-14 border border-ink/20 bg-surface px-2 py-0.5 text-xs" aria-label="Өдрийн pomodoro зорилт" />
        </div>
        <p className="text-2xl tabular-nums">{todayCount} / {goal}</p>
        <div className="mt-3 flex h-20 items-end gap-1.5" role="img" aria-label={`Сүүлийн 7 хоног: ${week.map(w => w.count).join(', ')}`}>
          {week.map(w => (
            <div key={w.day} className="flex flex-1 flex-col items-center gap-1">
              <div className={cn('w-full', w.count >= goal ? 'bg-brand' : 'bg-ink/25')} style={{ height: `${(w.count / max) * 56 + 2}px` }} title={`${w.day}: ${w.count} (${w.minutes} мин)`} />
              <span className={cn('text-[10px]', w.day === today ? 'text-brand' : 'text-ink/45')}>{WEEKDAY[new Date(`${w.day}T12:00:00`).getDay()]}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
