import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkLimits, LIMIT_MESSAGE } from '@/lib/rate-limit';
import { verifyUser } from '@/lib/verify-user';
import { aiGate, noteAiError, recordUsage } from '@/lib/ai-control';
import { buildAssistantSystem } from '@/features/assistant/prompt';

/**
 * MyWord AI — general personal assistant.
 *
 * Env (server only): ANTHROPIC_API_KEY (required), ASSISTANT_MODEL (optional,
 * falls back to TUTOR_MODEL), ANTHROPIC_BASE_URL, ASSISTANT_PER_10MIN /
 * ASSISTANT_PER_DAY / ASSISTANT_PER_MONTH limits.
 *
 * The browser only sends the personal data the user ticked for this message
 * (`context`); nothing is read from the database here.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DEFAULT_MODEL = 'claude-sonnet-5-5';

const schema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(8000) }))
    .min(1)
    .max(40),
  context: z.string().max(12000).optional(),
});

const fail = (status: number, error: string, message: string) => NextResponse.json({ error, message }, { status });

/** Lets the page know whether AI answers are available (no key → the browser assistant is used). */
export async function GET() {
  return NextResponse.json({ configured: !!process.env.ANTHROPIC_API_KEY });
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fail(503, 'not_configured', 'MyWord AI тохируулагдаагүй байна: серверт ANTHROPIC_API_KEY алга.');

  const userId = await verifyUser(req.headers.get('x-session-token'));
  if (!userId) return fail(401, 'unauthorized', 'Нэвтэрсэн байх шаардлагатай.');
  const gate = await aiGate('assistant');
  if (!gate.ok) return fail(gate.status, 'paused', gate.message);
  const limit = await checkLimits('ASSISTANT', userId);
  if (!limit.ok) return fail(429, 'rate_limited', LIMIT_MESSAGE[limit.reason!]);

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return fail(400, 'bad_request', 'Хүсэлтийн формат буруу байна.');
  }
  if (body.messages[body.messages.length - 1].role !== 'user') return fail(400, 'bad_request', 'Сүүлийн мессеж хэрэглэгчийнх байх ёстой.');

  let upstream: Response;
  try {
    const base = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '');
    upstream = await fetch(`${base}/v1/messages`, {
      method: 'POST',
      headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.ASSISTANT_MODEL || process.env.TUTOR_MODEL || DEFAULT_MODEL,
        max_tokens: 2000,
        system: buildAssistantSystem(body.context, new Date().toISOString().slice(0, 10)),
        messages: body.messages,
      }),
      cache: 'no-store',
    });
  } catch {
    return fail(502, 'upstream', 'AI үйлчилгээнд холбогдож чадсангүй.');
  }
  if (!upstream.ok) {
    const detail = (await upstream.text().catch(() => '')).slice(0, 500);
    if (/credit balance/i.test(detail)) void noteAiError(detail);
    console.error('[assistant] upstream error', upstream.status, detail);
    return fail(502, 'upstream', `AI үйлчилгээ алдаа буцаалаа (${upstream.status}).`);
  }
  const json = (await upstream.json()) as { content?: { type: string; text?: string }[]; usage?: Record<string, number> };
  void recordUsage('assistant', process.env.ASSISTANT_MODEL || process.env.TUTOR_MODEL || DEFAULT_MODEL, json.usage);
  const text = (json.content ?? []).filter(b => b.type === 'text').map(b => b.text ?? '').join('').trim();
  if (!text) return fail(502, 'upstream', 'AI хоосон хариу буцаалаа. Дахин оролдоно уу.');
  return NextResponse.json({ text });
}
