import { NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { redis } from '@/lib/redis';
import { buildMessage, sanitizePrefs, slotForUtcHour, type ReminderSlot } from '@/lib/reminders';
import { buildAgendaMessage, sanitizeAgenda } from '@/lib/agenda';

/**
 * Reminder job (Vercel Cron, see vercel.json), run twice a day:
 *  - morning (?slot=morning, 01:00 UTC = 09:00 UB): today's plan, to those who chose mornings
 *  - evening (12:00 UTC = 20:00 UB): a nudge to those who chose evenings and have not studied today
 * Vercel calls it with "Authorization: Bearer <CRON_SECRET>".
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function today(tz: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', pub, priv);

  const all = await redis<string[]>([['HGETALL', 'push:subs']]);
  const flat = all?.[0] ?? [];
  const day = today(process.env.REMINDER_TZ || 'Asia/Ulaanbaatar');
  const q = new URL(req.url).searchParams.get('slot');
  const slot: ReminderSlot = q === 'morning' || q === 'evening' ? q : slotForUtcHour(new Date().getUTCHours());
  const dayIndex = Math.floor(Date.parse(day) / 86_400_000);
  let sent = 0;
  let removed = 0;

  for (let i = 0; i < flat.length; i += 2) {
    const uid = flat[i];
    const rec = JSON.parse(flat[i + 1]) as { subscription: webpush.PushSubscription; lastDay?: string; prefs?: unknown; agenda?: unknown };
    const prefs = sanitizePrefs(rec.prefs);
    if (!prefs.slots.includes(slot)) continue;
    const messages = [];
    // Study nudge: in the evening only when the user has not studied today
    if (!(slot === 'evening' && rec.lastDay === day)) messages.push(buildMessage(slot, prefs, dayIndex));
    const agendaMsg = buildAgendaMessage(slot, sanitizeAgenda(rec.agenda), day, prefs.alerts);
    if (agendaMsg) messages.push(agendaMsg);
    try {
      for (const m of messages) {
        await webpush.sendNotification(rec.subscription, JSON.stringify(m), { TTL: 6 * 3600 });
        sent++;
      }
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) {
        await redis([['HDEL', 'push:subs', uid]]);
        removed++;
      }
    }
  }
  return NextResponse.json({ ok: true, day, slot, sent, removed });
}
