/**
 * Request limits for paid APIs (AI tutor, pronunciation).
 *
 * With UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN the counters live in
 * Redis and hold across every Vercel instance. Without them they fall back to
 * this server instance's memory (best effort only).
 *
 * Limits (env, all optional):
 *   <PREFIX>_PER_10MIN   per user, default 60
 *   <PREFIX>_PER_DAY     per user, default 300
 *   <PREFIX>_PER_MONTH   whole site, default unlimited (0) — a hard spending cap
 */

type Window = { key: string; limit: number; ttl: number };

const memory = new Map<string, { n: number; exp: number }>();

function memIncr(key: string, ttl: number): number {
  const now = Date.now();
  const cur = memory.get(key);
  if (!cur || cur.exp < now) {
    memory.set(key, { n: 1, exp: now + ttl * 1000 });
    return 1;
  }
  cur.n += 1;
  return cur.n;
}

async function redisIncr(keys: { key: string; ttl: number }[]): Promise<number[] | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const commands = keys.flatMap(k => [
      ['INCR', k.key],
      ['EXPIRE', k.key, String(k.ttl), 'NX'],
    ]);
    const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(commands),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const out = (await res.json()) as { result?: number }[];
    return keys.map((_, i) => Number(out[i * 2]?.result ?? 0));
  } catch {
    return null; // Redis unreachable → fall back to memory
  }
}

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && v !== undefined && v !== '' ? n : d;
};

export interface LimitResult {
  ok: boolean;
  /** Which limit was hit */
  reason?: 'burst' | 'day' | 'month';
}

/** Counts one request and reports whether it is within all limits. */
export async function checkLimits(
  prefix: 'TUTOR' | 'ASSISTANT' | 'PRONUNCIATION' | 'TTS' | 'CONTACT' | 'PUSH_TEST' | 'COUPLE' | 'COMPANY',
  userId: string
): Promise<LimitResult> {
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const month = now.toISOString().slice(0, 7);
  const tenMin = Math.floor(now.getTime() / 600_000);
  const p = prefix.toLowerCase();

  const windows: (Window & { reason: LimitResult['reason'] })[] = [
    { key: `rl:${p}:u:${userId}:10m:${tenMin}`, ttl: 660, limit: num(process.env[`${prefix}_PER_10MIN`], 60), reason: 'burst' },
    { key: `rl:${p}:u:${userId}:d:${day}`, ttl: 90_000, limit: num(process.env[`${prefix}_PER_DAY`], 300), reason: 'day' },
    { key: `rl:${p}:all:m:${month}`, ttl: 32 * 86_400, limit: num(process.env[`${prefix}_PER_MONTH`], 0), reason: 'month' },
  ];

  const counts =
    (await redisIncr(windows)) ?? windows.map(w => memIncr(w.key, w.ttl));

  for (let i = 0; i < windows.length; i++) {
    const w = windows[i];
    if (w.limit > 0 && counts[i] > w.limit) return { ok: false, reason: w.reason };
  }
  return { ok: true };
}

export const LIMIT_MESSAGE: Record<NonNullable<LimitResult['reason']>, string> = {
  burst: 'Хэт олон хүсэлт илгээлээ. Хэдэн минут хүлээгээд дахин оролдоно уу.',
  day: 'Өнөөдрийн хязгаарт хүрлээ. Маргааш дахин ашиглана уу.',
  month: 'Энэ сарын нийт хязгаарт хүрсэн тул түр хаагдлаа (зардлын хамгаалалт).',
};
