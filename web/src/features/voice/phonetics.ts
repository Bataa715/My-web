/**
 * Text → sounds for the singing synth.
 *
 * A syllable ("bells", "жил", "лээ") becomes onset consonants, a vowel nucleus
 * (one vowel or a diphthong) and coda consonants. Mongolian Cyrillic is close
 * to phonetic; English uses a handful of spelling rules — rough, but enough
 * for a synth to "sing" recognisably.
 */

export type VowelId = 'a' | 'e' | 'i' | 'o' | 'u' | 'ø' | 'y' | 'ɨ' | 'ə';

/** Formants (Hz) for an adult male voice; other voices scale these. */
export const VOWELS: Record<VowelId, { f: [number, number, number]; round: number; open: number }> = {
  a: { f: [730, 1090, 2440], round: 0.1, open: 1 },
  e: { f: [530, 1840, 2480], round: 0, open: 0.6 },
  i: { f: [280, 2250, 2900], round: 0, open: 0.2 },
  o: { f: [570, 840, 2410], round: 0.85, open: 0.65 },
  u: { f: [310, 870, 2250], round: 1, open: 0.25 },
  ø: { f: [450, 1500, 2350], round: 0.75, open: 0.45 },
  y: { f: [300, 1700, 2200], round: 0.9, open: 0.2 },
  ɨ: { f: [320, 1450, 2400], round: 0.1, open: 0.25 },
  ə: { f: [500, 1500, 2500], round: 0.2, open: 0.5 },
};

export type ConsKind = 'stop' | 'fric' | 'affr' | 'nasal' | 'liquid' | 'trill' | 'glide' | 'aspir';

export interface Consonant {
  id: string;
  kind: ConsKind;
  voiced: boolean;
  /** noise band centre (Hz) for bursts / friction */
  noise?: number;
  /** noise band Q (higher = narrower) */
  q?: number;
  /** relative loudness of the noise */
  level?: number;
  /** formants for sonorants (nasals, liquids) or the glide's vowel */
  f?: [number, number, number];
}

const C = (id: string, kind: ConsKind, voiced: boolean, extra: Partial<Consonant> = {}): Consonant => ({ id, kind, voiced, ...extra });

export const CONSONANTS: Record<string, Consonant> = {
  p: C('p', 'stop', false, { noise: 900, q: 1, level: 0.5 }),
  b: C('b', 'stop', true, { noise: 800, q: 1, level: 0.25 }),
  t: C('t', 'stop', false, { noise: 4200, q: 1.2, level: 0.55 }),
  d: C('d', 'stop', true, { noise: 3500, q: 1.2, level: 0.25 }),
  k: C('k', 'stop', false, { noise: 2200, q: 1.5, level: 0.55 }),
  g: C('g', 'stop', true, { noise: 2000, q: 1.5, level: 0.25 }),
  s: C('s', 'fric', false, { noise: 6500, q: 2.2, level: 0.55 }),
  z: C('z', 'fric', true, { noise: 6000, q: 2.2, level: 0.3 }),
  sh: C('sh', 'fric', false, { noise: 3000, q: 1.8, level: 0.55 }),
  zh: C('zh', 'fric', true, { noise: 2800, q: 1.8, level: 0.3 }),
  f: C('f', 'fric', false, { noise: 2500, q: 0.4, level: 0.22 }),
  v: C('v', 'fric', true, { noise: 2500, q: 0.4, level: 0.12 }),
  th: C('th', 'fric', false, { noise: 4500, q: 0.5, level: 0.18 }),
  x: C('x', 'fric', false, { noise: 1400, q: 1.2, level: 0.4 }),
  h: C('h', 'aspir', false, { level: 0.35 }),
  ts: C('ts', 'affr', false, { noise: 6000, q: 2, level: 0.55 }),
  ch: C('ch', 'affr', false, { noise: 3200, q: 1.8, level: 0.55 }),
  j: C('j', 'affr', true, { noise: 3000, q: 1.8, level: 0.3 }),
  m: C('m', 'nasal', true, { f: [250, 1100, 2300] }),
  n: C('n', 'nasal', true, { f: [250, 1600, 2500] }),
  ng: C('ng', 'nasal', true, { f: [250, 2000, 2600] }),
  l: C('l', 'liquid', true, { f: [360, 1300, 2900] }),
  r: C('r', 'trill', true, { f: [450, 1250, 1650] }),
  w: C('w', 'glide', true, { f: [300, 700, 2200] }),
  y: C('y', 'glide', true, { f: [280, 2250, 2900] }),
};

