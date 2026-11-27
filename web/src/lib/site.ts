/**
 * Public base URL of the site, used for canonical links, the sitemap and
 * Open Graph images. Set NEXT_PUBLIC_SITE_URL in Vercel to your own domain;
 * otherwise the Vercel production URL is used automatically.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')
).replace(/\/$/, '');

export const SITE_DESCRIPTION =
  'Хувийн систем — англи · япон · программчлалын хэрэгслүүд.';

/** Indexable routes, in rough order of importance. */
export const PUBLIC_ROUTES = [
  '/',
  '/blog',
  '/tools/fullstack',
  '/tools/poems',
  '/tools/notes',
  '/tools/journal',
  '/tools/ideas',
  '/tools/bookmarks',
  '/tools/goals',
  '/tools/calendar',
  '/tools/english',
  '/tools/english/grammar',
  '/tools/english/vocabulary',
  '/tools/english/irregular-verbs',
  '/tools/english/mylingo',
  '/tools/japanese',
  '/tools/japanese/kana',
  '/tools/japanese/kanji',
  '/tools/japanese/grammar',
  '/tools/japanese/vocabulary',
  '/tools/cyber',
  '/tools/pomodoro',
  '/tools/todo',
  '/tools/finance',
  '/tools/fitness',
  '/tools/habits',
  '/tools/typing',
  '/tools/reading',
  '/tools/subscriptions',
  '/tools/devtools',
  '/tools/snippets',
  '/tools/decide',
  '/tools/clock',
] as const;
