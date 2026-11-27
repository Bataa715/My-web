import { NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { redis } from '@/lib/redis';

/**
 * Daily reminder job (Vercel Cron, see vercel.json). Sends a push
 * notification to everyone who subscribed and has not studied today.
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
  let sent = 0;
  let removed = 0;

  for (let i = 0; i < flat.length; i += 2) {
    const uid = flat[i];
    const rec = JSON.parse(flat[i + 1]) as { subscription: webpush.PushSubscription; lastDay?: string };
    if (rec.lastDay === day) continue;
    try {
      await webpush.sendNotification(
        rec.subscription,
        JSON.stringify({
          title: 'Өнөөдрийн хичээлээ хийх үү? 📚',
          body: 'Давталт, шинэ үгс таныг хүлээж байна — 10 минут ч хангалттай. Цувралаа бүү тасал!',
          url: '/tools/english',
        }),
        { TTL: 6 * 3600 }
      );
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) {
        await redis([['HDEL', 'push:subs', uid]]);
        removed++;
      }
    }
  }
  return NextResponse.json({ ok: true, day, sent, removed });
}
