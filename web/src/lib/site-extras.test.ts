import { describe, expect, it } from 'vitest';
import { cleanExtras, EMPTY_EXTRAS, planStatus } from './site-extras';

describe('site extras', () => {
  it('drops empty entries and unsafe links', () => {
    const x = cleanExtras({ headline: 'Data Analyst', skills: ['SQL', '', 'Python'], certifications: [{ name: 'IBM Full Stack', issuer: 'IBM', year: '2025', url: 'javascript:alert(1)' }, { name: '' }] });
    expect(x.skills).toEqual(['SQL', 'Python']);
    expect(x.certifications).toEqual([{ name: 'IBM Full Stack', issuer: 'IBM', year: '2025', url: '' }]);
  });
  it('falls back to empty on garbage', () => {
    expect(cleanExtras(null)).toEqual(EMPTY_EXTRAS);
    expect(cleanExtras({ skills: 'nope' }).skills).toEqual([]);
  });

  it('keeps https favourites and song links, maps old plans to a status', () => {
    const x = cleanExtras({
      favorites: [{ title: 'Dune', image: 'https://img/d.jpg', kind: 'Ном' }, { title: 'Bad', image: 'javascript:alert(1)' }],
      song: { title: 'Song', artist: 'A', url: 'http://insecure/a.mp3', cover: 'https://img/c.jpg' },
      plans: [{ text: 'Old', done: true }, { text: 'New', done: false, status: 'doing' }],
    });
    expect(x.favorites).toEqual([{ title: 'Dune', image: 'https://img/d.jpg', kind: 'Ном' }]);
    expect(x.song).toEqual({ title: 'Song', artist: 'A', url: '', cover: 'https://img/c.jpg' });
    expect(planStatus(x.plans[0])).toBe('done');
    expect(planStatus(x.plans[1])).toBe('doing');
  });
});
