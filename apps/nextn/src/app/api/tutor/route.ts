import { NextResponse } from 'next/server';
import { z } from 'zod';
import { buildSystemPrompt, parseTutorOutput } from '@/features/tutor/prompts';
import type { TutorError, TutorRequest } from '@/features/tutor/types';

/**
 * AI language tutor endpoint.
 *
 * Env (server only — never exposed to the browser):
 *   ANTHROPIC_API_KEY   required; without it the endpoint answers 503 "not_configured"
 *   TUTOR_MODEL         optional model id (default below)
 *   ANTHROPIC_BASE_URL  optional API base URL (e.g. a proxy); default https://api.anthropic.com
 *
 * Only signed-in users of this site may call it: the browser's session token is
 * checked against Supabase (`app_me`) before any model call is made.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DEFAULT_MODEL = 'claude-sonnet-5-5';
const MAX_TOKENS: Record<TutorRequest['mode'], number> = {
  correct: 1400,
  chat: 700,
  drill: 2200,
  ask: 1600,
};

const schema = z.object({
  lang: z.enum(['english', 'japanese']),
  mode: z.enum(['correct', 'chat', 'drill', 'ask']),
  level: z.string().min(2).max(4),
  topic: z.string().max(120).optional(),
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(4000) }))
    .min(1)
    .max(40),
  memory: z
    .object({
      weakTopics: z.array(z.string().max(80)).max(8),
      recentMistakes: z.array(z.string().max(240)).max(10),
    })
    .optional(),
});

function fail(status: number, error: TutorError['error'], message: string) {
  return NextResponse.json<TutorError>({ error, message }, { status });
}

/* ── Session check against the site's own Supabase auth ── */
async function verifyUser(token: string | null): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!token || !url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/app_me`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'x-session-token': token,
      },
      body: '{}',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string } | null;
    return user?.id ?? null;
  } catch {
    return null;
  }
}

/* ── Simple per-user rate limit (per server instance) ── */
const WINDOW_MS = 10 * 60_000;
const MAX_CALLS = 60;
const calls = new Map<string, number[]>();
function rateLimited(userId: string): boolean {
  const now = Date.now();
  const recent = (calls.get(userId) ?? []).filter(t => now - t < WINDOW_MS);
  recent.push(now);
  calls.set(userId, recent);
  return recent.length > MAX_CALLS;
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return fail(
      503,
      'not_configured',
      'AI багш тохируулагдаагүй байна: серверт ANTHROPIC_API_KEY орчны хувьсагч алга.'
    );
  }

  const userId = await verifyUser(req.headers.get('x-session-token'));
  if (!userId) return fail(401, 'unauthorized', 'Нэвтэрсэн байх шаардлагатай.');
  if (rateLimited(userId)) {
    return fail(429, 'rate_limited', 'Хэт олон хүсэлт илгээлээ. Хэдэн минут хүлээгээд дахин оролдоно уу.');
  }

  let body: TutorRequest;
  try {
    body = schema.parse(await req.json());
  } catch {
    return fail(400, 'bad_request', 'Хүсэлтийн формат буруу байна.');
  }
  if (body.messages[body.messages.length - 1].role !== 'user') {
    return fail(400, 'bad_request', 'Сүүлийн мессеж хэрэглэгчийнх байх ёстой.');
  }

  let upstream: Response;
  try {
    const base = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '');
    upstream = await fetch(`${base}/v1/messages`, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.TUTOR_MODEL || DEFAULT_MODEL,
        max_tokens: MAX_TOKENS[body.mode],
        system: buildSystemPrompt(body),
        messages: body.messages,
      }),
      cache: 'no-store',
    });
  } catch {
    return fail(502, 'upstream', 'AI үйлчилгээнд холбогдож чадсангүй.');
  }

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => '');
    console.error('[tutor] upstream error', upstream.status, detail.slice(0, 500));
    return fail(502, 'upstream', `AI үйлчилгээ алдаа буцаалаа (${upstream.status}).`);
  }

  const json = (await upstream.json()) as { content?: { type: string; text?: string }[] };
  const text = (json.content ?? [])
    .filter(b => b.type === 'text')
    .map(b => b.text ?? '')
    .join('')
    .trim();

  const parsed = parseTutorOutput(body.mode, text);
  if (!parsed) {
    console.error('[tutor] could not parse model output', text.slice(0, 500));
    return fail(502, 'upstream', 'AI-ийн хариуг уншиж чадсангүй. Дахин оролдоно уу.');
  }
  return NextResponse.json(parsed);
}
