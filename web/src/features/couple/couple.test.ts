import { describe, expect, it } from 'vitest';
import { applyFilter, coverCrop, halves, normalizeBoothMeta, normalizePart, shotSize, stripDate, stripLayout } from './booth-model';
import { checkFieldWrite, cleanImage, isImageId, isRoomId, newId, parseHash } from '@/lib/couple-store';

describe('photobooth model', () => {
  it('lays out a strip of 4:3 cells with a footer', () => {
    const L = stripLayout(4, 720);
    expect(L.cells).toHaveLength(4);
    const c = L.cells[0];
    expect(c.w / c.h).toBeCloseTo(4 / 3, 1);
    expect(L.cells[3].y + L.cells[3].h).toBe(L.footer.y);
    expect(L.height).toBe(L.footer.y + L.footer.h);
    const [a, b] = halves(c);
    expect(a.w + b.w).toBe(c.w);
    expect(b.x).toBe(c.x + a.w);
  });

  it('half shots match a half cell (2:3)', () => {
    const s = shotSize('remote');
    expect(s.w / s.h).toBeCloseTo(2 / 3);
    expect(shotSize('together').w / shotSize('together').h).toBeCloseTo(4 / 3);
  });

  it('crops the centre of a frame to cover the target', () => {
    expect(coverCrop(1920, 1080, 480, 720)).toEqual({ x: 600, y: 0, w: 720, h: 1080 });
    expect(coverCrop(1080, 1920, 960, 720)).toEqual({ x: 0, y: 555, w: 1080, h: 810 });
  });

  it('applies filters to pixels', () => {
    const px = new Uint8ClampedArray([200, 100, 50, 255]);
    applyFilter(px, 'bw');
    expect(px[0]).toBe(px[1]);
    expect(px[1]).toBe(px[2]);
    const keep = new Uint8ClampedArray([10, 20, 30, 255]);
    applyFilter(keep, 'none');
    expect([...keep]).toEqual([10, 20, 30, 255]);
  });

  it('normalizes meta and parts', () => {
    const m = normalizeBoothMeta({ frames: 7, filter: 'neon', paper: 'gold', mode: 'together' });
    expect(m).toMatchObject({ frames: 4, filter: 'bw', paper: 'cream', mode: 'together' });
    expect(normalizePart({ shots: ['a', 3, 'b'], name: 'Бат' })).toMatchObject({ shots: ['a', 'b'], name: 'Бат' });
    expect(normalizePart(null)).toBeNull();
    expect(stripDate(new Date(2026, 1, 3).getTime())).toBe('2026.02.03');
  });
});

describe('couple store validation', () => {
  it('makes and checks ids', () => {
    const id = newId();
    expect(isRoomId(id)).toBe(true);
    expect(isImageId(newId(8))).toBe(true);
    expect(isRoomId('../etc')).toBe(false);
    expect(isRoomId('short')).toBe(false);
  });

  it('parses flat HGETALL replies', () => {
    expect(parseHash(['kind', 'board', 'meta', '{}'])).toEqual({ kind: 'board', meta: '{}' });
    expect(parseHash(null)).toEqual({});
  });

  it('only allows known fields with bounded object values', () => {
    expect(checkFieldWrite('booth', 'a', { shots: [] })).toBeNull();
    expect(checkFieldWrite('booth', 'shared', {})).toBe('unknown_field');
    expect(checkFieldWrite('booth', 'kind', {})).toBe('unknown_field');
    expect(checkFieldWrite('booth', 'a', [1])).toBe('bad_value');
    expect(checkFieldWrite('booth', 'a', { big: 'x'.repeat(130_000) })).toBe('too_large');
  });

  it('accepts only real image data', () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1]).toString('base64');
    expect(cleanImage(`data:image/jpeg;base64,${jpeg}`)).toBe(jpeg);
    expect(cleanImage(Buffer.from('<svg onload=alert(1)>').toString('base64'))).toBeNull();
    expect(cleanImage('not base64 !!')).toBeNull();
    expect(cleanImage('A'.repeat(800_000))).toBeNull();
  });
});
