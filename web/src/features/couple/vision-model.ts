/** Data model and pure helpers for the couple vision board. */

export type Side = 'a' | 'b';

export interface Actions {
  daily: string;
  weekly: string;
  monthly: string;
}

export interface BoardImage {
  id: string;
  area: string;
  caption: string;
}

/** Everything one person writes. Only that person saves this field. */
export interface PersonPart {
  feel: string[];
  day: string;
  keep: string;
  drop: string;
  areas: string[];
  words: Record<string, string>;
  actions: Record<string, Actions>;
  images: BoardImage[];
  /** ISO date → area ids whose daily action was done that day */
  checks: Record<string, string[]>;
}

/** What the two write together. */
export interface SharedPart {
  us: string;
  areas: string[];
  words: Record<string, string>;
  actions: Record<string, Actions>;
  places: string[];
}

export interface BoardMeta {
  year: number;
  title: string;
  names: { a: string; b: string };
}

export const SHARED = 'us';

export const FEELINGS = [
  'Тайван',
  'Итгэлтэй',
  'Эрх чөлөөтэй',
  'Эрч хүчтэй',
  'Аз жаргалтай',
  'Хайраар дүүрэн',
  'Тогтвортой',
  'Бүтээлч',
  'Зоригтой',
  'Талархалтай',
  'Эрүүл',
  'Сониуч',
] as const;

export interface Area {
  id: string;
  label: string;
  emoji: string;
  /** a vague → concrete example, shown as a hint in step 4 */
  example: [string, string];
  /** example actions for step 6 */
  hint: Actions;
}

export const AREAS: Area[] = [
  {
    id: 'health',
    label: 'Эрүүл мэнд, энерги',
    emoji: '🏃',
    example: ['Эрүүл', '7 цаг унтаж, 7 хоногт 3 удаа дасгал хийдэг'],
    hint: { daily: '10 000 алхам', weekly: '3 удаа заал', monthly: '1 шинэ эрүүл хоол сурах' },
  },
  {
    id: 'work',
    label: 'Ажил, орлого',
    emoji: '💼',
    example: ['Амжилт', 'Дуртай ажлаасаа тогтмол орлоготой'],
    hint: { daily: '1 цаг гүнзгий ажил', weekly: '1 төсөл ахиулах', monthly: 'Портфолиогоо шинэчлэх' },
  },
  {
    id: 'money',
    label: 'Санхүү',
    emoji: '💰',
    example: ['Их мөнгө', 'Орлогын 20%-ийг сар бүр хадгаламжид'],
    hint: { daily: 'Зардлаа бичих', weekly: 'Төсвөө харах', monthly: 'Хадгаламжид шилжүүлэх' },
  },
  {
    id: 'travel',
    label: 'Аялал, хэв маяг',
    emoji: '✈️',
    example: ['Их аялах', 'Зундаа хоёулаа Хөвсгөл, өвөл нэг гадаад хот'],
    hint: { daily: 'Аяллын санд 5 000₮', weekly: 'Нэг шинэ газар судлах', monthly: 'Хотоос гарах 1 өдөр' },
  },
  {
    id: 'love',
    label: 'Харилцаа',
    emoji: '💞',
    example: ['Сайн харилцаа', '7 хоног бүр утасгүй болзоо, өдөр бүр нэг талархал'],
    hint: { daily: 'Нэг талархал хэлэх', weekly: 'Утасгүй болзоо', monthly: 'Шинэ зүйл хамт турших' },
  },
  {
    id: 'peace',
    label: 'Дотоод тайван байдал',
    emoji: '🌿',
    example: ['Тайван', 'Удаан өглөө, тод хил хязгаар, оройн 10 цагаас хойш утасгүй'],
    hint: { daily: '10 мин бясалгал / тэмдэглэл', weekly: 'Нэг өдөр сошиалгүй', monthly: 'Ганцаараа өнгөрөөх өдөр' },
  },
  {
    id: 'learn',
    label: 'Суралцах',
    emoji: '📚',
    example: ['Ухаантай болох', 'Сард 2 ном уншиж, англи хэлээ B2 болгох'],
    hint: { daily: '20 хуудас унших', weekly: '1 хичээл дуусгах', monthly: '1 ном дуусгах' },
  },
  {
    id: 'family',
    label: 'Гэр бүл, найз нөхөд',
    emoji: '🏡',
    example: ['Ойр байх', 'Ням гаригт аав ээжтэйгээ хамт хооллох'],
    hint: { daily: 'Нэг хүнд мессеж бичих', weekly: 'Гэр бүлтэйгээ хооллох', monthly: 'Найзуудтайгаа уулзах' },
  },
  {
    id: 'create',
    label: 'Бүтээлч байдал',
    emoji: '🎨',
    example: ['Бүтээлч', 'Сар бүр нэг зураг, нэг бичлэг нийтлэх'],
    hint: { daily: '15 мин зурах / бичих', weekly: 'Нэг бүтээл дуусгах', monthly: 'Нийтлэх / үзүүлэх' },
  },
  {
    id: 'home',
    label: 'Гэр орон',
    emoji: '🪴',
    example: ['Гоё гэр', 'Цэвэр, гэрэлтэй өрөө, ширээн дээр цэцэг'],
    hint: { daily: '10 мин эмх цэгц', weekly: 'Их цэвэрлэгээ', monthly: 'Нэг булан шинэчлэх' },
  },
];

