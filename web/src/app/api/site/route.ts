import { NextResponse } from 'next/server';
import { ownerId } from '@/lib/owner';
import { redis, redisConfigured } from '@/lib/redis';
import { cleanExtras, EMPTY_EXTRAS } from '@/lib/site-extras';

/** GET → the public portfolio extras; POST (owner) { extras } → saved. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KEY = 'site:extras';

export async function GET(req: Request) {
  const r = await redis<string | null>([['GET', KEY]]);
  let extras = EMPTY_EXTRAS;
  try {
    extras = r?.[0] ? cleanExtras(JSON.parse(r[0])) : EMPTY_EXTRAS;
  } catch {
    /* ignore */
  }
  // ?fresh → the owner, who must see their own saves at once; visitors get a short shared cache.
  const fresh = new URL(req.url).searchParams.has('fresh');
  return NextResponse.json({ extras }, { headers: { 'Cache-Control': fresh ? 'private, no-store' : 'public, s-maxage=15, stale-while-revalidate=30' } });
}

export async function POST(req: Request) {
  if (!(await ownerId(req))) return NextResponse.json({ error: 'unauthorized', message: 'Нэвтэрнэ үү.' }, { status: 401 });
  if (!redisConfigured()) return NextResponse.json({ error: 'not_configured', message: 'Upstash Redis тохируулаагүй байна.' }, { status: 503 });
  const body = (await req.json().catch(() => ({}))) as { extras?: unknown };
  const extras = cleanExtras(body.extras);
  await redis([['SET', KEY, JSON.stringify(extras)]]);
  return NextResponse.json({ extras });
}
