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
/** Pages visitors can open (everything else is the owner's private area). */
export const PUBLIC_ROUTES = ['/', '/personal', '/contact', '/about'] as const;
