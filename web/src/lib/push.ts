import * as webpush from 'web-push';
import { redis } from './redis';
import { OWNER_ID } from './owner';

export interface PushMessage {
  title: string;
  body: string;
  url: string;
  tag: string;
}

/** Web push to the owner's subscribed devices (every subscription when no owner id is pinned). */
export async function pushOwner(m: PushMessage): Promise<{ sent: number; configured: boolean }> {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return { sent: 0, configured: false };
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', pub, priv);

  let records: [string, string][] = [];
  if (OWNER_ID) {
    const r = await redis<string | null>([['HGET', 'push:subs', OWNER_ID]]);
    if (r?.[0]) records = [[OWNER_ID, r[0]]];
  } else {
    const flat = (await redis<string[]>([['HGETALL', 'push:subs']]))?.[0] ?? [];
    for (let i = 0; i < flat.length; i += 2) records.push([flat[i], flat[i + 1]]);
  }

  let sent = 0;
  for (const [uid, raw] of records) {
    try {
      const rec = JSON.parse(raw) as { subscription: webpush.PushSubscription };
      await webpush.sendNotification(rec.subscription, JSON.stringify(m), { TTL: 12 * 3600, urgency: 'high' });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await redis([['HDEL', 'push:subs', uid]]);
    }
  }
  return { sent, configured: true };
}
