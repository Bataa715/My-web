/**
 * One working step of an AI employee: build the context, ask Claude for a
 * structured decision, return it. Server-only (reads ANTHROPIC_API_KEY).
 *
 * Without a key the company runs in demo mode: scripted sample work that is
 * labelled as such, so the office can still be tried out.
 */

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { PRESETS, TYPE_LABEL, workerTask, type CompanyState, type ManagerOutput, type Next, type Task, type WorkerOutput } from './model';

export const MODEL = process.env.COMPANY_MODEL || 'claude-opus-5-5';
export const hasKey = () => !!process.env.ANTHROPIC_API_KEY;

// ---------------------------------------------------------------- output schemas

const ManagerSchema = z.object({
  say: z.string().describe('One short sentence the manager says out loud in the office (Mongolian).'),
  new_tasks: z
    .array(
      z.object({
        title: z.string(),
        brief: z.string().describe('What exactly to produce, for whom, length and must-haves.'),
        type: z.enum(['article', 'lesson', 'quiz', 'social', 'plan']),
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

// ---------------------------------------------------------------- prompts

const FORMAT_GUIDE: Record<Task['type'], string> = {
  lesson: 'A lesson: goal, 8–12 key words/phrases in a table (word, reading if Japanese, Mongolian meaning, example sentence with translation), a short usage note, and 3 practice questions with answers at the end.',
  article: 'An article: clear title, 3–6 headed sections, concrete examples (code blocks for programming topics), and a short summary. 500–900 words.',
  quiz: 'A quiz: 8–10 multiple-choice questions (4 options each), then an answer key with a one-line explanation per question.',
  social: '3–5 ready-to-post social media posts with distinct angles, each with a hook line, body, call to action and 3–5 hashtags.',
  plan: 'A plan: goal, a table (date/week, item, channel or format, owner), and 3 success measures.',
};

function companyBlock(s: CompanyState): string {
  const c = s.company;
  return [
    `Company: ${c.name}`,
    `Mission: ${c.mission}`,
    `CEO: ${c.ceoName} (the human owner; they give direction but do not do the work).`,
    `Typical deliverables: ${PRESETS[c.preset].types.map(t => TYPE_LABEL[t]).join(', ')}.`,
  ].join('\n');
}

const MANAGER_SYSTEM = `You are the manager of a small company staffed by AI employees. You report to the human CEO and lead one worker.
Your job each turn: turn the mission and the CEO's directives into a short, prioritised backlog of concrete tasks; review finished work honestly against its brief; and keep the CEO informed.
- Write every human-facing field in Mongolian (Cyrillic).
- Tasks must be specific and finishable in one sitting by one writer: say what to produce, for which audience, roughly how long, and what must be included. Avoid repeating topics already done.
- Keep at most 4 open tasks; add none if the board is full.
- When reviewing, approve work that meets the brief even if imperfect; ask for a revision only for real problems and say exactly what to fix; drop a task only if it cannot be saved.
- CEO directives take priority over your own plans.
- Fill report_to_ceo only when something changed that the CEO should know (directive handled, work approved, a problem); keep it to a few sentences.`;

const WORKER_SYSTEM = `You are a skilled content creator working at a small company staffed by AI employees. You receive one task at a time from your manager and deliver the finished work itself — not a plan for it.
- Write the deliverable in Mongolian (Cyrillic) Markdown, ready to publish. Keep English or Japanese terms where the topic needs them.
- Be accurate. If you are not sure about a fact, leave it out instead of guessing.
- If the task has manager feedback, fix exactly those points in a full new version.`;

function managerPrompt(s: CompanyState, reason: Next['reason']): string {
  const directives = s.directives.filter(d => !d.handled);
  const review = s.tasks.filter(t => t.status === 'review');
  const openTasks = s.tasks.filter(t => t.status === 'todo' || t.status === 'doing');
  const done = s.tasks.filter(t => t.status === 'done').slice(-15);
  const parts = [
    companyBlock(s),
    directives.length ? `New directives from the CEO:\n${directives.map(d => `- ${d.text}`).join('\n')}` : 'No new directives from the CEO.',
    openTasks.length ? `Open tasks:\n${openTasks.map(t => `- [${t.id}] (${TYPE_LABEL[t.type]}, P${t.priority}, ${t.status}) ${t.title}`).join('\n')}` : 'No open tasks.',
    done.length ? `Already finished (do not repeat):\n${done.map(t => `- ${t.title}`).join('\n')}` : '',
    review.length
      ? `Waiting for your review:\n${review
          .map(t => `### Task ${t.id}: ${t.title}\nBrief: ${t.brief}\nRevisions so far: ${t.revisions}\n--- deliverable ---\n${(t.deliverable?.content ?? '').slice(0, 7000)}`)
          .join('\n\n')}`
      : '',
    `Why you are acting now: ${reason === 'directive' ? 'the CEO gave new directions' : reason === 'review' ? 'work is waiting for review' : 'the worker needs new tasks'}.`,
  ];
  return parts.filter(Boolean).join('\n\n');
}

function workerPrompt(s: CompanyState, t: Task): string {
  return [
    companyBlock(s),
    `Your task [${t.id}]: ${t.title}`,
    `Type: ${TYPE_LABEL[t.type]} — ${FORMAT_GUIDE[t.type]}`,
    `Brief from the manager: ${t.brief}`,
    t.feedback.length ? `Manager feedback to address:\n${t.feedback.map(f => `- ${f}`).join('\n')}` : '',
    t.feedback.length && t.deliverable ? `Your previous version:\n${t.deliverable.content.slice(0, 7000)}` : '',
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
    if (res.stop_reason === 'refusal') throw new AgentError('Ажилтан энэ даалгаврыг гүйцэтгэхээс татгалзлаа. Даалгаврыг өөрөөр томъёолно уу.', 422);
    if (res.stop_reason === 'max_tokens') throw new AgentError('Хариу хэт урт болж тасарлаа. Дахин оролдоно уу.');
    if (!res.parsed_output) throw new AgentError('Ажилтны хариу буруу бүтэцтэй ирлээ. Дахин оролдоно уу.');
    return res.parsed_output;
  } catch (e) {
    if (e instanceof AgentError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new AgentError('ANTHROPIC_API_KEY буруу байна.', 503);
    if (e instanceof Anthropic.RateLimitError) throw new AgentError('AI үйлчилгээ түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоно уу.', 429);
    if (e instanceof Anthropic.APIError) throw new AgentError(`AI үйлчилгээний алдаа (${e.status}).`);
    throw new AgentError('AI үйлчилгээнд холбогдож чадсангүй.');
  }
}

export type StepResult = { agent: 'manager'; out: ManagerOutput } | { agent: 'worker'; out: WorkerOutput; taskId: string };

export async function runStep(s: CompanyState, next: Next): Promise<StepResult> {
  if (next.agent === 'worker') {
    const t = s.tasks.find(x => x.id === next.taskId) ?? workerTask(s);
    if (!t) throw new AgentError('Хийх даалгавар алга.', 409);
    const out = s.company.demo ? demoWorker(s, t) : await ask(WORKER_SYSTEM, workerPrompt(s, t), WorkerSchema);
    return { agent: 'worker', out: { ...out, task_id: t.id }, taskId: t.id };
  }
  const out = s.company.demo ? demoManager(s) : await ask(MANAGER_SYSTEM, managerPrompt(s, next.reason), ManagerSchema);
  return { agent: 'manager', out };
}

// ---------------------------------------------------------------- demo mode (no API key)

const DEMO_TOPICS: Record<string, { title: string; type: Task['type'] }[]> = {
  studio: [
    { title: 'Англи хэл: аялалд хэрэгтэй 10 хэллэг', type: 'lesson' },
    { title: 'JavaScript-ийн async/await-ийг энгийнээр', type: 'article' },
    { title: 'Япон хэл: N5 түвшний 10 үйл үг', type: 'lesson' },
    { title: 'HTML ба CSS-ийн суурь — давтлагын quiz', type: 'quiz' },
  ],
  newsletter: [
    { title: 'Энэ долоо хоногийн AI-н гол 3 мэдээ', type: 'article' },
    { title: 'Сарын товхимолын сэдвийн төлөвлөгөө', type: 'plan' },
  ],
  agency: [
    { title: 'Кофе шопын шинэ жилийн 4 сошиал пост', type: 'social' },
    { title: 'Онлайн дэлгүүрийн 12-р сарын контент төлөвлөгөө', type: 'plan' },
  ],
};

function demoManager(s: CompanyState): ManagerOutput {
  const review = s.tasks.filter(t => t.status === 'review');
  const used = new Set(s.tasks.map(t => t.title));
  const topics = (DEMO_TOPICS[s.company.preset] ?? DEMO_TOPICS.studio).filter(t => !used.has(t.title));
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

function demoWorker(_s: CompanyState, t: Task): WorkerOutput {
  return {
    say: 'Дууслаа! Менежерт хянуулахаар илгээлээ.',
    task_id: t.id,
    deliverable_title: t.title,
    deliverable_markdown: `> **Демо горим** — ANTHROPIC_API_KEY тохируулаагүй тул энэ бол жинхэнэ AI-ийн бүтээл биш, жишээ загвар.\n\n# ${t.title}\n\n## Зорилго\n${t.brief}\n\n## Агуулга\n- Түлхүүр санаа 1\n- Түлхүүр санаа 2\n- Түлхүүр санаа 3\n\n## Дүгнэлт\nAPI түлхүүр тохируулсны дараа агентууд энд жинхэнэ, дэлгэрэнгүй бүтээл бичнэ.`,
    note_to_manager: '',
  };
}
