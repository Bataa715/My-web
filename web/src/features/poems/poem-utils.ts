export interface Poem {
  id: string;
  title: string;
  body: string;
  favorite: boolean;
  /** optional collection name, '' = none */
  collection: string;
  createdAt: number;
  updatedAt: number;
}

export const UNTITLED = 'Гарчиггүй';

/** Lines, stanzas (blocks separated by a blank line) and words of a poem. */
export function poemStats(body: string) {
  const text = body.trim();
  if (!text) return { lines: 0, stanzas: 0, words: 0 };
  return {
    lines: text.split(/\n/).filter(l => l.trim()).length,
    stanzas: text.split(/\n\s*\n/).filter(s => s.trim()).length,
    words: text.split(/\s+/).filter(Boolean).length,
  };
}

/** First non-empty line, used as a preview in the list. */
export function firstLine(body: string) {
  return body.split(/\n/).find(l => l.trim())?.trim() ?? '';
}

export function isEmptyPoem(p: Pick<Poem, 'title' | 'body'>) {
  return !p.title.trim() && !p.body.trim();
}

/** Favourites first, then the most recently edited. */
export function sortPoems(list: Poem[]) {
  return [...list].sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.updatedAt - a.updatedAt);
}

export function matchesQuery(p: Poem, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return p.title.toLowerCase().includes(needle) || p.body.toLowerCase().includes(needle);
}

export function formatDate(ms: number) {
  const d = new Date(ms);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}
