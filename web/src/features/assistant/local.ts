/**
 * MyWord AI without an AI key: a rule-based assistant that runs in the
 * browser on the user's own data. It plans the day, reviews the week, makes
 * exercises from the built-in curriculum and explains topics by searching the
 * lessons, the user's notes and the tool catalog. Nothing leaves the device.
 * Pure (tested): callers pass the data in.
 */
import { CURRICULA, type CurriculumLang, type GrammarLessonData, type LessonLevel } from '@/features/language/curriculum';
import type { ContextData } from './context';

export interface LocalInput {
  today: string;
  data: ContextData;
  /** tool catalog for "how do I…" questions */
  tools?: { title: string; description: string; href: string }[];
}

export type Intent = 'plan' | 'review' | 'exercise' | 'explain' | 'help';

const has = (t: string, words: string[]) => words.some(w => t.includes(w));

export function detectIntent(text: string): Intent {
  const t = text.toLowerCase();
  if (has(t, ['дасгал', 'асуулт', 'тест', 'quiz', 'exercise', 'practice', 'шалгах'])) return 'exercise';
  if (has(t, ['тойм', '7 хоног', 'долоо хоног', 'review', 'week', 'долоо хоногийн'])) return 'review';
  if (has(t, ['төлөвлөгөө', 'төлөвлө', 'өнөөдөр юу', 'plan', 'юу хийх', 'юунаас эхлэх', 'today'])) return 'plan';
  if (has(t, ['тайлбарла', 'юу вэ', 'гэж юу', 'гэдэг нь', 'explain', 'what is', 'how to', 'яаж', 'хэрхэн', 'ялгаа'])) return 'explain';
  return text.trim().length > 2 ? 'explain' : 'help';
}

/* ── Plan ───────────────────────────────────────────── */

function plan({ today, data }: LocalInput): string {
  const tasks = data.tasks ?? [];
  const overdue = tasks.filter(t => t.due && t.due < today);
  const dueToday = tasks.filter(t => t.due === today);
  const important = tasks.filter(t => t.priority === 'high' && !overdue.includes(t) && !dueToday.includes(t));
  const goalsSoon = (data.goals ?? []).filter(g => g.deadline && g.deadline >= today).sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 2);
  const habits = data.habits?.missing ?? [];
  const lines = ['## Өнөөдрийн төлөвлөгөө', ''];
  const first = [...overdue, ...dueToday, ...important].slice(0, 3);
  lines.push('**1. Эхлээд (хамгийн чухал 3):**');
  lines.push(...(first.length ? first.map(t => `- [ ] ${t.task}${t.due ? ` _(хугацаа ${t.due}${t.due < today ? ' — хоцорсон' : ''})_` : ''}`) : ['- [ ] Чухал даалгавар алга — зорилгынхоо дараагийн алхмыг сонго.']));
  lines.push('', '**2. Төвлөрөх цаг:** 2 × 25 минутын Pomodoro — дээрх эхний даалгавар дээр.');
  if (goalsSoon.length) lines.push('', '**3. Зорилго:**', ...goalsSoon.map(g => `- ${g.title} — ${Math.round(g.progress * 100)}%, хугацаа ${g.deadline}`));
  if (data.learning?.length) lines.push('', '**4. Суралцах:**', ...data.learning.map(l => `- ${l.label}: ${l.line}`));
  if (habits.length) lines.push('', `**5. Зуршил:** ${habits.slice(0, 5).join(', ')}`);
  const rest = tasks.length - first.length;
  if (rest > 0) lines.push('', `_Бусад ${rest} даалгавар маргааш эсвэл цаг гарвал._`);
  return lines.join('\n');
}

/* ── Weekly review ──────────────────────────────────── */

