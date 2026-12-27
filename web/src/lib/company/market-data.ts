/**
 * Server-only: loads daily candles from Coinbase's public market data API
 * (no key needed) and caches each coin's snapshot in Redis for 15 minutes,
 * so the office, the agents and the daily job share one fetch.
 */

import { redis } from '@/lib/redis';
import { snapshot, type Candle, type Market, type Snapshot } from './market';

const CACHE_SECONDS = 15 * 60;
const TIMEOUT_MS = 8000;

async function fetchCandles(symbol: string): Promise<Candle[] | null> {
  try {
    const res = await fetch(`https://api.exchange.coinbase.com/products/${encodeURIComponent(symbol)}/candles?granularity=86400`, {
      headers: { 'User-Agent': 'myword-office', Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as unknown;
    if (!Array.isArray(rows)) return null;
    // [time (s), low, high, open, close, volume], newest first
    return rows
      .filter((r): r is number[] => Array.isArray(r) && r.length >= 6 && r.every(x => typeof x === 'number'))
      .map(([t, l, h, o, c, v]) => ({ t: t * 1000, o, h, l, c, v }));
  } catch {
    return null;
  }
}

async function oneSnapshot(symbol: string): Promise<Snapshot | null> {
  const key = `mkt:${symbol}`;
  const cached = await redis<string | null>([['GET', key]]);
  if (cached?.[0]) {
    try {
      return JSON.parse(cached[0]) as Snapshot;
    } catch {
      /* refetch */
    }
  }
  const candles = await fetchCandles(symbol);
  const s = candles ? snapshot(symbol, candles) : null;
  if (s) await redis([['SET', key, JSON.stringify(s), 'EX', CACHE_SECONDS]]);
  return s;
}

export async function loadMarket(symbols: string[]): Promise<Market> {
  const results = await Promise.all(symbols.map(oneSnapshot));
  return {
    at: Date.now(),
    items: results.filter((s): s is Snapshot => !!s),
    failed: symbols.filter((_, i) => !results[i]),
  };
}
