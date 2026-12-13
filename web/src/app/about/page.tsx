import type { Metadata } from 'next';
import AboutPage from '@/features/about/AboutPage';

export const metadata: Metadata = {
  title: 'Миний тухай',
  description: 'Танилцуулга, сонирхол, боловсрол ба ажлын туршлага.',
};

export default function Page() {
  return <AboutPage />;
}
