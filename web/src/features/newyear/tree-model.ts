/** Pure state helpers for the New Year tree page. */

export type OrnamentKind = 'ball' | 'bell' | 'candy' | 'star' | 'heart' | 'snow' | 'gift' | 'wish';
export type LightMode = 'twinkle' | 'steady' | 'chase' | 'off';

export interface Ornament {
  id: string;
  kind: OrnamentKind;
  color: string;
  /** position inside the tree's 400 × 520 drawing */
  x: number;
  y: number;
  wish?: string;
}

export interface TreeState {
  ornaments: Ornament[];
  lights: LightMode;
  /** ISO dates (local) the tree was watered */
  watered: string[];
}

export const EMPTY_TREE: TreeState = { ornaments: [], lights: 'twinkle', watered: [] };
export const MAX_ORNAMENTS = 60;

export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const dayNumber = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
};

/** Days since the last watering (Infinity if never). */
export function daysDry(watered: string[], today = new Date()): number {
  if (!watered.length) return Infinity;
  const last = [...watered].sort().pop()!;
  return dayNumber(isoDay(today)) - dayNumber(last);
}

/** 0–100: a watered tree is fresh; it fades over three dry days. */
export function health(watered: string[], today = new Date()): number {
  const d = daysDry(watered, today);
  if (d === Infinity) return 55;
  return [100, 85, 60][d] ?? 30;
}

/** Consecutive days watered, ending today or yesterday. */
export function streak(watered: string[], today = new Date()): number {
  const days = new Set(watered.map(dayNumber));
  let n = dayNumber(isoDay(today));
  if (!days.has(n)) n -= 1;
  let s = 0;
  while (days.has(n)) {
    s++;
    n--;
  }
  return s;
}

export function water(state: TreeState, today = new Date()): TreeState {
  const d = isoDay(today);
  if (state.watered.includes(d)) return state;
  return { ...state, watered: [...state.watered, d].sort().slice(-90) };
}

/** The four stacked tiers of foliage: [apex y, half width at the base, base y]. */
export const TIERS: [number, number, number][] = [
  [70, 62, 175],
  [120, 108, 265],
  [190, 150, 355],
  [260, 175, 445],
];

/** Whether a point is on the tree's foliage (inside any tier, small margin). */
export function onTree(x: number, y: number): boolean {
  return TIERS.some(([top, half, base]) => y >= top && y <= base + 6 && Math.abs(x - 200) <= (half * (y - top)) / (base - top) + 4);
}

export function sanitizeTree(v: unknown): TreeState {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<TreeState>;
  const kinds: OrnamentKind[] = ['ball', 'bell', 'candy', 'star', 'heart', 'snow', 'gift', 'wish'];
  return {
    ornaments: Array.isArray(o.ornaments)
      ? o.ornaments
          .filter(x => x && typeof x.id === 'string' && kinds.includes(x.kind) && Number.isFinite(x.x) && Number.isFinite(x.y))
          .slice(0, MAX_ORNAMENTS)
      : [],
    lights: o.lights === 'steady' || o.lights === 'chase' || o.lights === 'off' ? o.lights : 'twinkle',
    watered: Array.isArray(o.watered) ? o.watered.filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) : [],
  };
}

/** Bulb positions along three sagging garlands across the tree. */
export function garland(): { x: number; y: number; i: number }[] {
  const out: { x: number; y: number; i: number }[] = [];
  const rows = [
    { y: 175, half: 62, sag: 14, n: 7 },
    { y: 265, half: 108, sag: 18, n: 10 },
    { y: 355, half: 150, sag: 22, n: 13 },
  ];
  let i = 0;
  for (const r of rows) {
    for (let k = 0; k < r.n; k++) {
      const u = k / (r.n - 1);
      const y = r.y + Math.sin(u * Math.PI) * r.sag - (u - 0.5) * 18;
      // spread across the foliage width at this height, not past its edge
      const x = 200 + (u * 2 - 1) * Math.min(r.half, halfWidth(y) * 0.86);
      out.push({ x, y, i: i++ });
    }
  }
  return out;
}

/** Half the foliage width at height y (widest tier covering it). */
export function halfWidth(y: number): number {
  return Math.max(0, ...TIERS.filter(([t, , b]) => y >= t && y <= b).map(([t, h, b]) => (h * (y - t)) / (b - t)));
}
