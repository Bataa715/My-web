import { afterEach, describe, expect, it } from 'vitest';
import {
  activityStreak,
  buildEvent,
  eventId,
  levelInfo,
  MAX_LEVEL,
  missionProgress,
  missionsForDay,
  missionsForWeek,
  weekStartOf,
  totalXp,
  xpForLevel,
  type ActivityEvent,
} from './rules';
import { _resetRecorder, recordActivity, setActivityWriter } from './recorder';

const ev = (day: string, type: ActivityEvent['type'] = 'task.done', xp = 10): ActivityEvent => ({
  id: `${type}~${day}~${Math.random()}`,
  type,
  area: 'tasks',
  xp,
  at: new Date(`${day}T10:00:00`).getTime(),
  day,
  label: '',
});

describe('levels', () => {
  it('starts at level 1 and rises monotonically to the cap', () => {
    expect(levelInfo(0).level).toBe(1);
    let prev = 0;
    for (let n = 2; n <= MAX_LEVEL; n++) {
      expect(xpForLevel(n)).toBeGreaterThan(prev);
      prev = xpForLevel(n);
    }
    expect(levelInfo(xpForLevel(MAX_LEVEL) * 2).level).toBe(MAX_LEVEL);
  });

  it('reports progress inside the current level', () => {
    const at = xpForLevel(5);
    const info = levelInfo(at + 10);
    expect(info.level).toBe(5);
    expect(info.intoLevel).toBe(10);
    expect(info.progress).toBeGreaterThan(0);
    expect(info.progress).toBeLessThan(1);
  });
});

describe('events', () => {
  it('gives the same action the same id, so it can only be stored once', () => {
    expect(eventId('task.done', 'abc')).toBe(eventId('task.done', 'abc'));
    expect(eventId('task.done', 'abc')).not.toBe(eventId('task.done', 'abd'));
    expect(eventId('habit.done', 'a/b c')).not.toMatch(/[ /]/);
  });

  it('takes XP and area from the rules unless overridden', () => {
    const e = buildEvent('study.minutes', 'english:2026-11-27:15', { area: 'japanese', at: new Date('2026-11-27T09:00:00').getTime() });
    expect(e.xp).toBe(10);
    expect(e.area).toBe('japanese');
    expect(e.day).toBe('2026-11-27');
  });

  it('sums XP and counts a day streak', () => {
    const list = [ev('2026-11-27'), ev('2026-11-26'), ev('2026-11-25'), ev('2026-11-20')];
    expect(totalXp(list)).toBe(40);
    expect(activityStreak(list, '2026-11-27')).toBe(3);
    // nothing yet today: yesterday's streak still counts
    expect(activityStreak(list, '2026-11-28')).toBe(3);
    expect(activityStreak(list, '2026-11-30')).toBe(0);
  });
});

describe('missions', () => {
  it('picks the same three distinct missions all day', () => {
    const a = missionsForDay('2026-11-27');
    expect(missionsForDay('2026-11-27')).toEqual(a);
    expect(new Set(a.map(m => m.id)).size).toBe(3);
  });

  it('counts only matching events and caps at the goal', () => {
    const m = { id: 'x', title: '', types: ['task.done' as const], goal: 2, xp: 10 };
    expect(missionProgress(m, [ev('d'), ev('d', 'habit.done'), ev('d'), ev('d')])).toBe(2);
  });

  it('weekly missions start on Monday and stay fixed for the week', () => {
    expect(weekStartOf('2026-11-27')).toBe('2026-11-23'); // Friday → Monday
    expect(weekStartOf('2026-11-29')).toBe('2026-11-23'); // Sunday
    expect(weekStartOf('2026-11-23')).toBe('2026-11-23');
    const w = missionsForWeek('2026-11-23');
    expect(w).toHaveLength(2);
    expect(missionsForWeek('2026-11-23')).toEqual(w);
  });

  it('can count active days instead of events', () => {
    const m = { id: 'w', title: '', types: ['task.done' as const], goal: 5, xp: 10, distinctDays: true };
    const evs = [ev('d1'), ev('d1'), ev('d2')].map((e, i) => ({ ...e, day: i < 2 ? '2026-11-23' : '2026-11-24' }));
    expect(missionProgress(m, evs)).toBe(2);
  });
});

describe('recorder', () => {
  afterEach(() => _resetRecorder());

  it('queues events until a writer exists, and never sends the same one twice', async () => {
    const written: string[] = [];
    recordActivity('task.done', 't1');
    recordActivity('task.done', 't1');
    setActivityWriter(async e => {
      written.push(e.id);
    });
    recordActivity('task.done', 't1');
    recordActivity('task.done', 't2');
    await Promise.resolve();
    expect(written).toEqual([eventId('task.done', 't1'), eventId('task.done', 't2')]);
  });
});
