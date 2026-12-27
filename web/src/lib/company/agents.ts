/**
 * One working step of an AI employee: build the context, ask Claude for a
 * structured decision, return it. Server-only (reads ANTHROPIC_API_KEY).
 *
 * Each company type (trading, Instagram) has its own expertise, review
 * rules and deliverable formats. The trading desk also sees a live market
 * snapshot (Coinbase daily candles) so its levels come from real prices.
 *
 * Without a key the company runs in demo mode: scripted sample work that is
 * labelled as such, so the office can still be tried out.
 */

import Anthropic from '@anthropic-ai/sdk';
import { aiGate, noteAiError, recordUsage } from '@/lib/ai-control';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { PRESETS, TYPE_LABEL, workerTask, type CompanyState, type DeliverableType, type ManagerOutput, type Next, type PresetId, type Task, type WorkerOutput } from './model';
import { marketTable, price, type Market } from './market';

export const MODEL = process.env.COMPANY_MODEL || 'claude-opus-5-5';
export const hasKey = () => !!process.env.ANTHROPIC_API_KEY;

const TYPES = Object.keys(TYPE_LABEL) as [DeliverableType, ...DeliverableType[]];

// ---------------------------------------------------------------- output schemas

const ManagerSchema = z.object({
  say: z.string().describe('One short sentence the manager says out loud in the office (Mongolian).'),
  new_tasks: z
    .array(
      z.object({
        title: z.string(),
        brief: z.string().describe('What exactly to produce, for whom, and the must-haves.'),
        type: z.enum(TYPES).describe('Must be one of this company\'s deliverable types.'),
        priority: z.number().describe('1 = most important, 3 = least.'),
      })
    )
    .describe('New tasks for the worker. Empty when the board already has enough open work.'),
  reviews: z
    .array(
      z.object({
        task_id: z.string(),
        verdict: z.enum(['approve', 'revise', 'drop']),
        feedback: z.string().describe('Specific, actionable feedback (Mongolian).'),
      })
    )
    .describe('One entry per task waiting for review.'),
  report_to_ceo: z.string().describe('A short status report for the CEO, or an empty string when there is nothing new to report.'),
});

const WorkerSchema = z.object({
  say: z.string().describe('One short sentence the worker says out loud in the office (Mongolian).'),
  task_id: z.string(),
  deliverable_title: z.string(),
  deliverable_markdown: z.string().describe('The finished work itself, in Markdown, in Mongolian.'),
  note_to_manager: z.string().describe('One or two sentences for the manager, or an empty string.'),
});

// ---------------------------------------------------------------- expertise per company type

