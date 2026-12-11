'use client';

/**
 * Client side of the two-person rooms (/api/couple).
 *
 * - Each room field ('meta', 'a', 'b', 'shared') is saved on its own, so two
 *   people editing their own parts never overwrite each other.
 * - The partner's changes arrive by polling while the tab is visible.
 * - When the server has no store configured, rooms fall back to this device
 *   (id "local-…", kept in localStorage) so the tools still work alone.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { getSessionToken } from '@/supabase/client';

export type RoomKind = 'board' | 'booth';
export type Fields = Record<string, unknown>;

export interface RoomRef {
  id: string;
  kind: RoomKind;
  title: string;
  me?: 'a' | 'b';
  at: number;
}

const LIST_KEY = 'couple:rooms';
const POLL_MS = 4000;
const SAVE_MS = 700;

export const isLocalRoom = (id: string) => id.startsWith('local-');

// ---------------------------------------------------------------- local store

interface LocalRoom {
  kind: RoomKind;
  fields: Fields;
  images: Record<string, string>;
}

function readLocalRoom(id: string): LocalRoom | null {
  try {
    const raw = localStorage.getItem(`couple:${id}`);
    return raw ? (JSON.parse(raw) as LocalRoom) : null;
  } catch {
    return null;
  }
}

function writeLocalRoom(id: string, room: LocalRoom) {
  try {
    localStorage.setItem(`couple:${id}`, JSON.stringify(room));
  } catch {
    throw new Error('Төхөөрөмжийн санах ой дүүрлээ. Зарим зургийг устгаад дахин оролдоно уу.');
  }
}

const randomId = (n: number) => {
  const a = 'abcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(bytes, b => a[b % a.length]).join('');
};

// ---------------------------------------------------------------- my rooms list

export function listRooms(kind: RoomKind): RoomRef[] {
  try {
    const all = JSON.parse(localStorage.getItem(LIST_KEY) || '[]') as RoomRef[];
    return all.filter(r => r.kind === kind).sort((x, y) => y.at - x.at);
  } catch {
    return [];
  }
}

export function rememberRoom(ref: Omit<RoomRef, 'at'>) {
  try {
    const all = (JSON.parse(localStorage.getItem(LIST_KEY) || '[]') as RoomRef[]).filter(r => r.id !== ref.id);
    all.push({ ...ref, at: Date.now() });
    localStorage.setItem(LIST_KEY, JSON.stringify(all.slice(-40)));
  } catch {
    /* private mode */
  }
}

export function forgetRoom(id: string) {
  try {
    const all = (JSON.parse(localStorage.getItem(LIST_KEY) || '[]') as RoomRef[]).filter(r => r.id !== id);
    localStorage.setItem(LIST_KEY, JSON.stringify(all));
    if (isLocalRoom(id)) localStorage.removeItem(`couple:${id}`);
  } catch {
    /* ignore */
  }
}

// ---------------------------------------------------------------- API

async function errorMessage(res: Response): Promise<string> {
  const body = (await res.json().catch(() => null)) as { message?: string } | null;
  if (body?.message) return body.message;
  if (res.status === 404) return 'Холбоос олдсонгүй — хугацаа нь дууссан эсвэл буруу байна.';
  return `Серверийн алдаа (${res.status}). Дахин оролдоно уу.`;
}

/** Creates a room; falls back to a device-only room when sharing is unavailable. */
export async function createRoom(kind: RoomKind, meta: Fields): Promise<{ id: string; shared: boolean }> {
  const res = await fetch('/api/couple', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' },
    body: JSON.stringify({ kind, meta }),
  }).catch(() => null);
  if (res?.ok) {
    const { id } = (await res.json()) as { id: string };
    return { id, shared: true };
  }
  if (res && res.status !== 503) throw new Error(await errorMessage(res));
  const id = `local-${randomId(8)}`;
  writeLocalRoom(id, { kind, fields: { meta }, images: {} });
  return { id, shared: false };
}

export async function fetchRoom(id: string): Promise<{ kind: RoomKind; fields: Fields }> {
  if (isLocalRoom(id)) {
    const r = readLocalRoom(id);
    if (!r) throw new Error('Энэ самбар зөвхөн өөр төхөөрөмж дээр хадгалагдсан байна.');
    return { kind: r.kind, fields: r.fields };
  }
  const res = await fetch(`/api/couple/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(await errorMessage(res));
  return (await res.json()) as { kind: RoomKind; fields: Fields };
}

export async function saveField(id: string, field: string, value: unknown): Promise<void> {
  if (isLocalRoom(id)) {
    const r = readLocalRoom(id);
    if (!r) return;
    r.fields[field] = value;
    writeLocalRoom(id, r);
    return;
  }
  const res = await fetch(`/api/couple/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ field, value }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
}

