import { createRoom, isRoomKind, MAX_FIELD_BYTES, storeAvailable } from '@/lib/couple-store';
import { sessionUserId } from '@/lib/redis';
import { json, limitWrite, unavailable } from './_shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET → whether sharing works on this deployment. */
export async function GET() {
  return json({ available: storeAvailable() });
}

/**
 * POST { kind: 'board' | 'booth', meta } → { id }
 * Only a signed-in user creates rooms; the partner joins through the link.
 */
export async function POST(req: Request) {
  if (!storeAvailable()) return unavailable();
  const limited = await limitWrite(req);
  if (limited) return limited;
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return json({ error: 'unauthenticated', message: 'Шинээр эхлүүлэхийн тулд нэвтэрнэ үү.' }, 401);

  const body = (await req.json().catch(() => null)) as { kind?: unknown; meta?: unknown } | null;
  if (!body || !isRoomKind(body.kind)) return json({ error: 'bad_request' }, 400);
  const meta = body.meta && typeof body.meta === 'object' && !Array.isArray(body.meta) ? body.meta : {};
  if (JSON.stringify(meta).length > MAX_FIELD_BYTES) return json({ error: 'too_large' }, 413);

  const id = await createRoom(body.kind, meta);
  return id ? json({ id }, 201) : json({ error: 'store_error' }, 502);
}
