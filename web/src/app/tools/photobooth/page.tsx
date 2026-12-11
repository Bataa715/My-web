import { Suspense } from 'react';
import PhotoboothApp from '@/features/couple/PhotoboothApp';

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#efeae1]" />}>
      <PhotoboothApp />
    </Suspense>
  );
}
