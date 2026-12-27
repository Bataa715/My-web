/**
 * One switchboard for every AI feature on the site, kept in Redis so the
 * owner can change it from the dashboard without a redeploy:
 *  - a master pause (every Claude call stops),
 *  - per-feature switches,
 *  - a monthly budget in USD (reaching it pauses AI until next month),
 *  - an estimate of what each call cost (from the response's token usage).
 *
 * Anthropic does not expose the credit balance to a normal API key, so the
 * spend shown here is our own estimate; the real balance is on
 * console.anthropic.com → Billing.
 */

import { redis } from './redis';

export const AI_FEATURES = {
  learn: 'Хичээлийн AI багш',
  assistant: 'MyWord AI туслах',
  tutor: 'Хэлний багш',
  company: 'AI компаниуд',
  secnews: 'Аюулгүй байдлын мэдээ',
  instagram: 'Instagram caption',
} as const;
export type AiFeature = keyof typeof AI_FEATURES;
export const isAiFeature = (v: unknown): v is AiFeature => typeof v === 'string' && v in AI_FEATURES;

export interface AiControl {
  paused: boolean;
  off: AiFeature[];
  /** monthly limit in USD; 0 = no limit */
  budgetUsd: number;
}
export const DEFAULT_CONTROL: AiControl = { paused: false, off: [], budgetUsd: 0 };

const KEY = 'ai:control';

export function cleanControl(v: unknown): AiControl {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<AiControl>;
  return {
    paused: o.paused === true,
    off: Array.isArray(o.off) ? [...new Set(o.off.filter(isAiFeature))] : [],
    budgetUsd: Number.isFinite(Number(o.budgetUsd)) ? Math.max(0, Math.min(10_000, Number(o.budgetUsd))) : 0,
  };
}

export async function getControl(): Promise<AiControl> {
  const r = await redis<string | null>([['GET', KEY]]);
  if (!r?.[0]) return DEFAULT_CONTROL;
  try {
    return cleanControl(JSON.parse(r[0]));
  } catch {
    return DEFAULT_CONTROL;
  }
}

export async function setControl(c: AiControl): Promise<AiControl> {
  const v = cleanControl(c);
  await redis([['SET', KEY, JSON.stringify(v)]]);
  return v;
}

// ---------------------------------------------------------------- prices (USD per 1M tokens)

interface Price {
  input: number;
  output: number;
}
const PRICES: Record<string, Price> = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-sonnet-5': { input: 2, output: 10 },
  'claude-opus-5-5': { input: 4, output: 20 },
  'claude-opus-4-8': { input: 5, output: 25 },
  'claude-haiku-4-5': { input: 1, output: 5 },
  'claude-sonnet-4-6': { input: 3, output: 15 },
};

export interface Usage {
  input_tokens?: number | null;
  output_tokens?: number | null;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
}

/** Cache reads bill at 10% of input, cache writes (5-minute) at 125%. */
export function costUsd(model: string, u: Usage): number {
  const p = PRICES[model] ?? PRICES['claude-sonnet-5-5'];
  const n = (x?: number | null) => (typeof x === 'number' && x > 0 ? x : 0);
  return (n(u.input_tokens) * p.input + n(u.cache_read_input_tokens) * p.input * 0.1 + n(u.cache_creation_input_tokens) * p.input * 1.25 + n(u.output_tokens) * p.output) / 1_000_000;
}

const ub = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ulaanbaatar', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const monthKey = (d = new Date()) => `ai:spend:${ub(d).slice(0, 7)}`;
const dayKey = (d = new Date()) => `ai:spend:day:${ub(d)}`;

/** Add one call's estimated cost. Never throws. */
export async function recordUsage(feature: AiFeature, model: string, usage: Usage | null | undefined): Promise<void> {
  if (!usage) return;
  const c = costUsd(model, usage);
  if (!(c > 0)) return;
  const m = monthKey();
  const d = dayKey();
  await redis([
    ['HINCRBYFLOAT', m, 'total', c.toFixed(8)],
    ['HINCRBYFLOAT', m, feature, c.toFixed(8)],
    ['HINCRBY', m, 'calls', 1],
    ['EXPIRE', m, 400 * 86_400],
    ['INCRBYFLOAT', d, c.toFixed(8)],
    ['EXPIRE', d, 40 * 86_400],
  ]);
}

/** Remember the last upstream error (e.g. "credit balance is too low") for the dashboard. */
export async function noteAiError(message: string): Promise<void> {
  await redis([['SET', 'ai:lastError', JSON.stringify({ at: Date.now(), message: message.slice(0, 300) }), 'EX', 14 * 86_400]]);
}
export async function clearAiError(): Promise<void> {
  await redis([['DEL', 'ai:lastError']]);
}

export interface SpendSummary {
  month: string;
  monthUsd: number;
  calls: number;
  byFeature: Partial<Record<AiFeature, number>>;
  days: { day: string; usd: number }[];
  lastError: { at: number; message: string } | null;
}

export async function spendSummary(): Promise<SpendSummary> {
  const now = new Date();
  const days = Array.from({ length: 14 }, (_, i) => new Date(now.getTime() - (13 - i) * 86_400_000));
  const r = await redis<unknown>([['HGETALL', monthKey(now)], ['GET', 'ai:lastError'], ...days.map(d => ['GET', dayKey(d)])]);
  const flat = (r?.[0] as string[] | null) ?? [];
  const h: Record<string, number> = {};
  for (let i = 0; i < flat.length; i += 2) h[flat[i]] = Number(flat[i + 1]) || 0;
  let lastError: SpendSummary['lastError'] = null;
  try {
    lastError = r?.[1] ? JSON.parse(String(r[1])) : null;
  } catch {
    /* ignore */
  }
  const byFeature: SpendSummary['byFeature'] = {};
  for (const f of Object.keys(AI_FEATURES) as AiFeature[]) if (h[f]) byFeature[f] = h[f];
  return {
    month: ub(now).slice(0, 7),
    monthUsd: h.total ?? 0,
    calls: h.calls ?? 0,
    byFeature,
    days: days.map((d, i) => ({ day: ub(d), usd: Number(r?.[2 + i]) || 0 })),
    lastError,
  };
}

// ---------------------------------------------------------------- the gate

export type Gate = { ok: true } | { ok: false; status: number; message: string };

/** Call before every Claude request. */
export async function aiGate(feature: AiFeature): Promise<Gate> {
  if (!process.env.ANTHROPIC_API_KEY) return { ok: false, status: 503, message: 'Серверт ANTHROPIC_API_KEY тохируулаагүй байна.' };
  const [c, spent] = await Promise.all([getControl(), redis<string | null>([['HGET', monthKey(), 'total']])]);
  if (c.paused) return { ok: false, status: 503, message: 'AI түр унтраалттай байна (Самбар → AI удирдлага).' };
  if (c.off.includes(feature)) return { ok: false, status: 503, message: `«${AI_FEATURES[feature]}» AI түр унтраалттай байна.` };
  if (c.budgetUsd > 0 && Number(spent?.[0] ?? 0) >= c.budgetUsd) return { ok: false, status: 503, message: `Энэ сарын AI төсөв ($${c.budgetUsd}) дууссан тул AI түр зогссон.` };
  return { ok: true };
}
