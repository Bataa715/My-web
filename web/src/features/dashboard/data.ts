'use client';

import { useEffect, useState } from 'react';
import { useSupabase } from '@/supabase';
import { collection, getDocs, onSnapshot, type DocumentData } from '@/supabase/db';

/** Any stored date (Timestamp-like, ISO string, YYYY-MM-DD, epoch ms) → epoch ms, or 0. */
export function toMillis(v: unknown): number {
  if (!v) return 0;
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return Date.parse(v.length === 10 ? `${v}T12:00:00` : v) || 0;
  if (v instanceof Date) return v.getTime();
  const o = v as { toDate?: () => Date; seconds?: number };
  if (typeof o.toDate === 'function') return o.toDate().getTime();
  if (typeof o.seconds === 'number') return o.seconds * 1000;
  return 0;
}

export type Docs = { id: string; data: DocumentData }[];

/** Documents of `users/<uid>/<name>`; `live` keeps them in sync. */
export function useUserCollection(name: string, live = false): { docs: Docs; loading: boolean; error: boolean } {
  const { firestore, user } = useSupabase();
  const [state, setState] = useState<{ docs: Docs; loading: boolean; error: boolean }>({ docs: [], loading: true, error: false });

  useEffect(() => {
    if (!firestore || !user) return;
    const ref = collection(firestore, `users/${user.uid}/${name}`);
    const map = (snap: { docs: { id: string; data: () => DocumentData }[] }) => snap.docs.map(d => ({ id: d.id, data: d.data() }));
    if (live) {
      return onSnapshot(
        ref,
        snap => setState({ docs: map(snap), loading: false, error: false }),
        () => setState(s => ({ ...s, loading: false, error: true }))
      );
    }
    let cancelled = false;
    getDocs(ref)
      .then(snap => !cancelled && setState({ docs: map(snap), loading: false, error: false }))
      .catch(() => !cancelled && setState(s => ({ ...s, loading: false, error: true })));
    return () => {
      cancelled = true;
    };
  }, [firestore, user, name, live]);

  return state;
}

/** A JSON value a tool keeps only in this browser (read once on mount). */
export function useLocalJson<T>(key: string): { value: T | null; ready: boolean } {
  const [state, setState] = useState<{ value: T | null; ready: boolean }>({ value: null, ready: false });
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      setState({ value: raw ? (JSON.parse(raw) as T) : null, ready: true });
    } catch {
      setState({ value: null, ready: true });
    }
  }, [key]);
  return state;
}

export const formatMnt = (n: number) => `${Math.round(n).toLocaleString('mn-MN')}₮`;

export function monthKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
