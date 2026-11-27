import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkLimits, LIMIT_MESSAGE } from '@/lib/rate-limit';

/**
 * Contact form → email via Resend (https://resend.com).
 *
 * Env (server only):
 *   RESEND_API_KEY   required
 *   CONTACT_TO       your inbox
 *   CONTACT_FROM     optional sender, default "Portfolio <onboarding@resend.dev>"
 *                    (Resend's test sender can only deliver to your own Resend
 *                    account email; verify a domain to send from it)
 *   CONTACT_PER_DAY  optional per-visitor daily limit, default 5
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(10).max(4000),
  /** Honeypot: real people leave it empty */
  website: z.string().max(0).optional().or(z.literal('')),
});

const configured = () => !!process.env.RESEND_API_KEY && !!process.env.CONTACT_TO;

export async function GET() {
  return NextResponse.json({ configured: configured() });
}

export async function POST(req: Request) {
  if (!configured()) return NextResponse.json({ error: 'not_configured' }, { status: 503 });

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (!process.env.CONTACT_PER_DAY) process.env.CONTACT_PER_DAY = '5';
  const limit = await checkLimits('CONTACT', `ip:${ip}`);
  if (!limit.ok) return NextResponse.json({ error: 'rate_limited', message: LIMIT_MESSAGE[limit.reason!] }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'bad_request', message: 'Нэр, зөв имэйл, 10-аас дээш тэмдэгттэй мессеж оруулна уу.' }, { status: 400 });
  }
  const { name, email, message, website } = parsed.data;
  if (website) return NextResponse.json({ ok: true }); // silently drop bots

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO],
      reply_to: email,
      subject: `Портфолио: ${name}-с ирсэн мессеж`,
      text: `Нэр: ${name}\nИмэйл: ${email}\n\n${message}`,
    }),
    cache: 'no-store',
  }).catch(() => null);

  if (!res?.ok) {
    console.error('[contact] resend', res?.status);
    return NextResponse.json({ error: 'upstream', message: 'Илгээж чадсангүй. Дараа дахин оролдоно уу.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
