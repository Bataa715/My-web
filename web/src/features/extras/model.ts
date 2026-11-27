/** Pure helpers for the smaller tools (subscriptions, reading, decisions, world clock). */

/* ── Subscriptions ──────────────────────────────────── */

export type Cycle = 'monthly' | 'yearly';

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The next renewal on or after `today`, stepping forward from the first billing date. */
export function nextRenewal(start: string, cycle: Cycle, today: string): string {
  if (!start) return '';
  const s = new Date(`${start}T12:00:00`);
  const day = s.getDate();
  for (let i = 0; i < 1200; i++) {
    const months = cycle === 'monthly' ? i : i * 12;
    const d = new Date(s.getFullYear(), s.getMonth() + months, 1, 12);
    // keep the billing day, clamped to short months (31 → 30/28)
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    const k = key(d);
    if (k >= today) return k;
  }
  return start;
}

export const monthlyCost = (amount: number, cycle: Cycle) => (cycle === 'yearly' ? amount / 12 : amount);

export function daysUntil(date: string, today: string) {
  return Math.round((new Date(`${date}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86_400_000);
}

/* ── Reading ────────────────────────────────────────── */

export type BookStatus = 'want' | 'reading' | 'done';

export function readingProgress(current: number, total: number) {
  if (!total || total <= 0) return 0;
  return Math.max(0, Math.min(1, current / total));
}

/* ── Decisions ──────────────────────────────────────── */

export interface WeightedOption {
  label: string;
  weight: number;
}

/** Pick an index with probability proportional to weight; `rand` ∈ [0,1). */
export function weightedPick(options: WeightedOption[], rand = Math.random()): number {
  const usable = options.map(o => Math.max(0, o.weight || 0));
  const total = usable.reduce((s, w) => s + w, 0);
  if (!options.length || total <= 0) return -1;
  let r = rand * total;
  for (let i = 0; i < usable.length; i++) {
    r -= usable[i];
    if (r < 0) return i;
  }
  return usable.findLastIndex(w => w > 0);
}

/* ── World clock ────────────────────────────────────── */

/** Minutes the zone is ahead of UTC at `at` (handles daylight saving). */
export function tzOffsetMinutes(timeZone: string, at = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return Math.round((asUtc - Math.floor(at.getTime() / 60_000) * 60_000) / 60_000);
}

export function formatOffset(min: number) {
  const sign = min >= 0 ? '+' : '−';
  const a = Math.abs(min);
  return `UTC${sign}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
}

export function isValidZone(tz: string) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}
