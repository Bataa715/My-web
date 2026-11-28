/**
 * Mock exams (жишиг шалгалт): timed, sectioned tests per level built from the
 * built-in curriculum, word lists, kanji and reading passages. Pure — the
 * random source is injectable for tests.
 */
import { CURRICULA, type CurriculumLang, type LessonLevel } from '@/features/language/curriculum';
import { WORDS, type MLWord } from '@/features/language/data/mylingo-words';
import { JAPANESE_PACKS } from '@/features/language/data/japanese';
import { KANJI, type Kanji } from '@/features/kanji/data';
import { READING } from './placement';
import { EXAM_READING, EXAM_WORDS } from './exam-content';

export type SectionId = 'vocabulary' | 'kanji' | 'grammar' | 'reading';

export interface ExamQuestion {
  id: string;
  section: SectionId;
  prompt: string;
  passage?: string;
  targetLang?: boolean;
  options: string[];
  answer: number;
  why?: string;
  topic: string;
}

export interface ExamLevel {
  id: string;
  label: string;
  /** curriculum level for grammar */
  grammar: LessonLevel;
  /** word list levels for vocabulary */
  words: string[];
  kanji?: Kanji['level'][];
  /** reading passage bands */
  reading: string[];
  /** questions per section */
  counts: Partial<Record<SectionId, number>>;
}

export const EXAM_LEVELS: Record<CurriculumLang, ExamLevel[]> = {
  english: [
    { id: 'A2', label: 'A1–A2', grammar: 'beginner', words: ['A1', 'A2'], reading: ['A2'], counts: { vocabulary: 10, grammar: 12, reading: 3 } },
    { id: 'B1', label: 'B1–B2', grammar: 'intermediate', words: ['B1', 'B2'], reading: ['B1', 'B2'], counts: { vocabulary: 10, grammar: 15, reading: 5 } },
    { id: 'C1', label: 'C1–C2', grammar: 'advanced', words: ['C1', 'B2'], reading: ['C1', 'B2'], counts: { vocabulary: 10, grammar: 15, reading: 5 } },
  ],
  japanese: [
    { id: 'N5', label: 'JLPT N5', grammar: 'beginner', words: ['N5'], kanji: ['N5'], reading: ['N5'], counts: { vocabulary: 10, kanji: 8, grammar: 12, reading: 3 } },
    { id: 'N4', label: 'JLPT N4', grammar: 'intermediate', words: ['N4'], kanji: ['N4'], reading: ['N4'], counts: { vocabulary: 10, kanji: 8, grammar: 12, reading: 3 } },
    { id: 'N3', label: 'JLPT N3', grammar: 'upper', words: ['N3'], kanji: ['N3', 'N4'], reading: ['N3', 'N4'], counts: { vocabulary: 10, kanji: 10, grammar: 14, reading: 4 } },
    { id: 'N2', label: 'JLPT N2', grammar: 'advanced', words: ['N2'], kanji: ['N2', 'N3'], reading: ['N2'], counts: { vocabulary: 10, kanji: 10, grammar: 14, reading: 3 } },
    { id: 'N1', label: 'JLPT N1', grammar: 'advanced', words: ['N1'], kanji: ['N1', 'N2'], reading: ['N1'], counts: { vocabulary: 10, kanji: 10, grammar: 14, reading: 3 } },
  ],
};

export const SECTION_LABEL: Record<SectionId, string> = {
  vocabulary: 'Үгсийн сан',
  kanji: 'Ханзны уншлага',
  grammar: 'Дүрэм',
  reading: 'Уншиж ойлгох',
};

/** About 1 minute per question, 2 for reading. */
export function examMinutes(questions: Pick<ExamQuestion, 'section'>[]) {
  return Math.max(5, Math.round(questions.reduce((s, q) => s + (q.section === 'reading' ? 2 : 1), 0)));
}

type Rand = () => number;

function shuffle<T>(arr: T[], rand: Rand): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function choice(correct: string, pool: string[], rand: Rand) {
  const distract = shuffle([...new Set(pool.filter(x => x && x !== correct))], rand).slice(0, 3);
  const options = shuffle([correct, ...distract], rand);
  return { options, answer: options.indexOf(correct) };
}

