'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import PlacementTest from '@/features/study/PlacementTest';

export default function PlacementPage() {
  return (
    <ToolPageShell
      title="Түвшин тогтоох"
      breadcrumbs={[
        { label: 'Хэрэгсэл', href: '/dashboard#tools' },
        { label: 'Япон хэл', href: '/tools/japanese' },
        { label: 'Түвшин тогтоох' },
      ]}
    >
      <PlacementTest lang="japanese" />
    </ToolPageShell>
  );
}
