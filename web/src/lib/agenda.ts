/**
 * Agenda reminders: due dates the signed-in browser sends to the server so the
 * cron job can remind about them. The server cannot read a user's documents
 * (they are protected per session), so the client posts a small, already
 * filtered list whenever it changes. Shared by client, API and cron.
 */
import type { AlertKind, PushMessage, ReminderSlot } from './reminders';

export type AgendaKind = 'task' | 'goal' | 'event' | 'subscription' | 'habit';

export interface AgendaItem {
  kind: AgendaKind;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** "HH:MM", events only */
  time?: string;
}

export interface Agenda {
  /** The browser's local day when it was built (habit state is for this day). */
  day: string;
  items: AgendaItem[];
}

const KINDS: AgendaKind[] = ['task', 'goal', 'event', 'subscription', 'habit'];
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
export const AGENDA_MAX = 40;

export function sanitizeAgenda(input: unknown): Agenda | null {
  const o = (input && typeof input === 'object' ? input : null) as { day?: unknown; items?: unknown } | null;
  if (!o || typeof o.day !== 'string' || !DAY_RE.test(o.day) || !Array.isArray(o.items)) return null;
  const items: AgendaItem[] = [];
  for (const raw of o.items.slice(0, AGENDA_MAX)) {
    const it = (raw ?? {}) as Partial<AgendaItem>;
    if (!KINDS.includes(it.kind as AgendaKind) || typeof it.date !== 'string' || !DAY_RE.test(it.date)) continue;
    const title = String(it.title ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!title) continue;
    const time = typeof it.time === 'string' && /^\d{2}:\d{2}$/.test(it.time) ? it.time : undefined;
    items.push({ kind: it.kind as AgendaKind, title, date: it.date, ...(time ? { time } : {}) });
  }
  return { day: o.day, items };
}

export const dayDiff = (a: string, b: string) =>
  Math.round((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${b}T12:00:00Z`)) / 86_400_000);

const when = (date: string, today: string) => {
  const d = dayDiff(date, today);
  return d < 0 ? 'хугацаа хэтэрсэн' : d === 0 ? 'өнөөдөр' : d === 1 ? 'маргааш' : `${d} хоногийн дараа`;
};

const joinLines = (lines: string[], max = 4) =>
  lines.slice(0, max).join('\n') + (lines.length > max ? `\n… +${lines.length - max}` : '');

/**
 * The agenda notification for one cron run, or null when there is nothing to say.
 * Morning: tasks/goals due today or tomorrow (and overdue), events today, payments within 3 days.
 * Evening: today's planned habits still unticked and tasks due today still open —
 * only when the browser reported today's state.
 */
export function buildAgendaMessage(slot: ReminderSlot, agenda: Agenda | null, today: string, alerts: AlertKind[]): PushMessage | null {
  if (!agenda || !alerts.length) return null;
  const has = (a: AlertKind) => alerts.includes(a);
  const lines: string[] = [];

  if (slot === 'morning') {
    for (const it of agenda.items) {
      const d = dayDiff(it.date, today);
      if (has('deadlines')) {
        if (it.kind === 'event' && d === 0) lines.push(`🗓 ${it.time ? `${it.time} ` : ''}${it.title}`);
        if ((it.kind === 'task' || it.kind === 'goal') && d <= 1 && d >= -14) {
          lines.push(`${it.kind === 'goal' ? '🎯' : '☑️'} ${it.title} — ${when(it.date, today)}`);
        }
      }
      if (has('subscriptions') && it.kind === 'subscription' && d >= 0 && d <= 3) {
        lines.push(`💳 ${it.title} — ${when(it.date, today)} төлнө`);
      }
    }
    if (!lines.length) return null;
    return { title: 'Өнөөдрийн анхааруулга 📌', body: joinLines(lines), url: '/dashboard', tag: 'agenda-morning' };
  }

  if (agenda.day !== today) return null;
  if (has('habits')) {
    const pending = agenda.items.filter(it => it.kind === 'habit' && it.date === today).map(it => it.title);
    if (pending.length) lines.push(`✅ Хийгээгүй зуршил: ${pending.slice(0, 5).join(', ')}${pending.length > 5 ? '…' : ''}`);
  }
  if (has('deadlines')) {
    for (const it of agenda.items) if (it.kind === 'task' && it.date === today) lines.push(`☑️ ${it.title} — өнөөдөр дуусна`);
  }
  if (!lines.length) return null;
  return {
    title: 'Өдөр дуусахаас өмнө 🌙',
    body: joinLines(lines),
    url: lines[0].startsWith('✅') ? '/tools/habits' : '/tools/todo',
    tag: 'agenda-evening',
  };
}

/* ── Client side: build the agenda from the user's data ─────────────────── */

export interface AgendaSource {
  today: string;
  todos: { task: string; completed: boolean; dueDate: string | null }[];
  goals: { title: string; deadline: string; status: string }[];
  /** event occurrences already expanded for the next days */
  events: { title: string; date: string; start: string }[];
  subscriptions: { name: string; next: string; active: boolean }[];
  habits: { name: string; emoji: string; scheduledToday: boolean; doneToday: boolean }[];
}

/** Pure: the items worth reminding about in the next few days. */
export function buildAgenda(src: AgendaSource): Agenda {
  const { today } = src;
  const within = (date: string, from: number, to: number) => {
    if (!DAY_RE.test(date)) return false;
    const d = dayDiff(date, today);
    return d >= from && d <= to;
  };
  const items: AgendaItem[] = [];
  for (const t of src.todos) if (!t.completed && t.dueDate && within(t.dueDate, -14, 2)) items.push({ kind: 'task', title: t.task, date: t.dueDate });
  for (const g of src.goals) if (g.status === 'active' && within(g.deadline, -14, 2)) items.push({ kind: 'goal', title: g.title, date: g.deadline });
  for (const e of src.events) if (within(e.date, 0, 1)) items.push({ kind: 'event', title: e.title, date: e.date, ...(e.start ? { time: e.start } : {}) });
  for (const s of src.subscriptions) if (s.active && within(s.next, 0, 4)) items.push({ kind: 'subscription', title: s.name, date: s.next });
  for (const h of src.habits) if (h.scheduledToday && !h.doneToday) items.push({ kind: 'habit', title: `${h.emoji} ${h.name}`.trim(), date: today });
  items.sort((a, b) => a.date.localeCompare(b.date));
  return { day: today, items: items.slice(0, AGENDA_MAX) };
}
