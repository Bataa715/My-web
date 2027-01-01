'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import SpeakingPractice from '@/features/study/SpeakingPractice';

export default function Page() {
  return (
    <ToolPageShell
      title="Дуудлага"
      description="Өгүүлбэрийг чангаар уншиж, дуудлагаа үнэлүүлнэ."
      breadcrumbs={[
        { label: 'Хэрэгсэл', href: '/dashboard#tools' },
        { label: 'Англи хэл', href: '/tools/english' },
        { label: 'Дуудлага' },
      ]}
    >
      <SpeakingPractice lang="english" />
    </ToolPageShell>
  );
}
