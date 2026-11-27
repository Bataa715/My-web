import { describe, expect, it } from 'vitest';
import { buildMessage, DEFAULT_PREFS, sanitizePrefs, slotForUtcHour } from './reminders';

describe('reminder prefs', () => {
  it('drops unknown values and keeps defaults for missing fields', () => {
    expect(sanitizePrefs({ slots: ['morning', 'noon'], subjects: ['japanese', 'x'] })).toEqual({
      slots: ['morning'],
      subjects: ['japanese'],
      alerts: DEFAULT_PREFS.alerts,
    });
    expect(sanitizePrefs({ alerts: ['habits', 'nope'] }).alerts).toEqual(['habits']);
    expect(sanitizePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(sanitizePrefs({ slots: [], subjects: [], alerts: [] })).toEqual({ slots: [], subjects: DEFAULT_PREFS.subjects, alerts: [] });
  });

  it('maps cron hours to slots', () => {
    expect(slotForUtcHour(1)).toBe('morning');
    expect(slotForUtcHour(12)).toBe('evening');
  });

  it('rotates the focus subject by day', () => {
    const prefs = { slots: ['evening' as const], subjects: ['english' as const, 'habits' as const], alerts: [] };
    expect(buildMessage('evening', prefs, 0).url).toBe('/tools/english');
    expect(buildMessage('evening', prefs, 1).url).toBe('/tools/habits');
    expect(buildMessage('morning', prefs, 3).body).toContain('Зуршил');
  });
});
