import { describe, expect, it } from 'vitest';
import * as R from './data/rewards.js';
import { migrateState, refillHearts } from './state/store.jsx';
import { MAX_HEARTS, HEART_REGEN_MS } from './data/game.js';

/* eslint-disable @typescript-eslint/no-explicit-any */

describe('daily quests', () => {
  it('gives the same three different quests all day', () => {
    const a = R.questsForDay('2026-11-01');
    expect(R.questsForDay('2026-11-01')).toEqual(a);
    expect(a).toHaveLength(3);
    expect(new Set(a.map((q: any) => q.id)).size).toBe(3);
  });

  it('varies from day to day', () => {
    const days = new Set<string>();
    for (let d = 1; d <= 28; d++) days.add(R.questsForDay(`2026-11-${String(d).padStart(2, '0')}`).map((q: any) => q.id).join());
    expect(days.size).toBeGreaterThan(3);
  });
});

describe('cards and chests', () => {
  it('has one card per glossary term with every rarity', () => {
    expect(new Set(R.CARDS.map((c: any) => c.key)).size).toBe(R.CARDS.length);
    expect(R.CARDS.some((c: any) => c.rarity === 'epic')).toBe(true);
    expect(R.CARDS.some((c: any) => c.rarity === 'rare')).toBe(true);
  });

  it('opens a gold chest into three distinct cards and gems in range', () => {
    const r = R.rollChest('gold', {});
    expect(r.cards).toHaveLength(3);
    expect(new Set(r.cards).size).toBe(3);
    expect(r.gems).toBeGreaterThanOrEqual(50);
    expect(r.gems).toBeLessThanOrEqual(90);
  });

  it('hands out cards the player does not own first', () => {
    const owned = Object.fromEntries(R.CARDS.slice(1).map((c: any) => [c.key, { n: 1 }]));
    expect(R.rollChest('wood', owned).cards[0]).toBe(R.CARDS[0].key);
  });

  it('knows its bosses', () => {
    expect(R.bossFor('u20b1').name).toBe('CTO-ийн Сүүдэр');
    expect(R.bossFor('zzz')).toBe(R.DEFAULT_BOSS);
  });
});

describe('saved progress', () => {
  it('migrates a v1 save without losing progress', () => {
    const s = migrateState({ xp: 860, gems: 55, streak: 4, completed: { u1l1: { stars: 3 } } });
    expect(s).toMatchObject({ version: 2, xp: 860, gems: 55, streak: 4, hearts: MAX_HEARTS });
    expect(s.completed.u1l1.stars).toBe(3);
    expect(s.cards).toEqual({});
    expect(s.srs).toEqual({});
  });

  it('refills hearts over time and leaves a full state untouched', () => {
    const now = 1_000_000_000;
    const low = { ...migrateState({}), hearts: 1, heartsAt: now - 2 * HEART_REGEN_MS - 1000 };
    expect(refillHearts(low, now).hearts).toBe(3);
    const full = migrateState({});
    expect(refillHearts(full, now)).toBe(full);
  });
});