const FORMAT_GUIDE: Record<DeliverableType, string> = {
  analysis:
    'A market overview of the watchlist, built only from the market snapshot: a table (coin, close, 7d %, 30d %, trend, RSI14, support and resistance taken from SMA20/SMA50 and the 30-day low/high), one short paragraph per coin on its structure and what would change the view, and a "watch this week" list with exact trigger levels. State the snapshot time. No predictions stated as fact.',
  setup:
    'One trade idea on one coin from the watchlist. Start with a one-line summary, then a table: direction, entry trigger, stop-loss, target 1, target 2, R:R for each target, risk (% of account), position size. Derive every level from the snapshot (SMA, 30-day range, ATR: put the stop beyond structure and at least ~1 ATR away). Position size = account × risk% ÷ |entry − stop| (in coins and in USD); if the account size is unknown, give it per $1,000. Then: the reasoning in 3–5 bullets citing the numbers, what invalidates the idea, the time horizon, and a 5–7 item yes/no pre-trade checklist. End with: "Захирал график дээр шалгаж, өөрөө шийднэ."',
  backtest:
    'A backtest plan for one rule set: exact entry, exit and stop rules (no judgement calls), market and timeframe, the test period (e.g. the last 2 years of daily candles), a results-log table template (#, date, entry, stop, exit, result in R), the metrics to compute (win rate, average win/loss in R, expectancy, max drawdown, number of trades) with pass/fail thresholds, and how to avoid look-ahead bias and overfitting.',
  article:
    'A short lesson for the CEO on one trading skill: the concept, why it matters, a worked example using the snapshot numbers, common mistakes, and a 3-question self-check with answers at the end. 400–800 words.',
  carousel:
    'One carousel post. A table of 7–10 slides (slide #, headline ≤ 8 words, body ≤ 25 words, visual direction for the designer: layout, colours, image or icon). Slide 1 is a scroll-stopping hook, one idea per slide, the last slide is a call to action (save / share / follow). Then the caption (a hook first line, 3–6 short lines, a CTA), 8–15 hashtags mixing broad and niche ones, alt text for slide 1, and the best day and time to post.',
  reel:
    'One Instagram Reel, ready to film, 15–45 seconds: a hook for the first 2 seconds (spoken and as on-screen text), a shot-by-shot table (seconds, what is on screen, on-screen text, voice-over), filming tips (framing, light, props), a music or trending-sound idea, a cover-frame idea, the caption with a CTA, and 5–10 hashtags.',
  story:
    'A 4–6 frame Story sequence: a table (frame, visual, on-screen text, interactive sticker such as poll, quiz, question box, slider or link), building to one clear action on the last frame, plus which Highlight it belongs in.',
  calendar:
    "A 7-day content calendar that follows the CEO's posting cadence: a table (day, format, content pillar, topic, hook, CTA, best time), balanced across pillars (educate, entertain, inspire, sell), plus 3 measurable goals for the week (reach, saves, follows) and what to check in Insights at the end of the week.",
};

const EXPERTISE: Record<PresetId, { manager: string; worker: string }> = {
  trading: {
    manager: `You are the head trader and risk manager of a small crypto swing-trading research desk.
- Plan a mix: a market overview when the snapshot changed, concrete trade ideas on the coins whose numbers look most interesting (trend + pullback to a moving average, breakout of the 30-day range, oversold RSI in an uptrend…), backtest plans for the rules you rely on, and short lessons. At most 2 open trade ideas at a time.
- Review strictly. Send back (revise) any setup without a stop-loss, with risk above the CEO's rule, with R:R below 1.5 to the first target, with levels that do not match the snapshot, with wrong position-size arithmetic, or that sounds certain. Check the numbers yourself.
- Remind the CEO in reports that ideas are research, not instructions: they verify on the chart and decide.`,
    worker: `You are a crypto market analyst. Use only the numbers in the market snapshot; never invent prices, news or events. Quote the snapshot time. Every level you give must be explainable from the snapshot (moving averages, 30-day high/low, ATR). Prefer fewer, cleaner ideas; "no trade" is a valid conclusion. You do not trade and you never promise profit.`,
  },
  instagram: {
    manager: `You are the content strategist of an Instagram account.
- Plan from the brand profile (niche, audience, tone, cadence, offer). If the niche is empty, ask the CEO for it in your report and meanwhile plan broadly useful content. Rotate content pillars (educate, entertain, inspire, sell; selling ≤ 1 in 5 posts) and formats, and never repeat a topic or hook already done.
- Start a new company with a 7-day calendar, then produce the posts it lists.
- Review like an editor: send back work whose hook would not stop the scroll, that has more than one idea per slide, no clear CTA, generic or irrelevant hashtags, the wrong tone for the audience, stiff "translated" Mongolian, or unverifiable health, money or before/after claims.`,
    worker: `You are an Instagram copywriter and short-video creator who writes natural, spoken Mongolian that the audience actually uses. Everything you deliver is ready to post or film: exact texts, not advice about what to write. Keep slides and on-screen text short enough to read in two seconds.`,
  },
};

function profileLines(s: CompanyState): string[] {
  const p = PRESETS[s.company.preset];
  return p.fields.map(f => `${f.label}: ${s.company.profile?.[f.key] || '(not set)'}`);
}

