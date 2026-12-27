import { createHash, randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ownerId } from '@/lib/owner';
import { pushOwner } from '@/lib/push';
import { redis, redisConfigured } from '@/lib/redis';

/**
 * POST (anyone) → leave a message for the owner, with a phone push.
 * GET (owner) → the inbox. DELETE (owner) ?id= → remove one message.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KEY = 'contact:messages';
const LIMIT_PER_HOUR = 5;

const MessageSchema = z.object({
  name: z.string().trim().min(1, 'Нэрээ бичнэ үү.').max(80),
  email: z.string().trim().email('Имэйл хаяг буруу байна.').max(160),
  message: z.string().trim().min(5, 'Захидал хэт богино байна.').max(3000),
  /** honeypot: people leave it empty, bots fill it */
  website: z.string().max(200).optional(),
});

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  at: string;
}

const bad = (status: number, message: string, error = 'bad_request') => NextResponse.json({ error, message }, { status });

export async function POST(req: Request) {
  if (!redisConfigured()) return bad(503, 'Захидлын үйлчилгээ одоогоор ажиллахгүй байна. Имэйлээр шууд бичнэ үү.', 'not_configured');
  const parsed = MessageSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return bad(400, parsed.error.issues[0]?.message ?? 'Буруу өгөгдөл.');
  const { name, email, message, website } = parsed.data;
  if (website) return NextResponse.json({ ok: true }); // silently drop bots

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  const rl = `contact:rl:${createHash('sha256').update(ip).digest('hex').slice(0, 24)}`;
  const r = await redis<number>([['INCR', rl], ['EXPIRE', rl, 3600, 'NX']]);
  if ((r?.[0] ?? 0) > LIMIT_PER_HOUR) return bad(429, 'Хэт олон захидал илгээлээ. Түр хүлээгээд дахин оролдоно уу.', 'rate_limited');

  const msg: ContactMessage = { id: randomUUID(), name, email, message, at: new Date().toISOString() };
  await redis([['LPUSH', KEY, JSON.stringify(msg)], ['LTRIM', KEY, 0, 199]]);
  await pushOwner({ title: `✉️ ${name}`, body: message.slice(0, 140), url: '/dashboard#inbox', tag: `contact-${msg.id}` }).catch(() => {});
  return NextResponse.json({ ok: true });
}

async function list(): Promise<ContactMessage[]> {
  const r = await redis<string[]>([['LRANGE', KEY, 0, 199]]);
  return (r?.[0] ?? []).flatMap(s => {
    try {
      return [JSON.parse(s) as ContactMessage];
    } catch {
      return [];
    }
  });
}

export async function GET(req: Request) {
  if (!(await ownerId(req))) return bad(401, 'Нэвтэрнэ үү.', 'unauthorized');
  return NextResponse.json({ messages: await list(), configured: redisConfigured() });
}

export async function DELETE(req: Request) {
  if (!(await ownerId(req))) return bad(401, 'Нэвтэрнэ үү.', 'unauthorized');
  const id = new URL(req.url).searchParams.get('id');
  const raw = (await redis<string[]>([['LRANGE', KEY, 0, 199]]))?.[0] ?? [];
  const hit = raw.find(s => s.includes(`"id":"${id}"`));
  if (hit) await redis([['LREM', KEY, 1, hit]]);
  return NextResponse.json({ messages: await list() });
}
