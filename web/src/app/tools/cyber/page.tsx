'use client';

import { Learn } from '@/features/cyber/components/Learn';
import CyberCloudSync from '@/features/cyber/CyberCloudSync';

export default function CyberLearningPage() {
  return (
    <>
      <CyberCloudSync />
      <Learn />
    </>
  );
}
