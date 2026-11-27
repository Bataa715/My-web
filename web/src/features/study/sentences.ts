/**
 * Example sentences from the built-in curriculum, reused for listening and
 * speaking practice. Every sentence has a Mongolian translation.
 */

import { CURRICULA, type CurriculumLang, type LessonLevel } from '@/features/language/curriculum';

export interface Sentence {
  id: string;
  text: string;
  /** Japanese: hiragana reading (when the lesson gives one) */
  kana?: string;
  /** Japanese beginner levels: romaji */
  romaji?: string;
  mn: string;
  level: LessonLevel;
  lessonId: string;
  topic: string;
}

const isRomaji = (s: string) => /[a-z]/i.test(s) && !/[぀-ヿ]/.test(s);

export function sentencesFor(lang: CurriculumLang, level?: LessonLevel): Sentence[] {
  const out: Sentence[] = [];
  for (const l of CURRICULA[lang].lessons) {
    if (level && l.level !== level) continue;
    l.examples.forEach((ex, i) => {
      // Skip "A → B" transformation examples and very long lines.
      if (ex.t.includes('→') || ex.t.length > 140) return;
      const text = ex.t.replace(/[“”]/g, '"').trim();
      out.push({
        id: `${l.id}-${i}`,
        text,
        kana: ex.r && !isRomaji(ex.r) ? ex.r : lang === 'japanese' && !/[一-鿿]/.test(text) ? text : undefined,
        romaji: ex.r && isRomaji(ex.r) ? ex.r : undefined,
        mn: ex.mn,
        level: l.level,
        lessonId: l.id,
        topic: l.category,
      });
    });
  }
  return out;
}

/** Character-level similarity (0–1) using Levenshtein distance on normalised text. */
export function similarity(a: string, b: string): number {
  const x = normalise(a);
  const y = normalise(b);
  if (!x && !y) return 1;
  const m = x.length;
  const n = y.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}

export function normalise(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s。、．，,.!！?？「」『』"'’‘…\-—:;()（）]/g, '');
}

/**
 * Word-by-word comparison of a reference sentence with what was heard/typed.
 * English splits on spaces; Japanese compares per character.
 */
export function diffWords(
  reference: string,
  attempt: string,
  lang: CurriculumLang
): { token: string; ok: boolean }[] {
  const tokens =
    lang === 'english'
      ? reference.split(/\s+/).filter(Boolean)
      : [...reference].filter(ch => !/[\s。、！？「」]/.test(ch));
  const said = normalise(attempt);
  const saidWords = new Set(attempt.split(/\s+/).map(normalise));
  return tokens.map(t => {
    const n = normalise(t);
    if (!n) return { token: t, ok: true };
    return { token: t, ok: lang === 'english' ? saidWords.has(n) : said.includes(n) };
  });
}
