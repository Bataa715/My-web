'use client';

import { coverCrop, halves, PAPERS, stripDate, stripLayout, type BoothMeta, type Rect } from './booth-model';
import { loadImage } from './room';

/** The site's display serif (next/font gives it a generated family name). */
export function fontFamily(varName: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, r: Rect) {
  const c = coverCrop(img.naturalWidth, img.naturalHeight, r.w, r.h);
  ctx.drawImage(img, c.x, c.y, c.w, c.h, r.x, r.y, r.w, r.h);
}

/**
 * Renders the finished strip. `left` holds full frames (together mode) or the
 * left halves (remote); `right` the right halves. Missing photos stay dark.
 */
export async function composeStrip(meta: BoothMeta, left: string[], right: string[] | null): Promise<string> {
  await document.fonts?.ready;
  const L = stripLayout(meta.frames, 900);
  const paper = PAPERS[meta.paper];
  const c = document.createElement('canvas');
  c.width = L.width;
  c.height = L.height;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = paper.bg;
  ctx.fillRect(0, 0, L.width, L.height);
  // faint paper grain
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.035})`;
    ctx.fillRect(Math.random() * L.width, Math.random() * L.height, 1.5, 1.5);
  }

  const load = (src: string | undefined) => (src ? loadImage(src).catch(() => null) : Promise.resolve(null));
  const lefts = await Promise.all(L.cells.map((_, i) => load(left[i])));
  const rights = right ? await Promise.all(L.cells.map((_, i) => load(right[i]))) : [];

  L.cells.forEach((cell, i) => {
    ctx.fillStyle = '#161616';
    ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
    if (meta.mode === 'together') {
      if (lefts[i]) drawCover(ctx, lefts[i]!, cell);
    } else {
      const [a, b] = halves(cell);
      if (lefts[i]) drawCover(ctx, lefts[i]!, a);
      if (rights[i]) drawCover(ctx, rights[i]!, b);
    }
    ctx.strokeStyle = paper.edge;
    ctx.lineWidth = 2;
    ctx.strokeRect(cell.x + 1, cell.y + 1, cell.w - 2, cell.h - 2);
  });

  // footer: caption + names + date
  const f = L.footer;
  const serif = fontFamily('--font-display-face', 'Georgia, serif');
  const sans = fontFamily('--font-exo', 'system-ui, sans-serif');
  ctx.fillStyle = paper.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const names = [meta.names.a, meta.names.b].filter(Boolean).join('  ♥  ');
  const caption = meta.caption.trim() || names || 'photobooth';
  ctx.font = `italic 600 ${Math.round(f.h * 0.3)}px ${serif}`;
  ctx.fillText(caption, f.x + f.w / 2, f.y + f.h * 0.42, f.w);
  ctx.font = `700 ${Math.round(f.h * 0.1)}px ${sans}`;
  const sub = [meta.caption.trim() && names ? names : '', stripDate(meta.created)].filter(Boolean).join('   ·   ');
  ctx.globalAlpha = 0.65;
  ctx.fillText(sub.toUpperCase(), f.x + f.w / 2, f.y + f.h * 0.74, f.w);
  ctx.globalAlpha = 1;

  return c.toDataURL('image/jpeg', 0.92);
}

export function downloadDataUrl(dataUrl: string, name: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Shares the image as a file where supported (phones), otherwise downloads it. */
export async function shareImage(dataUrl: string, name: string, text: string): Promise<void> {
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text });
      return;
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return;
  }
  downloadDataUrl(dataUrl, name);
}