/** Uploads a data-URL image; returns its id. */
export async function uploadImage(id: string, dataUrl: string): Promise<string> {
  if (isLocalRoom(id)) {
    const r = readLocalRoom(id);
    if (!r) throw new Error('Самбар олдсонгүй.');
    const img = randomId(8);
    r.images[img] = dataUrl;
    writeLocalRoom(id, r);
    return img;
  }
  const res = await fetch(`/api/couple/${id}/img`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: dataUrl }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
  return ((await res.json()) as { img: string }).img;
}

export function imageUrl(id: string, img: string): string {
  if (isLocalRoom(id)) return readLocalRoom(id)?.images[img] ?? '';
  return `/api/couple/${id}/img/${img}`;
}

// ---------------------------------------------------------------- images

/** Loads a File into a canvas-ready image, downscaled to maxSide, as a JPEG data URL. */
export async function fileToJpeg(file: File, maxSide = 1100, quality = 0.82): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Зураг уншигдсангүй.'));
    img.src = src;
  });
}

// ---------------------------------------------------------------- live room hook

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/**
 * Loads a room, polls for the partner's changes and saves edits per field.
 * Fields with unsaved local edits are never overwritten by a poll.
 */
export function useRoom(id: string | null) {
  const [fields, setFields] = useState<Fields | null>(null);
  const [kind, setKind] = useState<RoomKind | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [save, setSave] = useState<SaveState>('idle');
  const pending = useRef(new Map<string, { value: unknown; timer: ReturnType<typeof setTimeout> }>());
  const fieldsRef = useRef<Fields | null>(null);

  const merge = useCallback((server: Fields) => {
    const next = { ...server };
    for (const [f, p] of pending.current) next[f] = p.value;
    fieldsRef.current = next;
    setFields(next);
  }, []);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const r = await fetchRoom(id);
      setKind(r.kind);
      merge(r.fields);
      setError(null);
    } catch (e) {
      if (!fieldsRef.current) setError((e as Error).message);
    }
  }, [id, merge]);

  useEffect(() => {
    fieldsRef.current = null;
    setFields(null);
    setKind(null);
    setError(null);
    if (!id) return;
    void load();
    if (isLocalRoom(id)) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, POLL_MS);
    const onVisible = () => document.visibilityState === 'visible' && void load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [id, load]);

  const flush = useCallback(
    async (field: string) => {
      const p = pending.current.get(field);
      if (!p || !id) return;
      setSave('saving');
      try {
        await saveField(id, field, p.value);
        // only clear if no newer edit arrived meanwhile
        if (pending.current.get(field) === p) pending.current.delete(field);
        setSave(pending.current.size ? 'saving' : 'saved');
      } catch (e) {
        setSave('error');
        setError((e as Error).message);
      }
    },
    [id]
  );

  /** Updates one field locally at once and saves it shortly after. */
  const setField = useCallback(
    <T,>(field: string, update: T | ((prev: T | undefined) => T)) => {
      const prev = fieldsRef.current?.[field] as T | undefined;
      const value = typeof update === 'function' ? (update as (p: T | undefined) => T)(prev) : update;
      const old = pending.current.get(field);
      if (old) clearTimeout(old.timer);
      const entry = { value, timer: setTimeout(() => void flush(field), SAVE_MS) };
      pending.current.set(field, entry);
      const next = { ...(fieldsRef.current ?? {}), [field]: value };
      fieldsRef.current = next;
      setFields(next);
      setSave('saving');
    },
    [flush]
  );

  /** Saves immediately (e.g. before navigating or sharing). */
  const flushAll = useCallback(async () => {
    for (const [f, p] of pending.current) {
      clearTimeout(p.timer);
      await flush(f);
    }
  }, [flush]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flushAll();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [flushAll]);

  return { fields, kind, error, save, setField, flushAll, reload: load, clearError: () => setError(null) };
}

/** Share a link with the native sheet, or copy it. Returns what happened. */
export async function shareLink(url: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (navigator.share) {
    try {
      await navigator.share({ url, text });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'failed';
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}
