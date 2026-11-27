import { NextResponse } from 'next/server';
import { redis, redisConfigured, sessionUserId } from '@/lib/redis';

/**
 * Daily study reminders (Web Push).
 * Env: NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:…),
 *      UPSTASH_REDIS_REST_URL / _TOKEN (subscription store), CRON_SECRET.
 *
 * GET    → { configured, publicKey }
 * POST   { subscription } → save for the logged-in user
 * DELETE → remove
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KEY = 'push:subs';

function configured() {
  return !!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && !!process.env.VAPID_PRIVATE_KEY && redisConfigured();
}

export async function GET() {
  return NextResponse.json({ configured: configured(), publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null });
}

export async function POST(req: Request) {
  if (!configured()) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { subscription?: { endpoint?: string; keys?: unknown } } | null;
  const sub = body?.subscription;
  if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || !sub.keys) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const prev = await redis<string | null>([['HGET', KEY, uid]]);
  const old = prev?.[0] ? JSON.parse(prev[0]) : {};
  await redis([['HSET', KEY, uid, JSON.stringify({ ...old, subscription: sub })]]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await redis([['HDEL', KEY, uid]]);
  return NextResponse.json({ ok: true });
}
