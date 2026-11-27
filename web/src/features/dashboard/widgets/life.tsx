'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { CalendarCheck, Check, Dumbbell, Feather, ListChecks, Timer, Wallet } from 'lucide-react';
import { useSupabase } from '@/supabase';
import { doc, updateDoc } from '@/supabase/db';
import { useSyncedState } from '@/hooks/use-synced-state';
import { dayKey } from '@/features/study/dates';
import { HABITS_KEY, INITIAL_HABITS, toggleHabit, type HabitState } from '@/features/habits/model';
import { cn } from '@/lib/utils';
import { recordActivity } from '@/features/progress/recorder';

import { Meter, Stat, WidgetCard, WidgetEmpty, WidgetSkeleton } from '../WidgetCard';
import { formatMnt, monthKey, toMillis, useUserCollection } from '../data';

const PRIORITY_RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

/* ── Tasks ───────────────────────────────────────────── */

export function TasksWidget() {
  const { firestore, user } = useSupabase();
  const { docs, loading } = useUserCollection('todos', true);
  const today = dayKey();

  const { open, doneCount, overdue } = useMemo(() => {
    const all = docs.map(d => ({ id: d.id, task: String(d.data.task ?? ''), completed: Boolean(d.data.completed), priority: String(d.data.priority ?? 'medium'), due: d.data.dueDate ? String(d.data.dueDate) : '' }));
    const open = all
      .filter(t => !t.completed)
      .sort((a, b) => (a.due || '9999') .localeCompare(b.due || '9999') || (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1));
    return { open, doneCount: all.length - open.length, overdue: open.filter(t => t.due && t.due < today).length };
  }, [docs, today]);

  const complete = (id: string) => {
    if (!firestore || !user) return;
    void updateDoc(doc(firestore, `users/${user.uid}/todos`, id), { completed: true });
    recordActivity('task.done', id, { label: open.find(t => t.id === id)?.task });
  };

  return (
    <WidgetCard title="Даалгаврууд" icon={ListChecks} href="/tools/todo">
      {loading ? (
        <WidgetSkeleton />
      ) : open.length === 0 ? (
        <WidgetEmpty text={doneCount ? 'Бүх даалгавар дууссан. 🎉' : 'Одоогоор даалгавар алга.'} href="/tools/todo" cta="Даалгавар нэмэх" />
      ) : (
        <>
          <p className="mb-2 text-xs text-[#111]/55">
            {open.length} нээлттэй · {doneCount} дууссан{overdue > 0 && <span className="text-[#c41212]"> · {overdue} хоцорсон</span>}
          </p>
          <ul className="space-y-1">
            {open.slice(0, 5).map(t => (
              <li key={t.id} className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => complete(t.id)}
                  className="flex h-5 w-5 shrink-0 items-center justify-center border border-[#111]/40 hover:border-[#c41212] hover:text-[#c41212]"
                  aria-label={`Дуусгах: ${t.task}`}
                >
                  <Check className="h-3 w-3 opacity-0 hover:opacity-100" />
                </button>
                <span className="min-w-0 flex-1 truncate text-sm">{t.task}</span>
                {t.due && <span className={cn('shrink-0 text-[11px] tabular-nums', t.due < today ? 'text-[#c41212]' : 'text-[#111]/45')}>{t.due.slice(5)}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </WidgetCard>
  );
}

/* ── Habits ──────────────────────────────────────────── */

export function HabitsWidget() {
  const [state, setState, loaded] = useSyncedState<HabitState>(HABITS_KEY, INITIAL_HABITS);
  const today = dayKey();
  const done = state.done[today] ?? [];
  const count = state.habits.filter(h => done.includes(h.id)).length;

  return (
    <WidgetCard title="Өнөөдрийн зуршил" icon={CalendarCheck} href="/tools/habits">
      {state.habits.length === 0 ? (
        <WidgetEmpty text="Зуршил нэмээгүй байна." href="/tools/habits" cta="Зуршил нэмэх" />
      ) : (
        <>
          <div className="mb-3 flex items-center gap-3">
            <span className="text-sm tabular-nums">
              {count}/{state.habits.length}
            </span>
            <div className="flex-1">
              <Meter value={count / state.habits.length} label="Өнөөдрийн зуршил" />
            </div>
          </div>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {state.habits.map(h => {
              const on = done.includes(h.id);
              return (
                <li key={h.id}>
                  <button
                    type="button"
                    disabled={!loaded}
                    onClick={() => {
                      if (!on) recordActivity('habit.done', `${h.id}:${today}`, { label: h.name });
                      setState(prev => toggleHabit(prev, h.id, today));
                    }}
                    aria-pressed={on}
                    className={cn(
                      'flex w-full items-center gap-2 border px-2.5 py-2 text-left text-sm transition-colors disabled:opacity-50',
                      on ? 'border-[#c41212] bg-[#c41212] text-white' : 'border-[#111]/20 hover:border-[#111]/50'
                    )}
                  >
                    <span aria-hidden>{h.emoji}</span>
                    <span className="min-w-0 flex-1 truncate">{h.name}</span>
                    {on && <Check className="h-3.5 w-3.5" aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </WidgetCard>
  );
}

/* ── Focus (Pomodoro) ────────────────────────────────── */

export function FocusWidget() {
  const [stats, , loaded] = useSyncedState('pomodoro-stats', { date: '', completed: 0, minutes: 0 });
  const isToday = stats.date === new Date().toDateString() || stats.date === dayKey();
  const completed = isToday ? stats.completed : 0;
  const minutes = isToday ? stats.minutes : 0;

  return (
    <WidgetCard title="Төвлөрөл" icon={Timer} href="/tools/pomodoro">
      {!loaded && !stats.date ? (
        <WidgetSkeleton lines={2} />
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Өнөөдөр" value={`${minutes} мин`} />
            <Stat label="Pomodoro" value={completed} />
          </div>
          <Link href="/tools/pomodoro" className="self-start bg-[#c41212] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#a50f0f]">
            Төвлөрөл эхлэх
          </Link>
        </div>
      )}
    </WidgetCard>
  );
}

/* ── Finance ─────────────────────────────────────────── */

export function FinanceWidget() {
  const { docs, loading } = useUserCollection('finances');
  const month = monthKey();
  const { income, expense, count } = useMemo(() => {
    let income = 0;
    let expense = 0;
    let count = 0;
    for (const { data } of docs) {
      if (!String(data.date ?? '').startsWith(month)) continue;
      count++;
      const amount = Number(data.amount) || 0;
      if (data.type === 'income') income += amount;
      else expense += amount;
    }
    return { income, expense, count };
  }, [docs, month]);

  return (
    <WidgetCard title="Энэ сарын санхүү" icon={Wallet} href="/tools/finance">
      {loading ? (
        <WidgetSkeleton />
      ) : count === 0 ? (
        <WidgetEmpty text="Энэ сард гүйлгээ бүртгээгүй байна." href="/tools/finance" cta="Гүйлгээ нэмэх" />
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <Stat label="Орлого" value={formatMnt(income)} />
          <Stat label="Зарлага" value={formatMnt(expense)} />
          <Stat label="Үлдэгдэл" value={formatMnt(income - expense)} accent={income - expense < 0} />
          <Stat label="Гүйлгээ" value={count} />
        </div>
      )}
    </WidgetCard>
  );
}

/* ── Fitness ─────────────────────────────────────────── */

export function FitnessWidget() {
  const stats = useUserCollection('bodyStats');
  const logs = useUserCollection('workoutLogs');
  const loading = stats.loading || logs.loading;

  const { weight, weightAt, workouts, minutes } = useMemo(() => {
    const latest = [...stats.docs].sort((a, b) => toMillis(b.data.date) - toMillis(a.data.date))[0];
    const weekAgo = Date.now() - 7 * 86_400_000;
    const week = logs.docs.filter(l => toMillis(l.data.date) >= weekAgo);
    return {
      weight: latest ? Number(latest.data.weight) : null,
      weightAt: latest ? toMillis(latest.data.date) : 0,
      workouts: week.length,
      minutes: week.reduce((s, l) => s + (Number(l.data.duration) || 0), 0),
    };
  }, [stats.docs, logs.docs]);

  return (
    <WidgetCard title="Фитнесс" icon={Dumbbell} href="/tools/fitness">
      {loading ? (
        <WidgetSkeleton />
      ) : weight === null && workouts === 0 ? (
        <WidgetEmpty text="Дасгал, жингээ бүртгэж эхлээрэй." href="/tools/fitness" cta="Бүртгэх" />
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <Stat
            label="Сүүлийн жин"
            value={weight !== null ? `${weight} кг` : '—'}
            sub={weightAt ? new Date(weightAt).toLocaleDateString('mn-MN') : undefined}
          />
          <Stat label="7 хоногт" value={`${workouts} дасгал`} sub={minutes ? `${minutes} минут` : undefined} />
        </div>
      )}
    </WidgetCard>
  );
}

/* ── Poems ───────────────────────────────────────────── */

export function PoemsWidget() {
  const { docs, loading } = useUserCollection('poems');
  const recent = useMemo(
    () =>
      [...docs]
        .filter(d => String(d.data.title ?? '').trim() || String(d.data.body ?? '').trim())
        .sort((a, b) => toMillis(b.data.updatedAt) - toMillis(a.data.updatedAt))
        .slice(0, 3),
    [docs]
  );

  return (
    <WidgetCard title="Шүлгийн дэвтэр" icon={Feather} href="/tools/poems">
      {loading ? (
        <WidgetSkeleton />
      ) : recent.length === 0 ? (
        <WidgetEmpty text="Анхны шүлгээ бичээрэй." href="/tools/poems" cta="Бичих" />
      ) : (
        <ul className="space-y-3">
          {recent.map(p => {
            const body = String(p.data.body ?? '');
            return (
              <li key={p.id}>
                <Link href="/tools/poems" className="block hover:text-[#c41212]">
                  <p className="truncate text-base" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
                    {String(p.data.title ?? '').trim() || 'Гарчиггүй'}
                  </p>
                  <p className="truncate text-xs text-[#111]/50">{body.split('\n').find(l => l.trim()) ?? ''}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </WidgetCard>
  );
}
