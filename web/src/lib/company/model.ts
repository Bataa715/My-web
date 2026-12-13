/**
 * The AI company: state, presets and the rules that move work forward.
 * Pure functions only — the server (LLM calls, storage) and the office UI
 * both build on this, and it is unit-tested.
 */

export type AgentId = 'manager' | 'worker';
export type Activity = 'idle' | 'thinking' | 'typing' | 'reviewing' | 'meeting' | 'coffee';
export type TaskStatus = 'todo' | 'doing' | 'review' | 'done' | 'dropped';
export type DeliverableType = 'article' | 'lesson' | 'quiz' | 'social' | 'plan';

export interface Agent {
  id: AgentId;
  name: string;
  title: string;
  color: string;
  activity: Activity;
  /** the line shown in the agent's speech bubble */
  say: string;
  at: number;
}

export interface Task {
  id: string;
  title: string;
  brief: string;
  type: DeliverableType;
  priority: 1 | 2 | 3;
  status: TaskStatus;
  createdAt: number;
  updatedAt: number;
  deliverable?: { title: string; content: string };
  feedback: string[];
  revisions: number;
  /** the CEO's verdict on finished work */
  ceo?: 'approved' | 'rejected';
}

export interface Directive {
  id: string;
  text: string;
  at: number;
  handled: boolean;
}

export interface LogEntry {
  id: string;
  at: number;
  who: AgentId | 'ceo' | 'system';
  text: string;
  taskId?: string;
}

export interface Company {
  name: string;
  preset: PresetId;
  mission: string;
  ceoName: string;
  createdAt: number;
  /** keep working on the daily schedule and while the office is open */
  autopilot: boolean;
  /** steps taken today (resets each day) */
  day: { date: string; steps: number };
  /** true when no API key is set: scripted demo work, clearly labelled */
  demo: boolean;
}

export interface CompanyState {
  company: Company;
  agents: Record<AgentId, Agent>;
  tasks: Task[];
  directives: Directive[];
  log: LogEntry[];
  reports: { at: number; text: string }[];
  version: number;
}

// ---------------------------------------------------------------- presets

export type PresetId = 'studio' | 'newsletter' | 'agency';

export const PRESETS: Record<PresetId, { name: string; mission: string; types: DeliverableType[]; blurb: string }> = {
  studio: {
    name: 'MyWord Студи',
    mission:
      'Монгол хэлээр сурч буй хүмүүст зориулсан чанартай сургалтын контент бүтээх: англи, япон хэлний үгсийн хичээл, програмчлалын ойлгомжтой нийтлэл, давтлагын quiz. Бүтээл бүр шууд MyWord сайтад нийтлэхэд бэлэн байх ёстой.',
    types: ['lesson', 'article', 'quiz'],
    blurb: 'Сайтдаа нийтлэх хичээл, нийтлэл, quiz бүтээнэ. Санал болгож байна — бүтээл нь шууд танай сайтад хэрэг болно.',
  },
  newsletter: {
    name: 'Техно Товхимол',
    mission:
      'Монгол уншигчдад технологи, AI, програм хангамжийн хөгжлийн тухай долоо хоног бүрийн ойлгомжтой товхимол бэлтгэх: гол сэдвүүд, тайлбар, практик зөвлөгөө.',
    types: ['article', 'plan'],
    blurb: 'Долоо хоногийн технологийн товхимол бэлтгэнэ (агентууд интернэтээс хайхгүй — өөрсдийн мэдлэгээр бичнэ).',
  },
  agency: {
    name: 'Нүүдэл Маркетинг',
    mission:
      'Монголын жижиг бизнесүүдэд (кофе шоп, онлайн дэлгүүр, сургалтын төв) зориулсан маркетингийн контент: сошиал пост, сурталчилгааны текст, сарын контент төлөвлөгөө.',
    types: ['social', 'plan', 'article'],
    blurb: 'Жижиг бизнесүүдэд зориулсан сошиал пост, сурталчилгааны текст, контент төлөвлөгөө.',
  },
};

export const TYPE_LABEL: Record<DeliverableType, string> = {
  article: 'Нийтлэл',
  lesson: 'Хичээл',
  quiz: 'Quiz',
  social: 'Сошиал пост',
  plan: 'Төлөвлөгөө',
};

export const MAX_TASKS = 60;
export const MAX_LOG = 150;
export const MAX_REVISIONS = 2;
export const DEFAULT_STEPS_PER_DAY = 40;

export const newId = () => Math.random().toString(36).slice(2, 10);

