import { NextResponse } from 'next/server';
import { checkLimits, LIMIT_MESSAGE } from '@/lib/rate-limit';

/** Generous defaults: a board saves on every pause while typing. */
if (!process.env.COUPLE_PER_10MIN) process.env.COUPLE_PER_10MIN = '400';
if (!process.env.COUPLE_PER_DAY) process.env.COUPLE_PER_DAY = '4000';

export const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export const unavailable = () =>
  json({ error: 'not_configured', message: 'Хуваалцах сан (Redis) тохируулаагүй байна.' }, 503);

/** Counts a write against the visitor's limits; returns a response when over. */
export async function limitWrite(req: Request): Promise<NextResponse | null> {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  const limit = await checkLimits('COUPLE', `ip:${ip}`);
  return limit.ok ? null : json({ error: 'rate_limited', message: LIMIT_MESSAGE[limit.reason!] }, 429);
}
