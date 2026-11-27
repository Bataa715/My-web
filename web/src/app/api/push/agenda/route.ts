import { NextResponse } from 'next/server';
import { redis, sessionUserId } from '@/lib/redis';
import { sanitizeAgenda } from '@/lib/agenda';

/**
 * Stores the signed-in user's upcoming items (tasks, goals, events,
 * subscription payments, today's unfinished habits) on their push record, so
 * the reminder cron can mention them. Only for users who turned reminders on.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const text = await req.text().catch(() => '');
  if (text.length > 16_000) return NextResponse.json({ error: 'too_large' }, { status: 413 });
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    /* handled below */
  }
  const agenda = sanitizeAgenda(parsed);
  if (!agenda) return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  const prev = await redis<string | null>([['HGET', 'push:subs', uid]]);
  if (!prev?.[0]) return NextResponse.json({ error: 'not_subscribed' }, { status: 404 });
  await redis([['HSET', 'push:subs', uid, JSON.stringify({ ...JSON.parse(prev[0]), agenda })]]);
  return NextResponse.json({ ok: true, count: agenda.items.length });
}
