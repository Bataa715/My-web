import type { Metadata } from 'next';
import HomeHub from '@/features/home/HomeHub';

export const metadata: Metadata = { title: 'Хэрэгслүүд', robots: { index: false } };

export default function HubPage() {
  return <HomeHub />;
}
