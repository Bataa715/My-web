import { describe, expect, it } from 'vitest';
import { toggleHabit, INITIAL_HABITS } from '@/features/habits/model';
import { isActive, isWorkspacePath } from '@/features/workspace/nav';
import { monthKey, toMillis } from './data';
import { resolveLayout } from './layout';

describe('dashboard layout', () => {
  it('keeps the saved order, drops unknown widgets and appends new ones', () => {
    expect(resolveLayout({ order: ['focus', 'gone', 'today'], hidden: ['gone', 'tasks'] }, ['today', 'tasks', 'focus'])).toEqual({
      order: ['focus', 'today', 'tasks'],
      hidden: ['tasks'],
    });
  });

  it('falls back to the default order when nothing is saved', () => {
    expect(resolveLayout(null, ['a', 'b'])).toEqual({ order: ['a', 'b'], hidden: [] });
  });
});

describe('habits', () => {
  it('ticks and unticks a habit for a day without touching other days', () => {
    const day = '2026-11-27';
    const on = toggleHabit({ ...INITIAL_HABITS, done: { '2026-11-26': ['en'] } }, 'code', day);
    expect(on.done[day]).toEqual(['code']);
    expect(on.done['2026-11-26']).toEqual(['en']);
    const off = toggleHabit(on, 'code', day);
    expect(off.done[day]).toBeUndefined();
  });
});

describe('workspace nav', () => {
  it('shows the sidebar on the dashboard and tool pages only', () => {
    expect(isWorkspacePath('/dashboard')).toBe(true);
    expect(isWorkspacePath('/analytics')).toBe(true);
    // tools are full-screen pages without the sidebar
    expect(isWorkspacePath('/tools/poems')).toBe(false);
    expect(isWorkspacePath('/settings')).toBe(false);
    expect(isWorkspacePath('/')).toBe(false);
    expect(isWorkspacePath('/portfolio/projects/1')).toBe(false);
  });

  it('marks parent links active on sub pages', () => {
    expect(isActive('/tools/english/grammar', '/tools/english')).toBe(true);
    expect(isActive('/tools/englishx', '/tools/english')).toBe(false);
    expect(isActive('/dashboard', '/')).toBe(false);
  });
});

describe('dashboard data helpers', () => {
  it('reads every stored date format', () => {
    const ms = Date.UTC(2026, 10, 27, 4);
    expect(toMillis(ms)).toBe(ms);
    expect(toMillis(new Date(ms))).toBe(ms);
    expect(toMillis({ seconds: ms / 1000 })).toBe(ms);
    expect(toMillis({ toDate: () => new Date(ms) })).toBe(ms);
    expect(toMillis('2026-11-27')).toBe(new Date('2026-11-27T12:00:00').getTime());
    expect(toMillis(null)).toBe(0);
  });

  it('formats the month key used to filter transactions', () => {
    expect(monthKey(new Date(2026, 0, 5))).toBe('2026-01');
  });
});
