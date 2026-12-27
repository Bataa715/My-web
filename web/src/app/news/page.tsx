import type { Metadata } from 'next';
import NewsApp from '@/features/secnews/NewsApp';

export const metadata: Metadata = { title: 'Аюулгүй байдлын мэдээ', robots: { index: false } };

export default function NewsPage() {
  return <NewsApp />;
}
