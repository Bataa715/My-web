'use client';

import { getSessionToken } from '@/supabase/client';
import type { Drill, LearnRequest } from '@/lib/learn-ai/prompts';

export type LearnInput = Omit<Partial<LearnRequest>, 'action' | 'course' | 'title'> & Pick<LearnRequest, 'action' | 'course' | 'title'>;
export type DrillQuestion = Drill['questions'][number];

export class LearnAiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

async function post<T>(body: LearnInput): Promise<T & { cached: boolean }> {
  const token = getSessionToken();
  if (!token) throw new LearnAiError('AI багшийг ашиглахын тулд нэвтэрнэ үү.', 401);
  const res = await fetch('/api/learn-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-session-token': token },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new LearnAiError(data.message || `Алдаа (${res.status})`, res.status);
  return data;
}

export const askText = (body: LearnInput) => post<{ text: string }>(body).then(r => r.text);
export const askDrill = (body: LearnInput) => post<{ questions: DrillQuestion[] }>({ ...body, action: 'drill' }).then(r => r.questions);

/** Texts are limited on the server; trim long lesson parts here so requests never fail on size. */
export const clip = (s: string, n = 7500) => (s.length > n ? `${s.slice(0, n)}…` : s);
