import { Suspense } from 'react';
import VoiceApp from '@/features/voice/VoiceApp';

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0b1020]" />}>
      <VoiceApp />
    </Suspense>
  );
}
