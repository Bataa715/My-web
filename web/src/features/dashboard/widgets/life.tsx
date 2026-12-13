'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Dumbbell, Timer } from 'lucide-react';
import { useSyncedState } from '@/hooks/use-synced-state';
import { dayKey } from '@/features/study/dates';

import { Stat, WidgetCard, WidgetEmpty, WidgetSkeleton } from '../WidgetCard';
import { toMillis, useUserCollection } from '../data';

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
          <Link href="/tools/pomodoro" className="self-start bg-brand px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-brand-strong">
            Төвлөрөл эхлэх
          </Link>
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
