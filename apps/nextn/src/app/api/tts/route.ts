import { NextResponse } from 'next/server';
import { checkLimits, LIMIT_MESSAGE } from '@/lib/rate-limit';

/**
 * Natural-sounding speech (Azure neural text-to-speech) for listening
 * practice, review cards and the tutor. Uses the same AZURE_SPEECH_KEY /
 * AZURE_SPEECH_REGION (or AZURE_SPEECH_ENDPOINT) as pronunciation scoring.
 *
 * GET  → { configured }            (no secrets)
 * POST { lang, text, rate } → audio/mpeg
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VOICE = {
  english: { locale: 'en-US', name: process.env.AZURE_TTS_VOICE_EN || 'en-US-JennyNeural' },
  japanese: { locale: 'ja-JP', name: process.env.AZURE_TTS_VOICE_JA || 'ja-JP-NanamiNeural' },
} as const;

function configured() {
  return !!process.env.AZURE_SPEECH_KEY && !!(process.env.AZURE_SPEECH_REGION || process.env.AZURE_SPEECH_ENDPOINT);
}

const xml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

async function verifyUser(token: string | null): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!token || !url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/app_me`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'x-session-token': token },
      body: '{}',
      cache: 'no-store',
    });
    const user = res.ok ? ((await res.json()) as { id?: string } | null) : null;
    return user?.id ?? null;
  } catch {
    return null;
  }
}

export async function GET() {
  return NextResponse.json({ configured: configured() });
}

export async function POST(req: Request) {
  if (!configured()) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const userId = await verifyUser(req.headers.get('x-session-token'));
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const limit = await checkLimits('TTS', userId);
  if (!limit.ok) return NextResponse.json({ error: 'rate_limited', message: LIMIT_MESSAGE[limit.reason!] }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { lang?: string; text?: string; rate?: number } | null;
  const voice = body?.lang === 'japanese' ? VOICE.japanese : body?.lang === 'english' ? VOICE.english : null;
  const text = (body?.text ?? '').trim();
  if (!voice || !text || text.length > 400) return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  const rate = Math.round((Math.min(1.3, Math.max(0.5, Number(body?.rate) || 1)) - 1) * 100);

  const ssml = `<speak version="1.0" xml:lang="${voice.locale}"><voice name="${voice.name}"><prosody rate="${rate}%">${xml(text)}</prosody></voice></speak>`;
  const endpoint = process.env.AZURE_SPEECH_ENDPOINT;
  const target = endpoint
    ? `${endpoint.replace(/\/$/, '')}/tts/cognitiveservices/v1`
    : `https://${process.env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`;

  try {
    const res = await fetch(target, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY!,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'my-web',
      },
      body: ssml,
      cache: 'no-store',
    });
    if (!res.ok) {
      console.error('[tts] upstream', res.status);
      return NextResponse.json({ error: 'upstream' }, { status: 502 });
    }
    return new NextResponse(await res.arrayBuffer(), {
      headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=604800' },
    });
  } catch {
    return NextResponse.json({ error: 'upstream' }, { status: 502 });
  }
}
