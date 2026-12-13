import { describe, expect, it } from 'vitest';
import { ACCOUNT_LINKS, isActive } from '@/features/workspace/nav';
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

describe('workspace nav', () => {
  it('keeps only AI and settings in the header menu (analytics is on the dashboard)', () => {
    expect(ACCOUNT_LINKS.map(l => l.href)).toEqual(['/assistant', '/settings']);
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