export function buildExam(lang: CurriculumLang, levelId: string, rand: Rand = Math.random): ExamQuestion[] {
  const level = EXAM_LEVELS[lang].find(l => l.id === levelId);
  if (!level) return [];
  const out: ExamQuestion[] = [];

  // Vocabulary
  if (level.counts.vocabulary) {
    if (lang === 'english') {
      const pool = WORDS.filter(w => level.words.includes(w.level as MLWord['level']));
      for (const w of shuffle(pool, rand).slice(0, level.counts.vocabulary)) {
        out.push({
          id: `v-${w.id}`,
          section: 'vocabulary',
          prompt: `"${w.word}" гэдэг үгийн утга аль нь вэ?`,
          ...choice(w.mn, pool.map(x => x.mn), rand),
          why: `${w.word} — ${w.mn}. ${w.example}`,
          topic: `Vocabulary ${w.level}`,
        });
      }
    } else if (level.words.some(w => w in EXAM_WORDS)) {
      // N3–N1: word → meaning, with the reading shown in the explanation
      const pool = level.words.flatMap(l => EXAM_WORDS[l as keyof typeof EXAM_WORDS] ?? []);
      for (const [word, reading, mn] of shuffle(pool, rand).slice(0, level.counts.vocabulary)) {
        out.push({
          id: `v-${word}`,
          section: 'vocabulary',
          prompt: `「${word}」の意味は？`,
          targetLang: true,
          ...choice(mn, pool.map(x => x[2]), rand),
          why: `${word}（${reading}）— ${mn}`,
          topic: 'Үгсийн сан',
        });
      }
    } else {
      const pool = JAPANESE_PACKS.filter(p => level.words.includes(p.level)).flatMap(p => p.words);
      for (const w of shuffle(pool, rand).slice(0, level.counts.vocabulary)) {
        out.push({
          id: `v-${w.word}`,
          section: 'vocabulary',
          prompt: w.word,
          targetLang: true,
          ...choice(w.meaning, pool.map(x => x.meaning), rand),
          why: `${w.word} (${w.romaji}) — ${w.meaning}`,
          topic: 'Үгсийн сан',
        });
      }
    }
  }

  // Kanji readings: an example word → its reading (JLPT 漢字読み style)
  if (level.counts.kanji && level.kanji) {
    const examples = KANJI.filter(k => level.kanji!.includes(k.level)).flatMap(k => k.examples.map(e => ({ ...e, char: k.char })));
    const seen = new Set<string>();
    for (const e of shuffle(examples, rand)) {
      if (out.filter(q => q.section === 'kanji').length >= level.counts.kanji) break;
      if (seen.has(e.word) || !e.reading) continue;
      seen.add(e.word);
      out.push({
        id: `k-${e.word}`,
        section: 'kanji',
        prompt: `「${e.word}」の読み方は？`,
        targetLang: true,
        ...choice(e.reading, examples.map(x => x.reading), rand),
        why: `${e.word}（${e.reading}）— ${e.mn}`,
        topic: `漢字 ${e.char}`,
      });
    }
  }

  // Grammar: every question of the level's lessons is in the pool
  if (level.counts.grammar) {
    const pool = CURRICULA[lang].lessons
      .filter(l => l.level === level.grammar)
      .flatMap(l => l.quiz.map((q, i) => ({ q, i, l })));
    for (const { q, i, l } of shuffle(pool, rand).slice(0, level.counts.grammar)) {
      const correct = q.options[q.answer];
      const options = shuffle(q.options, rand);
      out.push({ id: `g-${l.id}-${i}`, section: 'grammar', prompt: q.q, options, answer: options.indexOf(correct), why: q.why, topic: l.title });
    }
  }

  // Reading: whole passages with their questions
  if (level.counts.reading) {
    const passages = [...READING[lang], ...EXAM_READING[lang]].filter(r => level.reading.includes(r.band));
    let n = 0;
    for (const [pi, r] of shuffle(passages, rand).entries()) {
      for (const [qi, q] of r.qs.entries()) {
        if (n >= level.counts.reading) break;
        const correct = q.options[q.answer];
        const options = shuffle(q.options, rand);
        out.push({ id: `r-${pi}-${qi}`, section: 'reading', passage: r.passage, prompt: q.q, targetLang: true, options, answer: options.indexOf(correct), why: q.why, topic: `Reading ${r.band}` });
        n++;
      }
    }
  }
  return out;
}

export interface ExamResult {
  correct: number;
  total: number;
  percent: number;
  sections: { id: SectionId; correct: number; total: number; percent: number }[];
  /** ≥60% overall and ≥ 1/3 in every section (like JLPT's sectional minimum) */
  passed: boolean;
  weakTopics: string[];
}

export const PASS_MARK = 0.6;
export const SECTION_MIN = 1 / 3;

/** `answers[i]` is the chosen option index for question i, or -1 / undefined when skipped. */
export function scoreExam(questions: ExamQuestion[], answers: (number | undefined)[]): ExamResult {
  const sections = (['vocabulary', 'kanji', 'grammar', 'reading'] as SectionId[])
    .map(id => {
      const idx = questions.map((q, i) => (q.section === id ? i : -1)).filter(i => i >= 0);
      const correct = idx.filter(i => answers[i] === questions[i].answer).length;
      return { id, correct, total: idx.length, percent: idx.length ? correct / idx.length : 0 };
    })
    .filter(s => s.total > 0);
  const correct = sections.reduce((s, x) => s + x.correct, 0);
  const total = questions.length;
  const percent = total ? correct / total : 0;
  const missed = questions.filter((q, i) => answers[i] !== q.answer).map(q => q.topic);
  const counts = new Map<string, number>();
  for (const t of missed) counts.set(t, (counts.get(t) ?? 0) + 1);
  return {
    correct,
    total,
    percent,
    sections,
    passed: percent >= PASS_MARK && sections.every(s => s.percent >= SECTION_MIN),
    weakTopics: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t),
  };
}
