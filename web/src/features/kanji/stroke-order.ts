/**
 * Stroke data from KanjiVG (https://kanjivg.tagaini.net, CC BY-SA 3.0),
 * served by jsDelivr from a pinned release. Only the stroke paths and the
 * position of each stroke number are read from the file; nothing from it is
 * inserted into the page as markup.
 */

export const KANJIVG_VERSION = 'r20260714';

export interface StrokeData {
  /** SVG path data, in writing order */
  strokes: string[];
  /** where KanjiVG places each stroke number (same order) */
  numbers: { x: number; y: number }[];
}

export const kanjiVgUrl = (char: string) =>
  `https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@${KANJIVG_VERSION}/kanji/${char.codePointAt(0)!.toString(16).padStart(5, '0')}.svg`;

const PATH_RE = /<path\b[^>]*?\sd="([^"]+)"/g;
const NUM_RE = /<text\b[^>]*?transform="matrix\(1 0 0 1 ([\d.-]+) ([\d.-]+)\)"[^>]*>\s*(\d+)\s*<\/text>/g;
const SAFE_D = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]+$/;

/** Parse a KanjiVG file. Pure (tested). */
export function parseKanjiVg(svg: string): StrokeData {
  const strokes: string[] = [];
  for (const m of svg.matchAll(PATH_RE)) if (SAFE_D.test(m[1])) strokes.push(m[1]);
  const numbered = [...svg.matchAll(NUM_RE)].map(m => ({ n: Number(m[3]), x: Number(m[1]), y: Number(m[2]) }));
  numbered.sort((a, b) => a.n - b.n);
  return { strokes, numbers: numbered.slice(0, strokes.length).map(({ x, y }) => ({ x, y })) };
}

const cache = new Map<string, Promise<StrokeData | null>>();

export function loadStrokes(char: string): Promise<StrokeData | null> {
  let p = cache.get(char);
  if (!p) {
    p = fetch(kanjiVgUrl(char))
      .then(r => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then(parseKanjiVg)
      .then(d => (d.strokes.length ? d : null))
      .catch(() => {
        cache.delete(char); // allow a retry later (e.g. when back online)
        return null;
      });
    cache.set(char, p);
  }
  return p;
}
