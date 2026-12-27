import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/login', '/hub', '/dashboard', '/tools', '/news', '/settings', '/assistant', '/api'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
