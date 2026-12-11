import { cleanImage, isRoomId, putImage, roomKind, storeAvailable } from '@/lib/couple-store';
import { json, limitWrite, unavailable } from '../../_shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

/** POST { data: 'data:image/jpeg;base64,…' } → { img } */
export async function POST(req: Request, { params }: Ctx) {
  if (!storeAvailable()) return unavailable();
  const { id } = await params;
  if (!isRoomId(id)) return json({ error: 'not_found' }, 404);
  const limited = await limitWrite(req);
  if (limited) return limited;

  const kind = await roomKind(id);
  if (kind === 'error') return json({ error: 'store_error' }, 502);
  if (!kind) return json({ error: 'not_found' }, 404);

  const body = (await req.json().catch(() => null)) as { data?: unknown } | null;
  const raw = cleanImage(body?.data);
  if (!raw) return json({ error: 'bad_image', message: 'Зураг буруу эсвэл хэт том байна.' }, 400);

  const img = await putImage(id, kind, raw);
  if (img === 'full') return json({ error: 'full', message: 'Энэ самбарын зургийн хязгаарт хүрлээ.' }, 409);
  return img ? json({ img }, 201) : json({ error: 'store_error' }, 502);
}