export function initialState(input: { name?: string; preset?: PresetId; mission?: string; ceoName?: string }, now = Date.now(), demo = false): CompanyState {
  const preset = input.preset && input.preset in PRESETS ? input.preset : 'studio';
  const p = PRESETS[preset];
  return {
    company: {
      name: (input.name ?? '').trim().slice(0, 60) || p.name,
      preset,
      mission: (input.mission ?? '').trim().slice(0, 800) || p.mission,
      ceoName: (input.ceoName ?? '').trim().slice(0, 40) || 'Захирал',
      createdAt: now,
      autopilot: true,
      day: { date: '', steps: 0 },
      demo,
    },
    agents: {
      manager: { id: 'manager', name: 'Оюука', title: 'Менежер', color: '#e07a5f', activity: 'idle', say: 'Сайн байна уу! Компанийн зорилгыг уншаад ажлаа төлөвлөе.', at: now },
      worker: { id: 'worker', name: 'Тэмүүжин', title: 'Ажилтан', color: '#3d85c6', activity: 'idle', say: 'Бэлэн байна. Анхны даалгавраа хүлээж байна.', at: now },
    },
    tasks: [],
    directives: [],
    log: [{ id: newId(), at: now, who: 'system', text: `«${(input.name ?? '').trim() || p.name}» компани байгуулагдлаа.` }],
    reports: [],
    version: 1,
  };
}

// ---------------------------------------------------------------- who works next

export type Next =
  | { agent: 'manager'; reason: 'directive' | 'review' | 'plan' }
  | { agent: 'worker'; reason: 'work'; taskId: string };

const open = (t: Task) => t.status === 'todo' || t.status === 'doing';

/** The worker's next task: revisions first, then highest priority, oldest first. */
export function workerTask(s: CompanyState): Task | null {
  const list = s.tasks.filter(open);
  list.sort((a, b) => (b.status === 'doing' ? 1 : 0) - (a.status === 'doing' ? 1 : 0) || a.priority - b.priority || a.createdAt - b.createdAt);
  return list[0] ?? null;
}

export function nextStep(s: CompanyState): Next {
  if (s.directives.some(d => !d.handled)) return { agent: 'manager', reason: 'directive' };
  if (s.tasks.some(t => t.status === 'review')) return { agent: 'manager', reason: 'review' };
  const t = workerTask(s);
  if (t) return { agent: 'worker', reason: 'work', taskId: t.id };
  return { agent: 'manager', reason: 'plan' };
}

// ---------------------------------------------------------------- applying agent output

export interface ManagerOutput {
  say: string;
  new_tasks: { title: string; brief: string; type: DeliverableType; priority: number }[];
  reviews: { task_id: string; verdict: 'approve' | 'revise' | 'drop'; feedback: string }[];
  report_to_ceo: string;
}

export interface WorkerOutput {
  say: string;
  task_id: string;
  deliverable_title: string;
  deliverable_markdown: string;
  note_to_manager: string;
}

function log(s: CompanyState, who: LogEntry['who'], text: string, taskId?: string, now = Date.now()): CompanyState {
  const entry: LogEntry = { id: newId(), at: now, who, text: text.slice(0, 400), taskId };
  return { ...s, log: [...s.log, entry].slice(-MAX_LOG) };
}

export function applyManager(s: CompanyState, out: ManagerOutput, now = Date.now()): CompanyState {
  let next: CompanyState = { ...s, tasks: [...s.tasks], directives: s.directives.map(d => ({ ...d, handled: true })) };

  for (const r of out.reviews) {
    const i = next.tasks.findIndex(t => t.id === r.task_id && t.status === 'review');
    if (i < 0) continue;
    const t = { ...next.tasks[i] };
    if (r.verdict === 'approve') {
      t.status = 'done';
      next = log(next, 'manager', `«${t.title}» батлагдлаа: ${r.feedback}`, t.id, now);
    } else if (r.verdict === 'drop' || t.revisions >= MAX_REVISIONS) {
      t.status = 'dropped';
      next = log(next, 'manager', `«${t.title}» зогсоолоо: ${r.feedback}`, t.id, now);
    } else {
      t.status = 'doing';
      t.revisions += 1;
      t.feedback = [...t.feedback, r.feedback].slice(-5);
      next = log(next, 'manager', `«${t.title}» засвар хэрэгтэй: ${r.feedback}`, t.id, now);
    }
    t.updatedAt = now;
    next.tasks[i] = t;
  }

  const openCount = next.tasks.filter(t => open(t) || t.status === 'review').length;
  for (const nt of out.new_tasks.slice(0, Math.max(0, 5 - openCount))) {
    const task: Task = {
      id: newId(),
      title: nt.title.slice(0, 120),
      brief: nt.brief.slice(0, 1200),
      type: (Object.keys(TYPE_LABEL) as DeliverableType[]).includes(nt.type) ? nt.type : 'article',
      priority: (Math.min(3, Math.max(1, Math.round(nt.priority))) as 1 | 2 | 3) || 2,
      status: 'todo',
      createdAt: now,
      updatedAt: now,
      feedback: [],
      revisions: 0,
    };
    next.tasks.push(task);
    next = log(next, 'manager', `Шинэ даалгавар → ${s.agents.worker.name}: «${task.title}»`, task.id, now);
  }
  next.tasks = next.tasks.slice(-MAX_TASKS);

  if (out.report_to_ceo.trim()) {
    next.reports = [...next.reports, { at: now, text: out.report_to_ceo.trim().slice(0, 2000) }].slice(-20);
    next = log(next, 'manager', 'Захиралд тайлан илгээлээ.', undefined, now);
  }
  next.agents = { ...next.agents, manager: { ...next.agents.manager, say: out.say.slice(0, 200), activity: out.reviews.length ? 'reviewing' : 'idle', at: now } };
  return { ...next, version: s.version + 1 };
}

