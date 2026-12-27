import { describe, expect, it } from 'vitest';
import { INSTRUMENTS, journalStats, journalText, positionSize, recoveryPct, rMultiple, type Trade } from './calc';

const ins = (id: string) => INSTRUMENTS.find(i => i.id === id)!;

describe('position size', () => {
  it('sizes EURUSD by the 1% rule', () => {
    // $1,000 × 1% = $10 risk; 20 pips × $10 per pip per lot = $200 per lot → 0.05 lot
    const r = positionSize({ balance: 1000, riskPct: 1, entry: 1.1, stop: 1.098, instrument: ins('EURUSD') })!;
    expect(r.riskUsd).toBe(10);
    expect(r.pips).toBeCloseTo(20);
    expect(r.usdPerLot).toBeCloseTo(200);
    expect(r.lots).toBe(0.05);
    expect(r.side).toBe('buy');
    expect(r.actualRiskUsd).toBeCloseTo(10);
  });

  it('rounds down so the risk never grows, and warns when even 0.01 lot is too big', () => {
    const r = positionSize({ balance: 1000, riskPct: 1, entry: 1.1, stop: 1.0967, instrument: ins('EURUSD') })!;
    expect(r.lotsExact).toBeCloseTo(0.0303, 3);
    expect(r.lots).toBe(0.03);
    expect(r.actualRiskUsd).toBeLessThanOrEqual(10);
    const tiny = positionSize({ balance: 100, riskPct: 1, entry: 2000, stop: 1990, instrument: ins('XAUUSD') })!;
    expect(tiny.lots).toBe(0);
    expect(tiny.warnings.some(w => w.includes('Хамгийн бага'))).toBe(true);
  });

  it('converts JPY pairs and gold, and computes R:R and margin', () => {
    // USDJPY 150.00 → 149.70: 30 pips; per lot 0.30 × 100,000 / 150 = $200
    const j = positionSize({ balance: 2000, riskPct: 1, entry: 150, stop: 149.7, target: 150.6, instrument: ins('USDJPY'), leverage: 100 })!;
    expect(j.pips).toBeCloseTo(30);
    expect(j.usdPerLot).toBeCloseTo(200);
    expect(j.lots).toBe(0.1);
    expect(j.rr).toBeCloseTo(2);
    expect(j.marginUsd).toBeCloseTo(100); // 0.1 × 100,000 USD / 100
    // gold 2000 → 2010 sell: $10 × 100 oz = $1,000 per lot
    const g = positionSize({ balance: 5000, riskPct: 1, entry: 2000, stop: 2010, instrument: ins('XAUUSD'), leverage: 100 })!;
    expect(g.side).toBe('sell');
    expect(g.lots).toBe(0.05);
    expect(g.marginUsd).toBeCloseTo(100); // 0.05 × 100 × 2000 / 100
  });

  it('rejects impossible input and flags poor trades', () => {
    expect(positionSize({ balance: 0, riskPct: 1, entry: 1, stop: 0.9, instrument: ins('EURUSD') })).toBeNull();
    expect(positionSize({ balance: 100, riskPct: 1, entry: 1, stop: 1, instrument: ins('EURUSD') })).toBeNull();
    const r = positionSize({ balance: 1000, riskPct: 5, entry: 1.1, stop: 1.099, target: 1.1005, instrument: ins('EURUSD') })!;
    expect(r.warnings.length).toBeGreaterThanOrEqual(2);
  });

  it('knows that losses are harder to win back', () => {
    expect(recoveryPct(10)).toBeCloseTo(11.11, 1);
    expect(recoveryPct(50)).toBe(100);
  });
});

const trade = (p: Partial<Trade>): Trade => ({
  id: Math.random().toString(36),
  date: '2026-12-01',
  symbol: 'EURUSD',
  side: 'buy',
  lots: 0.05,
  entry: 1.1,
  stop: 1.098,
  target: 1.104,
  exit: 1.104,
  riskUsd: 10,
  pnlUsd: 20,
  setup: 'pullback',
  followedPlan: true,
  emotion: 'calm',
  notes: '',
  ...p,
});

describe('journal stats', () => {
  it('computes win rate, expectancy in R and streaks', () => {
    const list = [
      trade({ date: '2026-12-01', pnlUsd: 20 }),
      trade({ date: '2026-12-02', pnlUsd: -10 }),
      trade({ date: '2026-12-03', pnlUsd: -10, followedPlan: false, emotion: 'revenge', setup: 'breakout' }),
      trade({ date: '2026-12-04', pnlUsd: 30 }),
    ];
    const s = journalStats(list);
    expect(s.trades).toBe(4);
    expect(s.winRate).toBe(50);
    expect(s.netUsd).toBe(30);
    expect(s.expectancyR).toBeCloseTo((2 - 1 - 1 + 3) / 4);
    expect(s.profitFactor).toBeCloseTo(50 / 20);
    expect(s.maxLossStreak).toBe(2);
    expect(s.planPct).toBe(75);
    expect(s.emotional).toBe(1);
    expect(s.bySetup[0]).toEqual({ setup: 'pullback', trades: 3, expectancyR: (2 - 1 + 3) / 3 });
    expect(rMultiple({ pnlUsd: 5, riskUsd: 0 })).toBe(0);
    expect(journalText(list)).toContain('expectancy 0.75R');
  });

  it('handles an empty journal', () => {
    const s = journalStats([]);
    expect(s.trades).toBe(0);
    expect(s.profitFactor).toBeNull();
  });
});
