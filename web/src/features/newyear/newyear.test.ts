import { describe, expect, it } from 'vitest';
import { newYearInfo, splitLeft } from './countdown';
import { daysDry, garland, health, onTree, sanitizeTree, streak, water, EMPTY_TREE } from './tree-model';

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

describe('tree', () => {
  const day = (d: number) => new Date(2026, 11, d, 10);

  it('stays fresh when watered and fades when forgotten', () => {
    let t = water(EMPTY_TREE, day(10));
    expect(health(t.watered, day(10))).toBe(100);
    expect(health(t.watered, day(11))).toBe(85);
    expect(health(t.watered, day(12))).toBe(60);
    expect(health(t.watered, day(20))).toBe(30);
    expect(daysDry([], day(10))).toBe(Infinity);
    t = water(t, day(10));
    expect(t.watered).toEqual(['2026-12-10']);
  });

  it('counts a watering streak', () => {
    const w = ['2026-12-08', '2026-12-09', '2026-12-10'];
    expect(streak(w, day(10))).toBe(3);
    expect(streak(w, day(11))).toBe(3); // today not yet watered
    expect(streak(w, day(12))).toBe(0);
  });

  it('knows where the foliage is', () => {
    expect(onTree(200, 100)).toBe(true);
    expect(onTree(200, 60)).toBe(false);
    expect(onTree(40, 120)).toBe(false);
    expect(onTree(60, 430)).toBe(true);
    expect(garland().every(b => onTree(b.x, b.y))).toBe(true);
  });

  it('drops broken saved data', () => {
    const s = sanitizeTree({ ornaments: [{ id: 'a', kind: 'ball', color: '#fff', x: 1, y: 2 }, { id: 'b', kind: 'bomb', x: 1, y: 1 }, null], lights: 'disco', watered: ['2026-12-01', 'x'] });
    expect(s.ornaments).toHaveLength(1);
    expect(s.lights).toBe('twinkle');
    expect(s.watered).toEqual(['2026-12-01']);
  });
});
