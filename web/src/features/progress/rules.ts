/**
 * Gamification rules. Pure: no React, no storage — shared by the recorder,
 * widgets, analytics and tests.
 */

export type Area =
  | 'tasks'
  | 'habits'
  | 'focus'
  | 'english'
  | 'japanese'
  | 'coding'
  | 'cyber'
  | 'writing'
  | 'fitness'
  | 'finance'
  | 'typing'
  | 'goals'
  | 'knowledge'
  | 'missions';

export const AREA_LABEL: Record<Area, string> = {
  tasks: 'Даалгавар',
  habits: 'Зуршил',
  focus: 'Төвлөрөл',
  english: 'Англи хэл',
  japanese: 'Япон хэл',
  coding: 'Программчлал',
  cyber: 'Кибер',
  writing: 'Бичих',
  fitness: 'Фитнесс',
  finance: 'Санхүү',
  typing: 'Шивэлт',
  goals: 'Зорилго',
  knowledge: 'Мэдлэг',
  missions: 'Даалгаврын шагнал',
};

/** Every kind of verified activity and what it is worth. */
export const RULES = {
  'task.done': { xp: 10, area: 'tasks', label: 'Даалгавар дуусгасан' },
  'habit.done': { xp: 5, area: 'habits', label: 'Зуршил биелүүлсэн' },
  'focus.session': { xp: 15, area: 'focus', label: 'Pomodoro дуусгасан' },
  'study.minutes': { xp: 10, area: 'english', label: 'Хэл сурсан (15 мин)' },
  'fullstack.lesson': { xp: 25, area: 'coding', label: 'Full Stack хичээл' },
  'cyber.quiz': { xp: 20, area: 'cyber', label: 'Кибер тест' },
  'poem.write': { xp: 15, area: 'writing', label: 'Шүлэг бичсэн' },
  'note.create': { xp: 5, area: 'knowledge', label: 'Тэмдэглэл үүсгэсэн' },
  'journal.entry': { xp: 10, area: 'writing', label: 'Өдрийн тэмдэглэл' },
  'workout.log': { xp: 15, area: 'fitness', label: 'Дасгал хийсэн' },
  'finance.log': { xp: 2, area: 'finance', label: 'Гүйлгээ бүртгэсэн' },
  'typing.run': { xp: 5, area: 'typing', label: 'Шивэлтийн дасгал' },
  'goal.milestone': { xp: 20, area: 'goals', label: 'Алхам биелүүлсэн' },
  'goal.done': { xp: 100, area: 'goals', label: 'Зорилго биелүүлсэн' },
  'book.finished': { xp: 50, area: 'knowledge', label: 'Ном дуусгасан' },
  'exam.mock': { xp: 40, area: 'english', label: 'Жишиг шалгалт' },
  'writing.practice': { xp: 20, area: 'english', label: 'Бичих дасгал' },
  'mission.claim': { xp: 0, area: 'missions', label: 'Өдрийн даалгавар' },
} as const satisfies Record<string, { xp: number; area: Area; label: string }>;

export type ActivityType = keyof typeof RULES;

export interface ActivityEvent {
  /** Deterministic: the same real action always gets the same id */
  id: string;
  type: ActivityType;
  area: Area;
  xp: number;
  /** epoch ms */
  at: number;
  /** YYYY-MM-DD in the user's time zone */
  day: string;
  label: string;
  /** Optional numeric amount (minutes, words, …) for analytics */
  amount?: number;
}

export function dayKeyOf(ms: number) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Document ids must stay short and path-safe. */
export function eventId(type: ActivityType, ref: string) {
  return `${type}~${ref}`.replace(/[^A-Za-z0-9_.~:-]/g, '_').slice(0, 180);
}

export function buildEvent(
  type: ActivityType,
  ref: string,
  opts: { at?: number; label?: string; area?: Area; xp?: number; amount?: number } = {}
): ActivityEvent {
  const rule = RULES[type];
  const at = opts.at ?? Date.now();
  const ev: ActivityEvent = {
    id: eventId(type, ref),
    type,
    area: opts.area ?? rule.area,
    xp: opts.xp ?? rule.xp,
    at,
    day: dayKeyOf(at),
    label: opts.label ?? rule.label,
  };
  if (opts.amount !== undefined) ev.amount = opts.amount;
  return ev;
}

/* ── Levels 1–100 ─────────────────────────────────────── */

export const MAX_LEVEL = 100;

/** Total XP needed to reach `level` (level 1 = 0 XP). Grows gently, ~ 60 · (n−1)^1.5. */
export function xpForLevel(level: number) {
  const n = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  return Math.round(60 * Math.pow(n - 1, 1.5));
}

export function levelInfo(totalXp: number) {
  const xp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (level < MAX_LEVEL && xp >= xpForLevel(level + 1)) level++;
  const floor = xpForLevel(level);
  const next = level < MAX_LEVEL ? xpForLevel(level + 1) : floor;
  return {
    level,
    xp,
    intoLevel: xp - floor,
    forLevel: next - floor,
    progress: level >= MAX_LEVEL ? 1 : (xp - floor) / (next - floor),
  };
}

