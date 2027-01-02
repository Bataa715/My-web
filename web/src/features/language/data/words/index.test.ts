import { describe, expect, it } from 'vitest';
import { ALL_ENGLISH_WORDS, ENGLISH_WORD_TARGET } from './index';

describe('English word list', () => {
  it('has exactly the target number of words, all unique and complete', () => {
    expect(ALL_ENGLISH_WORDS).toHaveLength(ENGLISH_WORD_TARGET);
    const keys = ALL_ENGLISH_WORDS.map(w => w.word.toLowerCase());
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(ALL_ENGLISH_WORDS.map(w => w.id)).size).toBe(keys.length);
    for (const w of ALL_ENGLISH_WORDS) expect(w.word && w.mn && w.example).toBeTruthy();
  });
  it('covers every level', () => {
    for (const l of ['A1', 'A2', 'B1', 'B2', 'C1']) expect(ALL_ENGLISH_WORDS.filter(w => w.level === l).length).toBeGreaterThan(150);
  });
});
