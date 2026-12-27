'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import { Learn } from '@/features/cyber/components/Learn';
import CyberCloudSync from '@/features/cyber/CyberCloudSync';

export default function CyberLearningPage() {
  return (
    <ToolPageShell
      title="Cyber Security"
      description="Кибер аюулгүй байдлын хичээл, тест, дадлага."
      breadcrumbs={[
        { label: 'Хэрэгслүүд', href: '/hub#tools' },
        { label: 'Cyber Security' },
      ]}
    >
      <CyberCloudSync />
      <Learn />
    </ToolPageShell>
  );
}
