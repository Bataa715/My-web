import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { githubLogin, pickRepos, type GithubData } from '@/lib/github/repos';

/**
 * GET ?user=<login or profile URL> → { user, repos } for the portfolio's
 * projects section. Public data only; cached for an hour (Redis + CDN) so the
 * unauthenticated GitHub limit (60 requests/hour) is never reached.
 * GITHUB_TOKEN (optional) raises the limit.
 */
export const runtime = 'nodejs';

const TTL = 3600;

export async function GET(req: Request) {
  const login = githubLogin(new URL(req.url).searchParams.get('user'));
  if (!login) return NextResponse.json({ error: 'bad_request', message: 'GitHub хэрэглэгчийн нэр буруу.' }, { status: 400 });
  const key = `gh:${login.toLowerCase()}`;
  const headers = { 'Cache-Control': `public, s-maxage=${TTL}, stale-while-revalidate=86400` };

  const hit = await redis<string | null>([['GET', key]]);
  if (hit?.[0]) return new NextResponse(hit[0], { headers: { ...headers, 'Content-Type': 'application/json' } });

  const h: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-site' };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const [u, r] = await Promise.all([
      fetch(`https://api.github.com/users/${login}`, { headers: h, cache: 'no-store' }),
      fetch(`https://api.github.com/users/${login}/repos?per_page=100&sort=pushed&type=owner`, { headers: h, cache: 'no-store' }),
    ]);
    if (u.status === 404) return NextResponse.json({ error: 'not_found', message: 'GitHub хэрэглэгч олдсонгүй.' }, { status: 404 });
    if (!u.ok || !r.ok) return NextResponse.json({ error: 'upstream', message: `GitHub алдаа (${u.status}/${r.status}).` }, { status: 502 });
    const user = await u.json();
    const data: GithubData = {
      user: { login: user.login, name: user.name ?? user.login, avatar: user.avatar_url, url: user.html_url, repos: user.public_repos, followers: user.followers, bio: user.bio ?? '' },
      repos: pickRepos(await r.json(), login),
    };
    const body = JSON.stringify(data);
    await redis([['SET', key, body, 'EX', TTL]]);
    return new NextResponse(body, { headers: { ...headers, 'Content-Type': 'application/json' } });
  } catch {
    return NextResponse.json({ error: 'upstream', message: 'GitHub-тэй холбогдож чадсангүй.' }, { status: 502 });
  }
}
