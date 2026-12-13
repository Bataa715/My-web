import { describe, expect, it } from 'vitest';
import { readingMinutes, slugify } from './text';

describe('blog text helpers', () => {
  it('makes slugs and reading time', () => {
    expect(slugify('Миний анхны пост! React 19')).toBe('миний-анхны-пост-react-19');
    expect(slugify('!!!')).toBe('post');
    expect(readingMinutes('word '.repeat(450))).toBe(2);
  });
});
