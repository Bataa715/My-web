import { describe, expect, it } from 'vitest';
import { BUILT_IN_TEMPLATES, sanitizeTemplates, templateFromLogs } from './templates';
import { personalRecords } from './records';

describe('fitness records', () => {
  it('keeps the best weight, reps and volume per exercise', () => {
    const r = personalRecords([
      { exerciseName: 'Squat', weight: 60, repetitions: 10, sets: 3, at: 1 },
      { exerciseName: 'Squat', weight: 80, repetitions: 5, sets: 3, at: 2 },
      { exerciseName: 'Run', duration: 30, at: 3 },
    ]);
    expect(r[0]).toMatchObject({ exercise: 'Squat', sessions: 2, maxWeight: 80, maxWeightAt: 2, maxReps: 10, bestVolume: 1800 });
    expect(r[1]).toMatchObject({ exercise: 'Run', longest: 30, maxWeight: 0 });
  });
});

describe('workout templates', () => {
  it('sanitizes stored templates and drops empty ones', () => {
    const t = sanitizeTemplates([
      { id: 'a', name: ' Мой ', exercises: [{ name: 'Squat', category: 'Хөл', sets: 3, repetitions: 10, weight: -5 }] },
      { id: 'b', name: 'Хоосон', exercises: [] },
      'junk',
    ]);
    expect(t).toEqual([{ id: 'a', name: 'Мой', exercises: [{ name: 'Squat', category: 'Хөл', sets: 3, repetitions: 10, weight: 0, duration: 0 }] }]);
    expect(sanitizeTemplates(null)).toEqual([]);
  });

  it('turns today’s logs into a template, one row per exercise', () => {
    const t = templateFromLogs('Өнөөдөр', [
      { exerciseName: 'Squat', sets: 3, repetitions: 8, weight: 60 },
      { exerciseName: 'Squat', sets: 3, repetitions: 8, weight: 70 },
      { exerciseName: 'Гүйлт', duration: 20 },
    ], n => (n === 'Squat' ? 'Хөл' : 'Кардио'), 'x');
    expect(t?.exercises).toHaveLength(2);
    expect(t?.exercises[0]).toMatchObject({ name: 'Squat', weight: 70, category: 'Хөл' });
    expect(templateFromLogs('a', [], () => '')).toBeNull();
    expect(BUILT_IN_TEMPLATES.every(b => b.exercises.length > 0)).toBe(true);
  });
});
