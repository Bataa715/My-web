'use client';

import { useEffect, useRef } from 'react';
import { useSyncedState } from '@/hooks/use-synced-state';

interface Mirror<T> {
  v: T | null;
  /** when the copy was taken (epoch ms) */
  at: number;
}

/**
 * Keeps a store that lives in this browser (Full Stack, Cyber …) mirrored in
 * the user's account, so progress follows them to other devices.
 *
 *  - On load the newer copy wins. A browser that has never synced (no local
 *    timestamp yet) keeps whichever copy has more progress (`score`).
 *  - Every later change is uploaded (debounced by useSyncedState).
 */
export function useCloudMirror<T>({
  key,
  value,
  apply,
  score,
}: {
  key: string;
  value: T;
  apply: (v: T) => void;
  score: (v: T) => number;
}) {
  const [cloud, setCloud, loaded] = useSyncedState<Mirror<T>>(key, { v: null, at: 0 });
  const localAtKey = `${key}::local-at`;
  const decided = useRef(false);
  const applying = useRef(false);
  const first = useRef(true);

  const readLocalAt = () => {
    try {
      return Number(localStorage.getItem(localAtKey)) || 0;
    } catch {
      return 0;
    }
  };
  const writeLocalAt = (at: number) => {
    try {
      localStorage.setItem(localAtKey, String(at));
    } catch {
      /* private mode */
    }
  };

  // One-time reconciliation once the account copy has loaded.
  useEffect(() => {
    if (!loaded || decided.current) return;
    decided.current = true;
    const localAt = readLocalAt();
    const remote = cloud.v;
    const remoteWins = remote !== null && (localAt ? cloud.at > localAt : score(remote) > score(value));
    if (remoteWins) {
      applying.current = true;
      apply(remote as T);
      writeLocalAt(cloud.at);
    } else {
      const at = Date.now();
      writeLocalAt(at);
      setCloud({ v: value, at });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // Upload later local changes.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!decided.current) return;
    if (applying.current) {
      applying.current = false;
      return;
    }
    const at = Date.now();
    writeLocalAt(at);
    setCloud({ v: value, at });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
}
