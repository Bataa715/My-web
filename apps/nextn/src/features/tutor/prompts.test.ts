import { describe, expect, it } from 'vitest';
import { buildSystemPrompt, extractJson, parseTutorOutput } from './prompts';

describe('tutor output parsing', () => {
  it('extracts JSON surrounded by prose and code fences', () => {
    const out = extractJson('Here:\n```json\n{"a": "x {not a brace} \\"q\\"", "b": 1}\n```\nthanks');
    expect(out).toEqual({ a: 'x {not a brace} "q"', b: 1 });
  });

  it('parses a correction', () => {
    const r = parseTutorOutput(
      'correct',
      JSON.stringify({
        verdict: 'incorrect',
        original: 'I am go to work yesterday.',
        corrected: 'I went to work yesterday.',
        explanation_mn: 'went',
        practice: [{ question: 'q', answer: 'a' }],
      })
    );
    expect(r?.mode).toBe('correct');
    if (r?.mode === 'correct') {
      expect(r.data.corrected).toBe('I went to work yesterday.');
      expect(r.data.alternatives).toEqual([]);
    }
  });

  it('drops malformed drill questions', () => {
    const r = parseTutorOutput(
      'drill',
      '{"title":"t","questions":[{"type":"mc","prompt":"p","options":["a","b"],"answer":7},{"type":"fill","prompt":"I ___","answer":"went"}]}'
    );
    expect(r?.mode === 'drill' && r.data.questions.length).toBe(1);
  });

  it('rejects replies without JSON', () => {
    expect(parseTutorOutput('chat', 'sorry, no json')).toBeNull();
  });

  it('builds scenario-specific chat prompts in Mongolian-teacher mode', () => {
    const p = buildSystemPrompt({
      lang: 'japanese',
      mode: 'chat',
      level: 'N5',
      topic: 'restaurant',
      messages: [{ role: 'user', content: 'x' }],
    });
    expect(p).toMatch(/waiter/);
    expect(p).toMatch(/Mongolian/);
  });
});
