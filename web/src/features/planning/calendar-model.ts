import type { DocumentData } from '@/supabase/db';
import { num, str, type Stored } from '@/hooks/use-collection';

/**
 * Calendar events store local calendar dates ("YYYY-MM-DD") and wall-clock
 * times ("HH:MM"): an event at 09:00 stays at 09:00 wherever the user opens
 * the app, which is what a personal planner should do.
 */

export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly';
export const CATEGORIES = [
  { id: 'study', label: 'Суралцах', color: '#2563eb' },
  { id: 'work', label: 'Ажил', color: '#475569' },
  { id: 'fitness', label: 'Дасгал', color: '#15803d' },
  { id: 'personal', label: 'Хувийн', color: 'var(--brand)' },
] as const;
export type Category = (typeof CATEGORIES)[number]['id'];

export interface CalendarEvent extends Stored {
  title: string;
  date: string;
  /** '' for all-day */
  start: string;
  end: string;
  category: Category;
  recurrence: Recurrence;
  /** last date of a repeating event, '' = forever */
  until: string;
  notes: string;
}

export const toEvent = (id: string, d: DocumentData): CalendarEvent => ({
  id,
  title: str(d.title),
  date: str(d.date),
  start: str(d.start),
  end: str(d.end),
  category: (CATEGORIES.some(c => c.id === d.category) ? d.category : 'personal') as Category,
  recurrence: (['none', 'daily', 'weekly', 'monthly'].includes(d.recurrence) ? d.recurrence : 'none') as Recurrence,
  until: str(d.until),
  notes: str(d.notes),
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

export const toKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromKey = (k: string) => new Date(`${k}T12:00:00`);
export const addDays = (k: string, n: number) => {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
};

/** Dates in [from, to] on which the event happens. */
export function occurrences(ev: Pick<CalendarEvent, 'date' | 'recurrence' | 'until'>, from: string, to: string): string[] {
  if (!ev.date) return [];
  const last = ev.until && ev.until < to ? ev.until : to;
  if (ev.recurrence === 'none') return ev.date >= from && ev.date <= last ? [ev.date] : [];
  const out: string[] = [];
  const start = fromKey(ev.date);
  const dayOfMonth = start.getDate();
  for (let i = 0; i < 2000; i++) {
    let k: string;
    if (ev.recurrence === 'daily') k = addDays(ev.date, i);
    else if (ev.recurrence === 'weekly') k = addDays(ev.date, i * 7);
    else {
      // Monthly on the same day; months without that day are skipped (e.g. the 31st).
      const d = new Date(start.getFullYear(), start.getMonth() + i, 1, 12);
      const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      if (dayOfMonth > daysInMonth) continue;
      d.setDate(dayOfMonth);
      k = toKey(d);
    }
    if (k > last) break;
    if (k >= from) out.push(k);
  }
  return out;
}

/** Monday-first weeks covering the month of `anchor`. */
export function monthGrid(anchor: string): string[][] {
  const a = fromKey(anchor);
  const first = new Date(a.getFullYear(), a.getMonth(), 1, 12);
  const offset = (first.getDay() + 6) % 7;
  let cur = addDays(toKey(first), -offset);
  const weeks: string[][] = [];
  for (let w = 0; w < 6; w++) {
    const week: string[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(cur);
      cur = addDays(cur, 1);
    }
    weeks.push(week);
    if (fromKey(cur).getMonth() !== a.getMonth() && w >= 3) break;
  }
  return weeks;
}

export function weekDays(anchor: string): string[] {
  const offset = (fromKey(anchor).getDay() + 6) % 7;
  const monday = addDays(anchor, -offset);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** Same title, date and start time already planned? */
export function isDuplicate(list: Pick<CalendarEvent, 'id' | 'title' | 'date' | 'start'>[], ev: Pick<CalendarEvent, 'title' | 'date' | 'start'>, ignoreId?: string) {
  const t = ev.title.trim().toLowerCase();
  return list.some(e => e.id !== ignoreId && e.date === ev.date && e.start === ev.start && e.title.trim().toLowerCase() === t);
}

export function sortByTime<T extends { start: string; title: string }>(list: T[]) {
  return [...list].sort((a, b) => (a.start || '').localeCompare(b.start || '') || a.title.localeCompare(b.title));
}

/** iCalendar (.ics) export so events can be imported into Google/Apple/Outlook calendars. */
export function toIcs(events: CalendarEvent[], now = new Date()): string {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MyWord//Calendar//MN', 'CALSCALE:GREGORIAN'];
  for (const e of events) {
    const date = e.date.replace(/-/g, '');
    lines.push('BEGIN:VEVENT', `UID:${e.id}@myword`, `DTSTAMP:${stamp}`, `SUMMARY:${esc(e.title)}`);
    if (e.start) {
      lines.push(`DTSTART:${date}T${e.start.replace(':', '')}00`);
      lines.push(`DTEND:${date}T${(e.end || e.start).replace(':', '')}00`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${date}`, `DTEND;VALUE=DATE:${addDays(e.date, 1).replace(/-/g, '')}`);
    }
    if (e.recurrence !== 'none') {
      const until = e.until ? `;UNTIL=${e.until.replace(/-/g, '')}` : '';
      lines.push(`RRULE:FREQ=${e.recurrence.toUpperCase()}${until}`);
    }
    if (e.notes) lines.push(`DESCRIPTION:${esc(e.notes)}`);
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export type ImportedEvent = Pick<CalendarEvent, 'title' | 'date' | 'start' | 'end' | 'recurrence' | 'until' | 'notes' | 'category'>;

/**
 * Reads an iCalendar (.ics) file from Google/Apple/Outlook. Handles folded
 * lines, all-day and timed events (UTC times are converted to local time),
 * and simple DAILY/WEEKLY/MONTHLY repeats; anything fancier is imported as a
 * single event. Capped at `max` events.
 */
export function parseIcs(text: string, max = 2000): ImportedEvent[] {
  const unfolded = text.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
  const unesc = (s: string) => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();
  const out: ImportedEvent[] = [];
  let cur: Record<string, { params: string; value: string }> | null = null;

  const toDateTime = (prop: { params: string; value: string } | undefined) => {
    if (!prop) return null;
    const m = prop.value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
    if (!m) return null;
    const [, y, mo, d, h, mi, , z] = m;
    if (h === undefined) return { date: `${y}-${mo}-${d}`, time: '' };
    if (z) {
      const local = new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi));
      return { date: toKey(local), time: `${String(local.getHours()).padStart(2, '0')}:${String(local.getMinutes()).padStart(2, '0')}` };
    }
    return { date: `${y}-${mo}-${d}`, time: `${h}:${mi}` };
  };

  for (const line of unfolded.split('\n')) {
    if (line === 'BEGIN:VEVENT') {
      cur = {};
      continue;
    }
    if (line === 'END:VEVENT') {
      if (cur) {
        const start = toDateTime(cur.DTSTART);
        const end = toDateTime(cur.DTEND);
        const title = unesc(cur.SUMMARY?.value ?? '').slice(0, 200) || '(гарчиггүй)';
        if (start && cur.STATUS?.value !== 'CANCELLED') {
          let recurrence: Recurrence = 'none';
          let until = '';
          const rule = cur.RRULE?.value ?? '';
          const freq = rule.match(/FREQ=(DAILY|WEEKLY|MONTHLY)/)?.[1];
          // Only plain repeats map onto our model (no BYDAY lists, intervals or counts)
          if (freq && !/INTERVAL=(?!1\b)|BYDAY=.*,|COUNT=/.test(rule)) {
            recurrence = freq.toLowerCase() as Recurrence;
            const u = rule.match(/UNTIL=(\d{8})/)?.[1];
            if (u) until = `${u.slice(0, 4)}-${u.slice(4, 6)}-${u.slice(6, 8)}`;
          }
          out.push({
            title,
            date: start.date,
            start: start.time,
            end: start.time && end?.time && end.date === start.date ? end.time : '',
            recurrence,
            until,
            notes: unesc([cur.LOCATION?.value, cur.DESCRIPTION?.value].filter(Boolean).join('\n')).slice(0, 2000),
            category: 'personal',
          });
          if (out.length >= max) break;
        }
      }
      cur = null;
      continue;
    }
    if (!cur) continue;
    const m = line.match(/^([A-Z-]+)((?:;[^:]*)?):(.*)$/);
    if (m && !cur[m[1]]) cur[m[1]] = { params: m[2], value: m[3] };
  }
  return out;
}

/** Due date of the next copy of a repeating task (from its due date, or today when it had none or is overdue). */
export function nextDueDate(due: string, recurrence: Recurrence, today: string): string {
  if (recurrence === 'none') return due;
  const base = due && due >= today ? due : today;
  if (recurrence === 'daily') return addDays(base, 1);
  if (recurrence === 'weekly') return addDays(base, 7);
  const d = fromKey(base);
  const day = d.getDate();
  const next = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12);
  next.setDate(Math.min(day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
  return toKey(next);
}
