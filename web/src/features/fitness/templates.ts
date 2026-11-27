/** Workout templates: ready-made and the user's own saved routines. Pure. */

export interface TemplateExercise {
  name: string;
  category: string;
  sets: number;
  repetitions: number;
  weight: number;
  /** minutes, for cardio / stretching */
  duration: number;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  exercises: TemplateExercise[];
  /** built-in templates cannot be deleted */
  builtIn?: boolean;
}

const ex = (name: string, category: string, sets: number, repetitions: number, duration = 0): TemplateExercise => ({
  name,
  category,
  sets,
  repetitions,
  weight: 0,
  duration,
});

export const BUILT_IN_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'push',
    name: 'Push өдөр (цээж, мөр, гар)',
    builtIn: true,
    exercises: [ex('Bench Press', 'Цээж', 4, 8), ex('Overhead Press', 'Мөр', 3, 10), ex('Incline Dumbbell Press', 'Цээж', 3, 10), ex('Lateral Raise', 'Мөр', 3, 15), ex('Triceps Pushdown', 'Гар', 3, 12)],
  },
  {
    id: 'pull',
    name: 'Pull өдөр (нуруу, гар)',
    builtIn: true,
    exercises: [ex('Deadlift', 'Нуруу', 3, 5), ex('Pull-up', 'Нуруу', 3, 8), ex('Barbell Row', 'Нуруу', 3, 10), ex('Face Pull', 'Мөр', 3, 15), ex('Biceps Curl', 'Гар', 3, 12)],
  },
  {
    id: 'legs',
    name: 'Хөлний өдөр',
    builtIn: true,
    exercises: [ex('Squat', 'Хөл', 4, 8), ex('Romanian Deadlift', 'Хөл', 3, 10), ex('Lunge', 'Хөл', 3, 12), ex('Calf Raise', 'Хөл', 4, 15), ex('Plank', 'Хэвлий', 3, 1, 1)],
  },
  {
    id: 'full',
    name: 'Бүх бие (гэрт, тоноггүй)',
    builtIn: true,
    exercises: [ex('Push-up', 'Цээж', 3, 15), ex('Bodyweight Squat', 'Хөл', 3, 20), ex('Glute Bridge', 'Хөл', 3, 15), ex('Burpee', 'Кардио', 3, 10), ex('Plank', 'Хэвлий', 3, 1, 1)],
  },
  {
    id: 'cardio',
    name: 'Кардио ба сунгалт',
    builtIn: true,
    exercises: [ex('Гүйлт', 'Кардио', 1, 0, 25), ex('Олс', 'Кардио', 3, 0, 3), ex('Сунгалт', 'Уян хатан', 1, 0, 10)],
  },
];

const n = (v: unknown, max: number) => {
  const x = Number(v);
  return Number.isFinite(x) && x >= 0 ? Math.min(max, x) : 0;
};

/** Accepts stored data, returns valid user templates (built-ins are never stored). */
export function sanitizeTemplates(input: unknown): WorkoutTemplate[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, 50)
    .map((t, i): WorkoutTemplate | null => {
      const o = (t ?? {}) as Partial<WorkoutTemplate>;
      const name = String(o.name ?? '').trim().slice(0, 80);
      const exercises = Array.isArray(o.exercises)
        ? o.exercises.slice(0, 30).flatMap(e => {
            const x = (e ?? {}) as Partial<TemplateExercise>;
            const exName = String(x.name ?? '').trim().slice(0, 80);
            if (!exName) return [];
            return [{ name: exName, category: String(x.category ?? 'Бусад').slice(0, 40), sets: n(x.sets, 50), repetitions: n(x.repetitions, 500), weight: n(x.weight, 1000), duration: n(x.duration, 600) }];
          })
        : [];
      if (!name || !exercises.length) return null;
      return { id: String(o.id ?? `t${i}`).slice(0, 40), name, exercises };
    })
    .filter((t): t is WorkoutTemplate => t !== null);
}

/** A template from what was logged today (one row per exercise, last entry wins). */
export function templateFromLogs(
  name: string,
  logs: { exerciseName: string; sets?: number; repetitions?: number; weight?: number; duration?: number }[],
  categoryOf: (exercise: string) => string,
  id = `t${Date.now().toString(36)}`
): WorkoutTemplate | null {
  const byName = new Map<string, TemplateExercise>();
  for (const l of logs) {
    const exName = l.exerciseName?.trim();
    if (!exName) continue;
    byName.set(exName, {
      name: exName,
      category: categoryOf(exName) || 'Бусад',
      sets: l.sets ?? 0,
      repetitions: l.repetitions ?? 0,
      weight: l.weight ?? 0,
      duration: l.duration ?? 0,
    });
  }
  const exercises = [...byName.values()];
  const title = name.trim().slice(0, 80);
  return title && exercises.length ? { id, name: title, exercises } : null;
}

export function templateSummary(t: WorkoutTemplate) {
  const minutes = t.exercises.reduce((s, e) => s + (e.duration || e.sets * 2), 0);
  return `${t.exercises.length} дасгал · ~${Math.round(minutes)} мин`;
}
