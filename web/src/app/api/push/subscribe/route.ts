import { NextResponse } from 'next/server';
import { redis, redisConfigured, sessionUserId } from '@/lib/redis';
import { sanitizePrefs } from '@/lib/reminders';

/**
 * Daily study reminders (Web Push).
 * Env: NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:…),
 *      UPSTASH_REDIS_REST_URL / _TOKEN (subscription store), CRON_SECRET.
 *
 * GET    → { configured, publicKey }
 * POST   { subscription, prefs? } → save for the logged-in user
 * PATCH  { prefs } → update reminder times / subjects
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
  const body = (await req.json().catch(() => null)) as { subscription?: { endpoint?: string; keys?: unknown }; prefs?: unknown } | null;
  const sub = body?.subscription;
  if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || !sub.keys) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const prev = await redis<string | null>([['HGET', KEY, uid]]);
  const old = prev?.[0] ? JSON.parse(prev[0]) : {};
  const prefs = body?.prefs !== undefined ? sanitizePrefs(body.prefs) : old.prefs;
  await redis([['HSET', KEY, uid, JSON.stringify({ ...old, subscription: sub, prefs })]]);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  if (!configured()) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { prefs?: unknown } | null;
  const prev = await redis<string | null>([['HGET', KEY, uid]]);
  if (!prev?.[0]) return NextResponse.json({ error: 'not_subscribed' }, { status: 404 });
  const prefs = sanitizePrefs(body?.prefs);
  await redis([['HSET', KEY, uid, JSON.stringify({ ...JSON.parse(prev[0]), prefs })]]);
  return NextResponse.json({ ok: true, prefs });
}

export async function DELETE(req: Request) {
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await redis([['HDEL', KEY, uid]]);
  return NextResponse.json({ ok: true });
}
