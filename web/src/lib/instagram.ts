/**
 * Instagram publishing through the Instagram API with Instagram Login
 * (graph.instagram.com). Works with a Professional (Business or Creator)
 * account; the owner pastes a long-lived access token from their Meta app
 * (scopes: instagram_business_basic, instagram_business_content_publish).
 *
 * The token stays on the server (Redis) and is never sent back to the browser.
 * Media must be at a public URL (the site's Supabase storage gives one).
 */

import { redis } from './redis';

const API = 'https://graph.instagram.com';
const V = 'v23.0';
const KEY = 'ig:conn';

interface Conn {
  token: string;
  userId: string;
  username: string;
  connectedAt: number;
  refreshedAt: number;
}

export interface IgProfile {
  username: string;
  userId: string;
  accountType?: string;
  followers?: number;
  mediaCount?: number;
  picture?: string;
  connectedAt: number;
  refreshedAt: number;
}

export interface IgMedia {
  id: string;
  caption?: string;
  media_type: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
}

export class IgError extends Error {
  constructor(
    message: string,
    public status = 502
  ) {
    super(message);
  }
}

async function call<T>(path: string, token: string, init?: { method?: 'GET' | 'POST'; params?: Record<string, string> }): Promise<T> {
  const params = new URLSearchParams({ ...(init?.params ?? {}), access_token: token });
  const method = init?.method ?? 'GET';
  const url = path.startsWith('http') ? path : `${API}/${V}/${path}`;
  const res = await fetch(method === 'GET' ? `${url}${url.includes('?') ? '&' : '?'}${params}` : url, {
    method,
    headers: method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : undefined,
    body: method === 'POST' ? params : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(30_000),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string; code?: number } };
  if (!res.ok || data.error) {
    const m = data.error?.message ?? `HTTP ${res.status}`;
    if (data.error?.code === 190) throw new IgError(`Instagram token хүчингүй болсон байна: дахин холбоно уу. (${m})`, 401);
    throw new IgError(`Instagram: ${m}`, res.status >= 400 && res.status < 500 ? 400 : 502);
  }
  return data;
}

async function conn(): Promise<Conn | null> {
  const r = await redis<string | null>([['GET', KEY]]);
  try {
    return r?.[0] ? (JSON.parse(r[0]) as Conn) : null;
  } catch {
    return null;
  }
}

async function need(): Promise<Conn> {
  const c = await conn();
  if (!c) throw new IgError('Instagram холбогдоогүй байна.', 409);
  return c;
}

export async function connect(token: string): Promise<IgProfile> {
  const t = token.trim();
  if (!/^[A-Za-z0-9_\-|.]{20,600}$/.test(t)) throw new IgError('Token-ий формат буруу байна.', 400);
  const me = await call<{ user_id?: string; id?: string; username: string }>('me', t, { params: { fields: 'user_id,username' } });
  const c: Conn = { token: t, userId: String(me.user_id ?? me.id), username: me.username, connectedAt: Date.now(), refreshedAt: Date.now() };
  await redis([['SET', KEY, JSON.stringify(c)]]);
  return profile();
}

export async function disconnect(): Promise<void> {
  await redis([['DEL', KEY]]);
}

/** Long-lived tokens last 60 days; refreshing gives another 60. */
export async function refreshToken(): Promise<IgProfile> {
  const c = await need();
  const r = await call<{ access_token: string }>(`${API}/refresh_access_token`, c.token, { params: { grant_type: 'ig_refresh_token' } });
  await redis([['SET', KEY, JSON.stringify({ ...c, token: r.access_token, refreshedAt: Date.now() } satisfies Conn)]]);
  return profile();
}

export async function profile(): Promise<IgProfile> {
  const c = await need();
  const p = await call<{ username: string; account_type?: string; followers_count?: number; media_count?: number; profile_picture_url?: string }>('me', c.token, {
    params: { fields: 'username,account_type,followers_count,media_count,profile_picture_url' },
  });
  return { username: p.username, userId: c.userId, accountType: p.account_type, followers: p.followers_count, mediaCount: p.media_count, picture: p.profile_picture_url, connectedAt: c.connectedAt, refreshedAt: c.refreshedAt };
}