function review({ data }: LocalInput): string {
  const act = [...(data.activity ?? [])].sort((a, b) => b.count - a.count);
  const total = act.reduce((s, a) => s + a.count, 0);
  const lines = ['## 7 хоногийн тойм', ''];
  if (!total) lines.push('Энэ 7 хоногт бүртгэгдсэн үйл ажиллагаа бага байна. Өдөрт ганц жижиг алхмаас эхэл.');
  else {
    lines.push(`Нийт **${total}** үйлдэл. Хамгийн их: ${act.slice(0, 3).map(a => `${a.area} (${a.count})`).join(', ')}.`);
    const weak = act.filter(a => a.count <= 1).map(a => a.area);
    if (weak.length) lines.push(`Бага анхаарсан: ${weak.join(', ')}.`);
  }
  if (data.habits?.consistency != null) lines.push(`Зуршлын тогтвортой байдал: **${Math.round(data.habits.consistency * 100)}%**.`);
  const goals = data.goals ?? [];
  if (goals.length) lines.push('', '**Зорилгууд:**', ...goals.slice(0, 5).map(g => `- ${g.title}: ${Math.round(g.progress * 100)}%`));
  lines.push('', '## Дараагийн 7 хоногт');
  const tips: string[] = [];
  if ((data.tasks ?? []).length > 10) tips.push(`Нээлттэй ${data.tasks!.length} даалгавар байна — 3-ыг нь сонгоод бусдыг хойшлуул.`);
  if (data.habits && data.habits.consistency != null && data.habits.consistency < 0.6) tips.push('Зуршлаа 1–2 болгож цөөлөөд, өдөр бүр тогтмол хий.');
  const lowGoal = goals.filter(g => g.progress < 0.3)[0];
  if (lowGoal) tips.push(`«${lowGoal.title}» зорилгын дараагийн алхмыг календарьт тогтмол цаг болгон тавь.`);
  tips.push('7 хоногийн сүүлийн өдөр 10 минут энэ тоймыг дахин хараарай.');
  lines.push(...tips.map(t => `- ${t}`));
  return lines.join('\n');
}

/* ── Exercises from the curriculum ──────────────────── */

const LEVEL_WORDS: Record<CurriculumLang, [RegExp, LessonLevel][]> = {
  english: [[/\b(a1|a2|анхан|beginner)\b/i, 'beginner'], [/\b(b1|b2|дунд|intermediate)\b/i, 'intermediate'], [/\b(c1|c2|ахисан|advanced)\b/i, 'advanced']],
  japanese: [[/n5|анхан/i, 'beginner'], [/n4/i, 'intermediate'], [/n3/i, 'upper'], [/n2|n1|ахисан/i, 'advanced']],
};

export function detectLang(text: string): CurriculumLang {
  return /япон|japan|日本|[぀-ヿ]|\bn[1-5]\b/i.test(text) ? 'japanese' : 'english';
}

function scoreLesson(l: GrammarLessonData, terms: string[]) {
  const hay = `${l.title} ${l.titleMn} ${l.summary} ${l.category}`.toLowerCase();
  return terms.reduce((s, t) => s + (hay.includes(t) ? (l.title.toLowerCase().includes(t) ? 3 : 1) : 0), 0);
}

