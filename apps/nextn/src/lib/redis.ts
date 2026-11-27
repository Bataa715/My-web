/**
 * Minimal Upstash Redis REST client (no SDK). Returns null when Redis is not
 * configured (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN) or unreachable.
 */
export function redisConfigured(): boolean {
  return !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;
}

export async function redis<T = unknown>(commands: (string | number)[][]): Promise<T[] | null> {
  if (!redisConfigured()) return null;
  try {
    const res = await fetch(`${process.env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(commands.map(c => c.map(String))),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const out = (await res.json()) as { result?: T; error?: string }[];
    return out.map(o => o.result as T);
  } catch {
    return null;
  }
}

/** Shared login check for API routes: the site's session token → user id. */
export async function sessionUserId(token: string | null): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!token || !url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/app_me`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'x-session-token': token },
      body: '{}',
      cache: 'no-store',
    });
    const user = res.ok ? ((await res.json()) as { id?: string } | null) : null;
    return user?.id ?? null;
  } catch {
    return null;
  }
}