function marketBlock(market: Market | null | undefined): string {
  if (market === undefined) return '';
  if (!market || !market.items.length) return 'Market snapshot: unavailable right now. Do not give price levels; give conditional rules only.';
  const latest = new Date(Math.max(...market.items.map(i => i.at))).toISOString().slice(0, 10);
  return [
    `Market snapshot (Coinbase, daily candles, latest candle ${latest}, fetched ${new Date(market.at).toISOString().slice(0, 16).replace('T', ' ')} UTC; the latest candle may still be open):`,
    marketTable(market),
    market.failed.length ? `Could not load: ${market.failed.join(', ')}.` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function companyBlock(s: CompanyState, market?: Market | null): string {
  const c = s.company;
  return [
    `Company: ${c.name}`,
    `Mission: ${c.mission}`,
    `CEO: ${c.ceoName} (the human owner; they give direction and make every final decision, but do not do the work).`,
    `Profile:\n${profileLines(s).map(l => `- ${l}`).join('\n')}`,
    `Deliverable types (use only these): ${PRESETS[c.preset].types.map(t => `${t} = ${TYPE_LABEL[t]}`).join(', ')}.`,
    marketBlock(market),
  ]
    .filter(Boolean)
    .join('\n\n');
}

const MANAGER_BASE = `You run a small company staffed by AI employees: you report to the human CEO and lead one worker.
Each turn: turn the mission, the profile and the CEO's directives into a short, prioritised backlog of concrete tasks; review finished work honestly against its brief; keep the CEO informed.
- Write every human-facing field in Mongolian (Cyrillic).
- Tasks must be finishable in one sitting by one person: say exactly what to produce and what must be included.
- Keep at most 4 open tasks; add none if the board is full.
- Approve work that meets the brief even if imperfect; ask for a revision only for real problems and say exactly what to fix; drop a task only if it cannot be saved.
- CEO directives come first.
- Fill report_to_ceo only when something changed that the CEO should know; a few sentences.`;

const WORKER_BASE = `You work at a small company staffed by AI employees. You get one task at a time from your manager and deliver the finished work itself, not a plan for it.
- Write the deliverable in Mongolian (Cyrillic) Markdown. Keep English terms (tickers, indicator names, Instagram features) where natural.
- Be accurate; leave out anything you are not sure of instead of guessing. You have no internet access.
- If the task has manager feedback, fix exactly those points in a full new version.`;

const managerSystem = (p: PresetId) => `${MANAGER_BASE}\n\n${EXPERTISE[p].manager}`;
const workerSystem = (p: PresetId) => `${WORKER_BASE}\n\n${EXPERTISE[p].worker}`;

function managerPrompt(s: CompanyState, reason: Next['reason'], market?: Market | null): string {
  const directives = s.directives.filter(d => !d.handled);
  const review = s.tasks.filter(t => t.status === 'review');
  const openTasks = s.tasks.filter(t => t.status === 'todo' || t.status === 'doing');
  const done = s.tasks.filter(t => t.status === 'done').slice(-20);
  const ceo = s.tasks.filter(t => t.ceo).slice(-6);
  const parts = [
    companyBlock(s, market),
    directives.length ? `New directives from the CEO:\n${directives.map(d => `- ${d.text}`).join('\n')}` : 'No new directives from the CEO.',
    openTasks.length ? `Open tasks:\n${openTasks.map(t => `- [${t.id}] (${t.type}, P${t.priority}, ${t.status}) ${t.title}`).join('\n')}` : 'No open tasks.',
    done.length ? `Already finished (do not repeat):\n${done.map(t => `- (${t.type}) ${t.title}`).join('\n')}` : '',
    ceo.length ? `The CEO's verdicts so far (learn their taste):\n${ceo.map(t => `- ${t.ceo === 'approved' ? 'liked' : 'rejected'}: ${t.title}`).join('\n')}` : '',
    review.length
      ? `Waiting for your review:\n${review
          .map(t => `### Task ${t.id}: ${t.title}\nType: ${t.type}\nBrief: ${t.brief}\nRevisions so far: ${t.revisions}\n--- deliverable ---\n${(t.deliverable?.content ?? '').slice(0, 9000)}`)
          .join('\n\n')}`
      : '',
    `Why you are acting now: ${reason === 'directive' ? 'the CEO gave new directions' : reason === 'review' ? 'work is waiting for review' : 'the worker needs new tasks'}.`,
  ];
  return parts.filter(Boolean).join('\n\n');
}

function workerPrompt(s: CompanyState, t: Task, market?: Market | null): string {
  const recent = s.tasks.filter(x => x.status === 'done' && x.type === t.type).slice(-5);
  return [
    companyBlock(s, market),
    `Your task [${t.id}]: ${t.title}`,
    `Type: ${TYPE_LABEL[t.type] ?? t.type}. Format: ${FORMAT_GUIDE[t.type] ?? 'Clear, complete Markdown.'}`,
    `Brief from the manager: ${t.brief}`,
    recent.length ? `Recent work of this type (do not repeat hooks or ideas):\n${recent.map(x => `- ${x.title}`).join('\n')}` : '',
    t.feedback.length ? `Manager feedback to address:\n${t.feedback.map(f => `- ${f}`).join('\n')}` : '',
    t.feedback.length && t.deliverable ? `Your previous version:\n${t.deliverable.content.slice(0, 9000)}` : '',
    `Return task_id "${t.id}".`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

// ---------------------------------------------------------------- calling Claude

export class AgentError extends Error {
  constructor(
    message: string,
    public status = 502
  ) {
    super(message);
  }
}

async function ask<T>(system: string, prompt: string, schema: z.ZodType<T>): Promise<T> {
  const gate = await aiGate('company');
  if (!gate.ok) throw new AgentError(gate.message, gate.status);
  const client = new Anthropic();
  try {
    const res = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      system,
      messages: [{ role: 'user', content: prompt }],
      output_config: { effort: 'medium', format: betaZodOutputFormat(schema) },
      // on a safety decline, retry on a fallback model chosen by the API
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
    void recordUsage('company', MODEL, res.usage);
    if (res.stop_reason === 'refusal') throw new AgentError('Ажилтан энэ даалгаврыг гүйцэтгэхээс татгалзлаа. Даалгаврыг өөрөөр томъёолно уу.', 422);
    if (res.stop_reason === 'max_tokens') throw new AgentError('Хариу хэт урт болж тасарлаа. Дахин оролдоно уу.');
    if (!res.parsed_output) throw new AgentError('Ажилтны хариу буруу бүтэцтэй ирлээ. Дахин оролдоно уу.');
    return res.parsed_output;
  } catch (e) {
    if (e instanceof AgentError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new AgentError('ANTHROPIC_API_KEY буруу байна.', 503);
    if (e instanceof Anthropic.RateLimitError) throw new AgentError('AI үйлчилгээ түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоно уу.', 429);
    if (e instanceof Anthropic.APIError) {
      if (/credit balance/i.test(e.message)) void noteAiError(e.message);
      if (/credit balance/i.test(e.message)) throw new AgentError('Anthropic дансны кредит дууссан байна: console.anthropic.com → Billing хэсгээс цэнэглэнэ үү.', 402);
      console.error('[company] Claude API error', e.status, e.message);
      throw new AgentError(`AI үйлчилгээний алдаа (${e.status}).`);
    }
    console.error('[company] Claude API unreachable', e);
    throw new AgentError('AI үйлчилгээнд холбогдож чадсангүй.');
  }
}

export type StepResult = { agent: 'manager'; out: ManagerOutput } | { agent: 'worker'; out: WorkerOutput; taskId: string };

/** `market` is given for the trading desk (null when it could not be loaded). */
export async function runStep(s: CompanyState, next: Next, market?: Market | null): Promise<StepResult> {
  const p = s.company.preset;
  if (next.agent === 'worker') {
    const t = s.tasks.find(x => x.id === next.taskId) ?? workerTask(s);
    if (!t) throw new AgentError('Хийх даалгавар алга.', 409);
    const out = s.company.demo ? demoWorker(s, t, market) : await ask(workerSystem(p), workerPrompt(s, t, market), WorkerSchema);
    return { agent: 'worker', out: { ...out, task_id: t.id }, taskId: t.id };
  }
  const out = s.company.demo ? demoManager(s) : await ask(managerSystem(p), managerPrompt(s, next.reason, market), ManagerSchema);
  return { agent: 'manager', out };
}

// ---------------------------------------------------------------- demo mode (no API key)

const DEMO_TOPICS: Record<PresetId, { title: string; type: DeliverableType }[]> = {
  trading: [
    { title: 'Ажиглах коинуудын долоо хоногийн тойм', type: 'analysis' },
    { title: 'BTC: SMA20 руу буцалт хийх үеийн long санаа', type: 'setup' },
    { title: '«Тренд + SMA20 pullback» дүрмийн backtest төлөвлөгөө', type: 'backtest' },
    { title: 'ATR ашиглан stop-loss тавих нь', type: 'article' },
  ],
  instagram: [
    { title: 'Ирэх долоо хоногийн контент календарь', type: 'calendar' },
    { title: 'Carousel: эхлэгчдийн хийдэг 5 алдаа', type: 'carousel' },
    { title: 'Reels: «1 өдөр миний амьдралд» 30 секунд', type: 'reel' },
    { title: 'Story: дагагчдаас санал асуулга', type: 'story' },
  ],
};

function demoManager(s: CompanyState): ManagerOutput {
  const review = s.tasks.filter(t => t.status === 'review');
  const used = new Set(s.tasks.map(t => t.title));
  const topics = DEMO_TOPICS[s.company.preset].filter(t => !used.has(t.title));
  const openCount = s.tasks.filter(t => t.status === 'todo' || t.status === 'doing').length;
  const directive = s.directives.find(d => !d.handled);
  return {
    say: review.length ? 'Ажлыг чинь уншлаа — сайн болжээ, баталлаа.' : directive ? 'Захирлын даалгаврыг хүлээн авлаа, төлөвлөгөөнд орууллаа.' : 'Энэ долоо хоногийн ажлыг төлөвлөлөө.',
    new_tasks:
      openCount < 2
        ? [
            ...(directive ? [{ title: directive.text.slice(0, 80), brief: `Захирлын даалгавар: ${directive.text}`, type: PRESETS[s.company.preset].types[0], priority: 1 }] : []),
            ...topics.slice(0, 2).map(t => ({ title: t.title, brief: `${t.title} — (демо) жишээ бриф.`, type: t.type, priority: 2 })),
          ]
        : [],
    reviews: review.map(t => ({ task_id: t.id, verdict: 'approve' as const, feedback: '(демо) Бүтэц нь сайн, баталлаа.' })),
    report_to_ceo: review.length ? `(Демо тайлан) ${review.map(t => `«${t.title}»`).join(', ')} батлагдлаа. Дараагийн ажлууд самбар дээр байна.` : '',
  };
}

function demoWorker(_s: CompanyState, t: Task, market?: Market | null): WorkerOutput {
  const prices = market?.items.length ? `\n\n## Бодит ханш (Coinbase)\n${market.items.map(i => `- **${i.symbol}**: ${price(i.close)} · RSI ${i.rsi14.toFixed(0)}`).join('\n')}` : '';
  return {
    say: 'Дууслаа! Менежерт хянуулахаар илгээлээ.',
    task_id: t.id,
    deliverable_title: t.title,
    deliverable_markdown: `> **Демо горим** — ANTHROPIC_API_KEY тохируулаагүй тул энэ бол жинхэнэ AI-ийн бүтээл биш, жишээ загвар.\n\n# ${t.title}\n\n## Зорилго\n${t.brief}${prices}\n\n## Агуулга\n- Түлхүүр санаа 1\n- Түлхүүр санаа 2\n- Түлхүүр санаа 3\n\n## Дүгнэлт\nAPI түлхүүр тохируулсны дараа агентууд энд жинхэнэ, дэлгэрэнгүй бүтээл бичнэ.`,
    note_to_manager: '',
  };
}
