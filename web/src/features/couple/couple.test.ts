import { describe, expect, it } from 'vitest';
import {
  emptyPerson,
  isVague,
  normalizePerson,
  normalizeShared,
  overlap,
  pruneChecks,
  stepsDone,
  toggleLimited,
  weekDates,
  weekScore,
} from './vision-model';
import { applyFilter, coverCrop, halves, normalizeBoothMeta, normalizePart, shotSize, stripDate, stripLayout } from './booth-model';
import { checkFieldWrite, cleanImage, isImageId, isRoomId, newId, parseHash } from '@/lib/couple-store';

describe('vision board model', () => {
  it('flags vague statements and accepts concrete ones', () => {
    expect(isVague('Амжилт')).toBe(true);
    expect(isVague('Илүү сайн болох')).toBe(true);
    expect(isVague('аз жаргалтай')).toBe(true);
    expect(isVague('Тайван!')).toBe(true);
    expect(isVague('Дуртай ажлаасаа тогтмол орлоготой')).toBe(false);
    expect(isVague('Сард 2 ном унших')).toBe(false);
    expect(isVague('7 цаг унтах')).toBe(false);
    expect(isVague('')).toBe(false);
  });

  it('keeps at most N choices, dropping the oldest', () => {
    expect(toggleLimited(['a', 'b', 'c'], 'd', 3)).toEqual(['b', 'c', 'd']);
    expect(toggleLimited(['a', 'b'], 'a', 3)).toEqual(['b']);
    expect(overlap(['health', 'work', 'love'], ['love', 'travel', 'health'])).toEqual(['health', 'love']);
  });

  it('normalizes partial or broken documents', () => {
    const p = normalizePerson({ feel: ['Тайван', 1, 'Итгэлтэй', 'Зоригтой', 'Бүтээлч'], areas: ['health', 'nope'], images: [{ id: 'x', area: 'health' }, null] });
    expect(p.feel).toEqual(['Тайван', 'Итгэлтэй', 'Зоригтой']);
    expect(p.areas).toEqual(['health']);
    expect(p.images).toHaveLength(1);
    expect(normalizePerson(null)).toEqual(emptyPerson());
    expect(normalizeShared({ areas: ['love', 'work', 'money', 'peace'] }).areas).toEqual(['love', 'work', 'money']);
  });

  it('tracks progress through the steps', () => {
    const p = normalizePerson({
      feel: ['Тайван'],
      day: 'Өглөө гүйнэ',
      areas: ['health', 'work', 'love'],
      words: { health: '7 хоногт 3 удаа дасгал', work: 'Амжилт', love: 'Утасгүй болзоо' },
      actions: { health: { daily: 'Алхах', weekly: '', monthly: '' } },
    });
    expect(stepsDone(p)).toEqual([true, true, false, false, false, false]);
  });

  it('builds a Monday-first week and scores daily check-ins', () => {
    const w = weekDates(new Date(2026, 11, 11)); // Friday
    expect(w[0]).toBe('2026-12-07');
    expect(w[6]).toBe('2026-12-13');
    const p = normalizePerson({
      areas: ['health', 'work'],
      actions: { health: { daily: 'Алхах' }, work: { daily: 'Гүнзгий ажил' } },
      checks: { '2026-12-07': ['health', 'work'], '2026-12-08': ['health'] },
    });
    expect(weekScore(p, w)).toBeCloseTo(3 / 14);
  });

  it('prunes old check-ins', () => {
    const out = pruneChecks({ '2026-01-01': ['a'], '2026-12-10': ['a'], '2026-12-11': [] }, new Date(2026, 11, 11));
    expect(Object.keys(out)).toEqual(['2026-12-10']);
  });
});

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
    expect(checkFieldWrite('board', 'shared', { us: 'x' })).toBeNull();
    expect(checkFieldWrite('booth', 'shared', {})).toBe('unknown_field');
    expect(checkFieldWrite('board', 'kind', {})).toBe('unknown_field');
    expect(checkFieldWrite('board', 'a', [1])).toBe('bad_value');
    expect(checkFieldWrite('board', 'a', { big: 'x'.repeat(130_000) })).toBe('too_large');
  });

  it('accepts only real image data', () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1]).toString('base64');
    expect(cleanImage(`data:image/jpeg;base64,${jpeg}`)).toBe(jpeg);
    expect(cleanImage(Buffer.from('<svg onload=alert(1)>').toString('base64'))).toBeNull();
    expect(cleanImage('not base64 !!')).toBeNull();
    expect(cleanImage('A'.repeat(800_000))).toBeNull();
  });
});
