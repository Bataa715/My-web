/**
 * Market data for the trading company: daily candles → the few numbers a
 * swing trader reads (trend, moving averages, RSI, ATR, 30-day range).
 * Pure functions, shared by the server (prompts) and the office UI, and
 * unit-tested. Fetching lives in market-data.ts.
 */

export interface Candle {
  /** start of the day, ms */
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

export type Trend = 'up' | 'down' | 'range';

export interface Snapshot {
  symbol: string;
  /** time of the latest candle, ms */
  at: number;
  close: number;
  ch1d: number;
  ch7d: number;
  ch30d: number;
  sma20: number;
  sma50: number;
  sma200: number | null;
  rsi14: number;
  atr14: number;
  /** ATR as % of price: how far a normal day moves */
  atrPct: number;
  high30: number;
  low30: number;
  trend: Trend;
}

export interface Market {
  /** when the numbers were fetched, ms */
  at: number;
  items: Snapshot[];
  /** symbols that could not be loaded */
  failed: string[];
}

export const MAX_WATCHLIST = 6;

/** "btc, ETH-USD sol" → ['BTC-USD', 'ETH-USD', 'SOL-USD'] */
export function parseWatchlist(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.toUpperCase().split(/[\s,;/]+/)) {
    const m = raw.match(/^([A-Z0-9]{2,10})(?:-(USD|USDT|USDC|EUR))?$/);
    if (!m) continue;
    const sym = `${m[1]}-${m[2] ?? 'USD'}`;
    if (!out.includes(sym)) out.push(sym);
    if (out.length >= MAX_WATCHLIST) break;
  }
  return out;
}

export function sma(values: number[], n: number): number | null {
  if (values.length < n) return null;
  let sum = 0;
  for (let i = values.length - n; i < values.length; i++) sum += values[i];
  return sum / n;
}

/** Wilder's RSI over the closes (oldest first). */
export function rsi(closes: number[], n = 14): number | null {
  if (closes.length <= n) return null;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= n; i++) {
    const d = closes[i] - closes[i - 1];
    if (d > 0) gain += d;
    else loss -= d;
  }
  gain /= n;
  loss /= n;
  for (let i = n + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    gain = (gain * (n - 1) + Math.max(d, 0)) / n;
    loss = (loss * (n - 1) + Math.max(-d, 0)) / n;
  }
  if (loss === 0) return gain === 0 ? 50 : 100;
  return 100 - 100 / (1 + gain / loss);
}

/** Wilder's average true range (candles oldest first). */
export function atr(candles: Candle[], n = 14): number | null {
  if (candles.length <= n) return null;
  const tr = (i: number) => {
    const c = candles[i];
    const prev = candles[i - 1].c;
    return Math.max(c.h - c.l, Math.abs(c.h - prev), Math.abs(c.l - prev));
  };
  let a = 0;
  for (let i = 1; i <= n; i++) a += tr(i);
  a /= n;
  for (let i = n + 1; i < candles.length; i++) a = (a * (n - 1) + tr(i)) / n;
  return a;
}

const pct = (now: number, then: number | undefined) => (then ? ((now - then) / then) * 100 : 0);

/** The numbers for one coin; null when there is too little history. */
export function snapshot(symbol: string, candles: Candle[]): Snapshot | null {
  const list = [...candles].sort((a, b) => a.t - b.t);
  if (list.length < 60) return null;
  const closes = list.map(c => c.c);
  const last = list[list.length - 1];
  const close = last.c;
  const sma20 = sma(closes, 20)!;
  const sma50 = sma(closes, 50)!;
  const sma200 = sma(closes, 200);
  const r = rsi(closes)!;
  const a = atr(list)!;
  const month = list.slice(-30);
  const trend: Trend = close > sma50 && sma20 > sma50 ? 'up' : close < sma50 && sma20 < sma50 ? 'down' : 'range';
  return {
    symbol,
    at: last.t,
    close,
    ch1d: pct(close, closes[closes.length - 2]),
    ch7d: pct(close, closes[closes.length - 8]),
    ch30d: pct(close, closes[closes.length - 31]),
    sma20,
    sma50,
    sma200,
    rsi14: r,
    atr14: a,
    atrPct: (a / close) * 100,
    high30: Math.max(...month.map(c => c.h)),
    low30: Math.min(...month.map(c => c.l)),
    trend,
  };
}

/** Price with sensible precision: 49,436 · 3.412 · 0.000123 */
export function price(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  const digits = abs >= 1000 ? 0 : abs >= 1 ? 2 : abs >= 0.01 ? 4 : 6;
  return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

const signed = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;

export const TREND_LABEL: Record<Trend, string> = { up: 'өсөх', down: 'буурах', range: 'хажуу' };

/** The market as a Markdown table, for the agents' prompts. */
export function marketTable(m: Market): string {
  if (!m.items.length) return '';
  const head = '| Coin | Close | 1d | 7d | 30d | Trend | SMA20 | SMA50 | SMA200 | RSI14 | ATR14 (%) | 30d low | 30d high |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|';
  const rows = m.items.map(s =>
    [
      s.symbol,
      price(s.close),
      signed(s.ch1d),
      signed(s.ch7d),
      signed(s.ch30d),
      s.trend,
      price(s.sma20),
      price(s.sma50),
      s.sma200 === null ? '—' : price(s.sma200),
      s.rsi14.toFixed(0),
      `${price(s.atr14)} (${s.atrPct.toFixed(1)}%)`,
      price(s.low30),
      price(s.high30),
    ].join(' | ')
  );
  return `${head}\n${rows.map(r => `| ${r} |`).join('\n')}`;
}