export interface Syllable {
  text: string;
  onset: Consonant[];
  /** one vowel, or two for a diphthong (glides from the first to the second) */
  vowels: VowelId[];
  coda: Consonant[];
}

// ---------------------------------------------------------------- Mongolian / Russian Cyrillic

const CYR_VOWEL: Record<string, VowelId> = { а: 'a', э: 'e', и: 'i', о: 'o', у: 'u', ө: 'ø', ү: 'y', ы: 'ɨ' };
/** Iotated vowels: a y-glide + vowel. Mongolian е is [je]/[jø]; treat as [je]. */
const CYR_IOTATED: Record<string, VowelId> = { я: 'a', е: 'e', ё: 'o', ю: 'u' };
const CYR_CONS: Record<string, string> = {
  б: 'b', в: 'w', г: 'g', д: 'd', ж: 'j', з: 'z', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', ң: 'ng',
  п: 'p', р: 'r', с: 's', т: 't', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh',
};

function cyrillic(word: string): Syllable {
  const onset: Consonant[] = [];
  const vowels: VowelId[] = [];
  const coda: Consonant[] = [];
  const chars = [...word];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === 'ь' || c === 'ъ') continue;
    const v = CYR_VOWEL[c];
    const io = CYR_IOTATED[c];
    if (v || io) {
      if (io) (vowels.length ? coda : onset).push(CONSONANTS.y);
      const id = (v ?? io)!;
      // long vowels (аа, ээ) and repeats stay one vowel
      if (vowels[vowels.length - 1] !== id && vowels.length < 2) vowels.push(id);
      continue;
    }
    // "ий" at the end is a long i, "ай/ой/эй/үй" a diphthong to i
    if (c === 'й' && vowels.length) {
      if (vowels[vowels.length - 1] !== 'i' && vowels.length < 2) vowels.push('i');
      continue;
    }
    const k = CYR_CONS[c];
    if (!k) continue;
    (vowels.length ? coda : onset).push(CONSONANTS[k]);
  }
  return { text: word, onset, vowels: vowels.length ? vowels : ['ə'], coda };
}

// ---------------------------------------------------------------- English (Latin)

const DIGRAPHS: [string, string][] = [
  ['tch', 'ch'], ['sch', 'sh'], ['sh', 'sh'], ['ch', 'ch'], ['th', 'th'], ['ph', 'f'], ['ng', 'ng'],
  ['ck', 'k'], ['qu', 'k'], ['wh', 'w'], ['gh', ''], ['kn', 'n'], ['wr', 'r'],
];
const LATIN_CONS: Record<string, string> = {
  b: 'b', c: 'k', d: 'd', f: 'f', g: 'g', h: 'h', j: 'j', k: 'k', l: 'l', m: 'm', n: 'n', p: 'p',
  q: 'k', r: 'r', s: 's', t: 't', v: 'v', w: 'w', x: 'k', z: 'z', y: 'y',
};

