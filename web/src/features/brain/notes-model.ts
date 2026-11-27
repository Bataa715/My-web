import type { DocumentData } from '@/supabase/db';
import { num, str, strList, type Stored } from '@/hooks/use-collection';

export interface Note extends Stored {
  title: string;
  body: string;
  tags: string[];
  pinned: boolean;
  favorite: boolean;
  archived: boolean;
  /** uploaded files (storage paths), removed together with the note */
  attachments: { path: string; name: string }[];
}

export const toNote = (id: string, d: DocumentData): Note => ({
  id,
  title: str(d.title),
  body: str(d.body),
  tags: strList(d.tags),
  pinned: Boolean(d.pinned),
  favorite: Boolean(d.favorite),
  archived: Boolean(d.archived),
  attachments: Array.isArray(d.attachments)
    ? d.attachments.filter((a: DocumentData) => a && typeof a.path === 'string').map((a: DocumentData) => ({ path: String(a.path), name: str(a.name) }))
    : [],
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

/** "a, b ,#c" → ['a','b','c'] (lower-case, unique) */
export function parseTags(input: string): string[] {
  return [...new Set(input.split(/[,\n]/).map(t => t.trim().replace(/^#/, '').toLowerCase()).filter(Boolean))];
}

/** Titles referenced as [[Title]] in a note body. */
export function wikiLinks(body: string): string[] {
  return [...new Set([...body.matchAll(/\[\[([^\]\n]{1,120})\]\]/g)].map(m => m[1].trim()).filter(Boolean))];
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Notes whose body links to `note` by title. */
export function backlinks(note: Note, all: Note[]): Note[] {
  if (!note.title.trim()) return [];
  return all.filter(n => n.id !== note.id && wikiLinks(n.body).some(t => same(t, note.title)));
}

/** Resolve [[Title]] to a note id (first match), or null. */
export function findByTitle(title: string, all: Note[]): Note | null {
  return all.find(n => same(n.title, title)) ?? null;
}

/** Other notes sharing the most tags (a simple "related" suggestion). */
export function relatedNotes(note: Note, all: Note[], max = 4): Note[] {
  if (!note.tags.length) return [];
  return all
    .filter(n => n.id !== note.id && !n.archived)
    .map(n => ({ n, score: n.tags.filter(t => note.tags.includes(t)).length }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || b.n.updatedAt - a.n.updatedAt)
    .slice(0, max)
    .map(x => x.n);
}

/** Edges of the knowledge graph: [[links]] between notes. */
export function linkEdges(all: Note[]): [string, string][] {
  const edges: [string, string][] = [];
  for (const n of all) {
    for (const t of wikiLinks(n.body)) {
      const target = findByTitle(t, all);
      if (target && target.id !== n.id) edges.push([n.id, target.id]);
    }
  }
  return edges;
}

/** Pinned first, then most recently edited. */
export function sortNotes(list: Note[]) {
  return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
}

export function matchesNote(n: Note, q: string, tag: string | null) {
  if (tag && !n.tags.includes(tag)) return false;
  const needle = q.trim().toLowerCase();
  return !needle || n.title.toLowerCase().includes(needle) || n.body.toLowerCase().includes(needle) || n.tags.some(t => t.includes(needle));
}
