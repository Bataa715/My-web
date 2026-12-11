'use client';

import { coverCrop } from './booth-model';
import { loadImage } from './room';
import { fontFamily } from './strip';

export interface WallItem {
  emoji: string;
  label: string;
  text: string;
}

export interface WallpaperInput {
  width: number;
  height: number;
  year: number;
  title: string;
  subtitle: string;
  feelings: string[];
  items: WallItem[];
  daily: string[];
  images: string[];
}

const BG = '#f4eee3';
const INK = '#1d1a16';
const ACCENT = '#d69a1f';

/** Breaks text into lines that fit `max` px; at most `limit` lines (last one ellipsised). */
export function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, limit: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width <= max || !line) line = t;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > limit) {
    const cut = lines.slice(0, limit);
    let last = cut[limit - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > max) last = last.slice(0, -1);
    cut[limit - 1] = `${last}…`;
    return cut;
  }
  return lines;
}

/** Grid of photos filling a rectangle (1–6 images). */
async function mosaic(ctx: CanvasRenderingContext2D, srcs: string[], x: number, y: number, w: number, h: number, gap: number) {
  const imgs = (await Promise.all(srcs.slice(0, 6).map(s => loadImage(s).catch(() => null)))).filter(Boolean) as HTMLImageElement[];
  if (!imgs.length) {
    ctx.fillStyle = '#e7dccb';
    ctx.fillRect(x, y, w, h);
    return;
  }
  const n = imgs.length;
  const cols = n === 1 ? 1 : n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const ch = (h - gap * (rows - 1)) / rows;
  imgs.forEach((img, i) => {
    const r = Math.floor(i / cols);
    // stretch the last row's items to fill it
    const inRow = r === rows - 1 ? n - r * cols : cols;
    const iw = (w - gap * (inRow - 1)) / inRow;
    const c = i - r * cols;
    const dx = x + c * (iw + gap);
    const dy = y + r * (ch + gap);
    const crop = coverCrop(img.naturalWidth, img.naturalHeight, iw, ch);
    ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, dx, dy, iw, ch);
  });
}

export async function renderWallpaper(o: WallpaperInput): Promise<string> {
  await document.fonts?.ready;
  const c = document.createElement('canvas');
  c.width = o.width;
  c.height = o.height;
  const ctx = c.getContext('2d')!;
  const serif = fontFamily('--font-display-face', 'Georgia, serif');
  const sans = fontFamily('--font-exo', 'system-ui, sans-serif');
  const portrait = o.height > o.width;
  const u = Math.min(o.width, o.height) / 100; // 1% of the short side

  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, o.width, o.height);

  // photo area
  const pad = u * 5;
  const photo = portrait
    ? { x: pad, y: pad * 3.2, w: o.width - pad * 2, h: o.height * 0.42 }
    : { x: pad, y: pad, w: o.width * 0.56 - pad * 1.5, h: o.height - pad * 2 };
  await mosaic(ctx, o.images, photo.x, photo.y, photo.w, photo.h, u * 1.2);

  // text column
  const tx = portrait ? pad : photo.x + photo.w + pad * 1.4;
  const tw = portrait ? o.width - pad * 2 : o.width - tx - pad;
  let y = portrait ? photo.y + photo.h + u * 8 : pad + u * 6;

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ACCENT;
  ctx.font = `800 ${u * 3}px ${sans}`;
  ctx.fillText(`${o.year} · VISION BOARD`, tx, y);
  y += u * 8.5;

  ctx.fillStyle = INK;
  ctx.font = `italic 600 ${u * 8}px ${serif}`;
  for (const l of wrap(ctx, o.title, tw, 2)) {
    ctx.fillText(l, tx, y);
    y += u * 8;
  }
  if (o.subtitle) {
    ctx.font = `600 ${u * 2.8}px ${sans}`;
    ctx.globalAlpha = 0.6;
    ctx.fillText(o.subtitle, tx, y);
    ctx.globalAlpha = 1;
    y += u * 5;
  }

  if (o.feelings.length) {
    ctx.font = `700 ${u * 2.6}px ${sans}`;
    let fx = tx;
    for (const f of o.feelings) {
      const w = ctx.measureText(f).width + u * 3;
      ctx.strokeStyle = INK;
      ctx.lineWidth = u * 0.25;
      ctx.beginPath();
      ctx.roundRect(fx, y - u * 3, w, u * 4.4, u * 2.2);
      ctx.stroke();
      ctx.fillText(f, fx + u * 1.5, y);
      fx += w + u * 1.2;
    }
    y += u * 6.5;
  }

  ctx.strokeStyle = ACCENT;
  ctx.lineWidth = u * 0.35;
  ctx.beginPath();
  ctx.moveTo(tx, y);
  ctx.lineTo(tx + tw, y);
  ctx.stroke();
  y += u * 6;

  const bottom = o.height - pad - (o.daily.length ? u * 12 : 0);
  for (const it of o.items) {
    if (y > bottom - u * 6) break;
    ctx.fillStyle = INK;
    ctx.font = `800 ${u * 2.4}px ${sans}`;
    ctx.globalAlpha = 0.55;
    ctx.fillText(`${it.emoji}  ${it.label.toUpperCase()}`, tx, y);
    ctx.globalAlpha = 1;
    y += u * 4.4;
    ctx.font = `600 ${u * 3.4}px ${sans}`;
    for (const l of wrap(ctx, it.text, tw, 2)) {
      ctx.fillText(l, tx, y);
      y += u * 4.4;
    }
    y += u * 2.6;
  }

  if (o.daily.length) {
    ctx.fillStyle = INK;
    ctx.font = `800 ${u * 2.3}px ${sans}`;
    ctx.fillText('ӨДӨР БҮР', tx, o.height - pad - u * 6.5);
    ctx.font = `600 ${u * 2.7}px ${sans}`;
    const line = wrap(ctx, o.daily.join('  ·  '), tw, 1)[0] ?? '';
    ctx.fillText(line, tx, o.height - pad - u * 2);
  }

  return c.toDataURL('image/jpeg', 0.9);
}