export async function status(): Promise<{ connected: false } | { connected: true; profile: IgProfile; media: IgMedia[] }> {
  if (!(await conn())) return { connected: false };
  const c = await need();
  const [p, m] = await Promise.all([
    profile(),
    call<{ data: IgMedia[] }>(`${c.userId}/media`, c.token, { params: { fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count', limit: '12' } }),
  ]);
  return { connected: true, profile: p, media: m.data ?? [] };
}

// ---------------------------------------------------------------- publishing

export type PostKind = 'image' | 'reel' | 'carousel' | 'story';

const isVideo = (url: string) => /\.(mp4|mov|m4v)(\?|$)/i.test(url);

async function container(c: Conn, params: Record<string, string>): Promise<string> {
  const r = await call<{ id: string }>(`${c.userId}/media`, c.token, { method: 'POST', params });
  return r.id;
}

async function waitReady(c: Conn, id: string, deadline: number): Promise<'FINISHED' | 'IN_PROGRESS'> {
  for (;;) {
    const s = await call<{ status_code?: string; status?: string }>(id, c.token, { params: { fields: 'status_code,status' } });
    if (s.status_code === 'FINISHED' || s.status_code === 'PUBLISHED') return 'FINISHED';
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new IgError(`Instagram медиаг боловсруулж чадсангүй: ${s.status ?? s.status_code}`, 400);
    if (Date.now() > deadline) return 'IN_PROGRESS';
    await new Promise(r => setTimeout(r, 4000));
  }
}

async function publishContainer(c: Conn, id: string): Promise<{ mediaId: string; permalink?: string }> {
  const r = await call<{ id: string }>(`${c.userId}/media_publish`, c.token, { method: 'POST', params: { creation_id: id } });
  const m = await call<{ permalink?: string }>(r.id, c.token, { params: { fields: 'permalink' } }).catch(() => ({}) as { permalink?: string });
  await redis([['LPUSH', 'ig:posts', JSON.stringify({ at: Date.now(), mediaId: r.id, permalink: m.permalink })], ['LTRIM', 'ig:posts', 0, 99]]);
  return { mediaId: r.id, permalink: m.permalink };
}

export type PublishResult = { state: 'published'; mediaId: string; permalink?: string } | { state: 'processing'; containerId: string };

/** Creates the media container(s), waits for Instagram to process video, then publishes. */
export async function publish(kind: PostKind, urls: string[], caption: string, waitMs = 200_000): Promise<PublishResult> {
  const c = await need();
  const clean = urls.map(u => u.trim()).filter(u => /^https:\/\/[^\s]+$/.test(u));
  if (!clean.length) throw new IgError('Нийтэд нээлттэй https медиа холбоос хэрэгтэй.', 400);
  const text = caption.slice(0, 2200);
  const deadline = Date.now() + waitMs;
  let id: string;

  if (kind === 'carousel') {
    if (clean.length < 2 || clean.length > 10) throw new IgError('Carousel 2–10 зурагтай/видеотой байна.', 400);
    const children: string[] = [];
    for (const u of clean) children.push(await container(c, isVideo(u) ? { media_type: 'VIDEO', video_url: u, is_carousel_item: 'true' } : { image_url: u, is_carousel_item: 'true' }));
    for (const ch of children) if ((await waitReady(c, ch, deadline)) !== 'FINISHED') throw new IgError('Carousel-ийн видео боловсруулалт удаж байна. Дахин оролдоно уу.', 504);
    id = await container(c, { media_type: 'CAROUSEL', children: children.join(','), caption: text });
  } else if (kind === 'reel') {
    if (!isVideo(clean[0])) throw new IgError('Reel-д .mp4 / .mov видео хэрэгтэй.', 400);
    id = await container(c, { media_type: 'REELS', video_url: clean[0], caption: text, share_to_feed: 'true' });
  } else if (kind === 'story') {
    id = await container(c, isVideo(clean[0]) ? { media_type: 'STORIES', video_url: clean[0] } : { media_type: 'STORIES', image_url: clean[0] });
  } else {
    id = await container(c, { image_url: clean[0], caption: text });
  }

  if ((await waitReady(c, id, deadline)) !== 'FINISHED') {
    await redis([['SET', `ig:pending:${id}`, '1', 'EX', 86_400]]);
    return { state: 'processing', containerId: id };
  }
  return { state: 'published', ...(await publishContainer(c, id)) };
}

/** Finish a post whose video was still processing. */
export async function publishPending(containerId: string): Promise<PublishResult> {
  if (!/^\d{5,30}$/.test(containerId)) throw new IgError('Буруу container id.', 400);
  const ok = await redis<string | null>([['GET', `ig:pending:${containerId}`]]);
  if (!ok?.[0]) throw new IgError('Хүлээгдэж буй пост олдсонгүй.', 404);
  const c = await need();
  if ((await waitReady(c, containerId, Date.now() + 60_000)) !== 'FINISHED') return { state: 'processing', containerId };
  await redis([['DEL', `ig:pending:${containerId}`]]);
  return { state: 'published', ...(await publishContainer(c, containerId)) };
}
