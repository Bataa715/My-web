/**
 * Security news for the owner:
 *  - `checkUrgent()` (several times a day): new exploited-in-the-wild or
 *    near-maximum CVEs → an instant push. No AI here, so alerts cost nothing
 *    and still arrive when AI is paused.
 *  - `buildDigest()` (every evening, 19:00 Ulaanbaatar): the last day's
 *    vulnerabilities and news, explained in Mongolian by Claude Sonnet 5.5
 *    (one call a day, roughly $0.02–0.05). Without AI the raw list is kept.
 */

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { aiGate, noteAiError, recordUsage } from '../ai-control';
import { pushOwner } from '../push';
import { redis } from '../redis';
import { fetchGhsa, fetchKev, fetchNews, fetchNvd, isUrgent, merge, ogImage, rank, type NewsItem, type Vuln } from './sources';

export const DIGEST_MODEL = 'claude-sonnet-5-5';
const DAY = 86_400_000;
const ubDay = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ulaanbaatar', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

// ---------------------------------------------------------------- stored shapes

export interface Alert {
  at: number;
  vuln: Vuln;
}

export const DigestSchema = z.object({
  headline: z.string().describe('One line, Mongolian: the single most important thing today.'),
  overview: z.string().describe('2-4 sentences, Mongolian: the picture of the day.'),
  items: z
    .array(
      z.object({
        id: z.string().describe('CVE / GHSA id exactly as given.'),
        title: z.string().describe('Short Mongolian title: product + kind of bug.'),
        what: z.string().describe('Mongolian, 1-3 sentences: what the bug lets an attacker do, in plain words.'),
        who: z.string().describe('Mongolian: who is affected (product, versions if given).'),
        action: z.string().describe('Mongolian: what a defender should do now (patch version, mitigation).'),
        level: z.enum(['critical', 'high']),
      })
    )
    .describe('The most important vulnerabilities, most urgent first, at most 8.'),
  news: z
    .array(z.object({ url: z.string().describe('URL exactly as given.'), title: z.string().describe('Mongolian title.'), summary: z.string().describe('Mongolian, 1-2 sentences.') }))
    .describe('The most important news stories, at most 6.'),
  lesson: z.string().describe('Mongolian, 2-3 sentences: one defensive lesson a learning security engineer should take from today.'),
});
export type DigestAi = z.infer<typeof DigestSchema>;

export interface Digest {
  day: string;
  createdAt: number;
  vulns: Vuln[];
  news: NewsItem[];
  ai: DigestAi | null;
  /** why there is no AI part (paused, no credit, …) */
  aiNote?: string;
  errors: string[];
  /** og:image lookup already done for the shown stories */
  imagesTried?: boolean;
}

/** Fill in pictures for the stories the page shows (the AI's picks, else the newest six). */
async function withImages(d: Digest): Promise<Digest> {
  const shown = new Set(d.ai?.news.length ? d.ai.news.map(n => n.url) : d.news.slice(0, 6).map(n => n.url));
  const news = await Promise.all(d.news.map(async n => (n.image || !shown.has(n.url) ? n : { ...n, image: await ogImage(n.url) })));
  return { ...d, news, imagesTried: true };
}

// ---------------------------------------------------------------- gathering

async function gather(hours: number) {
  const since = new Date(Date.now() - hours * 3600_000);
  const errors: string[] = [];
  const safe = <T,>(name: string, p: Promise<T[]>) =>
    p.catch(e => {
      errors.push(`${name}: ${(e as Error).message}`);
      return [] as T[];
    });
  const [kev, nvd, ghsa, news] = await Promise.all([
    safe('CISA KEV', fetchKev(ubDay(new Date(since.getTime() - DAY)))),
    safe('NVD', fetchNvd(since)),
    safe('GitHub', fetchGhsa(since)),
    safe('News', fetchNews(since)),
  ]);
  // NVD + GitHub first, KEV last so its "exploited" data wins on duplicates
  return { vulns: rank(merge(nvd, ghsa, kev)), news, errors };
}

// ---------------------------------------------------------------- urgent alerts

export async function checkUrgent(): Promise<{ checked: number; alerted: number; errors: string[] }> {
  const { vulns, errors } = await gather(30);
  const urgent = vulns.filter(isUrgent);
  if (!urgent.length) return { checked: vulns.length, alerted: 0, errors };

  const added = await redis<number>(urgent.map(v => ['SADD', 'secnews:seen', v.id]));
  const fresh = urgent.filter((_, i) => added?.[i] === 1);
  await redis([['EXPIRE', 'secnews:seen', 90 * 86_400]]);
  if (!fresh.length) return { checked: vulns.length, alerted: 0, errors };

  const now = Date.now();
  await redis([...fresh.map(v => ['LPUSH', 'secnews:alerts', JSON.stringify({ at: now, vuln: v } satisfies Alert)]), ['LTRIM', 'secnews:alerts', 0, 199]]);

  const top = fresh[0];
  const label = (v: Vuln) => `${v.id}${v.score ? ` · CVSS ${v.score}` : ''}${v.exploited ? ' · идэвхтэй ашиглагдаж байна' : ''}`;
  await pushOwner({
    title: fresh.length === 1 ? `🚨 ${top.exploited ? 'Халдлагад ашиглагдаж буй' : 'Ноцтой'} эмзэг байдал` : `🚨 ${fresh.length} шинэ ноцтой эмзэг байдал`,
    body: `${label(top)}\n${[top.vendor, top.product].filter(Boolean).join(' ') || top.ecosystem || ''} ${top.title}`.slice(0, 240),
    url: '/news',
    tag: `secnews-${top.id}`,
  });
  return { checked: vulns.length, alerted: fresh.length, errors };
}

