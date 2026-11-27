import { describe, expect, it } from 'vitest';
import { DAY, MINUTE, compareDue, newCard, previewInterval, review } from './srs';

const T0 = 1_700_000_000_000;

describe('spaced repetition scheduler', () => {
  it('keeps new cards in short learning steps', () => {
    const c = review(newCard(T0), 'again', T0);
    expect(c.interval).toBe(0);
    expect(c.due).toBe(T0 + MINUTE);
    expect(c.lapses).toBe(0);
    expect(review(newCard(T0), 'hard', T0).due).toBe(T0 + 6 * MINUTE);
  });

  it('graduates with good (1 day) or easy (4 days)', () => {
    expect(review(newCard(T0), 'good', T0).interval).toBe(1);
    const easy = review(newCard(T0), 'easy', T0);
    expect(easy.interval).toBe(4);
    expect(easy.due).toBe(T0 + 4 * DAY);
  });

  it('orders review grades: hard < good < easy', () => {
    const c = review(review(newCard(T0), 'good', T0), 'good', T0);
    const hard = review(c, 'hard', T0).interval;
    const good = review(c, 'good', T0).interval;
    const easy = review(c, 'easy', T0).interval;
    expect(hard).toBeLessThan(good);
    expect(good).toBeLessThan(easy);
    expect(hard).toBeGreaterThanOrEqual(1);
  });

  it('treats "again" on a learned card as a lapse', () => {
    const c = review(review(newCard(T0), 'good', T0), 'good', T0);
    const lapse = review(c, 'again', T0);
    expect(lapse.lapses).toBe(1);
    expect(lapse.interval).toBe(0);
    expect(lapse.ease).toBeLessThan(c.ease);
  });

  it('clamps ease and interval', () => {
    let c = review(newCard(T0), 'good', T0);
    for (let i = 0; i < 30; i++) c = review(review(c, 'good', T0), 'again', T0);
    expect(c.ease).toBeGreaterThanOrEqual(1.3);
    let e = review(newCard(T0), 'easy', T0);
    for (let i = 0; i < 30; i++) e = review(e, 'easy', T0);
    expect(e.interval).toBe(365);
  });

  it('shows often-forgotten cards first', () => {
    const base = newCard(T0);
    const weak = { ...base, lapses: 3, due: T0 + 10 };
    const fresh = { ...base, lapses: 0, due: T0 };
    expect([fresh, weak].sort(compareDue)[0]).toBe(weak);
  });

  it('previews intervals in Mongolian', () => {
    expect(previewInterval(newCard(T0), 'again', T0)).toBe('1 мин');
    expect(previewInterval(newCard(T0), 'good', T0)).toBe('1 өдөр');
  });
});
