import { NextResponse } from 'next/server';
import { ownerId } from '@/lib/owner';
import { redis, redisConfigured } from '@/lib/redis';
import { cleanExtras, EMPTY_EXTRAS } from '@/lib/site-extras';

/** GET → the public portfolio extras; POST (owner) { extras } → saved. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KEY = 'site:extras';

export async function GET() {
  const r = await redis<string | null>([['GET', KEY]]);
  let extras = EMPTY_EXTRAS;
  try {
    extras = r?.[0] ? cleanExtras(JSON.parse(r[0])) : EMPTY_EXTRAS;
  } catch {
    /* ignore */
  }
  return NextResponse.json({ extras }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=600' } });
}

export async function POST(req: Request) {
  if (!(await ownerId(req))) return NextResponse.json({ error: 'unauthorized', message: 'Нэвтэрнэ үү.' }, { status: 401 });
  if (!redisConfigured()) return NextResponse.json({ error: 'not_configured', message: 'Upstash Redis тохируулаагүй байна.' }, { status: 503 });
  const body = (await req.json().catch(() => ({}))) as { extras?: unknown };
  const extras = cleanExtras(body.extras);
  await redis([['SET', KEY, JSON.stringify(extras)]]);
  return NextResponse.json({ extras });
}
