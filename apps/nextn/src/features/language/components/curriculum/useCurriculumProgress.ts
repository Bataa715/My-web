'use client';

import { useCallback, useMemo } from 'react';
import type { CurriculumLang } from '@/features/language/curriculum';
import { useSyncedState } from '@/hooks/use-synced-state';

/** lessonId → best quiz score (0-100), or null when only marked as read */
export type ProgressMap = Record<string, number | null>;

/**
 * Grammar lesson progress. Saved to Supabase through useSyncedState, so it
 * follows the account across devices. The localStorage key is unchanged, which
 * means progress that used to live only in this browser is migrated on first load.
 */
export function useCurriculumProgress(lang: CurriculumLang) {
  const [state, setState, ready] = useSyncedState<{ done: ProgressMap }>(
    `curriculum:${lang}:v1`,
    { done: {} }
  );
  const done = useMemo(() => state?.done ?? {}, [state]);

  /** Record a finished lesson. `score` = quiz percentage, or null for "marked read". */
  const complete = useCallback(
    (id: string, score: number | null) => {
      setState(prev => {
        const cur = prev?.done ?? {};
        const old = cur[id];
        const best =
          score === null ? (old === undefined ? null : old) : Math.max(old ?? 0, score);
        return { done: { ...cur, [id]: best } };
      });
    },
    [setState]
  );

  const uncomplete = useCallback(
    (id: string) => {
      setState(prev => {
        const next = { ...(prev?.done ?? {}) };
        delete next[id];
        return { done: next };
      });
    },
    [setState]
  );

  // `ready` stays true for the local paint so lists never flash empty.
  return { done, ready: true, synced: ready, complete, uncomplete };
}
