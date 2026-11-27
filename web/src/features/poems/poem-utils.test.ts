import { describe, expect, it } from 'vitest';
import { firstLine, isEmptyPoem, matchesQuery, poemStats, sortPoems, type Poem } from './poem-utils';

const poem = (over: Partial<Poem>): Poem => ({
  id: 'x', title: '', body: '', favorite: false, collection: '', createdAt: 0, updatedAt: 0, ...over,
});

describe('poem utils', () => {
  it('counts lines, stanzas and words', () => {
    const body = 'Уулын орой\nцасан цагаан\n\nТалын салхи\n  \nнамуухан үлээнэ\n';
    expect(poemStats(body)).toEqual({ lines: 4, stanzas: 3, words: 8 });
    expect(poemStats('   \n ')).toEqual({ lines: 0, stanzas: 0, words: 0 });
  });

  it('previews the first non-empty line', () => {
    expect(firstLine('\n\n  Эхний мөр  \nхоёр')).toBe('Эхний мөр');
    expect(firstLine('')).toBe('');
  });

  it('detects empty poems', () => {
    expect(isEmptyPoem({ title: ' ', body: '\n' })).toBe(true);
    expect(isEmptyPoem({ title: 'А', body: '' })).toBe(false);
  });

  it('sorts favourites first, then newest', () => {
    const list = [poem({ id: 'a', updatedAt: 3 }), poem({ id: 'b', updatedAt: 1, favorite: true }), poem({ id: 'c', updatedAt: 5 })];
    expect(sortPoems(list).map(p => p.id)).toEqual(['b', 'c', 'a']);
  });

  it('searches title and body, ignoring case', () => {
    const p = poem({ title: 'Намар', body: 'Шар навч унана' });
    expect(matchesQuery(p, 'НАВЧ')).toBe(true);
    expect(matchesQuery(p, 'намар')).toBe(true);
    expect(matchesQuery(p, 'өвөл')).toBe(false);
    expect(matchesQuery(p, '  ')).toBe(true);
  });
});
