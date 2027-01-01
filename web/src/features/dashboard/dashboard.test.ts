import { describe, expect, it } from 'vitest';
import { ACCOUNT_LINKS, isActive } from '@/features/workspace/nav';
import { monthKey, toMillis } from './data';

describe('workspace nav', () => {
  it('keeps only settings in the header menu', () => {
    expect(ACCOUNT_LINKS.map(l => l.href)).toEqual(['/settings']);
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
