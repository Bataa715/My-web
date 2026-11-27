import { describe, expect, it } from 'vitest';
import { daysLeft, goalProgress, goalStats, isOverdue, sortGoals, toGoal } from './goals-model';
import { isDuplicate, monthGrid, occurrences, toIcs, weekDays, toEvent } from './calendar-model';

const goal = (id: string, over: Record<string, unknown> = {}) => toGoal(id, { title: id, ...over });

describe('goals', () => {
  it('measures progress by milestones, and a finished goal is complete', () => {
    const ms = [{ id: '1', title: 'a', done: true }, { id: '2', title: 'b', done: false }];
    expect(goalProgress(goal('g', { milestones: ms }))).toBe(0.5);
    expect(goalProgress(goal('g'))).toBe(0);
    expect(goalProgress(goal('g', { milestones: ms, status: 'done' }))).toBe(1);
  });

  it('flags overdue goals and counts days left', () => {
    expect(isOverdue(goal('g', { deadline: '2026-11-01' }), '2026-11-27')).toBe(true);
    expect(isOverdue(goal('g', { deadline: '2026-11-01', status: 'done' }), '2026-11-27')).toBe(false);
    expect(isOverdue(goal('g'), '2026-11-27')).toBe(false);
    expect(daysLeft('2026-12-01', '2026-11-27')).toBe(4);
    expect(daysLeft('', '2026-11-27')).toBeNull();
  });

  it('sorts active and overdue first, then by deadline', () => {
    const today = '2026-11-27';
    const list = [
      goal('done', { status: 'done' }),
      goal('later', { deadline: '2027-01-01' }),
      goal('late', { deadline: '2026-11-01' }),
      goal('soon', { deadline: '2026-12-01' }),
    ];
    expect(sortGoals(list, today).map(g => g.id)).toEqual(['late', 'soon', 'later', 'done']);
    expect(goalStats(list, today)).toMatchObject({ active: 3, done: 1, overdue: 1 });
  });
});

describe('calendar', () => {
  it('expands repeating events inside a range', () => {
    expect(occurrences({ date: '2026-11-27', recurrence: 'none', until: '' }, '2026-11-01', '2026-11-30')).toEqual(['2026-11-27']);
    expect(occurrences({ date: '2026-11-27', recurrence: 'daily', until: '2026-11-29' }, '2026-11-01', '2026-11-30')).toEqual(['2026-11-27', '2026-11-28', '2026-11-29']);
    expect(occurrences({ date: '2026-11-03', recurrence: 'weekly', until: '' }, '2026-11-10', '2026-11-30')).toEqual(['2026-11-10', '2026-11-17', '2026-11-24']);
    // the 31st only happens in long months
    expect(occurrences({ date: '2026-01-31', recurrence: 'monthly', until: '' }, '2026-01-01', '2026-05-31')).toEqual(['2026-01-31', '2026-03-31', '2026-05-31']);
  });

  it('builds Monday-first month and week grids', () => {
    const grid = monthGrid('2026-11-15');
    expect(grid[0][0]).toBe('2026-10-26'); // Monday before 1 Nov 2026 (a Sunday)
    expect(grid.every(w => w.length === 7)).toBe(true);
    expect(grid.flat()).toContain('2026-11-30');
    expect(weekDays('2026-11-27')).toEqual(['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29']);
  });

  it('detects duplicates by title, date and time', () => {
    const list = [{ id: '1', title: 'Gym', date: '2026-11-27', start: '18:00' }];
    expect(isDuplicate(list, { title: ' gym ', date: '2026-11-27', start: '18:00' })).toBe(true);
    expect(isDuplicate(list, { title: 'Gym', date: '2026-11-27', start: '19:00' })).toBe(false);
    expect(isDuplicate(list, { title: 'Gym', date: '2026-11-27', start: '18:00' }, '1')).toBe(false);
  });

  it('exports valid iCalendar text', () => {
    const ics = toIcs([toEvent('e1', { title: 'Study, JLPT', date: '2026-11-27', start: '09:00', end: '10:30', recurrence: 'weekly' })], new Date('2026-11-27T00:00:00Z'));
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('SUMMARY:Study\\, JLPT');
    expect(ics).toContain('DTSTART:20261127T090000');
    expect(ics).toContain('RRULE:FREQ=WEEKLY');
    expect(ics.split('\r\n').at(-1)).toBe('END:VCALENDAR');
  });
});
