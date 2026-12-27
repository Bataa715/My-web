import { describe, expect, it } from 'vitest';
import { atr, marketTable, parseWatchlist, price, rsi, sma, snapshot, type Candle } from './market';

const day = 86_400_000;
const series = (closes: number[]): Candle[] => closes.map((c, i) => ({ t: i * day, o: c, h: c + 1, l: c - 1, c, v: 1 }));

describe('market numbers', () => {
  it('parses a watchlist into Coinbase pairs', () => {
    expect(parseWatchlist('btc, ETH-USD sol;eth  doge/x!')).toEqual(['BTC-USD', 'ETH-USD', 'SOL-USD', 'DOGE-USD']);
    expect(parseWatchlist('a b c d e f g h i j').length).toBe(0);
    expect(parseWatchlist('AA BB CC DD EE FF GG').length).toBe(6);
  });

  it('computes moving averages, RSI and ATR', () => {
    expect(sma([1, 2, 3, 4], 2)).toBe(3.5);
    expect(sma([1], 2)).toBeNull();
    const up = Array.from({ length: 30 }, (_, i) => 100 + i);
    expect(rsi(up)).toBe(100);
    expect(rsi(up.slice().reverse())).toBe(0);
    expect(rsi(Array(30).fill(5))).toBe(50);
    // every candle has a 2-point range and moves by 1: true range is 2
    expect(atr(series(up))).toBeCloseTo(2);
  });

  it('builds a snapshot with trend and 30-day range (input order does not matter)', () => {
    const closes = Array.from({ length: 120 }, (_, i) => 100 + i);
    const s = snapshot('BTC-USD', series(closes).reverse())!;
    expect(s.close).toBe(219);
    expect(s.trend).toBe('up');
    expect(s.high30).toBe(220);
    expect(s.low30).toBe(189);
    expect(s.sma200).toBeNull();
    expect(s.ch7d).toBeCloseTo(((219 - 212) / 212) * 100);
    expect(snapshot('X-USD', series(closes.slice(0, 30)))).toBeNull();
    const down = snapshot('Y-USD', series(closes.slice().reverse()))!;
    expect(down.trend).toBe('down');
  });

  it('formats prices and the prompt table', () => {
    expect(price(49436.26)).toBe('49,436');
    expect(price(3.4123)).toBe('3.41');
    expect(price(0.000123)).toBe('0.000123');
    const s = snapshot('ETH-USD', series(Array.from({ length: 80 }, (_, i) => 50 + i)))!;
    const table = marketTable({ at: 0, items: [s], failed: [] });
    expect(table.split('\n')).toHaveLength(3);
    expect(table).toContain('ETH-USD');
    expect(marketTable({ at: 0, items: [], failed: [] })).toBe('');
  });
});
