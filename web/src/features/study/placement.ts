/**
 * Placement test: builds a mixed question set from the built-in curriculum,
 * word lists and kana tables, then turns the answers into a per-skill profile,
 * a level and a recommended first lesson.
 *
 * Listening, speaking and free writing are not auto-graded here — those are
 * practised and checked with the AI tutor.
 */

import { CURRICULA, type CurriculumLang } from '@/features/language/curriculum';
import { WORDS, type MLWord } from '@/features/language/data/mylingo-words';
import { JAPANESE_PACKS } from '@/features/language/data/japanese';
import { hiraganaData, katakanaData } from '@/features/language/data/kana';
import type { Placement, SkillKey } from './useStudy';

export interface PlacementQuestion {
  id: string;
  skill: SkillKey;
  /** Difficulty band, ordered low → high per language */
  band: string;
  prompt: string;
  /** Optional passage shown above the question (reading) */
  passage?: string;
  /** Render prompt/options in the target language font */
  targetLang?: boolean;
  options: string[];
  answer: number;
  why?: string;
  /** Lesson this question came from (grammar) */
  lessonId?: string;
  topic: string;
}

export const BANDS: Record<CurriculumLang, string[]> = {
  english: ['A1', 'A2', 'B1', 'B2', 'C1'],
  japanese: ['かな', 'N5', 'N4', 'N3', 'N2'],
};

