'use client';

import dynamic from 'next/dynamic';

// localStorage-backed progress → client only
const FullStackApp = dynamic(() => import('@/features/fullstack/FullStackApp'), {
  ssr: false,
  loading: () => <div className="min-h-[calc(100svh-5rem)] bg-paper" />,
});

export default function FullStackLearningPage() {
  return <FullStackApp />;
}
