import { describe, expect, it } from 'vitest';
import { cacheMaterial, cleanDrill, HAIKU, plan, RequestSchema, SONNET } from './prompts';

const req = (x: Record<string, unknown>) => RequestSchema.parse({ course: 'trading', title: 'Pip', context: 'Pip бол үнийн хамгийн жижиг алхам.', ...x });

describe('learn-ai plan', () => {
  it('routes cheap jobs to Haiku and deep jobs to Sonnet', () => {
    expect(plan(req({ action: 'explain', question: 'Q', picked: 'A', correct: 'B' })).model).toBe(HAIKU);
    expect(plan(req({ action: 'simplify' })).model).toBe(HAIKU);
    expect(plan(req({ action: 'drill', topics: ['Pip'] })).model).toBe(HAIKU);
    expect(plan(req({ action: 'journal', trades: 'x' })).model).toBe(SONNET);
    expect(plan(req({ action: 'ask', messages: [{ role: 'user', content: 'Юу вэ?' }] })).model).toBe(SONNET);
  });

  it('shares answers only when they are the same for everybody', () => {
    expect(plan(req({ action: 'journal', trades: 'x' })).cacheable).toBe(false);
    expect(plan(req({ action: 'ask', messages: [{ role: 'user', content: 'a' }] })).cacheable).toBe(true);
    const long = plan(req({ action: 'ask', messages: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }, { role: 'user', content: 'c' }] }));
    expect(long.cacheable).toBe(false);
    expect(long.cachedContext).toBeTruthy();
  });

  it('cache key ignores key order but not content', () => {
    const a = req({ action: 'simplify' });
    const b = req({ action: 'simplify', title: 'Lot' });
    expect(cacheMaterial(a, plan(a))).toBe(cacheMaterial({ ...a }, plan({ ...a })));
    expect(cacheMaterial(a, plan(a))).not.toBe(cacheMaterial(b, plan(b)));
  });

  it('drops malformed drill questions', () => {
    const ok = { q: 'Q', options: ['a', 'b', 'c', 'd'], answer: 2, explain: 'e' };
    const out = cleanDrill({ questions: [ok, { ...ok, answer: 4 }, { ...ok, options: ['a', 'b'] }, { ...ok, q: '' }] });
    expect(out.questions).toEqual([ok]);
  });
});
