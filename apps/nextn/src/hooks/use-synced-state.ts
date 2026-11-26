'use client';

/**
 * useSyncedState — state that survives reloads, redeploys and device changes.
 *
 *  1. Paints instantly from localStorage (per-browser cache).
 *  2. Once the user is known, loads the value from Supabase
 *     (`users/<uid>/appState/<key>`) and uses it as the source of truth.
 *  3. If nothing is stored remotely yet, the local value is uploaded once, so
 *     progress that only lived in this browser is migrated automatically.
 *  4. Every change is written to localStorage immediately and to Supabase
 *     (debounced). Failed saves surface through the global write-error toast.
 *  5. Each change carries a timestamp (local + remote). On load the newer copy
 *     wins, so leaving a page right after an answer — before the debounced
 *     save lands — can never roll progress back to an older cloud copy.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSupabase } from '@/supabase';
import { doc, getDoc, setDoc } from '@/supabase/db';

const SAVE_DELAY_MS = 500;

function safeKey(key: string): string {
  return key.replace(/[^A-Za-z0-9_-]/g, '_');
}

function readLocal<T>(key: string): { found: boolean; value?: T } {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return { found: false };
    return { found: true, value: JSON.parse(raw) as T };
  } catch {
    return { found: false };
  }
}

function writeLocal(key: string, value: unknown, ts?: number) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    if (ts !== undefined) window.localStorage.setItem(`${key}::ts`, String(ts));
  } catch {
    /* storage full / private mode — Supabase copy still works */
  }
}

function readLocalTs(key: string): number {
  try {
    return Number(window.localStorage.getItem(`${key}::ts`)) || 0;
  } catch {
    return 0;
  }
}

export function useSyncedState<T>(
  key: string,
  initial: T
): [T, (next: T | ((prev: T) => T)) => void, boolean] {
  const { firestore, user } = useSupabase();
  const uid = user?.uid;
  const docId = safeKey(key);

  const [value, setValueState] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);

  const valueRef = useRef<T>(initial);
  const dirtyRef = useRef(false); // changed by the user before remote data arrived
  const hasLocalRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef(false);
  const tsRef = useRef(0); // time of the last local change
  const ctxRef = useRef({ firestore, uid, docId });
  ctxRef.current = { firestore, uid, docId };

  const flush = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!pendingRef.current) return;
    const { firestore: fs, uid: u, docId: id } = ctxRef.current;
    if (!fs || !u) return;
    pendingRef.current = false;
    try {
      await setDoc(doc(fs, `users/${u}/appState`, id), {
        value: valueRef.current,
        updatedAt: tsRef.current,
      });
    } catch {
      pendingRef.current = true; // retry on the next change / flush
    }
  }, []);

  // Reset + instant local paint whenever the key changes.
  useEffect(() => {
    const local = readLocal<T>(key);
    hasLocalRef.current = local.found;
    dirtyRef.current = false;
    pendingRef.current = false;
    const next = local.found ? (local.value as T) : initial;
    tsRef.current = local.found ? readLocalTs(key) : 0;
    valueRef.current = next;
    setValueState(next);
    setLoaded(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Remote load (source of truth) once the user + client are ready.
  useEffect(() => {
    if (!firestore || !uid) return;
    let cancelled = false;
    (async () => {
      try {
        const ref = doc(firestore, `users/${uid}/appState`, docId);
        const snap = await getDoc(ref);
        if (cancelled) return;
        const remoteDoc = snap.exists() ? (snap.data() as { value: T; updatedAt?: number }) : null;
        const remoteTs = remoteDoc?.updatedAt ?? 0;
        const localIsNewer = hasLocalRef.current && tsRef.current > remoteTs;
        if (remoteDoc && !dirtyRef.current && !localIsNewer) {
          valueRef.current = remoteDoc.value;
          tsRef.current = remoteTs;
          setValueState(remoteDoc.value);
          writeLocal(key, remoteDoc.value, remoteTs);
        } else if (hasLocalRef.current || dirtyRef.current) {
          // Nothing saved remotely yet, the user already changed it, or this
          // browser holds a newer copy: upload what this browser has.
          await setDoc(ref, { value: valueRef.current, updatedAt: tsRef.current });
        }
      } catch (e) {
        console.warn(`[useSyncedState] load failed for "${key}"`, e);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [firestore, uid, docId, key]);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === 'function' ? (next as (p: T) => T)(valueRef.current) : next;
      valueRef.current = resolved;
      dirtyRef.current = true;
      hasLocalRef.current = true;
      tsRef.current = Date.now();
      setValueState(resolved);
      writeLocal(key, resolved, tsRef.current);
      pendingRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flush, SAVE_DELAY_MS);
    },
    [key, flush]
  );

  // Don't lose the last change when leaving the page / tab.
  useEffect(() => {
    const onHide = () => {
      void flush();
    };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
      void flush();
    };
  }, [flush]);

  return [value, setValue, loaded];
}
