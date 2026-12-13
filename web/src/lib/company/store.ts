/**
 * Company storage (Upstash Redis, server-side so the scheduled job can work
 * while the CEO is away) and the "do one step of work" service.
 *
 *   co:<uid>        the whole CompanyState as JSON
 *   co:active       set of uids whose autopilot is on (for the daily job)
 *   co:lock:<uid>   short lock so two steps never run at once
 */

import { redis } from '@/lib/redis';
import { hasKey, runStep, AgentError } from './agents';
import { applyManager, applyWorker, DEFAULT_STEPS_PER_DAY, isState, nextStep, spendStep, type CompanyState } from './model';

export const stepsPerDay = () => {
  const n = Number(process.env.COMPANY_STEPS_PER_DAY);
  return Number.isFinite(n) && n > 0 ? Math.min(500, Math.floor(n)) : DEFAULT_STEPS_PER_DAY;
};

const key = (uid: string) => `co:${uid}`;

export async function load(uid: string): Promise<CompanyState | null | 'error'> {
  const r = await redis<string | null>([['GET', key(uid)]]);
  if (!r) return 'error';
  if (!r[0]) return null;
  try {
    const v = JSON.parse(r[0]);
    return isState(v) ? v : null;
  } catch {
    return null;
  }
}

export async function save(uid: string, s: CompanyState): Promise<boolean> {
  const r = await redis([
    ['SET', key(uid), JSON.stringify(s)],
    s.company.autopilot ? ['SADD', 'co:active', uid] : ['SREM', 'co:active', uid],
  ]);
  return !!r;
}

export async function remove(uid: string): Promise<boolean> {
  return !!(await redis([['DEL', key(uid)], ['SREM', 'co:active', uid]]));
}

export async function activeUids(): Promise<string[]> {
  const r = await redis<string[]>([['SMEMBERS', 'co:active']]);
  return r?.[0] ?? [];
}

/**
 * Runs one unit of work (the manager plans/reviews, or the worker delivers)
 * and saves the result. Returns the new state, or an error message.
 */
export async function doStep(uid: string): Promise<{ state: CompanyState } | { error: string; status: number; state?: CompanyState }> {
  const lock = await redis<string | null>([['SET', `co:lock:${uid}`, '1', 'NX', 'EX', 120]]);
  if (!lock) return { error: 'Хадгалах сантай холбогдож чадсангүй.', status: 502 };
  if (lock[0] !== 'OK') return { error: 'Ажилтнууд одоо ажиллаж байна.', status: 409 };
  try {
    const loaded = await load(uid);
    if (loaded === 'error') return { error: 'Хадгалах сантай холбогдож чадсангүй.', status: 502 };
    if (!loaded) return { error: 'Компани олдсонгүй.', status: 404 };
    const withDemo = { ...loaded, company: { ...loaded.company, demo: !hasKey() } };
    const spent = spendStep(withDemo, stepsPerDay());
    if (!spent) return { error: 'Өнөөдрийн ажлын хязгаарт хүрлээ. Маргааш үргэлжилнэ.', status: 429, state: withDemo };

    const next = nextStep(spent);
    const result = await runStep(spent, next);
    const state = result.agent === 'manager' ? applyManager(spent, result.out) : applyWorker(spent, result.out, result.taskId);
    await save(uid, state);
    return { state };
  } catch (e) {
    if (e instanceof AgentError) return { error: e.message, status: e.status };
    console.error('[company] step failed', e);
    return { error: 'Алхам амжилтгүй боллоо.', status: 500 };
  } finally {
    await redis([['DEL', `co:lock:${uid}`]]);
  }
}
