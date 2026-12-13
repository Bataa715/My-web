/** Small text helpers for blog posts. Pure. */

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
