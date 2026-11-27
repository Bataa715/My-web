import { NextResponse } from 'next/server';
import { redis, sessionUserId } from '@/lib/redis';

/** Marks that the user studied today, so the evening reminder is skipped. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { day?: string } | null;
  const day = body?.day && /^\d{4}-\d{2}-\d{2}$/.test(body.day) ? body.day : null;
  if (!day) return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  const prev = await redis<string | null>([['HGET', 'push:subs', uid]]);
  if (prev?.[0]) {
    await redis([['HSET', 'push:subs', uid, JSON.stringify({ ...JSON.parse(prev[0]), lastDay: day })]]);
  }
  return NextResponse.json({ ok: true });
}
