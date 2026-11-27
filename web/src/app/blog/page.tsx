import type { Metadata } from 'next';
import { BlogIndexRoute } from '@/features/portfolio/blog/BlogRoutes';

export const metadata: Metadata = { title: 'Blog', description: 'Нийтлэлүүд' };

export default function BlogPage() {
  return <BlogIndexRoute />;
}
