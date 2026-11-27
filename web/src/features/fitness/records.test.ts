import { describe, expect, it } from 'vitest';
import { BUILT_IN_TEMPLATES, sanitizeTemplates, templateFromLogs } from './templates';
import { personalRecords } from './records';
import { habitStreak, missedByWeekday, scheduleLabel } from '@/features/habits/model';
import { budgetStatus, monthTotals, previousMonth, toCsv } from '@/features/finance/budget';
import { nextDueDate } from '@/features/planning/calendar-model';

describe('fitness records', () => {
  it('keeps the best weight, reps and volume per exercise', () => {
    const r = personalRecords([
      { exerciseName: 'Squat', weight: 60, repetitions: 10, sets: 3, at: 1 },
      { exerciseName: 'Squat', weight: 80, repetitions: 5, sets: 3, at: 2 },
      { exerciseName: 'Run', duration: 30, at: 3 },
    ]);
    expect(r[0]).toMatchObject({ exercise: 'Squat', sessions: 2, maxWeight: 80, maxWeightAt: 2, maxReps: 10, bestVolume: 1800 });
    expect(r[1]).toMatchObject({ exercise: 'Run', longest: 30, maxWeight: 0 });
  });
});

describe('habit schedules', () => {
  // 2026-11-23 is a Monday
  const mwf = { id: 'h', days: [1, 3, 5] };
  it('counts streaks over planned days only', () => {
    const done = { '2026-11-23': ['h'], '2026-11-25': ['h'], '2026-11-27': ['h'] };
    expect(habitStreak(mwf, done, '2026-11-28')).toEqual({ current: 3, best: 3 });
    // as a daily habit the gaps on Tue/Thu break it: only Friday counts
    expect(habitStreak({ id: 'h' }, done, '2026-11-28').current).toBe(1);
    expect(scheduleLabel(mwf)).toBe('Да, Лх, Ба');
    expect(scheduleLabel({})).toBe('Өдөр бүр');
  });

  it('finds the weekday that is missed most', () => {
    const state = { habits: [{ id: 'h', name: 'x', emoji: '', createdAt: '2026-11-01' }], done: { '2026-11-24': ['h'], '2026-11-17': ['h'] } };
    const m = missedByWeekday(state, '2026-11-28', 2);
    expect(m[2].rate).toBe(0); // Tuesday always done
    expect(m[1].rate).toBe(1); // Monday always missed
  });
});

describe('finance helpers', () => {
  const txs = [
    { amount: 100000, type: 'expense' as const, category: 'Хоол хүнс', description: '', date: '2026-11-03' },
    { amount: 50000, type: 'expense' as const, category: 'Хоол хүнс', description: '=SUM(A1)', date: '2026-11-10' },
    { amount: 900000, type: 'income' as const, category: 'Цалин', description: 'Цалин, 11-р сар', date: '2026-11-05' },
    { amount: 20000, type: 'expense' as const, category: 'Тээвэр', description: '', date: '2026-10-28' },
  ];

  it('compares spending with category budgets', () => {
    const rows = budgetStatus(txs, { 'Хоол хүнс': 120000, Тээвэр: 50000, Хувцас: 0 }, '2026-11');
    expect(rows[0]).toMatchObject({ category: 'Хоол хүнс', spent: 150000, over: true });
    expect(rows[1]).toMatchObject({ category: 'Тээвэр', spent: 0, over: false });
    expect(rows).toHaveLength(2);
  });

  it('totals a month and finds the previous one', () => {
    expect(monthTotals(txs, '2026-11')).toEqual({ income: 900000, expense: 150000 });
    expect(previousMonth('2026-01')).toBe('2025-12');
  });

  it('writes Excel-friendly CSV and neutralises formulas', () => {
    const csv = toCsv(txs);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"Цалин, 11-р сар"');
    expect(csv).toContain("'=SUM(A1)");
    expect(csv.split('\r\n')).toHaveLength(5);
  });
});

describe('repeating tasks', () => {
  it('schedules the next copy from the due date, or from today when overdue', () => {
    expect(nextDueDate('2026-11-30', 'weekly', '2026-11-27')).toBe('2026-12-07');
    expect(nextDueDate('2026-11-01', 'daily', '2026-11-27')).toBe('2026-11-28');
    expect(nextDueDate('', 'daily', '2026-11-27')).toBe('2026-11-28');
    expect(nextDueDate('2027-01-31', 'monthly', '2026-11-27')).toBe('2027-02-28');
  });
});

describe('workout templates', () => {
  it('sanitizes stored templates and drops empty ones', () => {
    const t = sanitizeTemplates([
      { id: 'a', name: ' Мой ', exercises: [{ name: 'Squat', category: 'Хөл', sets: 3, repetitions: 10, weight: -5 }] },
      { id: 'b', name: 'Хоосон', exercises: [] },
      'junk',
    ]);
    expect(t).toEqual([{ id: 'a', name: 'Мой', exercises: [{ name: 'Squat', category: 'Хөл', sets: 3, repetitions: 10, weight: 0, duration: 0 }] }]);
    expect(sanitizeTemplates(null)).toEqual([]);
  });

  it('turns today’s logs into a template, one row per exercise', () => {
    const t = templateFromLogs('Өнөөдөр', [
      { exerciseName: 'Squat', sets: 3, repetitions: 8, weight: 60 },
      { exerciseName: 'Squat', sets: 3, repetitions: 8, weight: 70 },
      { exerciseName: 'Гүйлт', duration: 20 },
    ], n => (n === 'Squat' ? 'Хөл' : 'Кардио'), 'x');
    expect(t?.exercises).toHaveLength(2);
    expect(t?.exercises[0]).toMatchObject({ name: 'Squat', weight: 70, category: 'Хөл' });
    expect(templateFromLogs('a', [], () => '')).toBeNull();
    expect(BUILT_IN_TEMPLATES.every(b => b.exercises.length > 0)).toBe(true);
  });
});
