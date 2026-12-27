import { describe, expect, it } from 'vitest';
import { LESSONS, QUESTIONS, lessonText } from './index';

describe('trading curriculum', () => {
  it('has 10 complete lessons', () => {
    expect(LESSONS).toHaveLength(10);
    for (const l of LESSONS) {
      expect(l.sections.length).toBeGreaterThanOrEqual(4);
      expect(l.lab.steps.length).toBeGreaterThanOrEqual(4);
      expect(l.summary.length).toBeGreaterThanOrEqual(3);
      expect(l.quiz).toHaveLength(6);
      expect(lessonText(l).length).toBeGreaterThan(1500);
    }
    expect(new Set(LESSONS.map(l => l.id)).size).toBe(LESSONS.length);
  });

  it('has well-formed questions', () => {
    expect(new Set(QUESTIONS.map(q => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) {
      expect(q.options).toHaveLength(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.explain.length).toBeGreaterThan(20);
    }
  });
});
