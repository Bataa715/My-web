/**
 * Trading maths for the course: position size, margin, R:R, and the
 * statistics of the learner's demo journal. Pure and unit-tested.
 */

export interface Instrument {
  id: string;
  label: string;
  /** units per 1 lot (EURUSD 100,000 · XAUUSD 100 oz) */
  contract: number;
  /** what the course calls one pip */
  pip: number;
  /** how a price difference becomes US dollars */
  quote: 'usd' | 'usd-base' | 'custom';
  digits: number;
}

export const INSTRUMENTS: Instrument[] = [
  { id: 'EURUSD', label: 'EURUSD', contract: 100_000, pip: 0.0001, quote: 'usd', digits: 5 },
  { id: 'GBPUSD', label: 'GBPUSD', contract: 100_000, pip: 0.0001, quote: 'usd', digits: 5 },
  { id: 'AUDUSD', label: 'AUDUSD', contract: 100_000, pip: 0.0001, quote: 'usd', digits: 5 },
  { id: 'USDJPY', label: 'USDJPY', contract: 100_000, pip: 0.01, quote: 'usd-base', digits: 3 },
  { id: 'USDCHF', label: 'USDCHF', contract: 100_000, pip: 0.0001, quote: 'usd-base', digits: 5 },
  { id: 'USDCAD', label: 'USDCAD', contract: 100_000, pip: 0.0001, quote: 'usd-base', digits: 5 },
  { id: 'XAUUSD', label: 'XAUUSD (алт)', contract: 100, pip: 0.1, quote: 'usd', digits: 2 },
  { id: 'CUSTOM', label: 'Бусад (гараар)', contract: 1, pip: 1, quote: 'custom', digits: 2 },
];

export interface SizeInput {
  balance: number;
  riskPct: number;
  entry: number;
  stop: number;
  target?: number;
  instrument: Instrument;
  /** for 'custom': 1 unit of price difference × 1 unit of size = this many USD */
  customUsdPerPoint?: number;
  leverage?: number;
  /** broker's volume step, usually 0.01 */
  step?: number;
}

export interface SizeResult {
  riskUsd: number;
  distance: number;
  pips: number;
  /** USD lost per 1 lot if the stop is hit */
  usdPerLot: number;
  lotsExact: number;
  /** rounded down to the volume step, so the risk never exceeds the plan */
  lots: number;
  actualRiskUsd: number;
  actualRiskPct: number;
  rr: number | null;
  marginUsd: number | null;
  side: 'buy' | 'sell';
  warnings: string[];
}

const floorTo = (x: number, step: number) => Math.floor(x / step + 1e-9) * step;

/** How many lots risk exactly `riskPct` of the balance between entry and stop. */
export function positionSize(i: SizeInput): SizeResult | null {
  const { balance, riskPct, entry, stop, instrument: ins } = i;
  if (!(balance > 0) || !(riskPct > 0) || !(entry > 0) || !(stop > 0) || entry === stop) return null;
  const step = i.step && i.step > 0 ? i.step : 0.01;
  const distance = Math.abs(entry - stop);
  const toUsd = ins.quote === 'usd' ? 1 : ins.quote === 'usd-base' ? 1 / entry : (i.customUsdPerPoint ?? 1);
  const usdPerLot = distance * ins.contract * toUsd;
  const riskUsd = (balance * riskPct) / 100;
  const lotsExact = riskUsd / usdPerLot;
  const lots = Number(floorTo(lotsExact, step).toFixed(2));
  const actualRiskUsd = lots * usdPerLot;
  const side = stop < entry ? 'buy' : 'sell';
  let rr: number | null = null;
  if (i.target && i.target > 0) {
    const reward = side === 'buy' ? i.target - entry : entry - i.target;
    rr = reward > 0 ? reward / distance : 0;
  }
  let marginUsd: number | null = null;
  if (i.leverage && i.leverage > 0 && ins.quote !== 'custom') {
    const notionalUsd = lots * ins.contract * (ins.quote === 'usd' ? entry : 1);
    marginUsd = notionalUsd / i.leverage;
  }
  const warnings: string[] = [];
  if (riskPct > 2) warnings.push('Нэг трейдэд дансны 2%-иас их эрсдэл хэт өндөр. Эхлэгчдэд 0.5–1% зөвлөнө.');
  if (lots < step) warnings.push(`Хамгийн бага хэмжээ (${step} лот) ч таны төлөвлөсөн эрсдэлээс их байна — стопоо ойртуул эсвэл энэ трейдийг алгас.`);
  if (rr !== null && rr < 1.5) warnings.push('R:R 1.5-аас бага: ялалт нь ялагдлаа нөхөхөд хэцүү.');
  if (marginUsd !== null && marginUsd > balance * 0.5) warnings.push('Барьцаа (margin) дансны талаас их — margin call-ын эрсдэлтэй.');
  return {
    riskUsd,
    distance,
    pips: distance / ins.pip,
    usdPerLot,
    lotsExact,
    lots,
    actualRiskUsd,
    actualRiskPct: (actualRiskUsd / balance) * 100,
    rr,
    marginUsd,
    side,
    warnings,
  };
}