const terms = (text: string) =>
  [...new Set(text.toLowerCase().replace(/[?!.,"«»()]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !['гэж', 'юу', 'вэ', 'тайлбарла', 'тайлбарлаач', 'дасгал', 'гаргаач', 'асуулт', 'explain', 'what', 'the', 'англи', 'япон', 'хэлний', 'хэл'].includes(w)))];

function exercise(text: string, rand: () => number): string {
  const lang = detectLang(text);
  const level = LEVEL_WORDS[lang].find(([re]) => re.test(text))?.[1];
  const t = terms(text);
  const lessons = CURRICULA[lang].lessons.filter(l => !level || l.level === level);
  const ranked = lessons.map(l => ({ l, s: scoreLesson(l, t) })).sort((a, b) => b.s - a.s);
  const pool = (ranked[0]?.s ? ranked.filter(x => x.s === ranked[0].s).map(x => x.l) : lessons).flatMap(l => l.quiz.map(q => ({ q, l })));
  const picked = [...pool].sort(() => rand() - 0.5).slice(0, 5);
  if (!picked.length) return 'Тохирох дасгал олдсонгүй. Жишээ: «Англи хэлний B1 дасгал», «N4 дүрмийн тест».';
  const out = [`## ${lang === 'english' ? 'Англи' : 'Япон'} хэлний дасгал${level ? ` (${level})` : ''}`, ''];
  picked.forEach(({ q }, i) => {
    out.push(`**${i + 1}. ${q.q}**`, ...q.options.map((o, j) => `   ${String.fromCharCode(97 + j)}) ${o}`), '');
  });
  out.push('---', '', '## Хариулт (эхлээд өөрөө бодоорой)', '');
  picked.forEach(({ q, l }, i) => out.push(`${i + 1}. **${String.fromCharCode(97 + q.answer)}) ${q.options[q.answer]}** — ${q.why} _(${l.title})_`));
  return out.join('\n');
}

/* ── Explain: search lessons, notes and tools ───────── */

function explain(text: string, input: LocalInput): string {
  const t = terms(text);
  const hits: { score: number; md: string }[] = [];
  for (const lang of ['english', 'japanese'] as CurriculumLang[]) {
    for (const l of CURRICULA[lang].lessons) {
      const s = scoreLesson(l, t);
      if (!s) continue;
      const p = l.patterns?.[0];
      hits.push({
        score: s,
        md: [
          `### ${l.title} — ${l.titleMn}`,
          l.summary,
          '',
          ...l.explain.slice(0, 2),
          p ? `\n\`${p.formula}\` — _${p.example}_` : '',
          l.examples[0] ? `\n> ${l.examples[0].t} — ${l.examples[0].mn}` : '',
          `\n[Бүтэн хичээл →](/tools/${lang}/grammar/lesson/${l.id})`,
        ].join('\n'),
      });
    }
  }
  for (const tool of input.tools ?? []) {
    const hay = `${tool.title} ${tool.description}`.toLowerCase();
    const s = t.filter(x => hay.includes(x)).length;
    if (s) hits.push({ score: s * 0.8, md: `### ${tool.title}\n${tool.description}\n\n[Нээх →](${tool.href})` });
  }
  const notes = (input.data.notes ?? []).filter(n => t.some(x => `${n.title} ${n.tags.join(' ')}`.toLowerCase().includes(x)));
  hits.sort((a, b) => b.score - a.score);
  if (!hits.length && !notes.length) return help(true);
  const out = hits.slice(0, 2).map(h => h.md);
  if (notes.length) out.push(`**Таны тэмдэглэлээс:** ${notes.slice(0, 5).map(n => `«${n.title}»`).join(', ')}`);
  return out.join('\n\n---\n\n');
}

function help(notFound = false): string {
  return [
    notFound ? 'Энэ сэдвээр сайтын хичээл, тэмдэглэлээс юм олдсонгүй.' : '',
    'AI тохируулагдаагүй үед би таны төхөөрөмж дээр ажилладаг. Дараахыг хийж чадна:',
    '- **«Өнөөдрийн төлөвлөгөө»** — даалгавар, зорилго, зуршлаас өдрийн төлөвлөгөө',
    '- **«7 хоногийн тойм»** — үйл ажиллагаа, зуршил, зорилгын дүгнэлт',
    '- **«Англи хэлний B1 дасгал»**, **«N4 дүрмийн тест»** — хичээлээс асуулт',
    '- **«Present perfect гэж юу вэ?»**, **«～ようにする тайлбарла»** — хичээл, тэмдэглэлээс хайж тайлбарлана',
  ]
    .filter(Boolean)
    .join('\n');
}

export function localReply(text: string, input: LocalInput, rand: () => number = Math.random): { intent: Intent; markdown: string } {
  const intent = detectIntent(text);
  const markdown =
    intent === 'plan' ? plan(input) : intent === 'review' ? review(input) : intent === 'exercise' ? exercise(text, rand) : intent === 'explain' ? explain(text, input) : help();
  return { intent, markdown };
}
