/** Writing practice: level-based prompts and the feedback request sent to the AI tutor. Pure. */
import type { CurriculumLang } from '@/features/language/curriculum';

export interface WritingPrompt {
  id: string;
  level: string;
  /** exam-style task type */
  kind: string;
  title: string;
  /** task shown to the learner (Mongolian + target-language wording) */
  task: string;
  /** target length: words for English, characters for Japanese */
  min: number;
  max: number;
  minutes: number;
}

const en = (id: string, level: string, kind: string, title: string, task: string, min: number, max: number, minutes: number): WritingPrompt => ({ id, level, kind, title, task, min, max, minutes });

export const WRITING_PROMPTS: Record<CurriculumLang, WritingPrompt[]> = {
  english: [
    en('a2-weekend', 'A2', 'Богино захидал', 'My weekend', 'Найздаа өнгөрсөн амралтын өдрөө юу хийснээ бич: хаана очсон, хэнтэй, юу таалагдсан. Write to a friend about your last weekend.', 40, 70, 15),
    en('a2-room', 'A2', 'Тайлбар', 'My room', 'Өрөөгөө тайлбарла: юу байгаа, юу хамгийн их таалагддаг. Describe your room and your favourite thing in it.', 40, 70, 15),
    en('b1-email', 'B1', 'Имэйл', 'Email to a teacher', 'Багшдаа имэйл бичиж хичээлд ирж чадаагүй шалтгаанаа тайлбарлаад, юу нөхөж үзэх вэ гэж асуу. Write an email to your teacher explaining why you missed a class and asking what to catch up on.', 100, 150, 25),
    en('b1-story', 'B1', 'Өгүүллэг', 'An unexpected day', 'Өгүүллэгээ "I never expected that day to change everything." гэж эхлүүл. Begin your story with this sentence.', 100, 150, 25),
    en('b2-opinion', 'B2', 'Эссэ (санал бодол)', 'Remote work', 'Гэрээсээ ажиллах нь оффисоос илүү үр дүнтэй юу? Хоёр талын аргументтай, өөрийн байр суурьтай эссэ. Is working from home more productive than working in an office? Give arguments for both sides and your opinion.', 180, 250, 40),
    en('b2-review', 'B2', 'Шүүмж', 'App review', 'Өдөр бүр хэрэглэдэг нэг апп-ын талаар шүүмж бич: давуу тал, сул тал, хэнд санал болгох. Write a review of an app you use every day.', 180, 250, 40),
    en('c1-essay', 'C1', 'Академик эссэ', 'AI in education', 'Хиймэл оюун боловсролд тэгш бус байдлыг багасгах уу, нэмэгдүүлэх үү? Шалтгаан, жишээ, эсрэг аргументтай. Will AI reduce or widen inequality in education? Discuss with reasons, examples and a counter-argument.', 250, 320, 50),
    en('c1-proposal', 'C1', 'Санал (proposal)', 'A proposal to your city', 'Хотын захиргаанд залуучуудад зориулсан нэг төсөл санал болгосон албан бичиг бич: асуудал, шийдэл, зардал, үр дүн. Write a formal proposal to your city council.', 250, 320, 50),
    en('c2-argument', 'C2', 'Нарийн аргумент', 'Progress and privacy', 'Технологийн дэвшил ба хувийн нууцын хооронд тэнцвэр хэрхэн тогтоох вэ? Нюанстай, хэд хэдэн талаас нь авч үз. Discuss how societies should balance technological progress with privacy, with nuance.', 300, 400, 60),
  ],
  japanese: [
    en('n5-jikoshoukai', 'N5', '自己紹介', 'じこしょうかい', 'Өөрийгөө танилцуул: нэр, хаанаас, юу хийдэг, хобби. です/ます хэлбэрээр. 自己紹介を書いてください。', 80, 150, 15),
    en('n5-day', 'N5', '日記', 'わたしの いちにち', 'Өнөөдөр юу хийснээ цагийн дарааллаар бич (ます/ました). 今日したことを書いてください。', 80, 150, 15),
    en('n4-trip', 'N4', '作文', '旅行の思い出', 'Санаанд үлдсэн аялалынхаа тухай бич: хаашаа, юу хийсэн, ямар санагдсан (～て、～たり～たり、～と思います). 思い出に残っている旅行について書いてください。', 200, 300, 25),
    en('n4-letter', 'N4', '手紙', '友だちへの手紙', 'Японд байгаа найздаа захидал бичиж, ойрын үеийн амьдралаа хуваалц. 日本にいる友だちに手紙を書いてください。', 200, 300, 25),
    en('n3-opinion', 'N3', '意見文', 'スマホと勉強', 'Ухаалаг утас сурахад тустай юу, саад болдог уу? Өөрийн санааг шалтгаантай нь бич (～と思う、～からだ、～ので). スマートフォンは勉強に役立つか、あなたの意見を書いてください。', 300, 400, 35),
    en('n3-explain', 'N3', '説明文', 'モンゴルの文化', 'Монголын нэг уламжлалыг япон хүнд тайлбарла. モンゴルの伝統を一つ日本人に紹介してください。', 300, 400, 35),
    en('n2-essay', 'N2', '小論文', '働き方の変化', 'Сүүлийн жилүүдэд ажиллах хэв маяг хэрхэн өөрчлөгдсөн, давуу ба сул тал (～に対して、～一方で、～とは限らない). 働き方の変化について、良い点と問題点を書いてください。', 400, 600, 45),
    en('n1-essay', 'N1', '小論文', '少子高齢化', 'Хүн амын хөгшрөлтийн асуудал ба шийдэл, бичгийн хэлээр (である調). 少子高齢化の問題とその対策について、である調で論じなさい。', 600, 800, 60),
  ],
};

