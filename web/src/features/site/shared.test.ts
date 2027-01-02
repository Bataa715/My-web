import { describe, expect, it } from 'vitest';
import { profileUrl } from './shared';

describe('profileUrl', () => {
  it('keeps full links and completes handles', () => {
    expect(profileUrl('https://github.com/me', 'github.com')).toBe('https://github.com/me');
    expect(profileUrl('iam_onigiri.exe', 'instagram.com')).toBe('https://instagram.com/iam_onigiri.exe');
    expect(profileUrl('@me', 'instagram.com')).toBe('https://instagram.com/me');
    expect(profileUrl('facebook.com/me', 'facebook.com')).toBe('https://facebook.com/me');
    expect(profileUrl('', 'github.com')).toBe('');
  });
});
