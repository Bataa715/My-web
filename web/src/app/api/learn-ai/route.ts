import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { checkLimits, LIMIT_MESSAGE } from '@/lib/rate-limit';
import { redis } from '@/lib/redis';
import { verifyUser } from '@/lib/verify-user';
import { aiGate, noteAiError, recordUsage } from '@/lib/ai-control';
import { cacheMaterial, cleanDrill, DrillSchema, plan, RequestSchema, SONNET, type Plan } from '@/lib/learn-ai/prompts';

/**
 * AI help in the courses: POST { action, course, title, context, ... }
 *   → { text } (explain | simplify | ask | journal) or { questions } (drill), plus { cached }.
 * GET → { configured } so pages can hide the buttons when there is no key.
 *
 * Signed-in users only; LEARN_PER_10MIN / LEARN_PER_DAY / LEARN_PER_MONTH
 * limit the requests (see lib/rate-limit.ts). Answers that are the same for
 * everybody are kept in Redis for 30 days (see lib/learn-ai/prompts.ts).
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const CACHE_SECONDS = 30 * 86_400;
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  return json({ configured: !!process.env.ANTHROPIC_API_KEY });
}

type Answer = { text: string } | { questions: ReturnType<typeof cleanDrill>['questions'] };

async function callClaude(p: Plan): Promise<Answer | { refused: true }> {
  const client = new Anthropic();
  const system: Anthropic.Beta.BetaTextBlockParam[] = [{ type: 'text', text: p.system }];
  if (p.cachedContext) system.push({ type: 'text', text: p.cachedContext, cache_control: { type: 'ephemeral' } });
  const base = {
    model: p.model,
    max_tokens: p.max_tokens,
    system,
    messages: p.messages,
    // Sonnet 5.5: on a safety decline, retry on the fallback the API picks (Haiku has no server-side fallback)
    ...(p.model === SONNET ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
  };

  if (p.drill) {
    const res = await client.beta.messages.parse({ ...base, output_config: { effort: p.effort, format: betaZodOutputFormat(DrillSchema) } });
    void recordUsage('learn', p.model, res.usage);
    if (res.stop_reason === 'refusal') return { refused: true };
    if (!res.parsed_output) throw new Error(`no drill output (${res.stop_reason})`);
    return { questions: cleanDrill(res.parsed_output).questions };
  }
  const res = await client.beta.messages.create({ ...base, output_config: { effort: p.effort } });
  void recordUsage('learn', p.model, res.usage);
  if (res.stop_reason === 'refusal') return { refused: true };
  const text = res.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
    .map(b => b.text)
    .join('')
    .trim();
  if (!text) throw new Error(`empty answer (${res.stop_reason})`);
  return { text: res.stop_reason === 'max_tokens' ? `${text}\n\n…` : text };
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: 'not_configured', message: 'AI багш тохируулагдаагүй байна (серверт ANTHROPIC_API_KEY алга).' }, 503);
  const userId = await verifyUser(req.headers.get('x-session-token'));
  if (!userId) return json({ error: 'unauthorized', message: 'AI багшийг ашиглахын тулд нэвтэрнэ үү.' }, 401);

  const parsed = RequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'bad_request', message: 'Хүсэлтийн формат буруу байна.' }, 400);
  const r = parsed.data;
  if (r.action === 'ask' && r.messages?.length && r.messages[r.messages.length - 1].role !== 'user') return json({ error: 'bad_request', message: 'Сүүлийн мессеж таных байх ёстой.' }, 400);

  const p = plan(r);
  const key = p.cacheable ? `lai:${createHash('sha256').update(cacheMaterial(r, p)).digest('hex')}` : null;
  if (key) {
    const hit = await redis<string | null>([['GET', key]]);
    if (hit?.[0]) {
      try {
        return json({ ...(JSON.parse(hit[0]) as Answer), cached: true });
      } catch {
        /* fall through */
      }
    }
  }

  // cached answers are free; only count the ones that reach Claude
  const gate = await aiGate('learn');
  if (!gate.ok) return json({ error: 'paused', message: gate.message }, gate.status);
  const limit = await checkLimits('LEARN', userId);
  if (!limit.ok) return json({ error: 'rate_limited', message: LIMIT_MESSAGE[limit.reason!] }, 429);

  try {
    const out = await callClaude(p);
    if ('refused' in out) return json({ error: 'refused', message: 'AI энэ хүсэлтэд хариулахаас татгалзлаа. Асуултаа өөрөөр томъёолно уу.' }, 422);
    if ('questions' in out && !out.questions.length) return json({ error: 'upstream', message: 'Асуулт үүсгэж чадсангүй. Дахин оролдоно уу.' }, 502);
    if (key) await redis([['SET', key, JSON.stringify(out), 'EX', CACHE_SECONDS]]);
    return json({ ...out, cached: false });
  } catch (e) {
    if (e instanceof Anthropic.APIError) {
      if (/credit balance/i.test(e.message)) void noteAiError(e.message);
      if (/credit balance/i.test(e.message)) return json({ error: 'upstream', message: 'Anthropic дансны кредит дууссан байна (console.anthropic.com → Billing).' }, 402);
      if (e instanceof Anthropic.RateLimitError) return json({ error: 'upstream', message: 'AI түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоно уу.' }, 429);
      console.error('[learn-ai] Claude API error', e.status, e.message);
      return json({ error: 'upstream', message: `AI үйлчилгээний алдаа (${e.status}).` }, 502);
    }
    console.error('[learn-ai] failed', e);
    return json({ error: 'upstream', message: 'AI үйлчилгээнд холбогдож чадсангүй.' }, 502);
  }
}
