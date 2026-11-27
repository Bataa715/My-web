'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSupabase } from '@/supabase';
import { addDoc, collection, deleteDoc, doc, getDocs, type Firestore } from '@/supabase/db';

export interface NoteVersion {
  id: string;
  title: string;
  body: string;
  /** epoch ms */
  at: number;
}

export const MAX_VERSIONS = 30;

const path = (uid: string, noteId: string) => `users/${uid}/notes/${noteId}/versions`;

/** Earlier versions of one note at `users/<uid>/notes/<id>/versions`, newest first. */
export function useNoteVersions(noteId: string) {
  const { firestore, user } = useSupabase();
  const [versions, setVersions] = useState<NoteVersion[]>([]);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    if (!firestore || !user) return [];
    const snap = await getDocs(collection(firestore, path(user.uid, noteId)));
    const list = snap.docs
      .map(d => {
        const v = d.data();
        return { id: d.id, title: String(v.title ?? ''), body: String(v.body ?? ''), at: Number(v.at) || 0 };
      })
      .sort((a, b) => b.at - a.at);
    setVersions(list);
    setLoaded(true);
    return list;
  }, [firestore, user, noteId]);

  useEffect(() => {
    reload().catch(() => setLoaded(true));
  }, [reload]);

  /** Save a version unless it equals the newest one; keeps at most MAX_VERSIONS. */
  const snapshot = useCallback(
    async (v: { title: string; body: string }) => {
      if (!firestore || !user || (!v.title.trim() && !v.body.trim())) return;
      const latest = versions[0];
      if (latest && latest.body === v.body && latest.title === v.title) return;
      await addDoc(collection(firestore, path(user.uid, noteId)), { title: v.title, body: v.body, at: Date.now() });
      const list = await reload();
      for (const old of list.slice(MAX_VERSIONS)) await deleteDoc(doc(firestore, path(user.uid, noteId), old.id)).catch(() => {});
    },
    [firestore, user, noteId, versions, reload]
  );

  return { versions, loaded, snapshot, reload };
}

/** Remove every stored version of a note (used when the note is deleted). */
export async function deleteAllVersions(firestore: Firestore, uid: string, noteId: string) {
  const snap = await getDocs(collection(firestore, path(uid, noteId)));
  await Promise.all(snap.docs.map(d => deleteDoc(doc(firestore, path(uid, noteId), d.id)).catch(() => {})));
}
