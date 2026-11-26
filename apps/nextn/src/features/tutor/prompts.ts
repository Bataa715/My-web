/**
 * System prompts and output parsing for the AI tutor. Server-side only
 * (imported by /api/tutor), but free of server APIs so it can be unit tested.
 */

import { z } from 'zod';
import { SCENARIOS } from './scenarios';
import type { TutorRequest, TutorResponse } from './types';

const LANG_NAME = { english: 'English', japanese: 'Japanese' } as const;

function base(req: TutorRequest): string {
  const lang = LANG_NAME[req.lang];
  const jp =
    req.lang === 'japanese'
      ? `
Japanese specifics:
- Write natural Japanese with kanji appropriate to the level. For N5/N4 prefer kana for words whose kanji are above the level.
- Whenever you give a Japanese sentence, also give its full hiragana reading. Give romaji only for N5/N4 learners.
- Be precise about particles (は/が/を/に/で/へ/と/も/の/から/まで), conjugations and politeness (casual / です・ます / keigo). Say which register a sentence is in when it matters.`
      : `
English specifics:
- Use natural, current English. When relevant, distinguish formal vs. casual and British vs. American usage.`;

  const memory =
    req.memory && (req.memory.weakTopics.length || req.memory.recentMistakes.length)
      ? `
Learner memory (use it: revisit these points naturally, do not list them back verbatim):
- Weak topics: ${req.memory.weakTopics.join('; ') || 'none yet'}
- Recent mistakes: ${req.memory.recentMistakes.join(' | ') || 'none yet'}`
      : '';

  return `You are a professional, warm and precise ${lang} teacher for a Mongolian-speaking learner.
The learner's current level is ${req.level} (${req.lang === 'english' ? 'CEFR' : 'JLPT'}).

Teaching rules:
- All explanations are written in natural, correct Mongolian (Cyrillic). Example sentences are in ${lang}.
- Teach the underlying rule, not just the answer. Keep explanations short and concrete.
- Adapt vocabulary and grammar to the learner's level; stretch slightly above it.
- Distinguish literal vs. natural translation when they differ.
- Never invent facts about the learner. Never claim to hear audio or judge pronunciation: you only see text.
${jp}${memory}`;
}

const JSON_RULE = `
Output format: reply with ONE JSON object only — no markdown fences, no text before or after it.`;

export function buildSystemPrompt(req: TutorRequest): string {
  const b = base(req);
  switch (req.mode) {
    case 'correct':
      return `${b}

Task: the learner writes a ${LANG_NAME[req.lang]} sentence or short text. Check it like a teacher.
${JSON_RULE}
Schema:
{
  "verdict": "correct" | "minor" | "incorrect",   // minor = understandable but unnatural / small slip
  "original": string,                              // the learner's text, unchanged
  "corrected": string,                             // corrected text (same as original if correct)
  ${req.lang === 'japanese' ? '"reading": string,  // hiragana reading of "corrected"\n  "romaji": string,   // only for N5/N4, else ""' : ''}
  "translation_mn": string,                        // natural Mongolian translation of the corrected text
  "explanation_mn": string,                        // what was wrong and why (Mongolian). If correct: what was done well
  "rule_mn": string,                               // the general rule in 1-3 sentences (Mongolian)
  "topic": string,                                 // short grammar/vocab tag in English, e.g. "Past Simple", "は vs が"
  "alternatives": [{ "text": string, "note_mn": string }],  // 1-3 natural alternatives, label formal/casual in note_mn
  "practice": [{ "question": string, "answer": string, "hint_mn": string }]  // 2-3 NEW similar exercises testing the same rule
}`;

    case 'chat': {
      const sc = SCENARIOS[req.lang].find(s => s.id === req.topic) ?? SCENARIOS[req.lang][0];
      return `${b}

Task: role-play conversation practice. Scenario: ${sc.brief}
Stay in character and keep the conversation going: reply in ${LANG_NAME[req.lang]} with 1-3 short sentences at the learner's level, and usually end with a question.
If the learner's last message has a mistake or something unnatural, give brief feedback; otherwise feedback is null. Ignore missing punctuation/capitalisation from speech input.
If the learner writes in Mongolian, help them say it in ${LANG_NAME[req.lang]} via feedback and continue.
${JSON_RULE}
Schema:
{
  "reply": string,                // your in-character reply in ${LANG_NAME[req.lang]}
  ${req.lang === 'japanese' ? '"reading": string,   // hiragana reading of reply\n  "romaji": string,    // only for N5/N4, else ""' : ''}
  "reply_mn": string,             // Mongolian translation of your reply
  "feedback": null | { "corrected": string, "explanation_mn": string, "topic": string }
}`;
    }

    case 'drill':
      return `${b}

Task: create a short practice set of exactly 6 questions on the topic: "${req.topic ?? 'mixed review'}" at level ${req.level}.
Mix types: at least 2 "mc", 2 "fill", 1 "order". Each question tests understanding of the rule, not memorised phrases. Use varied, realistic sentences.
- "mc": 4 options, exactly one correct; "answer" is the 0-based index.
- "fill": prompt contains "___" for ONE missing word/particle/form; "answer" is the exact expected text; "accept" lists other fully correct variants (may be empty).
- "order": "tokens" are the shuffled pieces (words; for Japanese, bunsetsu chunks) of one correct sentence; "answer" is the correct sentence formed by joining tokens with ${req.lang === 'japanese' ? 'no spaces' : 'single spaces'}.
- "explanation_mn": why the answer is correct (Mongolian), 1-2 sentences.
${JSON_RULE}
Schema:
{ "title": string, "questions": [ { "type": "mc", "prompt": string, "options": [string,string,string,string], "answer": number, "explanation_mn": string } | { "type": "fill", "prompt": string, "answer": string, "accept": [string], "explanation_mn": string } | { "type": "order", "prompt": string, "tokens": [string], "answer": string, "explanation_mn": string } ] }`;

    case 'ask':
      return `${b}

Task: answer the learner's question as a teacher, in Mongolian, using Markdown (short headings, bullet points, tables when useful).
Always include 3-5 example sentences in ${LANG_NAME[req.lang]} with Mongolian translations${req.lang === 'japanese' ? ' and hiragana readings' : ''}, common mistakes, and finish with 2-3 short practice questions (answers hidden at the end under a "Хариу" heading).`;
  }
}

