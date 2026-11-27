'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSupabase } from '@/supabase';
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from '@/supabase/db';
import { useToast } from '@/hooks/use-toast';
import type { Poem } from './poem-utils';
import { recordActivity } from '@/features/progress/recorder';

const SAVE_DELAY_MS = 700;
type Patch = Partial<Pick<Poem, 'title' | 'body' | 'favorite' | 'collection'>>;

/**
 * Poems live in `users/<uid>/poems/<id>`. Edits show up at once and are
 * written to the database after a short pause (and on leaving the page).
 */
export function usePoems() {
  const { firestore, user } = useSupabase();
  const { toast } = useToast();
  const [poems, setPoems] = useState<Poem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const pending = useRef(new Map<string, Patch>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const path = user ? `users/${user.uid}/poems` : null;

  useEffect(() => {
    if (!firestore || !path) return;
    return onSnapshot(
      collection(firestore, path),
      snap => {
        const local = pending.current;
        setPoems(
          snap.docs.map(d => {
            const data = d.data() as Partial<Poem>;
            // Unsaved local edits win over the (older) server copy.
            return {
              id: d.id,
              title: data.title ?? '',
              body: data.body ?? '',
              favorite: Boolean(data.favorite),
              collection: typeof data.collection === 'string' ? data.collection : '',
              createdAt: Number(data.createdAt) || 0,
              updatedAt: Number(data.updatedAt) || 0,
              ...local.get(d.id),
            };
          })
        );
        setLoading(false);
      },
      error => {
        console.error('Poems subscription failed:', error);
        setLoading(false);
      }
    );
  }, [firestore, path]);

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
      await Promise.all(batch.map(([id, patch]) => updateDoc(doc(firestore, path, id), { ...patch, updatedAt: Date.now() })));
    } catch (e) {
      console.error('Saving poem failed:', e);
      batch.forEach(([id, patch]) => pending.current.set(id, { ...patch, ...pending.current.get(id) }));
      toast({ title: 'Хадгалж чадсангүй', description: 'Интернэт холболтоо шалгана уу.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  }, [firestore, path, toast]);

  const update = useCallback(
    (id: string, patch: Patch) => {
      pending.current.set(id, { ...pending.current.get(id), ...patch });
      if (patch.body?.trim()) recordActivity('poem.write', id);
      setPoems(list => list.map(p => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p)));
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
    },
    [flush]
  );

  const create = useCallback(async () => {
    if (!firestore || !path) return null;
    const now = Date.now();
    const data = { title: '', body: '', favorite: false, collection: '', createdAt: now, updatedAt: now };
    try {
      const ref = await addDoc(collection(firestore, path), data);
      setPoems(list => (list.some(p => p.id === ref.id) ? list : [{ id: ref.id, ...data }, ...list]));
      return ref.id;
    } catch (e) {
      console.error('Creating poem failed:', e);
      toast({ title: 'Шүлэг нэмж чадсангүй', variant: 'destructive' });
      return null;
    }
  }, [firestore, path, toast]);

  const remove = useCallback(
    async (id: string) => {
      if (!firestore || !path) return;
      pending.current.delete(id);
      const before = poems;
      setPoems(list => list.filter(p => p.id !== id));
      try {
        await deleteDoc(doc(firestore, path, id));
      } catch (e) {
        console.error('Deleting poem failed:', e);
        setPoems(before);
        toast({ title: 'Устгаж чадсангүй', variant: 'destructive' });
      }
    },
    [firestore, path, poems, toast]
  );

  // Never lose the last keystrokes when the tab is hidden or the page closes.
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

  return { poems, loading: loading && Boolean(path), saving, dirty: () => pending.current.size > 0, update, create, remove, flush };
}
