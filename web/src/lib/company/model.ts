/**
 * The AI company: state, presets and the rules that move work forward.
 * Pure functions only — the server (LLM calls, storage) and the office UI
 * both build on this, and it is unit-tested.
 */

export type AgentId = 'manager' | 'worker';
export type Activity = 'idle' | 'thinking' | 'typing' | 'reviewing' | 'meeting' | 'coffee';
export type TaskStatus = 'todo' | 'doing' | 'review' | 'done' | 'dropped';
export type DeliverableType = 'analysis' | 'setup' | 'backtest' | 'article' | 'carousel' | 'reel' | 'story' | 'calendar';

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
  /** facts about the CEO's business (watchlist, niche, tone…), see Preset.fields */
  profile: Record<string, string>;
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

export type PresetId = 'trading' | 'instagram';

export interface ProfileField {
  key: string;
  label: string;
  placeholder: string;
  hint?: string;
}

export interface Preset {
  name: string;
  /** label on the company switcher */
  short: string;
  mission: string;
  blurb: string;
  types: DeliverableType[];
  manager: { name: string; title: string; color: string; hello: string };
  worker: { name: string; title: string; color: string; hello: string };
  /** facts about the CEO's business the agents always see */
  fields: ProfileField[];
  defaults: Record<string, string>;
  /** example directive for the CEO's input */
  example: string;
}

export const PRESETS: Record<PresetId, Preset> = {
  trading: {
    name: 'Алтан Свинг Трейд',
    short: 'Трейд',
    mission:
      'Захиралд (хувь хүн трейдер) крипто свинг трейдингийн судалгааны баг болох: ажиглах коинуудын бодит өдрийн ханш, индикатор дээр үндэслэн зах зээлийн тойм, stop-loss, R:R, позицын хэмжээ бүхий тодорхой трейд санаа, backtest төлөвлөгөө, сургалт бэлтгэх. Зорилго — эрсдэлээ хянаж, дүрэмтэй, сахилга баттай арилжаалах. Агентууд арилжаа хийхгүй; шийдвэрийг захирал өөрөө график дээр шалгаад гаргана.',
    blurb: 'Coinbase-ийн бодит ханш, SMA/RSI/ATR дээр тулгуурласан зах зээлийн тойм, stop-loss ба позицын хэмжээтэй трейд санаа, backtest, сургалт.',
    types: ['analysis', 'setup', 'backtest', 'article'],
    manager: { name: 'Болд', title: 'Ахлах трейдер · эрсдэлийн менежер', color: '#c9a227', hello: 'Зах зээлийн тоог уншаад энэ долоо хоногийн ажлаа төлөвлөе.' },
    worker: { name: 'Сараа', title: 'Зах зээлийн аналист', color: '#2f9e6e', hello: 'График, индикаторууд бэлэн. Даалгавраа хүлээж байна.' },
    fields: [
      { key: 'watchlist', label: 'Ажиглах коинууд', placeholder: 'BTC, ETH, SOL', hint: 'Coinbase дээрх USD хос, 6-аас ихгүй' },
      { key: 'account', label: 'Дансны хэмжээ', placeholder: '$1,000', hint: 'Позицын хэмжээг тооцоход' },
      { key: 'risk', label: 'Нэг трейдийн эрсдэл', placeholder: '1%' },
      { key: 'style', label: 'Арга барил', placeholder: 'Свинг (2–10 хоног), спот, зөвхөн long' },
    ],
    defaults: { watchlist: 'BTC, ETH, SOL', account: '', risk: '1%', style: 'Свинг трейд (2–10 хоног), спот, зөвхөн long' },
    example: '«ETH дээр 4H биш өдрийн график дээр pullback-ийн setup хайж, 2 трейд санаа бэлтгэ»',
  },
  instagram: {
    name: 'Инста Контент Студи',
    short: 'Instagram',
    mission:
      'Захирлын Instagram хуудсанд Монгол хэлээр тогтмол, чанартай контент бүтээх: carousel пост, Reels-ийн скрипт, Story, долоо хоногийн контент календарь. Контент бүр шууд нийтлэх эсвэл бичлэг хийхэд бэлэн байх ёстой; дагагчдыг өсгөж, хадгалалт (save), хуваалцалт (share), сэтгэгдлийг нэмэгдүүлэх.',
    blurb: 'Carousel (слайд бүрийн текст + дизайны чиглэл), Reels скрипт, Story, caption, hashtag, долоо хоногийн календарь.',
    types: ['carousel', 'reel', 'story', 'calendar'],
    manager: { name: 'Ану', title: 'Контент стратегич', color: '#d6336c', hello: 'Брэндийн профайлыг уншаад контентын төлөвлөгөө гаргая.' },
    worker: { name: 'Тэмүүлэн', title: 'Контент бүтээгч', color: '#7048e8', hello: 'Камер, текст бэлэн. Анхны постоо хүлээж байна.' },
    fields: [
      { key: 'handle', label: 'Instagram хаяг', placeholder: '@minii_huudas' },
      { key: 'niche', label: 'Сэдэв / ниш', placeholder: 'Эрүүл хоол, гэрийн фитнес' },
      { key: 'audience', label: 'Зорилтот үзэгчид', placeholder: '18–30 насны, УБ-д амьдардаг залуус' },
      { key: 'tone', label: 'Өнгө аяс', placeholder: 'Найрсаг, хөгжилтэй, товч' },
      { key: 'cadence', label: 'Нийтлэх давтамж', placeholder: 'Долоо хоногт 3 carousel, 3 Reels, өдөр бүр Story' },
      { key: 'offer', label: 'Санал болгож буй зүйл (заавал биш)', placeholder: 'Онлайн хоолны төлөвлөгөө, 29,000₮' },
    ],
    defaults: { handle: '', niche: '', audience: '', tone: 'Найрсаг, товч, ойлгомжтой', cadence: 'Долоо хоногт 3 carousel, 3 Reels, 3 Story', offer: '' },
    example: '«Шинэ жилийн дараах "дахин эхлэх" сэдвээр 3 carousel, 2 Reels бэлтгэ»',
  },
};

