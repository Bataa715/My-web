import { describe, expect, it } from 'vitest';
import { githubLogin, pickRepos } from './repos';

const r = (name: string, x: Record<string, unknown> = {}) => ({ name, description: null, html_url: `https://github.com/me/${name}`, homepage: null, language: 'TypeScript', stargazers_count: 0, forks_count: 0, topics: [], pushed_at: '2026-01-01T00:00:00Z', created_at: '2025-01-01T00:00:00Z', fork: false, archived: false, ...x });

describe('github', () => {
  it('reads a login from links and handles', () => {
    expect(githubLogin('https://github.com/Foo-Bar/')).toBe('Foo-Bar');
    expect(githubLogin('@foo')).toBe('foo');
    expect(githubLogin('github.com/foo?tab=repositories')).toBe('foo');
    expect(githubLogin('https://evil.com/foo')).toBeNull();
    expect(githubLogin('')).toBeNull();
  });
  it('keeps own public repos, portfolio-tagged and starred first', () => {
    const out = pickRepos([r('me'), r('fork', { fork: true }), r('old', { archived: true }), r('a', { pushed_at: '2026-06-01T00:00:00Z' }), r('b', { stargazers_count: 5 }), r('c', { topics: ['portfolio', 'react'], homepage: 'javascript:x' })], 'me');
    expect(out.map(x => x.name)).toEqual(['c', 'b', 'a']);
    expect(out[0]).toMatchObject({ topics: ['react'], homepage: '' });
  });
});
