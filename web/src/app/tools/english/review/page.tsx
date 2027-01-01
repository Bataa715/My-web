'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import ReviewSession from '@/features/study/ReviewSession';

export default function ReviewPage() {
  return (
    <ToolPageShell
      title="Давталт"
      description="Санах ойн муруйд тулгуурласан өдөр тутмын үгийн давталт. Мартсан үг ойр ойрхон, сайн мэддэг үг ховор гарна."
      breadcrumbs={[
        { label: 'Хэрэгсэл', href: '/dashboard#tools' },
        { label: 'Англи хэл', href: '/tools/english' },
        { label: 'Давталт' },
      ]}
    >
      <ReviewSession lang="english" />
    </ToolPageShell>
  );
}
