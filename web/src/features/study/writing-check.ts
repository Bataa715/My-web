/**
 * Writing feedback without AI: rule-based checks that run in the browser.
 * It cannot judge meaning like a teacher, but it reliably catches length,
 * structure, repetition, common learner mistakes and (for Japanese) style
 * mixing. Output uses the same Markdown sections as the AI feedback. Pure.
 */
import type { CurriculumLang } from '@/features/language/curriculum';
import { textLength, type WritingPrompt } from './writing';

export interface Issue {
  wrong: string;
  right: string;
  why: string;
}

export interface LocalReport {
  scores: { label: string; score: number; note: string }[];
  total: number;
  max: number;
  issues: Issue[];
  tips: string[];
  markdown: string;
}

const clamp = (n: number) => Math.max(0, Math.min(5, Math.round(n)));

/* ── English ─────────────────────────────────────────── */

const EN_MISTAKES: { re: RegExp; right: string; why: string }[] = [
  { re: /\bmore (better|worse|easier|bigger|faster|cheaper)\b/gi, right: '$1', why: 'Харьцуулах зэрэг дээр more давхар хэрэглэхгүй.' },
  { re: /\bI am agree\b/gi, right: 'I agree', why: 'agree бол үйл үг — am хэрэггүй.' },
  { re: /\bdiscuss about\b/gi, right: 'discuss', why: 'discuss-ийн дараа about орохгүй.' },
  { re: /\bdepends? of\b/gi, right: 'depend on', why: 'depend on — on бөөмтэй.' },
  { re: /\b(informations|advices|furnitures|equipments|homeworks|knowledges)\b/gi, right: '(тоолдоггүй нэр)', why: 'Тоолдоггүй нэр үг -s авахгүй (information, advice…).' },
  { re: /\bpeoples\b/gi, right: 'people', why: 'people аль хэдийн олон тоо.' },
  { re: /\bexplain me\b/gi, right: 'explain to me', why: 'explain something to someone.' },
  { re: /\bin the other hand\b/gi, right: 'on the other hand', why: 'Тогтсон хэллэг: on the other hand.' },
  { re: /\bsince \d+ (years|months|days)\b/gi, right: 'for … years', why: 'Хугацааны урт → for; эхэлсэн цэг → since.' },
  { re: /\ba ([aeiou]\w+)/gi, right: 'an $1', why: 'Эгшгээр эхэлсэн үгийн өмнө an (дуудлагаар шалгана: a university зөв).' },
  { re: /\b(he|she|it) (have|do|go|make|want|like|need)\b/gi, right: '$1 has / does / goes…', why: 'Гуравдугаар бие ганц тоо → үйл үгэнд -s/-es.' },
  { re: /\bdidn'?t (went|saw|came|did|had|made|took|got)\b/gi, right: "didn't + V1", why: "did/didn't-ийн дараа үйл үгийн үндсэн хэлбэр." },
  { re: /\bcould of|should of|would of\b/gi, right: 'could have / should have', why: '"of" биш "have".' },
  { re: /\b(alot)\b/gi, right: 'a lot', why: 'Хоёр үг: a lot.' },
];
const SAFE_AN = /^(uni|use|usu|user|eu|one|once)/i;

const LINKERS: Record<string, string[]> = {
  basic: ['and', 'but', 'because', 'so', 'then', 'also', 'or', 'first', 'finally'],
  mid: ['however', 'although', 'therefore', 'moreover', 'for example', 'for instance', 'on the other hand', 'in addition', 'while', 'unless', 'as a result'],
  high: ['nevertheless', 'whereas', 'consequently', 'furthermore', 'notwithstanding', 'albeit', 'given that', 'in contrast', 'to some extent', 'arguably'],
};
const STOP = new Set('the a an and or but to of in on at for with is are was were be been it this that i you he she we they my your our their as by from not do does did have has had will would can could so very just than then there here what which who'.split(' '));

function englishReport(prompt: WritingPrompt, text: string): Omit<LocalReport, 'markdown'> {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const n = words.length;
  const sentences = text.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim()).length;
  const lower = ` ${text.toLowerCase()} `;
  const issues: Issue[] = [];
  const tips: string[] = [];

  for (const m of EN_MISTAKES) {
    for (const hit of text.matchAll(m.re)) {
      if (m.right.startsWith('an ') && SAFE_AN.test(hit[1])) continue;
      issues.push({ wrong: hit[0], right: hit[0].replace(m.re, m.right), why: m.why });
      if (issues.length >= 8) break;
    }
  }
  for (const s of sentences) {
    if (/^[a-z]/.test(s)) issues.push({ wrong: s.slice(0, 40), right: s[0].toUpperCase() + s.slice(1, 40), why: 'Өгүүлбэр том үсгээр эхэлнэ.' });
  }
  if (/(^|\s)i(\s|')/.test(text)) issues.push({ wrong: 'i', right: 'I', why: '"I" үргэлж том үсгээр.' });
  if (text.trim() && !/[.!?]$/.test(text.trim())) issues.push({ wrong: text.trim().slice(-20), right: `${text.trim().slice(-20)}.`, why: 'Төгсгөлд цэг тавина.' });

  const formal = /эссэ|essay|proposal|санал|аргумент|академик/i.test(`${prompt.kind} ${prompt.task}`);
  const contractions = text.match(/\b\w+'(t|re|ve|ll|d|m)\b/gi) ?? [];
  if (formal && contractions.length) issues.push({ wrong: contractions.slice(0, 3).join(', '), right: 'do not, it is…', why: 'Албан бичигт товчилсон хэлбэр (don’t, it’s) хэрэглэхгүй.' });

  const long = sentences.filter(s => s.split(/\s+/).length > 35);
  if (long.length) tips.push(`${long.length} өгүүлбэр 35-аас олон үгтэй — хоёр хувааж үзээрэй.`);

  const counts = new Map<string, number>();
  for (const w of words.map(w => w.toLowerCase().replace(/[^a-z']/g, ''))) if (w.length > 3 && !STOP.has(w)) counts.set(w, (counts.get(w) ?? 0) + 1);
  const repeated = [...counts.entries()].filter(([, c]) => c >= Math.max(3, Math.round(n / 40))).sort((a, b) => b[1] - a[1]).slice(0, 4);
  if (repeated.length) tips.push(`Давтагдсан үг: ${repeated.map(([w, c]) => `${w} ×${c}`).join(', ')} — ижил утгатай өөр үг (synonym) ашигла.`);

  const used = (list: string[]) => list.filter(l => lower.includes(` ${l} `) || lower.includes(` ${l},`));
  const mid = used(LINKERS.mid);
  const high = used(LINKERS.high);
  const basic = used(LINKERS.basic);
  const advanced = ['B2', 'C1', 'C2'].includes(prompt.level);
  if (advanced && mid.length + high.length < 2) tips.push('Холбох үг цөөн: however, although, therefore, whereas… зэргийг нэм.');
  if (paragraphs < 2 && n > 90) tips.push('Догол мөр хуваагаагүй: оршил, гол хэсэг, дүгнэлт болгон хуваа.');

  const unique = new Set(words.map(w => w.toLowerCase().replace(/[^a-z']/g, ''))).size;
  const ttr = n ? unique / n : 0;
  const avgLen = sentences.length ? n / sentences.length : 0;
  const lengthOk = n >= prompt.min && n <= prompt.max * 1.15;

  const task = clamp((n / prompt.min) * 3 + (lengthOk ? 2 : 0) - (n > prompt.max * 1.3 ? 1 : 0));
  const coherence = clamp(1.5 + Math.min(2, (mid.length + high.length) * 0.7 + basic.length * 0.2) + (paragraphs >= 2 || n < 90 ? 1.5 : 0));
  const lexis = clamp(ttr * 7 - (repeated.length > 2 ? 1 : 0) + (high.length ? 0.5 : 0));
  const grammar = clamp(5 - issues.length * 0.6 - (avgLen < 6 && advanced ? 1 : 0));

  return {
    scores: [
      { label: 'Даалгавар биелэлт', score: task, note: `${n} үг (зорилт ${prompt.min}–${prompt.max})` },
      { label: 'Уялдаа холбоо', score: coherence, note: `${paragraphs} догол мөр, холбох үг: ${[...high, ...mid].slice(0, 4).join(', ') || 'цөөн'}` },
      { label: 'Үгийн сан', score: lexis, note: `өөр өөр үгийн харьцаа ${Math.round(ttr * 100)}%` },
      { label: 'Дүрэм, бичиглэл', score: grammar, note: `${issues.length} анхаарах зүйл олдсон` },
    ],
    total: task + coherence + lexis + grammar,
    max: 20,
    issues: issues.slice(0, 8),
    tips,
  };
}

/* ── Japanese ────────────────────────────────────────── */

const JA_MISTAKES: { re: RegExp; right: string; why: string }[] = [
  { re: /(\S)をが/g, right: '$1を / $1が', why: 'Бөөм давхарласан.' },
  { re: /(行く|来る|食べる|見る|書く|読む|話す|飲む|する|ある|いる)です/g, right: '…ます (жишээ: 行きます)', why: 'Үйл үгийн толь хэлбэрт です залгахгүй — ます хэлбэр хэрэглэ.' },
  { re: /きれいい/g, right: 'きれい', why: 'きれい бол な-тэмдэг нэр (い-гээр төгсдөг ч).' },
  { re: /すきだです|好きだです/g, right: '好きです', why: 'だ ба です-г зэрэг хэрэглэхгүй.' },
];

function japaneseReport(prompt: WritingPrompt, text: string): Omit<LocalReport, 'markdown'> {
  const chars = text.replace(/\s/g, '').length;
  const sentences = text.split(/(?<=[。！？!?])/).map(s => s.trim()).filter(Boolean);
  const issues: Issue[] = [];
  const tips: string[] = [];

  for (const m of JA_MISTAKES) {
    for (const hit of text.matchAll(m.re)) {
      issues.push({ wrong: hit[0], right: hit[0].replace(m.re, m.right), why: m.why });
      if (issues.length >= 8) break;
    }
  }

  const ends = sentences.map(s => s.replace(/[。！？!?」』）)]+$/, ''));
  const polite = ends.filter(s => /(です|ます|でした|ました|ません|ましょう|でしょう)$/.test(s)).length;
  const plain = ends.filter(s => /(だ|である|た|ない|る|う|だろう|のだ)$/.test(s) && !/(です|ます|でした|ました|ません)$/.test(s)).length;
  const wantsDearu = /である調|論じなさい/.test(prompt.task);
  const mixed = polite > 0 && plain > 0 && Math.min(polite, plain) / Math.max(polite, plain) > 0.2;
  if (mixed) issues.push({ wrong: `です/ます ${polite} · だ/である ${plain}`, right: wantsDearu ? 'である調-аар нэгтгэ' : 'です/ます-аар нэгтгэ', why: 'Бичвэрийн хэв маяг (です/ます ба だ/である) холилдсон.' });
  if (wantsDearu && polite > plain) issues.push({ wrong: 'です/ます', right: 'だ/である', why: 'Энэ даалгавар である調 шаардана.' });

  const kanji = (text.match(/[一-鿿]/g) ?? []).length;
  const ratio = chars ? kanji / chars : 0;
  const target = { N5: 0.1, N4: 0.18, N3: 0.25, N2: 0.3, N1: 0.33 }[prompt.level] ?? 0.2;
  if (ratio < target * 0.6) tips.push(`Ханз цөөн (${Math.round(ratio * 100)}%). Мэддэг үгээ ханзаар бичиж дасгал хий.`);

  const long = sentences.filter(s => s.length > 80);
  if (long.length) tips.push(`${long.length} өгүүлбэр 80-аас олон тэмдэгттэй — 、ба 。-ээр хуваа.`);
  const noComma = sentences.filter(s => s.length > 40 && !s.includes('、'));
  if (noComma.length) tips.push('Урт өгүүлбэрт 、 (тоон таслал) тавиагүй газар байна.');

  const connectors = ['そして', 'それから', 'でも', 'しかし', 'だから', 'それで', 'また', 'ところが', 'さらに', 'つまり', '一方', 'とはいえ', 'したがって', 'ため', 'ので', 'から'];
  const usedConn = connectors.filter(c => text.includes(c));
  if (usedConn.length < 2 && chars > 150) tips.push('Холбоос цөөн: そして、しかし、それで、一方で… зэргийг нэм.');
  const paragraphs = text.split(/\n\s*\n|\n/).filter(p => p.trim()).length;
  if (paragraphs < 2 && chars > 250) tips.push('Догол мөрөнд хуваагаагүй байна.');

  const lengthOk = chars >= prompt.min && chars <= prompt.max * 1.15;
  const task = clamp((chars / prompt.min) * 3 + (lengthOk ? 2 : 0));
  const structure = clamp(1.5 + Math.min(2, usedConn.length * 0.5) + (paragraphs >= 2 || chars < 250 ? 1.5 : 0));
  const vocab = clamp(2 + Math.min(3, (ratio / target) * 2.5));
  const grammar = clamp(5 - issues.filter(i => !i.why.includes('хэв маяг')).length * 0.7);
  const style = clamp(mixed ? 2 : wantsDearu && polite > plain ? 2 : 5);

  return {
    scores: [
      { label: '内容 Агуулга, урт', score: task, note: `${chars} тэмдэгт (зорилт ${prompt.min}–${prompt.max})` },
      { label: '構成 Бүтэц', score: structure, note: `холбоос: ${usedConn.slice(0, 4).join('、') || 'цөөн'}` },
      { label: '語彙・表記 Үг, ханз', score: vocab, note: `ханзны хувь ${Math.round(ratio * 100)}%` },
      { label: '文法 Дүрэм', score: grammar, note: `${issues.length} анхаарах зүйл` },
      { label: '文体 Хэв маяг', score: style, note: `です/ます ${polite} · だ/である ${plain}` },
    ],
    total: task + structure + vocab + grammar + style,
    max: 25,
    issues: issues.slice(0, 8),
    tips,
  };
}

/** Rule-based feedback in the same Markdown layout as the AI feedback. */
export function localWritingReport(lang: CurriculumLang, prompt: WritingPrompt, text: string): LocalReport {
  const r = lang === 'english' ? englishReport(prompt, text) : japaneseReport(prompt, text);
  const len = textLength(lang, text);
  const md = [
    '> AI-гүй автомат шалгалт: урт, бүтэц, давталт, түгээмэл алдаа, хэв маягийг шалгана. Утга, санааны чанарыг бүрэн үнэлж чадахгүй тул доорх чеклистээр өөрөө нягтлаарай.',
    '',
    '## Оноо',
    '| Шалгуур | Оноо | Тайлбар |',
    '| --- | --- | --- |',
    ...r.scores.map(s => `| ${s.label} | ${s.score}/5 | ${s.note} |`),
    `| **Нийт** | **${r.total}/${r.max}** | ${r.total / r.max >= 0.6 ? 'түвшний шаардлагад ойр' : 'дахин засаж бичээрэй'} |`,
    '',
    '## Гол алдаа',
    ...(r.issues.length ? r.issues.map(i => `- ~~${i.wrong}~~ → **${i.right}** — ${i.why}`) : ['- Автомат шалгалтаар түгээмэл алдаа олдсонгүй.']),
    '',
    '## Сайжруулах',
    ...(r.tips.length ? r.tips.map(t => `- ${t}`) : ['- Бүтэц, урт зохистой байна.']),
    '',
    '## Өөрийгөө шалгах',
    `- [ ] Даалгаврын бүх асуултад хариулсан уу? (${len} ${lang === 'english' ? 'үг' : 'тэмдэгт'})`,
    '- [ ] Оршил — гол хэсэг — дүгнэлт гэсэн дараалал тодорхой юу?',
    '- [ ] Санаа бүрт шалтгаан эсвэл жишээ өгсөн үү?',
    lang === 'english' ? '- [ ] Цаг (tense), ганц/олон тоо, a/an/the-г шалгасан уу?' : '- [ ] Бөөм (は/が/を/に/で) ба үйл үгийн хэлбэрийг шалгасан уу?',
    '- [ ] Чангаар уншихад байгалийн сонсогдож байна уу?',
  ].join('\n');
  return { ...r, markdown: md };
}
