import { NextResponse } from 'next/server';
import { AI_FEATURES, clearAiError, cleanControl, getControl, setControl, spendSummary } from '@/lib/ai-control';
import { ownerId } from '@/lib/owner';
import { redisConfigured } from '@/lib/redis';

/**
 * The AI switchboard (owner only).
 *   GET  → { control, spend, features, keySet, redis }
 *   POST { control } | { action: 'clearError' }
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const json = (b: unknown, status = 200) => NextResponse.json(b, { status, headers: { 'Cache-Control': 'no-store' } });

async function view() {
  const [control, spend] = await Promise.all([getControl(), spendSummary()]);
  return { control, spend, features: AI_FEATURES, keySet: !!process.env.ANTHROPIC_API_KEY, redis: redisConfigured() };
}

export async function GET(req: Request) {
  if (!(await ownerId(req))) return json({ error: 'unauthorized', message: 'Нэвтэрнэ үү.' }, 401);
  return json(await view());
}

export async function POST(req: Request) {
  if (!(await ownerId(req))) return json({ error: 'unauthorized', message: 'Нэвтэрнэ үү.' }, 401);
  if (!redisConfigured()) return json({ error: 'not_configured', message: 'Upstash Redis тохируулаагүй байна.' }, 503);
  const body = (await req.json().catch(() => ({}))) as { control?: unknown; action?: string };
  if (body.action === 'clearError') await clearAiError();
  if (body.control) await setControl(cleanControl(body.control));
  return json(await view());
}