export const AREA_BY_ID = new Map(AREAS.map(a => [a.id, a]));

export const PLACES = [
  'Утасны wallpaper',
  'Laptop / tablet background',
  'Орны дэргэд хэвлэж наах',
  'Ажлын ширээний ойролцоо',
  'Хөргөгчин дээр',
  'Сар бүрийн эхэнд хамт харах',
];

export const STEPS = [
  { n: 1, title: 'Тодорхой байдлаас эхлэх', short: 'Мэдрэмж' },
  { n: 2, title: '3–5 гол чиглэл', short: 'Чиглэл' },
  { n: 3, title: 'Ирээдүйтэй нийцэх зураг', short: 'Зураг' },
  { n: 4, title: 'Бүдэг биш, тод үг', short: 'Тод үг' },
  { n: 5, title: 'Үргэлж харагдах газар', short: 'Харагдах' },
  { n: 6, title: 'Үйлдэлтэй холбох', short: 'Үйлдэл' },
] as const;

export const emptyPerson = (): PersonPart => ({
  feel: [],
  day: '',
  keep: '',
  drop: '',
  areas: [],
  words: {},
  actions: {},
  images: [],
  checks: {},
});

export const emptyShared = (): SharedPart => ({ us: '', areas: [], words: {}, actions: {}, places: [] });

/** Fills missing keys so older / partial documents are always safe to render. */
export function normalizePerson(v: unknown): PersonPart {
  const p = (v && typeof v === 'object' ? v : {}) as Partial<PersonPart>;
  const e = emptyPerson();
  return {
    feel: Array.isArray(p.feel) ? p.feel.filter(x => typeof x === 'string').slice(0, 3) : e.feel,
    day: typeof p.day === 'string' ? p.day : '',
    keep: typeof p.keep === 'string' ? p.keep : '',
    drop: typeof p.drop === 'string' ? p.drop : '',
    areas: Array.isArray(p.areas) ? p.areas.filter(a => AREA_BY_ID.has(a)).slice(0, 5) : e.areas,
    words: p.words && typeof p.words === 'object' ? p.words : {},
    actions: p.actions && typeof p.actions === 'object' ? p.actions : {},
    images: Array.isArray(p.images) ? p.images.filter(i => i && typeof i.id === 'string') : [],
    checks: p.checks && typeof p.checks === 'object' ? p.checks : {},
  };
}