export function totalXp(events: ActivityEvent[]) {
  return events.reduce((s, e) => s + (e.xp || 0), 0);
}

/** Consecutive days (ending today, or yesterday if today is still empty) with any activity. */
export function activityStreak(events: ActivityEvent[], today = dayKeyOf(Date.now())) {
  const days = new Set(events.map(e => e.day));
  const d = new Date(`${today}T12:00:00`);
  if (!days.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKeyOf(d.getTime()))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/* ── Daily missions ───────────────────────────────────── */

export interface Mission {
  id: string;
  title: string;
  /** Counted from today's events of these types */
  types: ActivityType[];
  goal: number;
  xp: number;
  /** count days with at least one matching event instead of events */
  distinctDays?: boolean;
}

export const MISSION_POOL: Mission[] = [
  { id: 'tasks3', title: '3 даалгавар дуусгах', types: ['task.done'], goal: 3, xp: 30 },
  { id: 'habits3', title: '3 зуршил биелүүлэх', types: ['habit.done'], goal: 3, xp: 25 },
  { id: 'focus2', title: '2 Pomodoro дуусгах', types: ['focus.session'], goal: 2, xp: 30 },
  { id: 'study30', title: 'Хэл 30 минут сурах', types: ['study.minutes'], goal: 2, xp: 30 },
  { id: 'code1', title: 'Full Stack 1 хичээл', types: ['fullstack.lesson'], goal: 1, xp: 25 },
  { id: 'cyber1', title: 'Кибер 1 тест өгөх', types: ['cyber.quiz'], goal: 1, xp: 25 },
  { id: 'write1', title: 'Шүлэг эсвэл өдрийн тэмдэглэл бичих', types: ['poem.write', 'journal.entry'], goal: 1, xp: 20 },
  { id: 'move1', title: '1 дасгал хийх', types: ['workout.log'], goal: 1, xp: 25 },
];

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** The same 3 missions all day, different from day to day. */
export function missionsForDay(day: string, count = 3): Mission[] {
  const pool = [...MISSION_POOL];
  const out: Mission[] = [];
  let h = hash(day);
  while (out.length < count && pool.length) {
    out.push(pool.splice(h % pool.length, 1)[0]);
    h = hash(`${day}:${h}`);
  }
  return out;
}

export function missionProgress(m: Mission, events: ActivityEvent[]) {
  const matching = events.filter(e => (m.types as string[]).includes(e.type));
  const n = m.distinctDays ? new Set(matching.map(e => e.day)).size : matching.length;
  return Math.min(m.goal, n);
}

/* ── Weekly missions (Monday–Sunday) ──────────────────── */

const ALL_REAL_TYPES = (Object.keys(RULES) as ActivityType[]).filter(t => t !== 'mission.claim');

export const WEEKLY_POOL: Mission[] = [
  { id: 'w-active5', title: '7 хоногт 5 өдөр идэвхтэй байх', types: ALL_REAL_TYPES, goal: 5, xp: 120, distinctDays: true },
  { id: 'w-tasks15', title: '15 даалгавар дуусгах', types: ['task.done'], goal: 15, xp: 100 },
  { id: 'w-habits15', title: '15 удаа зуршил биелүүлэх', types: ['habit.done'], goal: 15, xp: 90 },
  { id: 'w-focus8', title: '8 Pomodoro дуусгах', types: ['focus.session'], goal: 8, xp: 110 },
  { id: 'w-study5', title: '5 өдөр хэл сурах', types: ['study.minutes'], goal: 5, xp: 120, distinctDays: true },
  { id: 'w-code3', title: 'Full Stack 3 хичээл', types: ['fullstack.lesson'], goal: 3, xp: 100 },
  { id: 'w-move3', title: '3 удаа дасгал хийх', types: ['workout.log'], goal: 3, xp: 100 },
  { id: 'w-write3', title: '3 өдөр бичих (шүлэг, өдрийн тэмдэглэл)', types: ['poem.write', 'journal.entry'], goal: 3, xp: 80, distinctDays: true },
  { id: 'w-know5', title: '5 тэмдэглэл үүсгэх', types: ['note.create'], goal: 5, xp: 60 },
];

/** Monday (YYYY-MM-DD) of the week containing `day`. */
export function weekStartOf(day: string) {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayKeyOf(d.getTime());
}

/** Same 2 missions for the whole week, different from week to week. */
export function missionsForWeek(weekStart: string, count = 2): Mission[] {
  const pool = [...WEEKLY_POOL];
  const out: Mission[] = [];
  let h = hash(`week:${weekStart}`);
  while (out.length < count && pool.length) {
    out.push(pool.splice(h % pool.length, 1)[0]);
    h = hash(`${weekStart}:${h}`);
  }
  return out;
}

export const missionEventRef = (day: string, missionId: string) => `${day}:${missionId}`;
