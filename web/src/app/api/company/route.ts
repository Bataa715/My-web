import { NextResponse } from 'next/server';
import { z } from 'zod';
import { redisConfigured, sessionUserId } from '@/lib/redis';
import { checkLimits, LIMIT_MESSAGE } from '@/lib/rate-limit';
import { hasKey, MODEL } from '@/lib/company/agents';
import { addDirective, ceoVerdict, initialState, PRESETS, stepsLeft, type CompanyState, type PresetId } from '@/lib/company/model';
import { load, remove, save, stepsPerDay } from '@/lib/company/store';

/**
 * The CEO's console for the AI company.
 *   GET  → { state, limit, left, ai, model }
 *   POST { action, ... } → create | settings | directive | verdict | autopilot | reset
 * Signed-in users only (x-session-token); state lives in Upstash Redis.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

function view(state: CompanyState | null) {
  return { state, limit: stepsPerDay(), left: state ? stepsLeft(state, stepsPerDay()) : stepsPerDay(), ai: hasKey(), model: MODEL };
}

async function auth(req: Request) {
  if (!redisConfigured()) return { res: json({ error: 'not_configured', message: 'Upstash Redis тохируулаагүй байна.' }, 503) };
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return { res: json({ error: 'unauthenticated', message: 'Нэвтэрнэ үү.' }, 401) };
  return { uid };
}

export async function GET(req: Request) {
  const a = await auth(req);
  if (!a.uid) return a.res;
  const s = await load(a.uid);
  if (s === 'error') return json({ error: 'store_error', message: 'Хадгалах сантай холбогдож чадсангүй.' }, 502);
  return json(view(s));
}

const Body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('create'), name: z.string().max(60).optional(), preset: z.enum(['studio', 'newsletter', 'agency']), mission: z.string().max(800).optional(), ceoName: z.string().max(40).optional() }),
  z.object({ action: z.literal('settings'), name: z.string().max(60), mission: z.string().max(800) }),
  z.object({ action: z.literal('directive'), text: z.string().min(1).max(600) }),
  z.object({ action: z.literal('verdict'), taskId: z.string().max(20), verdict: z.enum(['approved', 'rejected']), comment: z.string().max(400).optional() }),
  z.object({ action: z.literal('autopilot'), on: z.boolean() }),
  z.object({ action: z.literal('reset') }),
]);

export async function POST(req: Request) {
  const a = await auth(req);
  if (!a.uid) return a.res;
  const limit = await checkLimits('COMPANY', a.uid);
  if (!limit.ok) return json({ error: 'rate_limited', message: LIMIT_MESSAGE[limit.reason!] }, 429);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'bad_request', message: 'Буруу хүсэлт.' }, 400);
  const b = parsed.data;

  if (b.action === 'reset') {
    await remove(a.uid);
    return json(view(null));
  }

  const current = await load(a.uid);
  if (current === 'error') return json({ error: 'store_error', message: 'Хадгалах сантай холбогдож чадсангүй.' }, 502);

  let next: CompanyState | null = null;
  if (b.action === 'create') {
    if (current) return json({ error: 'exists', message: 'Компани аль хэдийн байгуулагдсан.' }, 409);
    next = initialState({ name: b.name, preset: b.preset as PresetId, mission: b.mission, ceoName: b.ceoName }, Date.now(), !hasKey());
  } else {
    if (!current) return json({ error: 'not_found', message: 'Эхлээд компаниа байгуулна уу.' }, 404);
    if (b.action === 'settings')
      next = { ...current, company: { ...current.company, name: b.name.trim() || PRESETS[current.company.preset].name, mission: b.mission.trim() || current.company.mission }, version: current.version + 1 };
    if (b.action === 'directive') next = addDirective(current, b.text);
    if (b.action === 'verdict') next = ceoVerdict(current, b.taskId, b.verdict, b.comment ?? '');
    if (b.action === 'autopilot') next = { ...current, company: { ...current.company, autopilot: b.on }, version: current.version + 1 };
  }
  if (!next || !(await save(a.uid, next))) return json({ error: 'store_error', message: 'Хадгалж чадсангүй.' }, 502);
  return json(view(next));
}
