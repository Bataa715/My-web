import { getImage, imageType, isImageId, isRoomId, storeAvailable } from '@/lib/couple-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string; img: string }> };

/** GET → the image bytes (immutable: an image id never changes content). */
export async function GET(_req: Request, { params }: Ctx) {
  if (!storeAvailable()) return new Response(null, { status: 503 });
  const { id, img } = await params;
  if (!isRoomId(id) || !isImageId(img)) return new Response(null, { status: 404 });
  const data = await getImage(id, img);
  if (data === 'error') return new Response(null, { status: 502 });
  if (!data) return new Response(null, { status: 404 });
  return new Response(Buffer.from(data, 'base64'), {
    headers: {
      'Content-Type': imageType(data),
      'Cache-Control': 'private, max-age=31536000, immutable',
    },
  });
}
