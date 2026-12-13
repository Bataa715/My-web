import { describe, expect, it } from 'vitest';
import { newYearInfo, splitLeft } from './countdown';

describe('new year countdown', () => {
  it('counts down to the next 1 January', () => {
    const i = newYearInfo(new Date(2026, 11, 31, 23, 59, 30));
    expect(i).toMatchObject({ year: 2027, celebrating: false, seconds: 30, minutes: 0, hours: 0, days: 1 });
    expect(newYearInfo(new Date(2026, 11, 11, 12)).days).toBe(21);
    expect(splitLeft(90_061_000)).toEqual({ d: 1, h: 1, m: 1, s: 1 });
  });

  it('celebrates during the first half of January', () => {
    expect(newYearInfo(new Date(2027, 0, 1, 0, 0, 1))).toMatchObject({ year: 2027, celebrating: true });
    expect(newYearInfo(new Date(2027, 0, 16)).celebrating).toBe(false);
  });
});
