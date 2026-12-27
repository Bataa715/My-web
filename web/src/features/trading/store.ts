'use client';

/**
 * Trading course progress and the demo-trade journal, kept in this
 * browser's localStorage (nothing leaves the device unless the learner asks
 * the AI coach to review the journal).
 */

import { create } from '@/features/cyber/lib/store';
import type { Trade } from './calc';

const KEY = 'trading:v1';

interface Saved {
  lessonsDone: Record<string, boolean>;
  /** lesson id → done lab steps */
  labs: Record<string, number[]>;
  qstats: Record<string, { seen: number; correct: number; last: 'correct' | 'wrong' }>;
  journal: Trade[];
}

export interface TradingState extends Saved {
  markLesson: (id: string) => void;
  toggleStep: (lessonId: string, step: number) => void;
  answer: (questionId: string, correct: boolean) => void;
  addTrade: (t: Trade) => void;
  updateTrade: (t: Trade) => void;
  removeTrade: (id: string) => void;
  importJournal: (list: Trade[]) => void;
}

const empty: Saved = { lessonsDone: {}, labs: {}, qstats: {}, journal: [] };

function read(): Saved {
  if (typeof window === 'undefined') return empty;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<Saved>;
    return {
      lessonsDone: v.lessonsDone ?? {},
      labs: v.labs ?? {},
      qstats: v.qstats ?? {},
      journal: Array.isArray(v.journal) ? v.journal : [],
    };
  } catch {
    return empty;
  }
}

export const useTrading = create<TradingState>((set, get) => {
  const save = (patch: Partial<Saved>) => {
    set(patch);
    const s = get();
    try {
      localStorage.setItem(KEY, JSON.stringify({ lessonsDone: s.lessonsDone, labs: s.labs, qstats: s.qstats, journal: s.journal }));
    } catch {
      /* storage full or blocked */
    }
  };
  return {
    ...read(),
    markLesson: id => {
      if (get().lessonsDone[id]) return;
      save({ lessonsDone: { ...get().lessonsDone, [id]: true } });
    },
    toggleStep: (lessonId, step) => {
      const cur = get().labs[lessonId] ?? [];
      const next = cur.includes(step) ? cur.filter(x => x !== step) : [...cur, step];
      save({ labs: { ...get().labs, [lessonId]: next } });
    },
    answer: (id, correct) => {
      const q = get().qstats[id] ?? { seen: 0, correct: 0, last: 'wrong' as const };
      save({ qstats: { ...get().qstats, [id]: { seen: q.seen + 1, correct: q.correct + (correct ? 1 : 0), last: correct ? 'correct' : 'wrong' } } });
    },
    addTrade: t => save({ journal: [...get().journal, t] }),
    updateTrade: t => save({ journal: get().journal.map(x => (x.id === t.id ? t : x)) }),
    removeTrade: id => save({ journal: get().journal.filter(x => x.id !== id) }),
    importJournal: list => save({ journal: list }),
  };
});
