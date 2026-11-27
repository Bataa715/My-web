import { describe, expect, it } from 'vitest';
import { moveSection, normalizeOrder, readingMinutes, slugify, visibleSections, PORTFOLIO_SECTIONS } from './layout';

const ALL = PORTFOLIO_SECTIONS.map(s => s.id);

describe('portfolio layout', () => {
  it('defaults to the built-in order', () => {
    expect(normalizeOrder(undefined)).toEqual(ALL);
  });

  it('keeps a saved order, drops junk and appends new sections in place', () => {
    const order = normalizeOrder(['projects', 'about', 'nope', 'projects', 'education', 'skills', 'contact', 'tools']);
    // new sections go right after the section that precedes them by default (projects)
    expect(order).toEqual(['projects', 'certificates', 'blog', 'about', 'education', 'skills', 'contact', 'tools']);
    expect(new Set(order).size).toBe(ALL.length);
  });

  it('hides sections', () => {
    expect(visibleSections(null, ['blog', 'tools', 'x'])).toEqual(ALL.filter(id => id !== 'blog' && id !== 'tools'));
  });

  it('moves sections within bounds', () => {
    expect(moveSection(['about', 'skills'], 'skills', -1)).toEqual(['skills', 'about']);
    expect(moveSection(['about', 'skills'], 'about', -1)).toEqual(['about', 'skills']);
  });

  it('makes slugs and reading time', () => {
    expect(slugify('Миний анхны пост! React 19')).toBe('миний-анхны-пост-react-19');
    expect(slugify('!!!')).toBe('post');
    expect(readingMinutes('word '.repeat(450))).toBe(2);
  });
});
