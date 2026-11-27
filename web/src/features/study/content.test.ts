import { describe, expect, it } from 'vitest';
import { CURRICULA } from '@/features/language/curriculum';
import { KANJI } from '@/features/kanji/data';
import { buildPlacement, scorePlacement } from './placement';
import { diffWords, similarity } from './sentences';

describe('curriculum content', () => {
  for (const lang of ['english', 'japanese'] as const) {
    it(`${lang}: unique ids, valid levels and quiz answers`, () => {
      const ids = new Set<string>();
      for (const l of CURRICULA[lang].lessons) {
        expect(ids.has(l.id), l.id).toBe(false);
        ids.add(l.id);
        expect(CURRICULA[lang].levels.some(v => v.id === l.level), l.id).toBe(true);
        for (const q of l.quiz) {
          expect(q.answer, `${l.id}: ${q.q}`).toBeGreaterThanOrEqual(0);
          expect(q.answer, `${l.id}: ${q.q}`).toBeLessThan(q.options.length);
          expect(new Set(q.options).size, `${l.id}: duplicate options`).toBe(q.options.length);
        }
      }
    });
  }
});

describe('kanji data', () => {
  it('has complete, unique entries whose examples use the kanji', () => {
    const seen = new Set<string>();
    for (const k of KANJI) {
      expect(seen.has(k.char), k.char).toBe(false);
      seen.add(k.char);
      expect(k.strokes).toBeGreaterThan(0);
      expect(k.mn).toBeTruthy();
      expect(k.on.length + k.kun.length).toBeGreaterThan(0);
      for (const e of k.examples) expect(e.word.includes(k.char), `${k.char} ${e.word}`).toBe(true);
    }
  });
});

describe('placement test', () => {
  for (const lang of ['english', 'japanese'] as const) {
    it(`${lang}: valid questions; perfect and empty answers map to top/bottom levels`, () => {
      const qs = buildPlacement(lang);
      for (const q of qs) expect(q.options[q.answer], q.id).toBeDefined();
      const perfect = scorePlacement(lang, qs, qs.map(q => q.answer));
      const none = scorePlacement(lang, qs, qs.map(() => null));
      expect(perfect.level).toBe(lang === 'english' ? 'C1' : 'N2');
      expect(none.level).toBe(lang === 'english' ? 'A1' : 'N5');
      expect(none.startLessonId).toBeTruthy();
    });
  }
});

describe('listening comparison', () => {
  it('scores similarity and marks missing words', () => {
    expect(similarity('I am a student.', 'i am a student')).toBe(1);
    expect(similarity('I am student', 'I am a student')).toBeGreaterThan(0.8);
    const d = diffWords('I am a student', 'I am student', 'english');
    expect(d.filter(t => !t.ok).map(t => t.token)).toEqual(['a']);
  });
});
