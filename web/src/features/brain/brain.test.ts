import { describe, expect, it } from 'vitest';
import { backlinks, findByTitle, linkEdges, matchesNote, parseTags, relatedNotes, sortNotes, toNote, wikiLinks, type Note } from './notes-model';
import { layoutGraph } from './graph-layout';
import { normalizeUrl } from './BookmarksApp';

const note = (id: string, over: Partial<Note> = {}): Note => ({ ...toNote(id, {}), ...over });

describe('notes', () => {
  it('reads [[wiki links]] once each', () => {
    expect(wikiLinks('see [[React]] and [[ SQL ]], again [[React]]')).toEqual(['React', 'SQL']);
    expect(wikiLinks('no links [here]')).toEqual([]);
  });

  it('finds backlinks and graph edges by title, ignoring case', () => {
    const react = note('a', { title: 'React' });
    const hooks = note('b', { title: 'Hooks', body: 'part of [[react]]' });
    const orphan = note('c', { title: 'Orphan', body: '[[Missing]]' });
    const all = [react, hooks, orphan];
    expect(backlinks(react, all).map(n => n.id)).toEqual(['b']);
    expect(findByTitle('HOOKS', all)?.id).toBe('b');
    expect(linkEdges(all)).toEqual([['b', 'a']]);
  });

  it('suggests notes that share tags, best match first', () => {
    const base = note('a', { tags: ['js', 'web'] });
    const all = [base, note('b', { tags: ['js'] }), note('c', { tags: ['js', 'web'] }), note('d', { tags: ['go'] }), note('e', { tags: ['js'], archived: true })];
    expect(relatedNotes(base, all).map(n => n.id)).toEqual(['c', 'b']);
  });

  it('parses tags, sorts pinned first and filters by text and tag', () => {
    expect(parseTags('Web, #js ,web\nSQL')).toEqual(['web', 'js', 'sql']);
    const list = sortNotes([note('a', { updatedAt: 3 }), note('b', { pinned: true, updatedAt: 1 }), note('c', { updatedAt: 5 })]);
    expect(list.map(n => n.id)).toEqual(['b', 'c', 'a']);
    const n = note('x', { title: 'Docker', body: 'containers', tags: ['devops'] });
    expect(matchesNote(n, 'contain', null)).toBe(true);
    expect(matchesNote(n, '', 'devops')).toBe(true);
    expect(matchesNote(n, '', 'web')).toBe(false);
  });

  it('lays out a graph deterministically inside the view box', () => {
    const ids = ['a', 'b', 'c', 'd'];
    const one = layoutGraph(ids, [['a', 'b']]);
    expect(layoutGraph(ids, [['a', 'b']])).toEqual(one);
    for (const p of one.values()) {
      expect(Math.abs(p.x)).toBeLessThanOrEqual(341);
      expect(Math.abs(p.y)).toBeLessThanOrEqual(251);
    }
  });
});

describe('bookmarks', () => {
  it('accepts web addresses and rejects other schemes', () => {
    expect(normalizeUrl('example.com/a')).toBe('https://example.com/a');
    expect(normalizeUrl('http://x.mn')).toBe('http://x.mn/');
    expect(normalizeUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeUrl('  ')).toBeNull();
  });
});
