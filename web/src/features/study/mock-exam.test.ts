import { describe, expect, it } from 'vitest';
import { EXAM_LEVELS, buildExam, examMinutes, scoreExam } from './mock-exam';
import { feedbackRequest, textLength, WRITING_PROMPTS } from './writing';

let seed = 1;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

describe('mock exam', () => {
  for (const lang of ['english', 'japanese'] as const) {
    for (const level of EXAM_LEVELS[lang]) {
      it(`${lang} ${level.id}: builds every section with valid questions`, () => {
        const qs = buildExam(lang, level.id, rand);
        expect(qs.length).toBeGreaterThanOrEqual(15);
        for (const [section, n] of Object.entries(level.counts)) {
          const got = qs.filter(q => q.section === section).length;
          expect(got, `${section}`).toBeGreaterThan(0);
          expect(got).toBeLessThanOrEqual(n!);
        }
        for (const q of qs) {
          expect(q.options[q.answer]).toBeDefined();
          expect(new Set(q.options).size).toBe(q.options.length);
        }
        expect(new Set(qs.map(q => q.id)).size).toBe(qs.length);
      });
    }
  }

  it('scores per section with the sectional minimum', () => {
    const qs = buildExam('japanese', 'N5', rand);
    const all = scoreExam(qs, qs.map(q => q.answer));
    expect(all.percent).toBe(1);
    expect(all.passed).toBe(true);
    // everything right except the whole grammar section → fails on the section minimum when overall may still be ≥60%
    const noGrammar = scoreExam(qs, qs.map(q => (q.section === 'grammar' ? -1 : q.answer)));
    expect(noGrammar.sections.find(s => s.id === 'grammar')!.percent).toBe(0);
    expect(noGrammar.passed).toBe(false);
    expect(noGrammar.weakTopics.length).toBeGreaterThan(0);
    expect(examMinutes(qs)).toBeGreaterThanOrEqual(qs.length);
  });
});

describe('writing practice', () => {
  it('counts words for English and characters for Japanese', () => {
    expect(textLength('english', '  I like  green tea. ')).toBe(4);
    expect(textLength('japanese', 'わたしは がくせい です。')).toBe(11);
  });

  it('has prompts for every level and a bounded feedback request', () => {
    expect(new Set(WRITING_PROMPTS.english.map(p => p.level))).toEqual(new Set(['A2', 'B1', 'B2', 'C1', 'C2']));
    expect(new Set(WRITING_PROMPTS.japanese.map(p => p.level))).toEqual(new Set(['N5', 'N4', 'N3', 'N2', 'N1']));
    const msg = feedbackRequest('english', WRITING_PROMPTS.english[0], 'x'.repeat(10_000));
    expect(msg.length).toBeLessThan(4000); // tutor API message limit
    expect(msg).toContain('## Оноо');
  });
});
