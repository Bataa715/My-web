/** Home page section order and visibility, stored on the profile (sectionOrder / hiddenSections). Pure. */

export const PORTFOLIO_SECTIONS = [
  { id: 'about', label: 'Миний тухай' },
  { id: 'education', label: 'Боловсрол' },
  { id: 'skills', label: 'Ур чадвар' },
  { id: 'projects', label: 'Төслүүд' },
  { id: 'certificates', label: 'Сертификат' },
  { id: 'blog', label: 'Блог' },
  { id: 'contact', label: 'Холбоо барих' },
  { id: 'tools', label: 'Хэрэгслүүд' },
] as const;

export type SectionId = (typeof PORTFOLIO_SECTIONS)[number]['id'];
const IDS = PORTFOLIO_SECTIONS.map(s => s.id) as SectionId[];

export const isSectionId = (v: unknown): v is SectionId => typeof v === 'string' && (IDS as string[]).includes(v);

/**
 * Saved order (unknown ids dropped, sections added later appended in their
 * default place) → full order. Never loses a section.
 */
export function normalizeOrder(saved: unknown): SectionId[] {
  const list = Array.isArray(saved) ? [...new Set(saved.filter(isSectionId))] : [];
  for (const id of IDS) {
    if (list.includes(id)) continue;
    // insert after the nearest preceding default section that is already placed
    const before = IDS.slice(0, IDS.indexOf(id)).reverse().find(x => list.includes(x));
    list.splice(before ? list.indexOf(before) + 1 : 0, 0, id);
  }
  return list;
}

export function normalizeHidden(saved: unknown): SectionId[] {
  return Array.isArray(saved) ? [...new Set(saved.filter(isSectionId))] : [];
}

/** Sections to render, in order. */
export function visibleSections(order: unknown, hidden: unknown): SectionId[] {
  const h = normalizeHidden(hidden);
  return normalizeOrder(order).filter(id => !h.includes(id));
}

export function moveSection(order: SectionId[], id: SectionId, dir: -1 | 1): SectionId[] {
  const i = order.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= order.length) return order;
  const next = [...order];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** URL-safe slug for blog posts (keeps Cyrillic letters). */
export function slugify(title: string) {
  return (
    title
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'post'
  );
}

/** ~200 words a minute, at least 1. */
export const readingMinutes = (body: string) => Math.max(1, Math.round((body.trim() ? body.trim().split(/\s+/).length : 0) / 200));
