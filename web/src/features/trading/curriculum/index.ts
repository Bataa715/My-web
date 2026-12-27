import { PART1 } from './part1';
import { PART2 } from './part2';
import type { TLesson, TQuestion } from './types';

export * from './types';

export const LESSONS: TLesson[] = [...PART1, ...PART2];
export const LESSON_BY_ID: Record<string, TLesson> = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const QUESTIONS: (TQuestion & { lessonId: string })[] = LESSONS.flatMap(l => l.quiz.map(q => ({ ...q, lessonId: l.id })));

/** The lesson as plain text, for the AI tutor's context. */
export function lessonText(l: TLesson): string {
  return [
    l.intro,
    l.analogy,
    ...l.sections.map(s => [`## ${s.h}`, s.body, s.bullets?.map(b => `- ${b}`).join('\n'), s.example && `Жишээ: ${s.example}`].filter(Boolean).join('\n')),
    `Дадлага (MT5 demo): ${l.lab.goal}\n${l.lab.steps.map((x, i) => `${i + 1}. ${x}`).join('\n')}`,
    `Гол санаа:\n- ${l.summary.join('\n- ')}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
