export interface Repo {
  name: string;
  description: string;
  url: string;
  homepage: string;
  language: string;
  stars: number;
  forks: number;
  topics: string[];
  pushedAt: string;
  createdAt: string;
}

export interface GithubData {
  user: { login: string; name: string; avatar: string; url: string; repos: number; followers: number; bio: string };
  repos: Repo[];
}

/** "https://github.com/foo", "github.com/foo/", "@foo", "foo" → "foo" */
export function githubLogin(v: string | undefined | null): string | null {
  const s = (v ?? '').trim().replace(/^@/, '');
  const m = s.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/?(?:[?#].*)?$/i) ?? s.match(/^([A-Za-z0-9-]{1,39})$/);
  return m ? m[1] : null;
}

interface RawRepo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  pushed_at: string;
  created_at: string;
  fork: boolean;
  archived: boolean;
  private?: boolean;
}

/**
 * Own, public, non-archived repos: ones tagged with the "portfolio" topic
 * first, then by stars, then by last push. The profile README repo is left out.
 */
export function pickRepos(raw: RawRepo[], login: string): Repo[] {
  const score = (r: RawRepo) => ((r.topics ?? []).includes('portfolio') ? 1e9 : 0) + r.stargazers_count * 1e6 + Date.parse(r.pushed_at) / 1e7;
  return raw
    .filter(r => !r.fork && !r.archived && !r.private && r.name.toLowerCase() !== login.toLowerCase())
    .sort((a, b) => score(b) - score(a))
    .map(r => ({
      name: r.name,
      description: r.description ?? '',
      url: r.html_url,
      homepage: r.homepage && /^https?:\/\//.test(r.homepage) ? r.homepage : '',
      language: r.language ?? '',
      stars: r.stargazers_count,
      forks: r.forks_count,
      topics: (r.topics ?? []).filter(t => t !== 'portfolio').slice(0, 6),
      pushedAt: r.pushed_at,
      createdAt: r.created_at,
    }));
}