/** Gain needed to win back a drawdown: −50% needs +100%. */
export const recoveryPct = (drawdownPct: number) => (drawdownPct >= 100 ? Infinity : (drawdownPct / (100 - drawdownPct)) * 100);

// ---------------------------------------------------------------- journal

export type Emotion = 'calm' | 'fomo' | 'fear' | 'revenge' | 'bored' | 'confident';
export const EMOTIONS: Record<Emotion, string> = {
  calm: '😌 Тайван',
  confident: '💪 Итгэлтэй',
  fomo: '🏃 FOMO (хоцрохоос айсан)',
  fear: '😰 Айсан',
  revenge: '😤 Хариу авах гэсэн',
  bored: '🥱 Уйдсандаа',
};

export interface Trade {
  id: string;
  /** yyyy-mm-dd */
  date: string;
  symbol: string;
  side: 'buy' | 'sell';
  lots: number;
  entry: number;
  stop: number;
  target: number;
  exit: number;
  /** planned loss in USD if the stop is hit */
  riskUsd: number;
  /** realised profit / loss in USD (from MT5 History, incl. commission/swap) */
  pnlUsd: number;
  setup: string;
  followedPlan: boolean;
  emotion: Emotion;
  notes: string;
}

export const rMultiple = (t: Pick<Trade, 'pnlUsd' | 'riskUsd'>) => (t.riskUsd > 0 ? t.pnlUsd / t.riskUsd : 0);

export interface JournalStats {
  trades: number;
  wins: number;
  winRate: number;
  netUsd: number;
  avgWinR: number;
  avgLossR: number;
  /** average R per trade = the edge */
  expectancyR: number;
  profitFactor: number | null;
  maxLossStreak: number;
  planPct: number;
  /** trades taken in FOMO / revenge / boredom */
  emotional: number;
  bySetup: { setup: string; trades: number; expectancyR: number }[];
}

export function journalStats(list: Trade[]): JournalStats {
  const trades = list.length;
  const rs = list.map(rMultiple);
  const wins = list.filter(t => t.pnlUsd > 0);
  const losses = list.filter(t => t.pnlUsd < 0);
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const grossWin = sum(wins.map(t => t.pnlUsd));
  const grossLoss = -sum(losses.map(t => t.pnlUsd));
  let streak = 0;
  let maxLossStreak = 0;
  for (const t of [...list].sort((a, b) => a.date.localeCompare(b.date))) {
    streak = t.pnlUsd < 0 ? streak + 1 : 0;
    maxLossStreak = Math.max(maxLossStreak, streak);
  }
  const groups = new Map<string, number[]>();
  list.forEach((t, i) => {
    const k = t.setup.trim() || '—';
    groups.set(k, [...(groups.get(k) ?? []), rs[i]]);
  });
  return {
    trades,
    wins: wins.length,
    winRate: trades ? (wins.length / trades) * 100 : 0,
    netUsd: sum(list.map(t => t.pnlUsd)),
    avgWinR: wins.length ? sum(wins.map(rMultiple)) / wins.length : 0,
    avgLossR: losses.length ? sum(losses.map(rMultiple)) / losses.length : 0,
    expectancyR: trades ? sum(rs) / trades : 0,
    profitFactor: grossLoss > 0 ? grossWin / grossLoss : null,
    maxLossStreak,
    planPct: trades ? (list.filter(t => t.followedPlan).length / trades) * 100 : 0,
    emotional: list.filter(t => t.emotion === 'fomo' || t.emotion === 'revenge' || t.emotion === 'bored').length,
    bySetup: [...groups.entries()].map(([setup, r]) => ({ setup, trades: r.length, expectancyR: sum(r) / r.length })).sort((a, b) => b.trades - a.trades),
  };
}

/** The journal as compact text for the AI coach (newest last, at most 40 trades). */
export function journalText(list: Trade[]): string {
  const s = journalStats(list);
  const rows = [...list]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-40)
    .map(
      (t, i) =>
        `${i + 1}. ${t.date} ${t.symbol} ${t.side} ${t.lots} lot | entry ${t.entry} stop ${t.stop} target ${t.target} exit ${t.exit} | risk $${t.riskUsd} result $${t.pnlUsd} (${rMultiple(t).toFixed(2)}R) | setup: ${t.setup || '—'} | plan: ${t.followedPlan ? 'yes' : 'NO'} | emotion: ${t.emotion}${t.notes ? ` | note: ${t.notes.slice(0, 140)}` : ''}`
    );
  return [
    `Totals: ${s.trades} trades, win rate ${s.winRate.toFixed(0)}%, expectancy ${s.expectancyR.toFixed(2)}R, net $${s.netUsd.toFixed(2)}, max losing streak ${s.maxLossStreak}, followed plan ${s.planPct.toFixed(0)}%, emotional trades ${s.emotional}.`,
    ...rows,
  ].join('\n');
}
