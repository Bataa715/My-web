/** Pure helpers for the couple photobooth: strip geometry, cropping, filters. */

export type BoothMode = 'together' | 'remote';
export type BoothFilter = 'bw' | 'warm' | 'soft' | 'none';
export type BoothPaper = 'cream' | 'black' | 'blush';

export interface BoothMeta {
  mode: BoothMode;
  frames: 3 | 4;
  filter: BoothFilter;
  paper: BoothPaper;
  names: { a: string; b: string };
  caption: string;
  created: number;
}

export interface BoothPart {
  name: string;
  shots: string[];
  at: number;
}

export const FILTERS: { id: BoothFilter; label: string; css: string }[] = [
  { id: 'bw', label: 'Хар цагаан', css: 'grayscale(1) contrast(1.15) brightness(1.03)' },
  { id: 'warm', label: 'Дулаан', css: 'sepia(0.28) saturate(1.15) contrast(1.05)' },
  { id: 'soft', label: 'Зөөлөн', css: 'contrast(0.92) brightness(1.08) saturate(0.9)' },
  { id: 'none', label: 'Байгалийн', css: 'none' },
];

export const PAPERS: Record<BoothPaper, { label: string; bg: string; ink: string; edge: string }> = {
  cream: { label: 'Цөцгий', bg: '#f4efe6', ink: '#1b1b1b', edge: '#e6dfd2' },
  black: { label: 'Хар', bg: '#111111', ink: '#f4efe6', edge: '#2a2a2a' },
  blush: { label: 'Ягаан', bg: '#f6dfe1', ink: '#3a1d24', edge: '#ecc9cd' },
};

/** Size of one captured photo: a full 4:3 frame, or a 2:3 half for remote mode. */
export function shotSize(mode: BoothMode): { w: number; h: number } {
  return mode === 'remote' ? { w: 480, h: 720 } : { w: 960, h: 720 };
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StripLayout {
  width: number;
  height: number;
  cells: Rect[];
  footer: Rect;
}

/** Vertical strip: N landscape 4:3 cells, then a footer for the caption. */
export function stripLayout(frames: number, width = 720): StripLayout {
  const margin = Math.round(width * 0.05);
  const gap = Math.round(width * 0.033);
  const cw = width - margin * 2;
  const ch = Math.round((cw * 3) / 4);
  const cells: Rect[] = [];
  for (let i = 0; i < frames; i++) cells.push({ x: margin, y: margin + i * (ch + gap), w: cw, h: ch });
  const footerY = margin + frames * ch + (frames - 1) * gap;
  const footerH = Math.round(width * 0.22);
  return { width, height: footerY + footerH, cells, footer: { x: margin, y: footerY, w: cw, h: footerH } };
}

/** Left/right halves of a cell (remote mode: a on the left, b on the right). */
export function halves(cell: Rect): [Rect, Rect] {
  const w = Math.floor(cell.w / 2);
  return [
    { x: cell.x, y: cell.y, w, h: cell.h },
    { x: cell.x + w, y: cell.y, w: cell.w - w, h: cell.h },
  ];
}

/** The centred source rectangle of a (sw × sh) frame that fills a (tw × th) target. */
export function coverCrop(sw: number, sh: number, tw: number, th: number): Rect {
  const target = tw / th;
  if (sw / sh > target) {
    const w = Math.round(sh * target);
    return { x: Math.round((sw - w) / 2), y: 0, w, h: sh };
  }
  const h = Math.round(sw / target);
  return { x: 0, y: Math.round((sh - h) / 2), w: sw, h };
}

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

/**
 * Applies a filter to RGBA pixels in place. Done by hand (not ctx.filter) so
 * the look is identical on Safari, which ignores canvas filters on older iOS.
 */
export function applyFilter(px: Uint8ClampedArray, filter: BoothFilter): void {
  if (filter === 'none') return;
  for (let i = 0; i < px.length; i += 4) {
    let r = px[i];
    let g = px[i + 1];
    let b = px[i + 2];
    if (filter === 'bw') {
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      const v = clamp((l - 128) * 1.18 + 128 + 4);
      r = g = b = v;
    } else if (filter === 'warm') {
      r = clamp(r * 1.07 + 10);
      g = clamp(g * 1.02 + 4);
      b = clamp(b * 0.88);
    } else if (filter === 'soft') {
      r = clamp((r - 128) * 0.9 + 128 + 12);
      g = clamp((g - 128) * 0.9 + 128 + 10);
      b = clamp((b - 128) * 0.9 + 128 + 10);
    }
    px[i] = r;
    px[i + 1] = g;
    px[i + 2] = b;
  }
}

export const normalizeBoothMeta = (v: unknown): BoothMeta => {
  const m = (v && typeof v === 'object' ? v : {}) as Partial<BoothMeta>;
  return {
    mode: m.mode === 'together' ? 'together' : 'remote',
    frames: m.frames === 3 ? 3 : 4,
    filter: FILTERS.some(f => f.id === m.filter) ? (m.filter as BoothFilter) : 'bw',
    paper: m.paper && m.paper in PAPERS ? m.paper : 'cream',
    names: {
      a: (m.names && typeof m.names.a === 'string' && m.names.a) || '',
      b: (m.names && typeof m.names.b === 'string' && m.names.b) || '',
    },
    caption: typeof m.caption === 'string' ? m.caption : '',
    created: typeof m.created === 'number' ? m.created : Date.now(),
  };
};

export const normalizePart = (v: unknown): BoothPart | null => {
  if (!v || typeof v !== 'object') return null;
  const p = v as Partial<BoothPart>;
  if (!Array.isArray(p.shots)) return null;
  return { name: typeof p.name === 'string' ? p.name : '', shots: p.shots.filter(s => typeof s === 'string'), at: Number(p.at) || 0 };
};

/** "2026.12.11" */
export const stripDate = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
};
