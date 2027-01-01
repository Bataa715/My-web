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
        { label: 'Япон хэл', href: '/tools/japanese' },
        { label: 'Давталт' },
      ]}
    >
      <ReviewSession lang="japanese" />
    </ToolPageShell>
  );
}
