import { NextResponse } from 'next/server';
import { z } from 'zod';
import { redisConfigured, sessionUserId } from '@/lib/redis';
import { checkLimits, LIMIT_MESSAGE } from '@/lib/rate-limit';
import { hasKey, MODEL } from '@/lib/company/agents';
import { addDirective, ceoVerdict, cleanProfile, initialState, isPreset, PRESET_IDS, PRESETS, stepsLeft, type CompanyState, type PresetId } from '@/lib/company/model';
import type { Market } from '@/lib/company/market';
import { load, marketFor, remove, save, stepsPerDay } from '@/lib/company/store';

/**
 * The CEO's console for the AI companies (one of each type per user).
 *   GET  ?company=trading|instagram → { state, limit, left, ai, model, market?, founded }
 *   POST { company, action, ... }  → create | settings | directive | verdict | autopilot | reset
 * Signed-in users only (x-session-token); state lives in Upstash Redis.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function view(uid: string, preset: PresetId, state: CompanyState | null) {
  const others = await Promise.all(PRESET_IDS.filter(p => p !== preset).map(async p => [p, (await load(uid, p)) ?? null] as const));
  const founded: Partial<Record<PresetId, boolean>> = { [preset]: !!state };
  for (const [p, s] of others) founded[p] = !!s && s !== 'error';
  let market: Market | undefined;
  if (preset === 'trading') market = state ? await marketFor(state) : await marketFor(initialState({ preset: 'trading' }));
  return { state, limit: stepsPerDay(), left: state ? stepsLeft(state, stepsPerDay()) : stepsPerDay(), ai: hasKey(), model: MODEL, market, founded };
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
  const q = new URL(req.url).searchParams.get('company');
  const preset: PresetId = isPreset(q) ? q : 'trading';
  const s = await load(a.uid, preset);
  if (s === 'error') return json({ error: 'store_error', message: 'Хадгалах сантай холбогдож чадсангүй.' }, 502);
  return json(await view(a.uid, preset, s));
}

const Company = z.enum(PRESET_IDS as [PresetId, ...PresetId[]]);
const Profile = z.record(z.string(), z.string().max(200)).optional();

const Body = z.discriminatedUnion('action', [
  z.object({ company: Company, action: z.literal('create'), name: z.string().max(60).optional(), mission: z.string().max(800).optional(), ceoName: z.string().max(40).optional(), profile: Profile }),
  z.object({ company: Company, action: z.literal('settings'), name: z.string().max(60), mission: z.string().max(800), profile: Profile }),
  z.object({ company: Company, action: z.literal('directive'), text: z.string().min(1).max(600) }),
  z.object({ company: Company, action: z.literal('verdict'), taskId: z.string().max(20), verdict: z.enum(['approved', 'rejected']), comment: z.string().max(400).optional() }),
  z.object({ company: Company, action: z.literal('autopilot'), on: z.boolean() }),
  z.object({ company: Company, action: z.literal('reset') }),
]);

export async function POST(req: Request) {
  const a = await auth(req);
  if (!a.uid) return a.res;
  const limit = await checkLimits('COMPANY', a.uid);
  if (!limit.ok) return json({ error: 'rate_limited', message: LIMIT_MESSAGE[limit.reason!] }, 429);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'bad_request', message: 'Буруу хүсэлт.' }, 400);
  const b = parsed.data;
  const preset = b.company;

  if (b.action === 'reset') {
    await remove(a.uid, preset);
    return json(await view(a.uid, preset, null));
  }

  const current = await load(a.uid, preset);
  if (current === 'error') return json({ error: 'store_error', message: 'Хадгалах сантай холбогдож чадсангүй.' }, 502);

  let next: CompanyState | null = null;
  if (b.action === 'create') {
    if (current) return json({ error: 'exists', message: 'Энэ компани аль хэдийн байгуулагдсан.' }, 409);
    next = initialState({ name: b.name, preset, mission: b.mission, ceoName: b.ceoName, profile: b.profile }, Date.now(), !hasKey());
  } else {
    if (!current) return json({ error: 'not_found', message: 'Эхлээд компаниа байгуулна уу.' }, 404);
    if (b.action === 'settings')
      next = {
        ...current,
        company: {
          ...current.company,
          name: b.name.trim() || PRESETS[preset].name,
          mission: b.mission.trim() || current.company.mission,
          profile: b.profile ? cleanProfile(preset, b.profile) : current.company.profile,
        },
        version: current.version + 1,
      };
    if (b.action === 'directive') next = addDirective(current, b.text);
    if (b.action === 'verdict') next = ceoVerdict(current, b.taskId, b.verdict, b.comment ?? '');
    if (b.action === 'autopilot') next = { ...current, company: { ...current.company, autopilot: b.on }, version: current.version + 1 };
  }
  if (!next || !(await save(a.uid, next))) return json({ error: 'store_error', message: 'Хадгалж чадсангүй.' }, 502);
  return json(await view(a.uid, preset, next));
}
