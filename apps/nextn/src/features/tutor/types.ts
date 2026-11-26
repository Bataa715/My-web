/** Shared request / response shapes for the AI tutor (client ↔ /api/tutor). */

import type { CurriculumLang } from '@/features/language/curriculum';

export type TutorMode = 'correct' | 'chat' | 'drill' | 'ask';

export interface TutorMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface TutorRequest {
  lang: CurriculumLang;
  mode: TutorMode;
  /** e.g. "A2", "B1", "N5" */
  level: string;
  /** Chat: scenario id; drill: topic */
  topic?: string;
  messages: TutorMessage[];
  /** Learner memory: recent mistakes and weak topics, so the tutor revisits them */
  memory?: { weakTopics: string[]; recentMistakes: string[] };
}

export interface Correction {
  verdict: 'correct' | 'minor' | 'incorrect';
  original: string;
  corrected: string;
  /** Japanese only: kana reading of the corrected sentence */
  reading?: string;
  romaji?: string;
  translation_mn: string;
  explanation_mn: string;
  rule_mn: string;
  topic: string;
  alternatives: { text: string; note_mn: string }[];
  practice: { question: string; answer: string; hint_mn?: string }[];
}

export interface ChatTurn {
  reply: string;
  reading?: string;
  romaji?: string;
  reply_mn: string;
  feedback: null | { corrected: string; explanation_mn: string; topic: string };
}

export type DrillQuestion =
  | { type: 'mc'; prompt: string; options: string[]; answer: number; explanation_mn: string }
  | { type: 'fill'; prompt: string; answer: string; accept?: string[]; explanation_mn: string }
  | { type: 'order'; prompt: string; tokens: string[]; answer: string; explanation_mn: string };

export interface Drill {
  title: string;
  questions: DrillQuestion[];
}

export type TutorResponse =
  | { mode: 'correct'; data: Correction }
  | { mode: 'chat'; data: ChatTurn }
  | { mode: 'drill'; data: Drill }
  | { mode: 'ask'; data: { markdown: string } };

export interface TutorError {
  error: 'not_configured' | 'unauthorized' | 'rate_limited' | 'bad_request' | 'upstream';
  message: string;
}
