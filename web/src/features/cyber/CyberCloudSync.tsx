'use client';

import { useMemo } from 'react';
import { useCloudMirror } from '@/hooks/use-cloud-mirror';
import { progressData, replaceProgress, useProgress } from './store/progress';

/** Keeps Cyber Security progress in the user's account (renders nothing). */
export default function CyberCloudSync() {
  const state = useProgress();
  const data = useMemo(() => progressData(state), [state]);
  useCloudMirror({
    key: 'cyber-progress',
    value: data,
    apply: replaceProgress,
    score: v => (v.xp || 0) + (v.history?.length || 0),
  });
  return null;
}
