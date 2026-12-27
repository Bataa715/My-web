import { describe, expect, it } from 'vitest';
import { cleanSnapshot } from './site-snapshot';

describe('cleanSnapshot', () => {
  it('keeps only public profile fields and valid docs', () => {
    const s = cleanSnapshot({
      profile: { name: 'A', email: 'a@b.c', portfolioPublic: true, learningGoals: { x: 1 }, bio: '' },
      collections: {
        experiences: [{ id: 'e1', data: { title: 'Analyst' } }, { id: '', data: {} }, { nope: 1 }, { id: 'e2', data: 'x' }],
        hobbies: 'bad',
        secret: [{ id: 's', data: {} }],
      },
    });
    expect(s?.profile).toEqual({ name: 'A', email: 'a@b.c' });
    expect(s?.collections.experiences).toEqual([{ id: 'e1', data: { title: 'Analyst' } }]);
    expect(s?.collections.hobbies).toEqual([]);
    expect(s?.collections).not.toHaveProperty('secret');
  });

  it('returns null for empty or malformed input', () => {
    expect(cleanSnapshot(null)).toBeNull();
    expect(cleanSnapshot({ profile: {}, collections: {} })).toBeNull();
    expect(cleanSnapshot([1, 2])).toBeNull();
  });
});
