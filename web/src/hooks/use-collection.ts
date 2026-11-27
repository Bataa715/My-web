'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSupabase } from '@/supabase';
import { addDoc, collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc, type DocumentData } from '@/supabase/db';
import { useToast } from '@/hooks/use-toast';

const SAVE_DELAY_MS = 600;

export interface Stored {
  id: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * Live CRUD over `users/<uid>/<name>`. Edits show at once; text edits are
 * written after a short pause (and when the page is hidden), adds and deletes
 * immediately. Unsaved local edits win over an older server copy.
 */
export function useCollection<T extends Stored>(name: string, normalize: (id: string, data: DocumentData) => T) {
  const { firestore, user } = useSupabase();
  const { toast } = useToast();
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const pending = useRef(new Map<string, Partial<T>>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const normalizeRef = useRef(normalize);
  normalizeRef.current = normalize;
  const path = user ? `users/${user.uid}/${name}` : null;

  useEffect(() => {
    if (!firestore || !path) return;
    return onSnapshot(
      collection(firestore, path),
      snap => {
        setItems(snap.docs.map(d => ({ ...normalizeRef.current(d.id, d.data()), ...pending.current.get(d.id) }) as T));
        setLoading(false);
      },
      error => {
        console.error(`[${name}] subscription failed`, error);
        setLoading(false);
      }
    );
  }, [firestore, path, name]);

  const fail = useCallback((title: string) => toast({ title, description: 'Интернэт холболтоо шалгана уу.', variant: 'destructive' }), [toast]);

  const flush = useCallback(async () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (!firestore || !path || pending.current.size === 0) return;
    const batch = [...pending.current.entries()];
    pending.current.clear();
    setSaving(true);
    try {
      await Promise.all(batch.map(([id, patch]) => updateDoc(doc(firestore, path, id), { ...(patch as DocumentData), updatedAt: Date.now() })));
    } catch (e) {
      console.error(`[${name}] save failed`, e);
      batch.forEach(([id, patch]) => pending.current.set(id, { ...patch, ...pending.current.get(id) }));
      fail('Хадгалж чадсангүй');
    } finally {
      setSaving(false);
    }
  }, [firestore, path, name, fail]);

  /** Change fields; `immediate` writes now instead of after the typing pause. */
  const update = useCallback(
    (id: string, patch: Partial<T>, immediate = false) => {
      pending.current.set(id, { ...pending.current.get(id), ...patch });
      setItems(list => list.map(it => (it.id === id ? { ...it, ...patch, updatedAt: Date.now() } : it)));
      if (timer.current) clearTimeout(timer.current);
      if (immediate) void flush();
      else timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
    },
    [flush]
  );

  /** Create a document; pass `id` to use a fixed id (e.g. one journal entry per day). */
  const add = useCallback(
    async (data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>, id?: string): Promise<string | null> => {
      if (!firestore || !path) return null;
      const now = Date.now();
      const full = { ...data, createdAt: now, updatedAt: now } as DocumentData;
      try {
        let newId = id;
        if (id) await setDoc(doc(firestore, path, id), full);
        else newId = (await addDoc(collection(firestore, path), full)).id;
        setItems(list => (list.some(it => it.id === newId) ? list : [normalizeRef.current(newId!, full), ...list]));
        return newId!;
      } catch (e) {
        console.error(`[${name}] add failed`, e);
        fail('Нэмж чадсангүй');
        return null;
      }
    },
    [firestore, path, name, fail]
  );

  const remove = useCallback(
    async (id: string) => {
      if (!firestore || !path) return;
      pending.current.delete(id);
      let before: T[] = [];
      setItems(list => {
        before = list;
        return list.filter(it => it.id !== id);
      });
      try {
        await deleteDoc(doc(firestore, path, id));
      } catch (e) {
        console.error(`[${name}] delete failed`, e);
        setItems(before);
        fail('Устгаж чадсангүй');
      }
    },
    [firestore, path, name, fail]
  );

  useEffect(() => {
    const onHide = () => void flush();
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
      void flush();
    };
  }, [flush]);

  return { items, loading: loading && Boolean(path), saving, add, update, remove, flush };
}

/* Small coercion helpers for normalize functions */
export const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v));
export const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : Number(v) || 0);
export const strList = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
