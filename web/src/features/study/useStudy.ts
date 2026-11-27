'use client';

/**
 * Per-language learning record: spaced-repetition cards, daily activity,
 * recurring mistakes, placement result and goals.
 *
 * Saved through useSyncedState → Supabase (`users/<uid>/appState/study_<lang>_v1`),
 * so progress survives reloads, logouts and device changes.
 *
 * Use ONE instance per page and pass the result down — two instances of the
 * same key on one page would overwrite each other.
 */

import { recordActivity } from '@/features/progress/recorder';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSyncedState } from '@/hooks/use-synced-state';
import type { CurriculumLang } from '@/features/language/curriculum';
import { newCard, review, type CardState, type Grade } from './srs';
import { dayKey, lastDays } from './dates';
import { markStudiedToday } from '@/features/pwa/reminders';

export interface DayLog {
  /** Active study time, ms */
  ms: number;
  /** Flashcard reviews done */
  reviews: number;
  /** New cards introduced */
  newCards: number;
  /** Exercise answers (lesson quizzes, tutor drills, placement) */
  answered: number;
  correct: number;
  /** Lessons finished */
  lessons: number;
}

export interface Mistake {
  at: number;
  /** Where it happened: lesson id, "tutor", "drill", "placement" … */
  source: string;
  /** Topic / grammar category used to find weak areas */
  topic: string;
  wrong: string;
  right: string;
  note?: string;
}

export type SkillKey = 'grammar' | 'vocabulary' | 'reading' | 'kana';

export interface Placement {
  at: number;
  /** 0-100 per tested skill */
  skills: Partial<Record<SkillKey, number>>;
  /** Overall label, e.g. "A2" or "N5" */
  level: string;
  /** First curriculum lesson we recommend */
  startLessonId?: string;
}

export interface StudyData {
  cards: Record<string, CardState>;
  log: Record<string, DayLog>;
  mistakes: Mistake[];
  placement?: Placement;
  goalMinutes: number;
  newPerDay: number;
}

const EMPTY_DAY: DayLog = { ms: 0, reviews: 0, newCards: 0, answered: 0, correct: 0, lessons: 0 };
const INITIAL: StudyData = { cards: {}, log: {}, mistakes: [], goalMinutes: 45, newPerDay: 10 };
const MISTAKE_CAP = 80;
const LOG_DAYS_KEPT = 120;

function pruneLog(log: Record<string, DayLog>): Record<string, DayLog> {
  const keys = Object.keys(log).sort();
  if (keys.length <= LOG_DAYS_KEPT) return log;
  const keep = keys.slice(-LOG_DAYS_KEPT);
  return Object.fromEntries(keep.map(k => [k, log[k]]));
}

function bumpDay(data: StudyData, patch: Partial<DayLog>): StudyData {
  markStudiedToday();
  const key = dayKey();
  const today = { ...EMPTY_DAY, ...data.log[key] };
  for (const [k, v] of Object.entries(patch) as [keyof DayLog, number][]) today[k] += v;
  return { ...data, log: pruneLog({ ...data.log, [key]: today }) };
}

