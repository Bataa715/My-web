import { NextResponse } from 'next/server';
import { redisConfigured, sessionUserId } from '@/lib/redis';
import { checkLimits, LIMIT_MESSAGE } from '@/lib/rate-limit';
import { hasKey, MODEL } from '@/lib/company/agents';
import { isPreset, stepsLeft, type PresetId } from '@/lib/company/model';
import { doStep, stepsPerDay } from '@/lib/company/store';

/** POST { company } → one unit of work by whoever is due (manager or worker). */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function POST(req: Request) {
  if (!redisConfigured()) return NextResponse.json({ error: 'not_configured', message: 'Upstash Redis тохируулаагүй байна.' }, { status: 503 });
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return NextResponse.json({ error: 'unauthenticated', message: 'Нэвтэрнэ үү.' }, { status: 401 });
  const limit = await checkLimits('COMPANY', uid);
  if (!limit.ok) return NextResponse.json({ error: 'rate_limited', message: LIMIT_MESSAGE[limit.reason!] }, { status: 429 });

  const body = (await req.json().catch(() => ({}))) as { company?: unknown };
  const preset: PresetId = isPreset(body.company) ? body.company : 'trading';

  const r = await doStep(uid, preset);
  const extra = { limit: stepsPerDay(), ai: hasKey(), model: MODEL };
  if ('error' in r) return NextResponse.json({ error: 'step_failed', message: r.error, ...(r.state ? { state: r.state, left: stepsLeft(r.state, stepsPerDay()) } : {}), ...extra }, { status: r.status });
  return NextResponse.json({ state: r.state, left: stepsLeft(r.state, stepsPerDay()), ...extra }, { headers: { 'Cache-Control': 'no-store' } });
}
