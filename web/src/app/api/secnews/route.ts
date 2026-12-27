import { NextResponse } from 'next/server';
import { ownerId } from '@/lib/owner';
import { redis } from '@/lib/redis';
import { buildDigest, checkUrgent, readNews } from '@/lib/secnews/digest';

/**
 * Owner only.
 *   GET ?day=YYYY-MM-DD → { digest, days, alerts }
 *   POST { action: 'refresh' } → build tonight's brief now (at most once per 15 min)
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

const json = (b: unknown, status = 200) => NextResponse.json(b, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET(req: Request) {
  if (!(await ownerId(req))) return json({ error: 'unauthorized', message: 'Нэвтэрнэ үү.' }, 401);
  const day = new URL(req.url).searchParams.get('day') ?? undefined;
  return json(await readNews(day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined));
}

export async function POST(req: Request) {
  if (!(await ownerId(req))) return json({ error: 'unauthorized', message: 'Нэвтэрнэ үү.' }, 401);
  const lock = await redis<string | null>([['SET', 'secnews:refresh-lock', '1', 'NX', 'EX', 900]]);
  if (lock && lock[0] !== 'OK') return json({ error: 'rate_limited', message: 'Сая шинэчилсэн. 15 минутын дараа дахин оролдоно уу.' }, 429);
  await checkUrgent();
  await buildDigest(false);
  return json(await readNews());
}
