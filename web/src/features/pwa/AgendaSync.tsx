'use client';

import { useEffect, useMemo, useState } from 'react';
import { getSessionToken } from '@/supabase/client';
import { useUserCollection } from '@/features/dashboard/data';
import { useSyncedState } from '@/hooks/use-synced-state';
import { HABITS_KEY, INITIAL_HABITS, isScheduled, type HabitState } from '@/features/habits/model';
import { toGoal } from '@/features/planning/goals-model';
import { addDays, occurrences, toEvent, toKey } from '@/features/planning/calendar-model';
import { nextRenewal, type Cycle } from '@/features/extras/model';
import { buildAgenda } from '@/lib/agenda';

export const SENT_KEY = 'agenda-sent';
/** Window event fired when reminders are turned on or off in this tab. */
export const PUSH_CHANGED = 'myword:push-changed';

/**
 * Keeps the reminder server up to date with upcoming due dates so morning and
 * evening notifications can mention them. Mounted for signed-in users; does
 * nothing unless this browser has push reminders turned on.
 */
export default function AgendaSync() {
  const [pushOn, setPushOn] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('Notification' in window)) return;
    let alive = true;
    const check = () =>
      navigator.serviceWorker
        .getRegistration()
        .then(reg => reg?.pushManager.getSubscription())
        .then(sub => alive && setPushOn(!!sub && Notification.permission === 'granted'))
        .catch(() => {});
    void check();
    window.addEventListener(PUSH_CHANGED, check);
    return () => {
      alive = false;
      window.removeEventListener(PUSH_CHANGED, check);
    };
  }, []);
  return pushOn ? <AgendaWriter /> : null;
}

function AgendaWriter() {
  const todos = useUserCollection('todos', true);
  const goals = useUserCollection('goals', true);
  const events = useUserCollection('events', true);
  const subs = useUserCollection('subscriptions', true);
  const [habits, , habitsLoaded] = useSyncedState<HabitState>(HABITS_KEY, INITIAL_HABITS);
  const loading = todos.loading || goals.loading || events.loading || subs.loading || !habitsLoaded;

  const agenda = useMemo(() => {
    const today = toKey(new Date());
    const doneToday = habits.done[today] ?? [];
    return buildAgenda({
      today,
      todos: todos.docs.map(d => ({ task: String(d.data.task ?? ''), completed: !!d.data.completed, dueDate: (d.data.dueDate as string) || null })),
      goals: goals.docs.map(d => toGoal(d.id, d.data)),
      events: events.docs.flatMap(d => {
        const ev = toEvent(d.id, d.data);
        return occurrences(ev, today, addDays(today, 1)).map(date => ({ title: ev.title, date, start: ev.start }));
      }),
      subscriptions: subs.docs.map(d => ({
        name: String(d.data.name ?? ''),
        active: d.data.active !== false,
        next: nextRenewal(String(d.data.startDate ?? ''), (d.data.cycle === 'yearly' ? 'yearly' : 'monthly') as Cycle, today),
      })),
      habits: habits.habits.map(h => ({ name: h.name, emoji: h.emoji, scheduledToday: isScheduled(h, today), doneToday: doneToday.includes(h.id) })),
    });
  }, [todos.docs, goals.docs, events.docs, subs.docs, habits]);

  useEffect(() => {
    if (loading) return;
    const body = JSON.stringify(agenda);
    try {
      if (localStorage.getItem(SENT_KEY) === body) return;
    } catch {
      /* storage blocked: just send */
    }
    const t = setTimeout(() => {
      fetch('/api/push/agenda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' },
        body,
      })
        .then(r => {
          if (r.ok) {
            try {
              localStorage.setItem(SENT_KEY, body);
            } catch {
              /* ignore */
            }
          }
        })
        .catch(() => {});
    }, 4000);
    return () => clearTimeout(t);
  }, [agenda, loading]);

  return null;
}