/** Spelling of the vowel part → vowel(s). Ordered longest first. */
const VOWEL_SPELLINGS: [string, VowelId[]][] = [
  ['igh', ['a', 'i']], ['eigh', ['e', 'i']], ['augh', ['o']], ['ough', ['o']],
  ['ee', ['i']], ['ea', ['i']], ['ie', ['a', 'i']], ['ei', ['e', 'i']], ['ey', ['e', 'i']],
  ['ai', ['e', 'i']], ['ay', ['e', 'i']], ['oy', ['o', 'i']], ['oi', ['o', 'i']],
  ['oo', ['u']], ['ou', ['a', 'u']], ['ow', ['o', 'u']], ['oa', ['o', 'u']], ['ue', ['u']], ['ew', ['u']],
  ['au', ['o']], ['aw', ['o']],
  ['a', ['a']], ['e', ['e']], ['i', ['i']], ['o', ['o']], ['u', ['ə']], ['y', ['i']],
];

/**
 * Common sung words whose spelling misleads the rules, written as
 * "onset | vowels | coda" in this file's sound ids.
 */
const EXCEPTIONS: Record<string, string> = {
  the: 'th|ə|', a: '|ə|', to: 't|u|', you: 'y|u|', your: 'y|o|', we: 'w|i|', he: 'h|i|', she: 'sh|i|',
  me: 'm|i|', be: 'b|i|', all: '|o|l', ball: 'b|o|l', what: 'w|o|t', was: 'w|o|z', of: '|o|v', one: 'w|a|n',
  o: '|o u|', oh: '|o u|', new: 'n y|u|', year: 'y|i|', dear: 'd|i|', mind: 'm|a i|n d', kind: 'k|a i|n d',
  night: 'n|a i|t', christ: 'k r|i|s', sing: 's|i|ng', bring: 'b r|i|ng', syne: 's|a i|n', auld: '|o|l d',
  "o'er": '|o|', cup: 'k|a|p', fun: 'f|a|n', fa: 'f|a|', la: 'l|a|', ho: 'h|o u|', my: 'm|a i|', i: '|a i|',
  by: 'b|a i|', mer: 'm|e|', ry: 'r|i|', snow: 's n|o u|', go: 'g|o u|', way: 'w|e i|', sleigh: 's l|e i|',
  bright: 'b r|a i|t', ride: 'r|a i|d', tide: 't|a i|d', yule: 'y|u|l', hap: 'h|a|p', py: 'p|i|',
  birth: 'b|ə|th', day: 'd|e i|', jin: 'j|i|n', gle: 'g|ə|l', bells: 'b|e|l z', jol: 'j|o|l', ly: 'l|i|',
};

function fromException(raw: string, spec: string): Syllable {
  const [on, vo, co] = spec.split('|');
  const ids = (x: string) => x.split(' ').filter(Boolean);
  return {
    text: raw,
    onset: ids(on).map(c => CONSONANTS[c]),
    vowels: ids(vo) as VowelId[],
    coda: ids(co).map(c => CONSONANTS[c]),
  };
}