/** Words for English, characters (without spaces) for Japanese. */
export function textLength(lang: CurriculumLang, text: string) {
  return lang === 'english' ? (text.trim() ? text.trim().split(/\s+/).length : 0) : text.replace(/\s/g, '').length;
}

export const lengthUnit = (lang: CurriculumLang) => (lang === 'english' ? 'үг' : 'тэмдэгт');

export const MAX_SUBMISSION = 3200;

/** The message sent to the tutor's free-answer mode asking for rubric feedback in Mongolian. */
export function feedbackRequest(lang: CurriculumLang, prompt: WritingPrompt, text: string) {
  const rubric =
    lang === 'english'
      ? 'Task achievement, Coherence & cohesion, Lexical resource, Grammatical range & accuracy (each 0–5, like IELTS/Cambridge writing criteria)'
      : '内容 (task), 構成 (structure), 語彙・表記 (vocabulary and kanji use), 文法 (grammar), 文体 (consistent です/ます or である style) — each 0–5';
  return [
    `Evaluate this ${lang === 'english' ? 'English' : 'Japanese'} writing for level ${prompt.level}.`,
    `Task (${prompt.kind}): ${prompt.task}`,
    `Target length: ${prompt.min}–${prompt.max} ${lang === 'english' ? 'words' : 'characters'}.`,
    `Criteria: ${rubric}.`,
    'Answer in Mongolian, in Markdown, with these sections:',
    '## Оноо — a table of the criteria with scores and one line each, then the total and whether it meets the level.',
    '## Гол алдаа — up to 6 mistakes as "буруу → зөв — яагаад".',
    '## Сайжруулсан хувилбар — a corrected, natural version of the whole text in the target language' + (lang === 'japanese' ? ' (add furigana in parentheses only for kanji above the level).' : '.'),
    '## Дараагийн алхам — 2–3 concrete things to practise.',
    'Text:',
    '"""',
    text.slice(0, MAX_SUBMISSION),
    '"""',
  ].join('\n');
}
