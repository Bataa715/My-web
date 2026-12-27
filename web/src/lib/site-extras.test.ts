import { describe, expect, it } from 'vitest';
import { cleanExtras, EMPTY_EXTRAS } from './site-extras';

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
});