export const PRESET_IDS = Object.keys(PRESETS) as PresetId[];
export const isPreset = (v: unknown): v is PresetId => typeof v === 'string' && v in PRESETS;

export const TYPE_LABEL: Record<DeliverableType, string> = {
  analysis: 'Зах зээлийн тойм',
  setup: 'Трейд санаа',
  backtest: 'Backtest',
  article: 'Сургалт',
  carousel: 'Carousel',
  reel: 'Reels скрипт',
  story: 'Story',
  calendar: 'Контент календарь',
};

export const MAX_TASKS = 60;
export const MAX_LOG = 150;
export const MAX_REVISIONS = 2;
export const DEFAULT_STEPS_PER_DAY = 40;

export const newId = () => Math.random().toString(36).slice(2, 10);

/** The profile with only known fields, trimmed, and defaults for the rest. */
export function cleanProfile(preset: PresetId, input: Record<string, unknown> | undefined): Record<string, string> {
  const p = PRESETS[preset];
  const out: Record<string, string> = {};
  for (const f of p.fields) {
    const v = input?.[f.key];
    out[f.key] = (typeof v === 'string' ? v : p.defaults[f.key] ?? '').trim().slice(0, 200);
  }
  return out;
}

export function initialState(
  input: { name?: string; preset?: PresetId; mission?: string; ceoName?: string; profile?: Record<string, unknown> },
  now = Date.now(),
  demo = false
): CompanyState {
  const preset = isPreset(input.preset) ? input.preset : 'trading';
  const p = PRESETS[preset];
  const name = (input.name ?? '').trim().slice(0, 60) || p.name;
  return {
    company: {
      name,
      preset,
      mission: (input.mission ?? '').trim().slice(0, 800) || p.mission,
      ceoName: (input.ceoName ?? '').trim().slice(0, 40) || 'Захирал',
      profile: cleanProfile(preset, input.profile),
      createdAt: now,
      autopilot: true,
      day: { date: '', steps: 0 },
      demo,
    },
    agents: {
      manager: { id: 'manager', name: p.manager.name, title: p.manager.title, color: p.manager.color, activity: 'idle', say: p.manager.hello, at: now },
      worker: { id: 'worker', name: p.worker.name, title: p.worker.title, color: p.worker.color, activity: 'idle', say: p.worker.hello, at: now },
    },
    tasks: [],
    directives: [],
    log: [{ id: newId(), at: now, who: 'system', text: `«${name}» компани байгуулагдлаа.` }],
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
      type: PRESETS[s.company.preset].types.includes(nt.type) ? nt.type : PRESETS[s.company.preset].types[0],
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
  return (
    !!s && typeof s === 'object' && !!s.company && isPreset(s.company.preset) && !!s.agents?.manager && !!s.agents?.worker && Array.isArray(s.tasks) && Array.isArray(s.log)
  );
}

/** Fills fields that older saved companies do not have. */
export function normalize(s: CompanyState): CompanyState {
  return { ...s, company: { ...s.company, profile: cleanProfile(s.company.preset, s.company.profile) }, reports: s.reports ?? [], directives: s.directives ?? [] };
}
