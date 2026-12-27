import { NextResponse } from 'next/server';
import { ownerId } from '@/lib/owner';
import { redis, redisConfigured } from '@/lib/redis';
import { cleanSnapshot, SNAPSHOT_MAX_BYTES } from '@/lib/site-snapshot';

/** GET → the published portfolio copy (or null); POST (owner) → publish a new copy. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KEY = 'site:snapshot';

export async function GET() {
  const r = await redis<string | null>([['GET', KEY]]);
  let snapshot = null;
  try {
    snapshot = r?.[0] ? JSON.parse(r[0]) : null;
  } catch {
    /* ignore */
  }
  return NextResponse.json({ snapshot }, { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=300' } });
}

export async function POST(req: Request) {
  if (!(await ownerId(req))) return NextResponse.json({ error: 'unauthorized', message: 'Нэвтэрнэ үү.' }, { status: 401 });
  if (!redisConfigured()) return NextResponse.json({ error: 'not_configured', message: 'Upstash Redis тохируулаагүй байна.' }, { status: 503 });
  const text = await req.text();
  if (text.length > SNAPSHOT_MAX_BYTES * 2) return NextResponse.json({ error: 'too_large', message: 'Хэт том байна.' }, { status: 413 });
  let body: unknown = null;
  try {
    body = JSON.parse(text);
  } catch {
    /* ignore */
  }
  const snap = cleanSnapshot((body as { snapshot?: unknown } | null)?.snapshot);
  if (!snap) return NextResponse.json({ error: 'empty', message: 'Нийтлэх мэдээлэл алга.' }, { status: 400 });
  const json = JSON.stringify(snap);
  if (json.length > SNAPSHOT_MAX_BYTES) return NextResponse.json({ error: 'too_large', message: 'Хэт том байна.' }, { status: 413 });
  await redis([['SET', KEY, json]]);
  return NextResponse.json({ ok: true, updatedAt: snap.updatedAt });
}
