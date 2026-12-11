import { checkFieldWrite, getRoom, isRoomId, roomKind, storeAvailable, writeField } from '@/lib/couple-store';
import { json, limitWrite, unavailable } from '../_shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

/** GET → { id, kind, fields } */
export async function GET(_req: Request, { params }: Ctx) {
  if (!storeAvailable()) return unavailable();
  const { id } = await params;
  if (!isRoomId(id)) return json({ error: 'not_found' }, 404);
  const room = await getRoom(id);
  if (room === 'error') return json({ error: 'store_error' }, 502);
  if (!room) return json({ error: 'not_found' }, 404);
  return json(room);
}

/** PATCH { field, value } — replaces one field (each person writes their own). */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!storeAvailable()) return unavailable();
  const { id } = await params;
  if (!isRoomId(id)) return json({ error: 'not_found' }, 404);
  const limited = await limitWrite(req);
  if (limited) return limited;

  const kind = await roomKind(id);
  if (kind === 'error') return json({ error: 'store_error' }, 502);
  if (!kind) return json({ error: 'not_found' }, 404);

  const body = (await req.json().catch(() => null)) as { field?: unknown; value?: unknown } | null;
  const problem = checkFieldWrite(kind, body?.field, body?.value);
  if (problem) return json({ error: problem }, problem === 'too_large' ? 413 : 400);

  const ok = await writeField(id, kind, body!.field as string, body!.value);
  return ok ? json({ ok: true }) : json({ error: 'store_error' }, 502);
}
