'use client';

import { useCallback } from 'react';
import { useSupabase } from '@/supabase';
import { getDownloadURL, ref, uploadBytes } from '@/supabase/storage';
import { prepareImage } from '@/lib/prepare-image';

/** Owner-only picture upload to the public bucket; resolves to the public URL. */
export function useImageUpload() {
  const { storage, user } = useSupabase();
  return useCallback(
    async (file: File, folder: string) => {
      if (!storage || !user) throw new Error('Зураг оруулахын тулд нэвтэрнэ үү.');
      const { blob } = await prepareImage(file, 2400, 0.9);
      const path = `users/${user.uid}/site/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      await uploadBytes(ref(storage, path), blob, { contentType: 'image/jpeg' });
      return getDownloadURL(ref(storage, path));
    },
    [storage, user]
  );
}
