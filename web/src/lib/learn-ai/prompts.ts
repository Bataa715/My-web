/**
 * AI help inside the courses (Cyber Security, Full Stack, Trading): the
 * request shape, which model does what, and the prompts. Pure, so it is
 * unit-tested; the API route only calls Claude and caches.
 *
 * Cost plan
 * - Lessons and tests stay static (free). Claude is called only when the
 *   learner presses a button.
 * - Short, well-defined jobs (why is this answer wrong, explain simpler,
 *   new practice questions) run on Claude Haiku 5.5; open questions and
 *   the trading-journal review run on Claude Sonnet 5.5.
 * - Answers that do not depend on the learner (explain / simplify / drill,
 *   and the first question of a chat) are cached in Redis by a hash of the
 *   exact input, so each one is paid for once for everybody.
 * - In a chat, the lesson text is a prompt-cache prefix: follow-up
 *   questions read it at a tenth of the price.
 */

import { z } from 'zod';

export const COURSES = { cyber: 'Cyber Security (ethical hacking, CEH-style)', fullstack: 'Full Stack web development', trading: 'Trading (forex/CFD on MetaTrader 5, risk management)' } as const;
export type Course = keyof typeof COURSES;
export const ACTIONS = ['explain', 'simplify', 'ask', 'drill', 'journal'] as const;
export type Action = (typeof ACTIONS)[number];

export const HAIKU = 'claude-haiku-5-5';
export const SONNET = 'claude-sonnet-5-5';

const s = (max: number) => z.string().trim().max(max);

export const RequestSchema = z.object({
  action: z.enum(ACTIONS),
  course: z.enum(Object.keys(COURSES) as [Course, ...Course[]]),
  /** lesson or topic title */
  title: s(200),
  /** the lesson section, lesson text or question the help is about */
  context: s(8000).default(''),
  // explain
  question: s(1500).optional(),
  options: z.array(s(400)).max(8).optional(),
  picked: s(400).optional(),
  correct: s(400).optional(),
  /** the explanation the course already shows */
  note: s(1500).optional(),
  // ask
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: s(2000).min(1) })).max(10).optional(),
  // drill
  topics: z.array(s(120)).max(6).optional(),
  mistakes: z.array(s(500)).max(8).optional(),
  count: z.number().int().min(3).max(6).optional(),
  /** a different number gives a different set of practice questions */
  seed: z.number().int().min(0).max(99).optional(),
  // journal
  trades: s(8000).optional(),
});
export type LearnRequest = z.infer<typeof RequestSchema>;

export const DrillSchema = z.object({
  questions: z
    .array(
      z.object({
        q: z.string().describe('The question, in Mongolian.'),
        options: z.array(z.string()).describe('Exactly 4 answer options, in Mongolian.'),
        answer: z.number().describe('0-based index of the correct option.'),
        explain: z.string().describe('Why the answer is right, 1-3 sentences, in Mongolian.'),
      })
    )
    .describe('The practice questions.'),
});
export type Drill = z.infer<typeof DrillSchema>;

export interface Plan {
  model: string;
  effort: 'low' | 'medium';
  max_tokens: number;
  system: string;
  /** stable text worth prompt-caching (only for chats) */
  cachedContext?: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  /** structured output */
  drill: boolean;
  /** share the answer between users */
  cacheable: boolean;
}

const BASE = `You are a patient, expert tutor inside a Mongolian learning website.
- Always answer in natural, clear Mongolian (Cyrillic). Keep technical terms in English in parentheses the first time, e.g. "стоп лосс (stop-loss)".
- Explain for a motivated beginner: plain words, one concrete everyday analogy or example where it helps, short paragraphs, Markdown (bold for key terms, short lists). No filler, no greetings, no "great question".
- Be accurate. If something depends on the broker, tool version or situation, say so briefly instead of guessing. Never invent facts, prices or statistics.`;

const COURSE_RULES: Record<Course, string> = {
  cyber: 'Course: Cyber Security. Teach attacks only to explain how they work and how to detect and defend against them; never give step-by-step instructions for attacking systems the learner does not own. Remind about authorised labs when relevant.',
  fullstack: 'Course: Full Stack web development. Use small code examples (JavaScript, HTML, CSS, Python, SQL) in fenced code blocks when they make the idea clearer.',
  trading:
    'Course: Trading on MetaTrader 5 (forex, gold, indices CFDs) with a demo account. Always put risk management first (stop-loss, 1% risk, position size). Never promise profit, never give a live buy/sell call, and remind that trading with leverage can lose money quickly. This is education, not financial advice.',
};

