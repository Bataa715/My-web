'use client';

import { getSessionToken } from '@/supabase/client';
import type { StudyData } from '@/features/study/useStudy';
import { weakTopics } from '@/features/study/useStudy';
import type { TutorError, TutorRequest, TutorResponse } from './types';

export class TutorCallError extends Error {
  constructor(
    public code: TutorError['error'] | 'network',
    message: string
  ) {
    super(message);
  }
}

export async function callTutor(req: TutorRequest): Promise<TutorResponse> {
  let res: Response;
  try {
    res = await fetch('/api/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-token': getSessionToken() ?? '',
      },
      body: JSON.stringify(req),
    });
  } catch {
    throw new TutorCallError('network', 'Интернэт холболтоо шалгана уу.');
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    const err = json as TutorError | null;
    throw new TutorCallError(err?.error ?? 'upstream', err?.message ?? `Алдаа (${res.status})`);
  }
  return json as TutorResponse;
}

/** Compact learner memory sent with each request. */
export function memoryFrom(data: StudyData): TutorRequest['memory'] {
  return {
    weakTopics: weakTopics(data, 6).map(t => t.topic.slice(0, 80)),
    recentMistakes: data.mistakes
      .slice(-8)
      .map(m => `${m.wrong} → ${m.right} (${m.topic})`.slice(0, 240)),
  };
}

/** Loose answer comparison for typed answers (case, spaces, punctuation). */
export function sameAnswer(a: string, b: string): boolean {
  const norm = (s: string) =>
    s
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s。、．，,.!！?？「」"'’]/g, '')
      .trim();
  return norm(a) === norm(b) && norm(a).length > 0;
}
