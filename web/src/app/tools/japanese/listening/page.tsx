'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import ListeningPractice from '@/features/study/ListeningPractice';

export default function Page() {
  return (
    <ToolPageShell
      title="Сонсгол"
      description="Сонсоод утгыг нь ойлгох, сонссоноо бичих дасгал. Түвшин, хурдаа сонгоно."
      breadcrumbs={[
        { label: 'Хэрэгсэл', href: '/dashboard#tools' },
        { label: 'Япон хэл', href: '/tools/japanese' },
        { label: 'Сонсгол' },
      ]}
    >
      <ListeningPractice lang="japanese" />
    </ToolPageShell>
  );
}