// ---------------------------------------------------------------- evening digest

const SYSTEM = `You are a senior threat-intelligence analyst writing the evening security brief for a Mongolian security engineer (also a data analyst / full-stack developer).
Write in clear, natural Mongolian (Cyrillic). Keep product names, CVE ids and version numbers in their original form.
Use only the facts given in the feed; never invent versions, scores or exploitation status. If a detail is unknown, say so briefly.
Defensive focus only: explain impact and how to detect, patch or mitigate. Never give exploit code or attack steps.
Prioritise: exploited in the wild (CISA KEV) > CVSS 9.8+ > widely used software (PHP, WordPress, web servers, VPNs/firewalls, Windows, browsers, npm/composer packages) > the rest.`;

function feedText(vulns: Vuln[], news: NewsItem[]): string {
  const v = vulns
    .slice(0, 30)
    .map(x =>
      [
        x.id,
        x.score ? `CVSS ${x.score}` : '',
        x.exploited ? 'EXPLOITED-IN-WILD' : '',
        x.ransomware ? 'ransomware' : '',
        [x.vendor, x.product, x.ecosystem].filter(Boolean).join('/'),
        x.title,
        x.summary,
        x.action ? `CISA action: ${x.action}` : '',
      ]
        .filter(Boolean)
        .join(' | ')
    )
    .join('\n');
  const n = news
    .slice(0, 20)
    .map(x => `${x.url} | ${x.source} | ${x.title} | ${x.summary}`)
    .join('\n');
  return `VULNERABILITIES (last 24h):\n${v || '(none)'}\n\nNEWS (last 24h):\n${n || '(none)'}`;
}

async function explain(vulns: Vuln[], news: NewsItem[]): Promise<{ ai: DigestAi | null; note?: string }> {
  if (!vulns.length && !news.length) return { ai: null, note: 'Өнөөдөр шинэ мэдээлэл ирсэнгүй.' };
  const gate = await aiGate('secnews');
  if (!gate.ok) return { ai: null, note: gate.message };
  try {
    const res = await new Anthropic().beta.messages.parse({
      model: DIGEST_MODEL,
      max_tokens: 12_000,
      system: SYSTEM,
      messages: [{ role: 'user', content: `${feedText(vulns, news)}\n\nWrite tonight's brief.` }],
      output_config: { effort: 'medium', format: betaZodOutputFormat(DigestSchema) },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
    void recordUsage('secnews', DIGEST_MODEL, res.usage);
    if (!res.parsed_output) return { ai: null, note: `AI хариу буруу ирлээ (${res.stop_reason}).` };
    const ids = new Set(vulns.map(x => x.id));
    const urls = new Set(news.map(x => x.url));
    const d = res.parsed_output;
    return { ai: { ...d, items: d.items.filter(i => ids.has(i.id)).slice(0, 8), news: d.news.filter(n => urls.has(n.url)).slice(0, 6) } };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/credit balance/i.test(msg)) {
      void noteAiError(msg);
      return { ai: null, note: 'Anthropic кредит дууссан тул AI тайлбаргүй.' };
    }
    console.error('[secnews] digest AI failed', msg);
    return { ai: null, note: 'AI тайлбар хийж чадсангүй.' };
  }
}

export async function buildDigest(notify = true): Promise<Digest> {
  const { vulns, news, errors } = await gather(26);
  const { ai, note } = await explain(vulns, news);
  const digest = await withImages({ day: ubDay(), createdAt: Date.now(), vulns: vulns.slice(0, 40), news: news.slice(0, 30), ai, aiNote: note, errors });
  await redis([
    ['SET', `secnews:digest:${digest.day}`, JSON.stringify(digest), 'EX', 120 * 86_400],
    ['ZADD', 'secnews:days', Date.parse(digest.day), digest.day],
    ['ZREMRANGEBYRANK', 'secnews:days', 0, -121],
  ]);
  if (notify) {
    const exploited = vulns.filter(v => v.exploited).length;
    await pushOwner({
      title: '🛡️ Оройн аюулгүй байдлын тойм',
      body: (ai?.headline ?? `${vulns.length} ноцтой эмзэг байдал${exploited ? `, ${exploited} нь халдлагад ашиглагдаж байна` : ''} · ${news.length} мэдээ`).slice(0, 240),
      url: '/news',
      tag: `secnews-digest-${digest.day}`,
    });
  }
  return digest;
}

// ---------------------------------------------------------------- reading

export async function readNews(day?: string): Promise<{ digest: Digest | null; days: string[]; alerts: Alert[] }> {
  const r = await redis<unknown>([['ZRANGE', 'secnews:days', 0, -1, 'REV'], ['LRANGE', 'secnews:alerts', 0, 49]]);
  const days = ((r?.[0] as string[] | null) ?? []).slice(0, 60);
  const alerts = ((r?.[1] as string[] | null) ?? []).flatMap(s => {
    try {
      return [JSON.parse(s) as Alert];
    } catch {
      return [];
    }
  });
  const want = day && days.includes(day) ? day : days[0];
  if (!want) return { digest: null, days, alerts };
  const d = await redis<string | null>([['GET', `secnews:digest:${want}`]]);
  let digest: Digest | null = null;
  try {
    digest = d?.[0] ? (JSON.parse(d[0]) as Digest) : null;
  } catch {
    /* ignore */
  }
  // digests saved before pictures existed: look them up once and keep them
  if (digest && !digest.imagesTried) {
    digest = await withImages(digest);
    await redis([['SET', `secnews:digest:${want}`, JSON.stringify(digest), 'KEEPTTL']]).catch(() => null);
  }
  return { digest, days, alerts };
}
