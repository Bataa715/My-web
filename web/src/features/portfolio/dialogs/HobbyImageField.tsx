'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useSupabase } from '@/supabase';
import { ref, uploadBytes, getDownloadURL } from '@/supabase/storage';
import { prepareImage } from '@/lib/prepare-image';

/**
 * Hobby picture: upload a file (stored in the owner's Supabase bucket) or paste
 * a link. The carousel shows pictures at 16:9, so 1920×1080 fits best.
 */
export function HobbyImageField({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const { storage, user } = useSupabase();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const upload = async (file: File) => {
    if (!storage || !user) {
      setNote('Зураг оруулахын тулд нэвтэрнэ үү.');
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const { blob, width, height } = await prepareImage(file, 1920);
      const path = `users/${user.uid}/hobbies/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      await uploadBytes(ref(storage, path), blob, { contentType: 'image/jpeg' });
      onChange(await getDownloadURL(ref(storage, path)));
      const ratio = width / height;
      if (ratio < 1.5 || ratio > 2) setNote('Энэ зураг 16:9 биш тул ирмэг нь тайрагдаж харагдана.');
    } catch (e) {
      console.error('Hobby image upload failed:', e);
      setNote('Зураг оруулахад алдаа гарлаа. Дахин оролдоно уу.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className="group relative block aspect-video w-full overflow-hidden border border-dashed border-[#111]/30 bg-[#f3f1ee] hover:border-[#c41212]"
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-1 text-xs text-[#111]/55">
            <ImagePlus className="h-6 w-6" aria-hidden />
            Зураг сонгох
          </span>
        )}
        {value && !busy && (
          <span className="absolute inset-x-0 bottom-0 bg-black/55 py-1.5 text-center text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
            Өөр зураг сонгох
          </span>
        )}
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70">
            <Loader2 className="h-6 w-6 animate-spin text-[#c41212]" aria-label="Оруулж байна" />
          </span>
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) upload(file);
          e.target.value = '';
        }}
      />
      <p className="text-[11px] text-[#111]/55">Санал болгох хэмжээ: 1920×1080 (16:9, хэвтээ).</p>
      {note && <p className="text-[11px] text-[#c41212]">{note}</p>}
      <Input value={value} onChange={e => onChange(e.target.value)} placeholder="эсвэл зургийн холбоос: https://…" />
    </div>
  );
}