/* ───────────── Output validation ───────────── */

const correction = z.object({
  verdict: z.enum(['correct', 'minor', 'incorrect']),
  original: z.string(),
  corrected: z.string(),
  reading: z.string().optional().default(''),
  romaji: z.string().optional().default(''),
  translation_mn: z.string().default(''),
  explanation_mn: z.string(),
  rule_mn: z.string().default(''),
  topic: z.string().default('general'),
  alternatives: z.array(z.object({ text: z.string(), note_mn: z.string().default('') })).default([]),
  practice: z
    .array(z.object({ question: z.string(), answer: z.string(), hint_mn: z.string().optional() }))
    .default([]),
});

const chat = z.object({
  reply: z.string().min(1),
  reading: z.string().optional().default(''),
  romaji: z.string().optional().default(''),
  reply_mn: z.string().default(''),
  feedback: z
    .object({ corrected: z.string(), explanation_mn: z.string(), topic: z.string().default('general') })
    .nullable()
    .default(null),
});

const drillQ = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('mc'),
    prompt: z.string(),
    options: z.array(z.string()).min(2).max(6),
    answer: z.number().int().min(0),
    explanation_mn: z.string().default(''),
  }),
  z.object({
    type: z.literal('fill'),
    prompt: z.string(),
    answer: z.string().min(1),
    accept: z.array(z.string()).optional().default([]),
    explanation_mn: z.string().default(''),
  }),
  z.object({
    type: z.literal('order'),
    prompt: z.string(),
    tokens: z.array(z.string()).min(2),
    answer: z.string().min(1),
    explanation_mn: z.string().default(''),
  }),
]);

const drill = z.object({ title: z.string().default('Дасгал'), questions: z.array(drillQ).min(1).max(10) });

/** Pull the first balanced {...} block out of a model reply. */
export function extractJson(text: string): unknown {
  const cleaned = text.replace(/```(?:json)?/gi, '').trim();
  const start = cleaned.indexOf('{');
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(cleaned.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

export function parseTutorOutput(mode: TutorRequest['mode'], text: string): TutorResponse | null {
  if (mode === 'ask') return text ? { mode, data: { markdown: text } } : null;
  const raw = extractJson(text);
  if (!raw) return null;
  if (mode === 'correct') {
    const r = correction.safeParse(raw);
    return r.success ? { mode, data: r.data } : null;
  }
  if (mode === 'chat') {
    const r = chat.safeParse(raw);
    return r.success ? { mode, data: r.data } : null;
  }
  const r = drill.safeParse(raw);
  if (!r.success) return null;
  // Drop malformed questions instead of showing broken ones.
  const questions = r.data.questions.filter(q => (q.type === 'mc' ? q.answer < q.options.length : true));
  return questions.length ? { mode, data: { ...r.data, questions } } : null;
}
