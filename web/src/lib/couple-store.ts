/**
 * Shared "rooms" for the two-person tools (couple vision board, photobooth).
 *
 * A room is a Redis hash `cp:<id>`; the random id in the link is the only key,
 * so anyone holding the link can view and edit (that is the point: the partner
 * joins without an account). Images live under `cp:<id>:i:<imgId>` as base64.
 * Everything expires after ROOM_TTL of inactivity.
 */

import { randomBytes } from 'node:crypto';
import { redis, redisConfigured } from './redis';

export type RoomKind = 'board' | 'booth';

export const ROOM_TTL: Record<RoomKind, number> = {
  board: 400 * 86_400, // a year-long board
  booth: 90 * 86_400,
};

/** Fields each kind may store (each is one JSON document, written independently). */
export const ROOM_FIELDS: Record<RoomKind, readonly string[]> = {
  board: ['meta', 'a', 'b', 'shared'],
  booth: ['meta', 'a', 'b'],
};

export const MAX_FIELD_BYTES = 120_000;
export const MAX_IMAGE_BASE64 = 700_000; // ≈ 520 KB JPEG
export const MAX_IMAGES_PER_ROOM = 80;

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

export function newId(len = 10): string {
  const bytes = randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export const isRoomId = (s: unknown): s is string => typeof s === 'string' && /^[A-Za-z0-9]{10}$/.test(s);
export const isImageId = (s: unknown): s is string => typeof s === 'string' && /^[A-Za-z0-9]{8}$/.test(s);
export const isRoomKind = (s: unknown): s is RoomKind => s === 'board' || s === 'booth';

export const storeAvailable = redisConfigured;

const roomKey = (id: string) => `cp:${id}`;
const imageKey = (id: string, img: string) => `cp:${id}:i:${img}`;

export interface Room {
  id: string;
  kind: RoomKind;
  fields: Record<string, unknown>;
}

/** Parses Upstash's flat HGETALL reply [f1, v1, f2, v2, …]. */
export function parseHash(flat: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!Array.isArray(flat)) return out;
  for (let i = 0; i + 1 < flat.length; i += 2) out[String(flat[i])] = String(flat[i + 1]);
  return out;
}

export async function createRoom(kind: RoomKind, meta: unknown): Promise<string | null> {
  const id = newId();
  const res = await redis([
    ['HSET', roomKey(id), 'kind', kind, 'created', Date.now(), 'meta', JSON.stringify(meta ?? {})],
    ['EXPIRE', roomKey(id), ROOM_TTL[kind]],
  ]);
  return res ? id : null;
}

export async function getRoom(id: string): Promise<Room | null | 'error'> {
  const res = await redis([['HGETALL', roomKey(id)]]);
  if (!res) return 'error';
  const hash = parseHash(res[0]);
  if (!isRoomKind(hash.kind)) return null;
  const fields: Record<string, unknown> = {};
  for (const f of ROOM_FIELDS[hash.kind]) {
    if (hash[f] === undefined) continue;
    try {
      fields[f] = JSON.parse(hash[f]);
    } catch {
      /* ignore a corrupt field */
    }
  }
  return { id, kind: hash.kind, fields };
}

export async function roomKind(id: string): Promise<RoomKind | null | 'error'> {
  const res = await redis([['HGET', roomKey(id), 'kind']]);
  if (!res) return 'error';
  return isRoomKind(res[0]) ? res[0] : null;
}

export async function writeField(id: string, kind: RoomKind, field: string, value: unknown): Promise<boolean> {
  const res = await redis([
    ['HSET', roomKey(id), field, JSON.stringify(value), 'updated', Date.now()],
    ['EXPIRE', roomKey(id), ROOM_TTL[kind]],
  ]);
  return !!res;
}

/** Stores one image; returns its id, 'full' when the room hit its image cap, or null on error. */
export async function putImage(id: string, kind: RoomKind, base64: string): Promise<string | 'full' | null> {
  const count = await redis<number>([['HINCRBY', roomKey(id), '_images', 1]]);
  if (!count) return null;
  if (Number(count[0]) > MAX_IMAGES_PER_ROOM) return 'full';
  const img = newId(8);
  const ok = await redis([
    ['SET', imageKey(id, img), base64, 'EX', ROOM_TTL[kind]],
    ['EXPIRE', roomKey(id), ROOM_TTL[kind]],
  ]);
  return ok ? img : null;
}

export async function getImage(id: string, img: string): Promise<string | null | 'error'> {
  const res = await redis<string | null>([['GET', imageKey(id, img)]]);
  if (!res) return 'error';
  return res[0] ?? null;
}

/** Validates a field write: known field, plain JSON object, bounded size. */
export function checkFieldWrite(kind: RoomKind, field: unknown, value: unknown): string | null {
  if (typeof field !== 'string' || !ROOM_FIELDS[kind].includes(field)) return 'unknown_field';
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 'bad_value';
  if (JSON.stringify(value).length > MAX_FIELD_BYTES) return 'too_large';
  return null;
}

/** Accepts "data:image/jpeg;base64,…" or raw base64 of a JPEG/PNG/WebP; returns raw base64. */
export function cleanImage(data: unknown): string | null {
  if (typeof data !== 'string') return null;
  const raw = data.replace(/^data:image\/(jpeg|png|webp);base64,/, '');
  if (raw.length === 0 || raw.length > MAX_IMAGE_BASE64 || !/^[A-Za-z0-9+/]+=*$/.test(raw)) return null;
  const head = Buffer.from(raw.slice(0, 16), 'base64');
  const jpeg = head[0] === 0xff && head[1] === 0xd8;
  const png = head[0] === 0x89 && head[1] === 0x50;
  const webp = head.slice(8, 12).toString() === 'WEBP';
  return jpeg || png || webp ? raw : null;
}

export function imageType(base64: string): string {
  const head = Buffer.from(base64.slice(0, 16), 'base64');
  if (head[0] === 0x89) return 'image/png';
  if (head.slice(8, 12).toString() === 'WEBP') return 'image/webp';
  return 'image/jpeg';
}
