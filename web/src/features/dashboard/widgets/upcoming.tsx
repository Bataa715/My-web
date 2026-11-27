'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { CalendarClock } from 'lucide-react';
import { dayKey } from '@/features/study/dates';
import { addDays, occurrences, toEvent } from '@/features/planning/calendar-model';
import { isOverdue, toGoal } from '@/features/planning/goals-model';
import { cn } from '@/lib/utils';
import { WidgetCard, WidgetEmpty, WidgetSkeleton } from '../WidgetCard';
import { useUserCollection } from '../data';

/** Next 7 days: calendar events (with repeats), task due dates, goal deadlines — and anything overdue. */
export function UpcomingWidget() {
  const events = useUserCollection('events', true);
  const todos = useUserCollection('todos', true);
  const goals = useUserCollection('goals', true);
  const today = dayKey();
  const end = addDays(today, 6);
  const loading = events.loading || todos.loading || goals.loading;

  const rows = useMemo(() => {
    const out: { key: string; day: string; time: string; title: string; kind: string; late?: boolean }[] = [];
    for (const d of events.docs) {
      const ev = toEvent(d.id, d.data);
      for (const day of occurrences(ev, today, end)) out.push({ key: `${d.id}:${day}`, day, time: ev.start, title: ev.title, kind: 'Үйл явдал' });
    }
    for (const t of todos.docs) {
      const due = String(t.data.dueDate ?? '');
      if (!due || t.data.completed || due > end) continue;
      out.push({ key: `t${t.id}`, day: due, time: '', title: String(t.data.task ?? ''), kind: 'Даалгавар', late: due < today });
    }
    for (const g of goals.docs.map(x => toGoal(x.id, x.data))) {
      if (!g.deadline || g.status === 'done' || g.deadline > end) continue;
      out.push({ key: `g${g.id}`, day: g.deadline, time: '', title: g.title, kind: 'Зорилго', late: isOverdue(g, today) });
    }
    return out.sort((a, b) => a.day.localeCompare(b.day) || a.time.localeCompare(b.time)).slice(0, 8);
  }, [events.docs, todos.docs, goals.docs, today, end]);

  const label = (d: string) => (d < today ? 'Хоцорсон' : d === today ? 'Өнөөдөр' : d === addDays(today, 1) ? 'Маргааш' : d.slice(5));

  return (
    <WidgetCard title="Ойрын 7 хоног" icon={CalendarClock} href="/tools/calendar">
      {loading ? (
        <WidgetSkeleton />
      ) : rows.length === 0 ? (
        <WidgetEmpty text="Ойрын өдрүүдэд төлөвлөсөн зүйл алга." href="/tools/calendar" cta="Календарь нээх" />
      ) : (
        <ul className="space-y-1.5">
          {rows.map(r => (
            <li key={r.key} className="flex items-center gap-2 text-sm">
              <span className={cn('w-16 shrink-0 text-[11px] tabular-nums', r.late ? 'text-[#c41212]' : 'text-[#111]/50')}>{label(r.day)}</span>
              {r.time && <span className="shrink-0 text-[11px] tabular-nums text-[#111]/50">{r.time}</span>}
              <span className="min-w-0 flex-1 truncate">{r.title}</span>
              <span className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-[#111]/40">{r.kind}</span>
            </li>
          ))}
        </ul>
      )}
      <Link href="/tools/goals" className="mt-auto pt-3 text-xs text-[#c41212] hover:underline">Зорилгууд →</Link>
    </WidgetCard>
  );
}
