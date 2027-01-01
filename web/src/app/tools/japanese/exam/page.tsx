'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import MockExam from '@/features/study/MockExam';

export default function Page() {
  return (
    <ToolPageShell
      title="Жишиг шалгалт"
      breadcrumbs={[
        { label: 'Хэрэгсэл', href: '/dashboard#tools' },
        { label: 'Япон хэл', href: '/tools/japanese' },
        { label: 'Жишиг шалгалт' },
      ]}
    >
      <MockExam lang="japanese" />
    </ToolPageShell>
  );
}
