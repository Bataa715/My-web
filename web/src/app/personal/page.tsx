import type { Metadata } from 'next';
import Personal from '@/features/site/Personal';

export const metadata: Metadata = {
  title: 'Хувийн амьдрал',
  description: 'Ажлаас гадуурх миний ертөнц: сонирхол, өдөр тутам, ирээдүйн төлөвлөгөө.',
};

export default function Page() {
  return <Personal />;
}
