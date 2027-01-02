import type { MLWord } from '../mylingo-words';
import { WORDS } from '../mylingo-words';
import a1 from './a1';
import a2 from './a2';
import b1 from './b1';
import b2 from './b2';
import c1 from './c1';

/** Size of the whole English list (core MyLingo words + these). */
export const ENGLISH_WORD_TARGET = 2000;

const SOURCES: [MLWord['level'], string][] = [
  ['A1', a1],
  ['A2', a2],
  ['B1', b1],
  ['B2', b2],
  ['C1', c1],
];

/** Per-level caps so the list stays balanced and lands on the target. */
const CAPS: Partial<Record<MLWord['level'], number>> = { A2: 450, B1: 450 };

/** Parse "word|mn|example" lines; skip words already in the core list or earlier levels. */
export function parseWords(core: MLWord[], sources: [MLWord['level'], string][], limit: number, caps: Partial<Record<MLWord['level'], number>> = {}): MLWord[] {
  const seen = new Set(core.map(w => w.word.toLowerCase()));
  let id = Math.max(0, ...core.map(w => w.id)) + 1;
  const out: MLWord[] = [];
  for (const [level, text] of sources) {
    let n = 0;
    for (const line of text.split('\n')) {
      if (n >= (caps[level] ?? Infinity)) break;
      const [word, mn, example] = line.split('|').map(s => s?.trim());
      if (!word || !mn || !example) continue;
      const key = word.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ id: id++, word, mn, example, level });
      n++;
    }
  }
  return out.slice(0, Math.max(0, limit));
}

/** The core list once per word (it repeats a couple). */
const CORE: MLWord[] = WORDS.filter((w, i) => WORDS.findIndex(x => x.word.toLowerCase() === w.word.toLowerCase()) === i);

export const EXTRA_WORDS: MLWord[] = parseWords(CORE, SOURCES, ENGLISH_WORD_TARGET - CORE.length, CAPS);

/** Every English word: the core list plus the extra ones. */
export const ALL_ENGLISH_WORDS: MLWord[] = [...CORE, ...EXTRA_WORDS];