export function normalizeShared(v: unknown): SharedPart {
  const s = (v && typeof v === 'object' ? v : {}) as Partial<SharedPart>;
  return {
    us: typeof s.us === 'string' ? s.us : '',
    areas: Array.isArray(s.areas) ? s.areas.filter(a => AREA_BY_ID.has(a)).slice(0, 3) : [],
    words: s.words && typeof s.words === 'object' ? s.words : {},
    actions: s.actions && typeof s.actions === 'object' ? s.actions : {},
    places: Array.isArray(s.places) ? s.places.filter(x => typeof x === 'string') : [],
  };
}

export function normalizeMeta(v: unknown): BoardMeta {
  const m = (v && typeof v === 'object' ? v : {}) as Partial<BoardMeta>;
  return {
    year: typeof m.year === 'number' ? m.year : 2026,
    title: typeof m.title === 'string' && m.title ? m.title : 'Бидний 2026',
    names: {
      a: (m.names && typeof m.names.a === 'string' && m.names.a) || 'Би',
      b: (m.names && typeof m.names.b === 'string' && m.names.b) || 'Чи',
    },
  };
}

/** Adds or removes an item, keeping at most `max` (the oldest choice drops out). */
export function toggleLimited(list: string[], item: string, max: number): string[] {
  if (list.includes(item)) return list.filter(x => x !== item);
  const next = [...list, item];
  return next.length > max ? next.slice(next.length - max) : next;
}

/** Areas both partners chose — good candidates for shared goals. */
export const overlap = (a: string[], b: string[]) => a.filter(x => b.includes(x));

/** Fuzzy words (and fillers) that alone never describe a concrete picture. */
const VAGUE_WORDS = new Set([
  'амжилт',
  'амжилттай',
  'аз',
  'жаргал',
  'жаргалтай',
  'тайван',
  'сайн',
  'сайхан',
  'эрүүл',
  'баян',
  'мөнгө',
  'мөнгөтэй',
  'гоё',
  'хөгжих',
  'хөгжсөн',
  'эрх',
  'чөлөө',
  'чөлөөтэй',
  'хайр',
  'аялах',
  'амьдрал',
  'амьдрах',
  'их',
  'илүү',
  'маш',
  'болох',
  'байх',
  'бас',
  'ба',
]);

/**
 * A statement is vague when it is short and built only from fuzzy words
 * ("Амжилт", "Илүү сайн болох") with no number, time or concrete detail.
 */
export function isVague(text: string): boolean {
  const words = text
    .toLowerCase()
    .replace(/[.!,?«»"“”]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length || words.length > 4) return false;
  if (words.some(w => /\d/.test(w))) return false;
  return words.every(w => VAGUE_WORDS.has(w));
}

/** How far a person (plus the shared part) has come through the 6 steps, 0–6. */
export function stepsDone(p: PersonPart): boolean[] {
  return [
    p.feel.length > 0 && p.day.trim().length > 0,
    p.areas.length >= 3,
    p.images.length > 0,
    p.areas.length > 0 && p.areas.every(a => (p.words[a] ?? '').trim() && !isVague(p.words[a])),
    false, // step 5 is about placement, tracked through shared.places
    p.areas.length > 0 && p.areas.every(a => (p.actions[a]?.daily ?? '').trim()),
  ];
}

/** ISO dates (local) of the 7 days of the week containing `d`, Monday first. */
export function weekDates(d = new Date()): string[] {
  const day = (d.getDay() + 6) % 7; // Monday = 0
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return isoDate(x);
  });
}

export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Share of daily actions done this week (0–1). */
export function weekScore(p: PersonPart, dates: string[]): number {
  const daily = p.areas.filter(a => (p.actions[a]?.daily ?? '').trim());
  if (!daily.length) return 0;
  let done = 0;
  for (const d of dates) done += (p.checks[d] ?? []).filter(a => daily.includes(a)).length;
  return done / (daily.length * dates.length);
}

/** Drops check marks older than ~10 weeks so the document stays small. */
export function pruneChecks(checks: Record<string, string[]>, today = new Date()): Record<string, string[]> {
  const cutoff = isoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 70));
  return Object.fromEntries(Object.entries(checks).filter(([d, v]) => d >= cutoff && v.length));
}
