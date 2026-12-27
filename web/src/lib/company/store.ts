/**
 * Company storage (Upstash Redis, server-side so the scheduled job can work
 * while the CEO is away) and the "do one step of work" service.
 * Each user can run one company of each type at the same time.
 *
 *   co:<uid>:<preset>        the whole CompanyState as JSON
 *   co:active                set of "<uid>:<preset>" whose autopilot is on (for the daily job)
 *   co:lock:<uid>:<preset>   short lock so two steps never run at once
 *   co:<uid>                 legacy single-company key, moved on first load
 */

import { redis } from '@/lib/redis';
import { hasKey, runStep, AgentError } from './agents';
import { parseWatchlist, type Market } from './market';
import { loadMarket } from './market-data';
import { applyManager, applyWorker, DEFAULT_STEPS_PER_DAY, isPreset, isState, nextStep, normalize, spendStep, type CompanyState, type PresetId } from './model';

export const stepsPerDay = () => {
  const n = Number(process.env.COMPANY_STEPS_PER_DAY);
  return Number.isFinite(n) && n > 0 ? Math.min(500, Math.floor(n)) : DEFAULT_STEPS_PER_DAY;
};

const key = (uid: string, p: PresetId) => `co:${uid}:${p}`;
const member = (uid: string, p: PresetId) => `${uid}:${p}`;

function parse(raw: string | null | undefined): CompanyState | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    return isState(v) ? normalize(v) : null;
  } catch {
    return null;
  }
}

export async function load(uid: string, preset: PresetId): Promise<CompanyState | null | 'error'> {
  const r = await redis<string | null>([['GET', key(uid, preset)], ['GET', `co:${uid}`]]);
  if (!r) return 'error';
  const s = parse(r[0]);
  if (s) return s;
  // a company saved before there were several per user
  const legacy = parse(r[1]);
  if (legacy && legacy.company.preset === preset) {
    if (await save(uid, legacy)) await redis([['DEL', `co:${uid}`], ['SREM', 'co:active', uid]]);
    return legacy;
  }
  return null;
}

export async function save(uid: string, s: CompanyState): Promise<boolean> {
  const p = s.company.preset;
  const r = await redis([
    ['SET', key(uid, p), JSON.stringify(s)],
    s.company.autopilot ? ['SADD', 'co:active', member(uid, p)] : ['SREM', 'co:active', member(uid, p)],
  ]);
  return !!r;
}

export async function remove(uid: string, preset: PresetId): Promise<boolean> {
  return !!(await redis([['DEL', key(uid, preset)], ['SREM', 'co:active', member(uid, preset)]]));
}

/** Companies with autopilot on, for the daily job. */
export async function activeCompanies(): Promise<{ uid: string; preset: PresetId }[]> {
  const r = await redis<string[]>([['SMEMBERS', 'co:active']]);
  const out: { uid: string; preset: PresetId }[] = [];
  for (const m of r?.[0] ?? []) {
    const i = m.lastIndexOf(':');
    const preset = m.slice(i + 1);
    if (i > 0 && isPreset(preset)) out.push({ uid: m.slice(0, i), preset });
  }
  return out;
}

/** The trading desk's market snapshot (cached); undefined for other companies. */
export async function marketFor(s: CompanyState): Promise<Market | undefined> {
  if (s.company.preset !== 'trading') return undefined;
  const symbols = parseWatchlist(s.company.profile.watchlist || 'BTC, ETH, SOL');
  return loadMarket(symbols.length ? symbols : ['BTC-USD']);
}

/**
 * Runs one unit of work (the manager plans/reviews, or the worker delivers)
 * and saves the result. Returns the new state, or an error message.
 */
export async function doStep(uid: string, preset: PresetId): Promise<{ state: CompanyState } | { error: string; status: number; state?: CompanyState }> {
  const lockKey = `co:lock:${uid}:${preset}`;
  const lock = await redis<string | null>([['SET', lockKey, '1', 'NX', 'EX', 120]]);
  if (!lock) return { error: 'Хадгалах сантай холбогдож чадсангүй.', status: 502 };
  if (lock[0] !== 'OK') return { error: 'Ажилтнууд одоо ажиллаж байна.', status: 409 };
  try {
    const loaded = await load(uid, preset);
    if (loaded === 'error') return { error: 'Хадгалах сантай холбогдож чадсангүй.', status: 502 };
    if (!loaded) return { error: 'Компани олдсонгүй.', status: 404 };
    const withDemo = { ...loaded, company: { ...loaded.company, demo: !hasKey() } };
    const spent = spendStep(withDemo, stepsPerDay());
    if (!spent) return { error: 'Өнөөдрийн ажлын хязгаарт хүрлээ. Маргааш үргэлжилнэ.', status: 429, state: withDemo };

    const next = nextStep(spent);
    const market = await marketFor(spent);
    const result = await runStep(spent, next, market);
    const state = result.agent === 'manager' ? applyManager(spent, result.out) : applyWorker(spent, result.out, result.taskId);
    await save(uid, state);
    return { state };
  } catch (e) {
    if (e instanceof AgentError) return { error: e.message, status: e.status };
    console.error('[company] step failed', e);
    return { error: 'Алхам амжилтгүй боллоо.', status: 500 };
  } finally {
    await redis([['DEL', lockKey]]);
  }
}
