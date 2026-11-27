/** Habit data shared by the Habits tool and the dashboard (synced key `habits`). */
export interface Habit {
  id: string;
  name: string;
  emoji: string;
  createdAt: string;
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
