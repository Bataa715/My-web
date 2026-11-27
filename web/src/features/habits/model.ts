/** Habit data shared by the Habits tool and the dashboard (synced key `habits`). */
export interface Habit {
  id: string;
  name: string;
  emoji: string;
  createdAt: string;
  /** Weekdays it is planned for (0 = Sunday … 6 = Saturday); missing = every day */
  days?: number[];
}

export interface HabitState {
  habits: Habit[];
  /** day → ids of habits done that day */
  done: Record<string, string[]>;
}

export const HABITS_KEY = 'habits';

export const STARTER_HABITS: Habit[] = [
  { id: 'en', name: 'Англи хэл 15 мин', emoji: '🇬🇧', createdAt: '' },
  { id: 'ja', name: 'Япон хэл 15 мин', emoji: '🇯🇵', createdAt: '' },
  { id: 'code', name: 'Код бичих', emoji: '💻', createdAt: '' },
  { id: 'move', name: 'Дасгал хөдөлгөөн', emoji: '🏃', createdAt: '' },
];

export const INITIAL_HABITS: HabitState = { habits: STARTER_HABITS, done: {} };

/** Tick or untick one habit for a day. */
export function toggleHabit(state: HabitState, id: string, day: string): HabitState {
  const list = state.done[day] ?? [];
  const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
  const done = { ...state.done, [day]: next };
  if (next.length === 0) delete done[day];
  return { ...state, done };
}

const weekday = (day: string) => new Date(`${day}T12:00:00`).getDay();
const shift = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const WEEKDAYS_MN = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];

export function isScheduled(h: Pick<Habit, 'days'>, day: string) {
  return !h.days || h.days.length === 0 || h.days.includes(weekday(day));
}

export function scheduleLabel(h: Pick<Habit, 'days'>) {
  if (!h.days || h.days.length === 0 || h.days.length === 7) return 'Өдөр бүр';
  const sorted = [...h.days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  return sorted.map(d => WEEKDAYS_MN[d]).join(', ');
}

/**
 * Current and best streak counted over *planned* days only: a Mon/Wed/Fri
 * habit done on each of those days keeps its streak through Tue and Thu.
 */
export function habitStreak(h: Pick<Habit, 'id' | 'days'>, done: Record<string, string[]>, today: string) {
  const hit = (d: string) => (done[d] ?? []).includes(h.id);
  let current = 0;
  let d = today;
  if (isScheduled(h, d) && !hit(d)) d = shift(d, -1); // today is still open
  for (let i = 0; i < 800; i++, d = shift(d, -1)) {
    if (!isScheduled(h, d)) continue;
    if (!hit(d)) break;
    current++;
  }
  const doneDays = Object.keys(done).filter(hit).sort();
  let best = 0;
  if (doneDays.length) {
    let run = 0;
    for (let day = doneDays[0]; day <= today; day = shift(day, 1)) {
      if (!isScheduled(h, day)) continue;
      run = hit(day) ? run + 1 : 0;
      best = Math.max(best, run);
    }
  }
  return { current, best: Math.max(best, current) };
}

/** For each weekday over the last `weeks` weeks: how often planned habits were missed. */
export function missedByWeekday(state: HabitState, today: string, weeks = 8) {
  const out = WEEKDAYS_MN.map((label, wd) => ({ wd, label, planned: 0, missed: 0 }));
  for (let i = 1; i <= weeks * 7; i++) {
    const day = shift(today, -i);
    for (const h of state.habits) {
      if (h.createdAt && day < h.createdAt) continue;
      if (!isScheduled(h, day)) continue;
      const row = out[weekday(day)];
      row.planned++;
      if (!(state.done[day] ?? []).includes(h.id)) row.missed++;
    }
  }
  return out.map(r => ({ ...r, rate: r.planned ? r.missed / r.planned : 0 }));
}