/** Placement band for each curriculum level. */
const LEVEL_BAND: Record<CurriculumLang, Record<string, string>> = {
  english: { beginner: 'A2', intermediate: 'B1', advanced: 'C1' },
  japanese: { beginner: 'N5', intermediate: 'N4', upper: 'N3', advanced: 'N2' },
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Put the correct option at a random position; returns options + new index. */
function withAnswer(correct: string, distractors: string[]): { options: string[]; answer: number } {
  const options = shuffle([correct, ...distractors.filter(d => d !== correct).slice(0, 3)]);
  return { options, answer: options.indexOf(correct) };
}

/* ───────────── Reading passages (hand-written, level-tagged) ───────────── */

export const READING: Record<CurriculumLang, { band: string; passage: string; qs: { q: string; options: string[]; answer: number; why: string }[] }[]> = {
  english: [
    {
      band: 'A2',
      passage:
        'Tom works in a small café near the station. He starts work at 7 a.m., so he gets up very early. After work he usually goes to the gym, but on Fridays he meets his friends for dinner.',
      qs: [
        {
          q: 'Why does Tom get up early?',
          options: ['He starts work at 7 a.m.', 'He goes to the gym in the morning', 'He lives far from the station', 'He meets friends for breakfast'],
          answer: 0,
          why: '"He starts work at 7 a.m., so he gets up very early" — "so" нь шалтгаан-үр дагаврыг холбоно.',
        },
        {
          q: 'What does Tom do on Fridays after work?',
          options: ['He has dinner with friends', 'He goes to the gym', 'He works late at the café', 'He stays at home'],
          answer: 0,
          why: '"usually goes to the gym, but on Fridays he meets his friends for dinner" — "but" нь ялгааг заана.',
        },
      ],
    },
    {
      band: 'B1',
      passage:
        'Although remote work offers flexibility, many companies have noticed that new employees learn more slowly when they rarely meet their colleagues in person. As a result, some firms now ask staff to come to the office two or three days a week, while still allowing them to work from home on the other days.',
      qs: [
        {
          q: 'What problem have companies noticed?',
          options: [
            'New employees learn more slowly without in-person contact',
            'Remote workers are less flexible',
            'Offices are too expensive to keep open',
            'Employees refuse to work from home',
          ],
          answer: 0,
          why: '"new employees learn more slowly when they rarely meet their colleagues in person" гэж шууд бичсэн.',
        },
        {
          q: 'What do some firms do now?',
          options: [
            'Mix office days and home days',
            'Make everyone work from home',
            'Make everyone come to the office every day',
            'Hire only experienced staff',
          ],
          answer: 0,
          why: '"two or three days a week" оффист, "the other days" гэрээс — холимог (hybrid) загвар.',
        },
      ],
    },
    {
      band: 'B2',
      passage:
        'Critics argue that the new data-protection rules, far from protecting consumers, merely add paperwork for small businesses while large platforms, which can afford entire legal teams, carry on largely unaffected.',
      qs: [
        {
          q: 'What is the critics’ main point?',
          options: [
            'The rules burden small firms more than large platforms',
            'The rules protect consumers very effectively',
            'Large platforms will be hurt most by the rules',
            'Small businesses support the new rules',
          ],
          answer: 0,
          why: '"far from protecting consumers" = огт хамгаалахгүй; жижиг бизнест ачаа нэмж, том платформд бараг нөлөөлөхгүй гэж шүүмжилж байна.',
        },
      ],
    },
  ],
  japanese: [
    {
      band: 'N5',
      passage: 'わたしは まいあさ 七時（しちじ）に おきます。あさごはんを たべて、八時（はちじ）に がっこうへ いきます。ひるごはんは ともだちと いっしょに たべます。',
      qs: [
        {
          q: 'なんじに がっこうへ いきますか。',
          options: ['八時（はちじ）', '七時（しちじ）', '九時（くじ）', 'ひるごろ'],
          answer: 0,
          why: '「八時に がっこうへ いきます」— へ нь чиглэл, に нь цаг заана.',
        },
        {
          q: 'だれと ひるごはんを たべますか。',
          options: ['ともだち', 'せんせい', 'かぞく', 'ひとりで'],
          answer: 0,
          why: '「ともだちと いっしょに」— と нь «хамт» гэсэн утгатай бөөм.',
        },
      ],
    },
    {
      band: 'N4',
      passage:
        'きのうは 雨（あめ）が ふっていたので、出（で）かけないで 家（いえ）で 本（ほん）を 読（よ）みました。夜（よる）、友（とも）だちから 電話（でんわ）が あって、来週（らいしゅう） いっしょに 映画（えいが）を 見（み）に 行（い）く ことに なりました。',
      qs: [
        {
          q: 'どうして 出かけませんでしたか。',
          options: ['雨が ふっていたから', '本を 読みたかったから', '友だちが 来たから', 'びょうきだったから'],
          answer: 0,
          why: '「〜ので」 нь шалтгааныг заана: 雨が ふっていたので → бороо орж байсан учраас.',
        },
        {
          q: '来週 なにを しますか。',
          options: ['友だちと 映画を 見に 行く', '家で 本を 読む', '友だちに 電話する', '雨の 日に 出かける'],
          answer: 0,
          why: '「〜ことに なりました」— (тохиролцоод) …хийхээр болсон.',
        },
      ],
    },
  ],
};

/* ───────────── Builders ───────────── */

function grammarQuestions(lang: CurriculumLang, perLevel: Record<string, number>): PlacementQuestion[] {
  const lessons = CURRICULA[lang].lessons;
  const out: PlacementQuestion[] = [];
  for (const [level, n] of Object.entries(perLevel)) {
    const pool = shuffle(lessons.filter(l => l.level === level && l.quiz.length > 0)).slice(0, n);
    for (const l of pool) {
      const q = l.quiz[Math.floor(Math.random() * l.quiz.length)];
      const correct = q.options[q.answer];
      const options = shuffle(q.options);
      out.push({
        id: `g-${l.id}`,
        skill: 'grammar',
        band: LEVEL_BAND[lang][level],
        prompt: q.q,
        options,
        answer: options.indexOf(correct),
        why: q.why,
        lessonId: l.id,
        topic: l.category,
        targetLang: false,
      });
    }
  }
  return out;
}

function englishVocab(): PlacementQuestion[] {
  const out: PlacementQuestion[] = [];
  for (const level of ['A1', 'A2', 'B1', 'B2', 'C1'] as MLWord['level'][]) {
    const pool = shuffle(WORDS.filter(w => w.level === level)).slice(0, 2);
    for (const w of pool) {
      const distract = shuffle(WORDS.filter(x => x.level === level && x.id !== w.id && x.mn !== w.mn))
        .slice(0, 3)
        .map(x => x.mn);
      out.push({
        id: `v-${w.id}`,
        skill: 'vocabulary',
        band: level,
        prompt: `"${w.word}" гэдэг үгийн утга аль нь вэ?`,
        ...withAnswer(w.mn, distract),
        why: `${w.word} — ${w.mn}. Жишээ: ${w.example}`,
        topic: `Vocabulary ${level}`,
      });
    }
  }
  return out;
}

function japaneseVocab(): PlacementQuestion[] {
  const out: PlacementQuestion[] = [];
  for (const level of ['N5', 'N4']) {
    const words = JAPANESE_PACKS.filter(p => p.level === level).flatMap(p => p.words);
    const pool = shuffle(words).slice(0, level === 'N5' ? 4 : 3);
    for (const w of pool) {
      const distract = shuffle(words.filter(x => x.meaning !== w.meaning))
        .slice(0, 3)
        .map(x => x.meaning);
      out.push({
        id: `v-${w.word}`,
        skill: 'vocabulary',
        band: level,
        prompt: w.word,
        targetLang: true,
        ...withAnswer(w.meaning, distract),
        why: `${w.word} (${w.romaji}) — ${w.meaning}`,
        topic: `Vocabulary ${level}`,
      });
    }
  }
  return out;
}

function kanaQuestions(): PlacementQuestion[] {
  const basic = (k: { type: string }) => k.type === 'vowel' || k.type === 'consonant' || k.type === 'dakuten';
  const make = (set: typeof hiraganaData, name: string, n: number) =>
    shuffle(set.filter(basic))
      .slice(0, n)
      .map(k => {
        const distract = shuffle(set.filter(x => basic(x) && x.romaji !== k.romaji))
          .slice(0, 3)
          .map(x => x.romaji);
        return {
          id: `k-${k.character}`,
          skill: 'kana' as const,
          band: 'かな',
          prompt: k.character,
          targetLang: true,
          ...withAnswer(k.romaji, distract),
          why: `${k.character} = ${k.romaji} (${name})`,
          topic: name,
        };
      });
  return [...make(hiraganaData, 'Hiragana', 5), ...make(katakanaData, 'Katakana', 5)];
}

function readingQuestions(lang: CurriculumLang): PlacementQuestion[] {
  return READING[lang].flatMap((r, ri) =>
    r.qs.map((q, qi) => {
      const correct = q.options[q.answer];
      const options = shuffle(q.options);
      return {
        id: `r-${ri}-${qi}`,
        skill: 'reading' as const,
        band: r.band,
        passage: r.passage,
        prompt: q.q,
        targetLang: true,
        options,
        answer: options.indexOf(correct),
        why: q.why,
        topic: `Reading ${r.band}`,
      };
    })
  );
}

export function buildPlacement(lang: CurriculumLang): PlacementQuestion[] {
  if (lang === 'english') {
    return [
      ...englishVocab(),
      ...grammarQuestions('english', { beginner: 4, intermediate: 4, advanced: 4 }),
      ...readingQuestions('english'),
    ];
  }
  return [
    ...kanaQuestions(),
    ...japaneseVocab(),
    ...grammarQuestions('japanese', { beginner: 4, intermediate: 4, upper: 3, advanced: 3 }),
    ...readingQuestions('japanese'),
  ];
}

/* ───────────── Scoring ───────────── */

export interface PlacementResult extends Placement {
  bandScores: { band: string; correct: number; total: number }[];
}

const PASS = 0.6;

export function scorePlacement(
  lang: CurriculumLang,
  questions: PlacementQuestion[],
  answers: (number | null)[]
): PlacementResult {
  const right = (i: number) => answers[i] === questions[i].answer;

  const skills: Partial<Record<SkillKey, number>> = {};
  for (const skill of ['grammar', 'vocabulary', 'reading', 'kana'] as SkillKey[]) {
    const idx = questions.map((q, i) => (q.skill === skill ? i : -1)).filter(i => i >= 0);
    if (idx.length) skills[skill] = Math.round((idx.filter(right).length / idx.length) * 100);
  }

  const bands = BANDS[lang];
  const bandScores = bands.map(band => {
    const idx = questions.map((q, i) => (q.band === band ? i : -1)).filter(i => i >= 0);
    return { band, correct: idx.filter(right).length, total: idx.length };
  });

  // Highest band passed without gaps from the bottom.
  let passed = -1;
  for (let b = 0; b < bandScores.length; b++) {
    const s = bandScores[b];
    if (s.total === 0) continue;
    if (s.correct / s.total >= PASS) passed = b;
    else break;
  }

  // English: the highest band passed (A1 when none). Japanese: kana is a
  // prerequisite, then N5 → N4 → N3 → N2.
  const level =
    lang === 'english' ? (passed < 0 ? 'A1' : bands[passed]) : passed <= 1 ? 'N5' : bands[passed];

  // Recommend the first curriculum lesson that was missed (in course order),
  // otherwise the first lesson of the first level whose band was not passed.
  const lessons = CURRICULA[lang].lessons;
  const missed = new Set(questions.filter((q, i) => q.lessonId && !right(i)).map(q => q.lessonId!));
  let startLessonId = lessons.find(l => missed.has(l.id))?.id;
  if (!startLessonId) {
    const notPassed = CURRICULA[lang].levels.find(lv => bands.indexOf(LEVEL_BAND[lang][lv.id]) > passed);
    if (notPassed) startLessonId = lessons.find(l => l.level === notPassed.id)?.id;
  }

  return { at: Date.now(), skills, level, startLessonId, bandScores };
}
