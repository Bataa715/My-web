/** Personal records per exercise, from workout logs. Pure. */

export interface LogLike {
  exerciseName: string;
  repetitions?: number;
  sets?: number;
  weight?: number;
  duration?: number;
  /** epoch ms */
  at: number;
}

export interface ExerciseRecord {
  exercise: string;
  sessions: number;
  maxWeight: number;
  maxWeightAt: number;
  maxReps: number;
  /** heaviest sets × reps × weight in one session */
  bestVolume: number;
  longest: number;
}

export function personalRecords(logs: LogLike[]): ExerciseRecord[] {
  const map = new Map<string, ExerciseRecord>();
  for (const l of logs) {
    const name = l.exerciseName?.trim();
    if (!name) continue;
    const r = map.get(name) ?? { exercise: name, sessions: 0, maxWeight: 0, maxWeightAt: 0, maxReps: 0, bestVolume: 0, longest: 0 };
    r.sessions++;
    const w = l.weight ?? 0;
    if (w > r.maxWeight) {
      r.maxWeight = w;
      r.maxWeightAt = l.at;
    }
    r.maxReps = Math.max(r.maxReps, l.repetitions ?? 0);
    r.bestVolume = Math.max(r.bestVolume, (l.sets || 1) * (l.repetitions ?? 0) * w);
    r.longest = Math.max(r.longest, l.duration ?? 0);
    map.set(name, r);
  }
  return [...map.values()].sort((a, b) => b.sessions - a.sessions);
}
