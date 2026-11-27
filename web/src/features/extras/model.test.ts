import { describe, expect, it } from 'vitest';
import { daysUntil, formatOffset, isValidZone, monthlyCost, nextRenewal, readingProgress, tzOffsetMinutes, weightedPick } from './model';

describe('subscriptions', () => {
  it('finds the next renewal, keeping the billing day in short months', () => {
    expect(nextRenewal('2026-01-15', 'monthly', '2026-11-27')).toBe('2026-12-15');
    expect(nextRenewal('2026-01-31', 'monthly', '2026-02-01')).toBe('2026-02-28');
    expect(nextRenewal('2025-03-10', 'yearly', '2026-11-27')).toBe('2027-03-10');
    expect(nextRenewal('2026-11-27', 'monthly', '2026-11-27')).toBe('2026-11-27');
  });

  it('spreads yearly plans over months and counts days left', () => {
    expect(monthlyCost(120000, 'yearly')).toBe(10000);
    expect(monthlyCost(15000, 'monthly')).toBe(15000);
    expect(daysUntil('2026-12-01', '2026-11-27')).toBe(4);
  });
});

describe('reading and decisions', () => {
  it('clamps reading progress', () => {
    expect(readingProgress(50, 200)).toBe(0.25);
    expect(readingProgress(500, 200)).toBe(1);
    expect(readingProgress(10, 0)).toBe(0);
  });

  it('picks options in proportion to their weight', () => {
    const opts = [{ label: 'a', weight: 1 }, { label: 'b', weight: 3 }, { label: 'c', weight: 0 }];
    expect(weightedPick(opts, 0)).toBe(0);
    expect(weightedPick(opts, 0.24)).toBe(0);
    expect(weightedPick(opts, 0.26)).toBe(1);
    expect(weightedPick(opts, 0.999)).toBe(1);
    expect(weightedPick([], 0.5)).toBe(-1);
    expect(weightedPick([{ label: 'x', weight: 0 }], 0.5)).toBe(-1);
  });
});

describe('world clock', () => {
  it('knows fixed offsets and daylight saving', () => {
    expect(tzOffsetMinutes('Asia/Ulaanbaatar', new Date('2026-06-01T00:00:00Z'))).toBe(480);
    expect(tzOffsetMinutes('Asia/Tokyo', new Date('2026-01-01T00:00:00Z'))).toBe(540);
    expect(tzOffsetMinutes('America/New_York', new Date('2026-01-15T12:00:00Z'))).toBe(-300);
    expect(tzOffsetMinutes('America/New_York', new Date('2026-07-15T12:00:00Z'))).toBe(-240);
    expect(formatOffset(330)).toBe('UTC+05:30');
    expect(formatOffset(-240)).toBe('UTC−04:00');
    expect(isValidZone('Asia/Tokyo')).toBe(true);
    expect(isValidZone('Mars/Base')).toBe(false);
  });
});
