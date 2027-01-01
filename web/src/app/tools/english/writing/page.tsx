'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import WritingPractice from '@/features/study/WritingPractice';

export default function Page() {
  return (
    <ToolPageShell
      title="Бичих дасгал"
      breadcrumbs={[
        { label: 'Хэрэгсэл', href: '/dashboard#tools' },
        { label: 'Англи хэл', href: '/tools/english' },
        { label: 'Бичих дасгал' },
      ]}
    >
      <WritingPractice lang="english" />
    </ToolPageShell>
  );
}