export function applyWorker(s: CompanyState, out: WorkerOutput, taskId: string, now = Date.now()): CompanyState {
  const i = s.tasks.findIndex(t => t.id === taskId);
  if (i < 0) return s;
  const tasks = [...s.tasks];
  tasks[i] = {
    ...tasks[i],
    status: 'review',
    updatedAt: now,
    deliverable: { title: out.deliverable_title.slice(0, 160) || tasks[i].title, content: out.deliverable_markdown.slice(0, 20000) },
  };
  let next: CompanyState = { ...s, tasks };
  next = log(next, 'worker', `«${tasks[i].title}» бэлэн боллоо, менежерт хянуулахаар илгээв.${out.note_to_manager ? ' ' + out.note_to_manager : ''}`, taskId, now);
  next.agents = { ...next.agents, worker: { ...next.agents.worker, say: out.say.slice(0, 200), activity: 'meeting', at: now } };
  return { ...next, version: s.version + 1 };
}

// ---------------------------------------------------------------- CEO actions

export function addDirective(s: CompanyState, text: string, now = Date.now()): CompanyState {
  const clean = text.trim().slice(0, 600);
  if (!clean) return s;
  const next = log({ ...s, directives: [...s.directives, { id: newId(), text: clean, at: now, handled: false }].slice(-20) }, 'ceo', clean, undefined, now);
  return { ...next, version: s.version + 1 };
}

export function ceoVerdict(s: CompanyState, taskId: string, verdict: 'approved' | 'rejected', comment = '', now = Date.now()): CompanyState {
  const i = s.tasks.findIndex(t => t.id === taskId && t.status === 'done');
  if (i < 0) return s;
  const tasks = [...s.tasks];
  tasks[i] = { ...tasks[i], ceo: verdict, updatedAt: now };
  let next: CompanyState = { ...s, tasks };
  next = log(next, 'ceo', `${verdict === 'approved' ? '★ Баталлаа' : '✗ Буцаалаа'}: «${tasks[i].title}»${comment ? ' — ' + comment : ''}`, taskId, now);
  // rejected work becomes guidance for the manager
  if (verdict === 'rejected') next = addDirective(next, `«${tasks[i].title}»-д сэтгэл ханамжгүй байна. ${comment || 'Илүү сайн хувилбар хэрэгтэй.'}`, now);
  return { ...next, version: s.version + 1 };
}

// ---------------------------------------------------------------- daily budget

export function todayKey(now = new Date(), tz = 'Asia/Ulaanbaatar'): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Counts one step against today's budget; returns null when the budget is spent. */
export function spendStep(s: CompanyState, limit: number, now = new Date()): CompanyState | null {
  const date = todayKey(now);
  const steps = s.company.day.date === date ? s.company.day.steps : 0;
  if (steps >= limit) return null;
  return { ...s, company: { ...s.company, day: { date, steps: steps + 1 } } };
}

export function stepsLeft(s: CompanyState, limit: number, now = new Date()): number {
  return s.company.day.date === todayKey(now) ? Math.max(0, limit - s.company.day.steps) : limit;
}

/** Marks who is busy while a step runs (for the office animation). */
export function busy(s: CompanyState, agent: AgentId, now = Date.now()): CompanyState {
  const activity: Activity = agent === 'manager' ? (s.tasks.some(t => t.status === 'review') ? 'reviewing' : 'thinking') : 'typing';
  return { ...s, agents: { ...s.agents, [agent]: { ...s.agents[agent], activity, at: now } } };
}

/** Shape check for anything loaded from storage. */
export function isState(v: unknown): v is CompanyState {
  const s = v as CompanyState;
  return !!s && typeof s === 'object' && !!s.company && !!s.agents?.manager && !!s.agents?.worker && Array.isArray(s.tasks) && Array.isArray(s.log);
}
