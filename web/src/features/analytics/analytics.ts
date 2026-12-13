import { AREA_LABEL, type ActivityEvent, type Area } from '@/features/progress/rules';

export type Period = 'day' | 'week' | 'month' | 'year';

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (k: string) => new Date(`${k}T12:00:00`);
const shift = (k: string, days: number) => {
  const d = parse(k);
  d.setDate(d.getDate() + days);
  return key(d);
};

export interface Range {
  from: string;
  to: string;
  /** Chart buckets: label + the inclusive day range each one covers */
  buckets: { label: string; from: string; to: string }[];
  title: string;
}

const WEEKDAY = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];

/** The period containing `anchor`, split into chart buckets. */
export function periodRange(period: Period, anchor: string): Range {
  const a = parse(anchor);
  if (period === 'day') {
    return { from: anchor, to: anchor, buckets: [{ label: anchor.slice(5), from: anchor, to: anchor }], title: anchor };
  }
  if (period === 'week') {
    const monday = shift(anchor, -((a.getDay() + 6) % 7));
    const days = Array.from({ length: 7 }, (_, i) => shift(monday, i));
    return { from: days[0], to: days[6], buckets: days.map(d => ({ label: WEEKDAY[parse(d).getDay()], from: d, to: d })), title: `${days[0]} — ${days[6]}` };
  }
  if (period === 'month') {
    const first = key(new Date(a.getFullYear(), a.getMonth(), 1, 12));
    const n = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate();
    const days = Array.from({ length: n }, (_, i) => shift(first, i));
    return { from: days[0], to: days[n - 1], buckets: days.map(d => ({ label: String(parse(d).getDate()), from: d, to: d })), title: `${a.getFullYear()} оны ${a.getMonth() + 1}-р сар` };
  }
  const buckets = Array.from({ length: 12 }, (_, m) => {
    const from = key(new Date(a.getFullYear(), m, 1, 12));
    const to = key(new Date(a.getFullYear(), m + 1, 0, 12));
    return { label: `${m + 1}`, from, to };
  });
  return { from: buckets[0].from, to: buckets[11].to, buckets, title: `${a.getFullYear()} он` };
}

/** The period just before (for comparisons). */
export function previousAnchor(period: Period, anchor: string) {
  const a = parse(anchor);
  if (period === 'day') return shift(anchor, -1);
  if (period === 'week') return shift(anchor, -7);
  if (period === 'month') return key(new Date(a.getFullYear(), a.getMonth() - 1, 1, 12));
  return key(new Date(a.getFullYear() - 1, 0, 1, 12));
}

export const inRange = (day: string, r: { from: string; to: string }) => day >= r.from && day <= r.to;

export interface Summary {
  xp: number;
  actions: number;
  activeDays: number;
  tasksDone: number;
  focusMinutes: number;
  focusSessions: number;
  goalsDone: number;
  milestones: number;
  workouts: number;
  writing: number;
  byArea: { area: Area; label: string; count: number; xp: number }[];
  series: { label: string; xp: number; actions: number }[];
}

/** Everything the analytics page shows that comes from the activity ledger. */
export function summarize(events: ActivityEvent[], r: Range): Summary {
  const inside = events.filter(e => inRange(e.day, r));
  const count = (type: ActivityEvent['type']) => inside.filter(e => e.type === type).length;
  const areas = new Map<Area, { count: number; xp: number }>();
  for (const e of inside) {
    if (e.type === 'mission.claim') continue;
    const cur = areas.get(e.area) ?? { count: 0, xp: 0 };
    areas.set(e.area, { count: cur.count + 1, xp: cur.xp + e.xp });
  }
  const focus = inside.filter(e => e.type === 'focus.session');
  return {
    xp: inside.reduce((s, e) => s + e.xp, 0),
    actions: inside.filter(e => e.type !== 'mission.claim').length,
    activeDays: new Set(inside.map(e => e.day)).size,
    tasksDone: count('task.done'),
    focusSessions: focus.length,
    focusMinutes: focus.reduce((s, e) => s + (e.amount ?? 25), 0),
    goalsDone: count('goal.done'),
    milestones: count('goal.milestone'),
    workouts: count('workout.log'),
    writing: count('poem.write') + count('journal.entry') + count('note.create'), // past entries only
    byArea: [...areas.entries()].map(([area, v]) => ({ area, label: AREA_LABEL[area], ...v })).sort((a, b) => b.count - a.count),
    series: r.buckets.map(b => {
      const evs = inside.filter(e => inRange(e.day, b));
      return { label: b.label, xp: evs.reduce((s, e) => s + e.xp, 0), actions: evs.filter(e => e.type !== 'mission.claim').length };
    }),
  };
}

/** Relative change in %, or null when there is nothing to compare against. */
export function change(now: number, before: number): number | null {
  if (!before) return null;
  return Math.round(((now - before) / before) * 100);
}

/** Areas that grew or shrank the most compared with the previous period. */
export function areaShifts(now: Summary, before: Summary) {
  const prev = new Map(before.byArea.map(a => [a.area, a.count]));
  const all = new Set([...now.byArea.map(a => a.area), ...before.byArea.map(a => a.area)]);
  return [...all]
    .map(area => ({ area, label: AREA_LABEL[area], now: now.byArea.find(a => a.area === area)?.count ?? 0, before: prev.get(area) ?? 0 }))
    .map(x => ({ ...x, delta: x.now - x.before }))
    .sort((a, b) => b.delta - a.delta);
}

/** Share of habit check-ins done over the days of a range (0…1). */
export function habitConsistency(done: Record<string, string[]>, habitIds: string[], r: { from: string; to: string }, today: string) {
  if (!habitIds.length) return null;
  const end = r.to < today ? r.to : today;
  if (end < r.from) return null;
  let days = 0;
  let hits = 0;
  for (let d = r.from; d <= end; d = shift(d, 1)) {
    days++;
    hits += (done[d] ?? []).filter(id => habitIds.includes(id)).length;
  }
  return hits / (days * habitIds.length);
}
