import { Suspense } from 'react';
import VisionBoardApp from '@/features/couple/VisionBoardApp';

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f6f1e7]" />}>
      <VisionBoardApp />
    </Suspense>
  );
}
