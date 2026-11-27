import { NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { redis, sessionUserId } from '@/lib/redis';
import { buildMessage, sanitizePrefs, type ReminderSlot } from '@/lib/reminders';
import { checkLimits } from '@/lib/rate-limit';
import { buildAgendaMessage, sanitizeAgenda } from '@/lib/agenda';

/** Sends one reminder to the caller's own device so they can see how it looks. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!(await checkLimits('PUSH_TEST', uid)).ok) return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  const raw = await redis<string | null>([['HGET', 'push:subs', uid]]);
  if (!raw?.[0]) return NextResponse.json({ error: 'not_subscribed' }, { status: 404 });
  const rec = JSON.parse(raw[0]) as { subscription: webpush.PushSubscription; prefs?: unknown; agenda?: unknown };
  const body = (await req.json().catch(() => ({}))) as { slot?: ReminderSlot };
  const slot: ReminderSlot = body.slot === 'morning' ? 'morning' : 'evening';
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', pub, priv);
  const prefs = sanitizePrefs(rec.prefs);
  const agenda = sanitizeAgenda(rec.agenda);
  const agendaMsg = buildAgendaMessage(slot, agenda, agenda?.day ?? '', prefs.alerts);
  try {
    await webpush.sendNotification(rec.subscription, JSON.stringify(buildMessage(slot, prefs, Date.now() / 86_400_000)), { TTL: 600 });
    if (agendaMsg) await webpush.sendNotification(rec.subscription, JSON.stringify(agendaMsg), { TTL: 600 });
  } catch {
    return NextResponse.json({ error: 'send_failed' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
