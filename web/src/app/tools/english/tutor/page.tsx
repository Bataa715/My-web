'use client';

import { Suspense } from 'react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import TutorApp from '@/features/tutor/TutorApp';

export default function TutorPage() {
  return (
    <ToolPageShell
      title="AI багш"
      description="Алдааг засаж Монголоор тайлбарлана, бодит нөхцөлд ярилцана, таны сул талд тохирсон дасгал үүсгэнэ."
      breadcrumbs={[
        { label: 'Хэрэгсэл', href: '/dashboard#tools' },
        { label: 'Англи хэл', href: '/tools/english' },
        { label: 'AI багш' },
      ]}
    >
      <Suspense fallback={null}>
        <TutorApp lang="english" />
      </Suspense>
    </ToolPageShell>
  );
}