const system = (course: Course, job: string) => `${BASE}\n\n${COURSE_RULES[course]}\n\n${job}`;

const lessonBlock = (r: LearnRequest) => `Lesson: ${r.title}\n\n${r.context}`.trim();

/** What to ask which model, for one request. */
export function plan(r: LearnRequest): Plan {
  switch (r.action) {
    case 'explain':
      return {
        model: HAIKU,
        effort: 'low',
        max_tokens: 2500,
        system: system(r.course, 'Job: the learner answered a practice question wrongly. In at most 120 words: why their choice is wrong (the specific misconception), why the correct answer is right, and one short tip to remember it.'),
        messages: [
          {
            role: 'user',
            content: [
              `Lesson: ${r.title}`,
              `Question: ${r.question ?? ''}`,
              r.options?.length ? `Options:\n${r.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('\n')}` : '',
              `Learner chose: ${r.picked ?? '(nothing)'}`,
              `Correct answer: ${r.correct ?? ''}`,
              r.note ? `Explanation shown in the course: ${r.note}` : '',
            ]
              .filter(Boolean)
              .join('\n'),
          },
        ],
        drill: false,
        cacheable: true,
      };
    case 'simplify':
      return {
        model: HAIKU,
        effort: 'medium',
        max_tokens: 3500,
        system: system(r.course, 'Job: re-explain the given lesson part more simply, in at most 220 words: the core idea in one sentence, an everyday analogy, a small concrete example (with numbers or code if it fits), and one common mistake to avoid. Do not just repeat the original text.'),
        messages: [{ role: 'user', content: lessonBlock(r) }],
        drill: false,
        cacheable: true,
      };
    case 'drill': {
      const n = r.count ?? 4;
      return {
        model: HAIKU,
        effort: 'medium',
        max_tokens: 6000,
        system: system(
          r.course,
          `Job: write ${n} new multiple-choice practice questions that target the learner's weak spots. Each has exactly 4 plausible options (one correct, distractors based on real misconceptions), tests understanding or application rather than memorised wording, and has a short explanation. Do not copy the learner's earlier questions; vary the angle. Make sure the marked answer is really correct.`
        ),
        messages: [
          {
            role: 'user',
            content: [
              `Weak topics: ${(r.topics ?? []).join('; ') || r.title}`,
              r.mistakes?.length ? `Questions the learner got wrong:\n${r.mistakes.map(m => `- ${m}`).join('\n')}` : '',
              r.context ? `Lesson notes:\n${r.context}` : '',
              `Set #${r.seed ?? 0}. Write ${n} questions.`,
            ]
              .filter(Boolean)
              .join('\n\n'),
          },
        ],
        drill: true,
        cacheable: true,
      };
    }
    case 'journal':
      return {
        model: SONNET,
        effort: 'medium',
        max_tokens: 6000,
        system: system(
          r.course,
          'Job: you are a trading coach reviewing the learner\'s demo-account trade journal. In at most 350 words: what they do well, the 2-3 most costly patterns you see (with the trade numbers as evidence: risk per trade, missing or moved stops, R:R, overtrading, revenge trades, emotions), and a concrete plan for the next 10 demo trades. Judge process, not luck.'
        ),
        messages: [{ role: 'user', content: `Journal:\n${r.trades ?? '(empty)'}` }],
        drill: false,
        cacheable: false,
      };
    case 'ask':
    default: {
      const msgs = (r.messages ?? []).slice(-8);
      return {
        model: SONNET,
        effort: 'medium',
        max_tokens: 6000,
        system: system(r.course, 'Job: answer the learner\'s questions about the lesson below. Stay close to the lesson; if they ask something off-topic, answer briefly and connect it back. Usually under 250 words.'),
        cachedContext: lessonBlock(r),
        messages: msgs.length ? msgs : [{ role: 'user', content: 'Энэ хичээлийн гол санааг товч тайлбарлана уу.' }],
        drill: false,
        // only the opening question is the same for everybody
        cacheable: msgs.length === 1,
      };
    }
  }
}

/** Stable JSON (sorted keys) of everything that changes the answer. */
export function cacheMaterial(r: LearnRequest, p: Plan): string {
  const sort = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, sort(x)])) : v;
  return JSON.stringify(sort({ v: 1, model: p.model, system: p.system, ctx: p.cachedContext ?? '', messages: p.messages }));
}

/** A drill from the model, checked: 4 options, a valid answer index. */
export function cleanDrill(d: Drill): Drill {
  return {
    questions: d.questions
      .filter(q => q.q && Array.isArray(q.options) && q.options.length === 4 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4)
      .slice(0, 6),
  };
}
