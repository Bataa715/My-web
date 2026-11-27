import { describe, expect, it } from 'vitest';
import { areaShifts, change, habitConsistency, periodRange, previousAnchor, summarize } from './analytics';
import { buildEvent } from '@/features/progress/rules';

const at = (day: string) => new Date(`${day}T10:00:00`).getTime();

describe('periods', () => {
  it('splits each period into chart buckets', () => {
    const w = periodRange('week', '2026-11-27');
    expect([w.from, w.to]).toEqual(['2026-11-23', '2026-11-29']);
    expect(w.buckets).toHaveLength(7);
    const m = periodRange('month', '2026-02-10');
    expect([m.from, m.to, m.buckets.length]).toEqual(['2026-02-01', '2026-02-28', 28]);
    const y = periodRange('year', '2026-06-01');
    expect(y.buckets.map(b => b.label)).toHaveLength(12);
    expect(y.buckets[1]).toMatchObject({ from: '2026-02-01', to: '2026-02-28' });
  });

  it('finds the previous period', () => {
    expect(previousAnchor('week', '2026-11-27')).toBe('2026-11-20');
    expect(previousAnchor('month', '2026-01-15')).toBe('2025-12-01');
    expect(previousAnchor('year', '2026-06-01')).toBe('2025-01-01');
  });
});

describe('summaries', () => {
  const events = [
    buildEvent('task.done', 'a', { at: at('2026-11-23') }),
    buildEvent('task.done', 'b', { at: at('2026-11-24') }),
    buildEvent('focus.session', 'c', { at: at('2026-11-24'), amount: 25 }),
    buildEvent('mission.claim', 'd', { at: at('2026-11-24'), xp: 30 }),
    buildEvent('goal.done', 'e', { at: at('2026-11-20') }),
  ];

  it('adds up only the events in the range', () => {
    const s = summarize(events, periodRange('week', '2026-11-27'));
    expect(s.tasksDone).toBe(2);
    expect(s.focusMinutes).toBe(25);
    expect(s.goalsDone).toBe(0);
    expect(s.actions).toBe(3); // mission rewards are not actions
    expect(s.xp).toBe(10 + 10 + 15 + 30);
    expect(s.activeDays).toBe(2);
    expect(s.byArea[0]).toMatchObject({ area: 'tasks', count: 2 });
    expect(s.series.map(b => b.actions)).toEqual([1, 2, 0, 0, 0, 0, 0]);
  });

  it('compares with the previous period', () => {
    expect(change(15, 10)).toBe(50);
    expect(change(5, 0)).toBeNull();
    const now = summarize(events, periodRange('week', '2026-11-27'));
    const before = summarize(events, periodRange('week', '2026-11-20'));
    const shifts = areaShifts(now, before);
    expect(shifts[0]).toMatchObject({ area: 'tasks', delta: 2 });
    expect(shifts.at(-1)).toMatchObject({ area: 'goals', delta: -1 });
  });
});

describe('habits', () => {
  it('measures consistency up to today only', () => {
    const done = { '2026-11-23': ['a', 'b'], '2026-11-24': ['a'] };
    // 3 days so far (23–25) × 2 habits = 6 check-ins possible, 3 done
    expect(habitConsistency(done, ['a', 'b'], { from: '2026-11-23', to: '2026-11-29' }, '2026-11-25')).toBe(0.5);
    expect(habitConsistency(done, [], { from: '2026-11-23', to: '2026-11-29' }, '2026-11-25')).toBeNull();
  });
});