function latin(raw: string): Syllable {
  let w = raw.toLowerCase().replace(/[^a-z']/g, '');
  if (EXCEPTIONS[w]) return fromException(raw, EXCEPTIONS[w]);
  w = w.replace(/'/g, '');
  // magic e: ride, sleigh-ing excluded; C + e at the end lengthens the vowel
  let magic: VowelId[] | null = null;
  const m = w.match(/^([^aeiou]*)([aeiou])([^aeiouy]{1,2})e$/);
  if (m && w.length > 2) {
    magic = m[2] === 'a' ? ['e', 'i'] : m[2] === 'i' ? ['a', 'i'] : m[2] === 'o' ? ['o', 'u'] : m[2] === 'u' ? ['u'] : ['i'];
    w = m[1] + m[2] + m[3];
  }
  const onset: Consonant[] = [];
  const coda: Consonant[] = [];
  let vowels: VowelId[] = [];
  let i = 0;
  while (i < w.length) {
    if (!vowels.length) {
      // a y before a vowel is a glide consonant (you, year), not a vowel
      const sp = VOWEL_SPELLINGS.find(([s]) => w.startsWith(s, i) && !(s === 'y' && /[aeiou]/.test(w[i + 1] ?? '')));
      if (sp) {
        vowels = magic ?? sp[1];
        i += sp[0].length;
        continue;
      }
    } else if ('aeiou'.includes(w[i]) || (w[i] === 'y' && i === w.length - 1)) {
      i++; // extra vowel letters inside the same syllable
      continue;
    }
    let cons: string | null = null;
    for (const [sp, k] of DIGRAPHS) {
      if (w.startsWith(sp, i)) {
        cons = k;
        i += sp.length;
        break;
      }
    }
    if (cons === null) {
      const ch = w[i];
      i += 1;
      if ('aeiou'.includes(ch)) continue; // a second vowel spelling inside the syllable
      cons = LATIN_CONS[ch] ?? null;
      if (ch === 'c' && 'eiy'.includes(w[i] ?? '')) cons = 's';
      if (ch === 'x') {
        (vowels.length ? coda : onset).push(CONSONANTS.k);
        cons = 's';
      }
    }
    if (!cons) continue;
    if (vowels.length && cons === 'r') continue; // non-rhotic singing: no coda r
    const target = vowels.length ? coda : onset;
    if (target[target.length - 1]?.id !== cons) target.push(CONSONANTS[cons]);
  }
  return { text: raw, onset, vowels: vowels.length ? vowels : ['ə'], coda };
}

const IS_CYRILLIC = /[Ѐ-ӿ]/;

/** One sung syllable → sounds. */
export function parseSyllable(text: string): Syllable {
  const t = text.trim().toLowerCase().replace(/[.,!?;:«»"“”()]/g, '');
  if (!t) return { text, onset: [], vowels: ['ə'], coda: [] };
  return IS_CYRILLIC.test(t) ? { ...cyrillic(t), text } : latin(t);
}

// ---------------------------------------------------------------- syllabification (for free text)

const CYR_V = 'аэиоуөүыяеёю';
const LAT_V = 'aeiouy';

/**
 * Splits a word into sung syllables: one vowel group per syllable, a single
 * consonant between vowels starts the next syllable (ba-yar), two split
 * (жар-гал). Good enough for lyrics typed by the user.
 */
export function syllabify(word: string): string[] {
  const w = word.replace(/[^\p{L}'-]/gu, '');
  if (!w) return [];
  const lower = w.toLowerCase();
  const isV = (c: string) => (IS_CYRILLIC.test(c) ? CYR_V : LAT_V).includes(c);
  const groups: { start: number; end: number }[] = [];
  for (let i = 0; i < lower.length; ) {
    if (isV(lower[i]) && !(lower[i] === 'y' && i === 0)) {
      const s = i;
      i++;
      // я/е/ё/ю after a vowel start a new syllable (ба-яр)
      while (i < lower.length && isV(lower[i]) && !'яеёю'.includes(lower[i])) i++;
      groups.push({ start: s, end: i });
    } else i++;
  }
  // English silent final e
  if (!IS_CYRILLIC.test(lower) && groups.length > 1) {
    const g = groups[groups.length - 1];
    if (g.start === lower.length - 1 && lower.endsWith('e') && !lower.endsWith('le')) groups.pop();
  }
  if (groups.length <= 1) return [w];
  const cuts: number[] = [];
  for (let k = 0; k < groups.length - 1; k++) {
    const gap = groups[k + 1].start - groups[k].end;
    cuts.push(gap <= 1 ? groups[k].end : groups[k].end + Math.floor(gap / 2));
  }
  const out: string[] = [];
  let prev = 0;
  for (const c of cuts) {
    out.push(w.slice(prev, c));
    prev = c;
  }
  out.push(w.slice(prev));
  return out.filter(Boolean);
}

/** Free text → syllables, keeping punctuation-free words in order. */
export function textToSyllables(text: string): string[] {
  return text
    .split(/[\s\n]+/)
    .flatMap(word => word.split('-'))
    .flatMap(syllabify);
}