export function useStudy(lang: CurriculumLang) {
  const [raw, setData, loaded] = useSyncedState<StudyData>(`study:${lang}:v1`, INITIAL);
  // Older saves may miss newer fields.
  const data = useMemo<StudyData>(() => ({ ...INITIAL, ...raw }), [raw]);

  const gradeCard = useCallback(
    (cardId: string, grade: Grade) => {
      const now = Date.now();
      setData(prev => {
        const p = { ...INITIAL, ...prev };
        const isNew = !p.cards[cardId];
        const card = review(p.cards[cardId] ?? newCard(now), grade, now);
        const next = { ...p, cards: { ...p.cards, [cardId]: card } };
        return bumpDay(next, {
          reviews: 1,
          newCards: isNew ? 1 : 0,
          answered: 1,
          correct: grade === 'again' ? 0 : 1,
        });
      });
    },
    [setData]
  );

  const logAnswer = useCallback(
    (correct: boolean, mistake?: Omit<Mistake, 'at'>) => {
      setData(prev => {
        let next = bumpDay({ ...INITIAL, ...prev }, { answered: 1, correct: correct ? 1 : 0 });
        if (!correct && mistake) {
          next = {
            ...next,
            mistakes: [...next.mistakes, { ...mistake, at: Date.now() }].slice(-MISTAKE_CAP),
          };
        }
        return next;
      });
    },
    [setData]
  );

  const addMistake = useCallback(
    (mistake: Omit<Mistake, 'at'>) => {
      setData(prev => {
        const p = { ...INITIAL, ...prev };
        return { ...p, mistakes: [...p.mistakes, { ...mistake, at: Date.now() }].slice(-MISTAKE_CAP) };
      });
    },
    [setData]
  );

  const logLesson = useCallback(() => setData(prev => bumpDay({ ...INITIAL, ...prev }, { lessons: 1 })), [setData]);

  const addStudyTime = useCallback(
    (ms: number) => {
      if (ms < 1000) return;
      setData(prev => {
        const next = bumpDay({ ...INITIAL, ...prev }, { ms: Math.round(ms) });
        // Every full 15 minutes of real study time earns XP once per day.
        const day = dayKey();
        const mins = Math.floor((next.log[day]?.ms ?? 0) / 60_000);
        for (let m = 15; m <= mins; m += 15) {
          recordActivity('study.minutes', `${lang}:${day}:${m}`, { area: lang, amount: 15, label: `${lang === 'english' ? 'Англи' : 'Япон'} хэл ${m} мин` });
        }
        return next;
      });
    },
    [setData, lang]
  );

  const setPlacement = useCallback(
    (placement: Placement) => setData(prev => ({ ...INITIAL, ...prev, placement })),
    [setData]
  );

  const setGoals = useCallback(
    (goals: { goalMinutes?: number; newPerDay?: number }) =>
      setData(prev => ({ ...INITIAL, ...prev, ...goals })),
    [setData]
  );

  return { data, loaded, gradeCard, logAnswer, addMistake, logLesson, addStudyTime, setPlacement, setGoals };
}

export type StudyApi = ReturnType<typeof useStudy>;

/* ───────────── Derived stats (pure) ───────────── */

export function todayLog(data: StudyData): DayLog {
  return { ...EMPTY_DAY, ...data.log[dayKey()] };
}

/** Consecutive days (ending today, or yesterday if today is still empty) with any study. */
export function streak(data: StudyData): number {
  const active = (k: string) => {
    const d = data.log[k];
    return !!d && (d.ms >= 60_000 || d.reviews > 0 || d.answered > 0 || d.lessons > 0);
  };
  const days = lastDays(400);
  let i = days.length - 1;
  if (!active(days[i])) i--; // today not started yet — keep yesterday's streak alive
  let n = 0;
  while (i >= 0 && active(days[i])) {
    n++;
    i--;
  }
  return n;
}

export function weekLogs(data: StudyData): { day: string; log: DayLog }[] {
  return lastDays(7).map(day => ({ day, log: { ...EMPTY_DAY, ...data.log[day] } }));
}

/** Topics where mistakes keep happening, most frequent first (last 30 days). */
export function weakTopics(data: StudyData, max = 4): { topic: string; count: number }[] {
  const since = Date.now() - 30 * 86_400_000;
  const counts = new Map<string, number>();
  for (const m of data.mistakes) {
    if (m.at < since) continue;
    counts.set(m.topic, (counts.get(m.topic) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, max);
}

/**
 * Counts active study time on the page: the tab must be visible and the user
 * must have interacted within the last minute. Flushes every 20 s and on leave.
 */
export function useStudyTimer(addStudyTime: (ms: number) => void, enabled = true) {
  const lastActive = useRef(Date.now());
  const pending = useRef(0);
  const addRef = useRef(addStudyTime);
  addRef.current = addStudyTime;

  useEffect(() => {
    if (!enabled) return;
    const IDLE = 60_000;
    const TICK = 5_000;
    const onActivity = () => {
      lastActive.current = Date.now();
    };
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    events.forEach(e => window.addEventListener(e, onActivity, { passive: true }));

    let ticks = 0;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastActive.current < IDLE) {
        pending.current += TICK;
      }
      if (++ticks % 4 === 0 && pending.current > 0) {
        addRef.current(pending.current);
        pending.current = 0;
      }
    }, TICK);

    const flush = () => {
      if (pending.current > 0) {
        addRef.current(pending.current);
        pending.current = 0;
      }
    };
    document.addEventListener('visibilitychange', flush);

    return () => {
      window.clearInterval(id);
      events.forEach(e => window.removeEventListener(e, onActivity));
      document.removeEventListener('visibilitychange', flush);
      flush();
    };
  }, [enabled]);
}
