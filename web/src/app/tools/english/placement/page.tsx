'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import PlacementTest from '@/features/study/PlacementTest';

export default function PlacementPage() {
  return (
    <ToolPageShell
      title="Түвшин тогтоох"
      breadcrumbs={[
        { label: 'Хэрэгсэл', href: '/dashboard#tools' },
        { label: 'Англи хэл', href: '/tools/english' },
        { label: 'Түвшин тогтоох' },
      ]}
    >
      <PlacementTest lang="english" />
    </ToolPageShell>
  );
}
