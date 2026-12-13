import { describe, expect, it } from 'vitest';
import { formatOffset, isValidZone, tzOffsetMinutes } from './model';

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
