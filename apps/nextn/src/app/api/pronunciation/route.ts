import { NextResponse } from 'next/server';
import { checkLimits, LIMIT_MESSAGE } from '@/lib/rate-limit';

/**
 * Pronunciation assessment via Azure AI Speech (REST, short audio).
 *
 * Env (server only):
 *   AZURE_SPEECH_KEY                       required
 *   AZURE_SPEECH_REGION   e.g. "eastasia"  — or —
 *   AZURE_SPEECH_ENDPOINT e.g. "https://<resource>.cognitiveservices.azure.com"
 *
 * Request: POST, body = 16 kHz mono 16-bit PCM WAV (≤ 30 s),
 *          query ?lang=english|japanese&ref=<reference text>,
 *          header x-session-token (the site's login token).
 * Without the env vars the endpoint answers 503 "not_configured" and the page
 * falls back to a clearly labelled transcript comparison.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LOCALE = { english: 'en-US', japanese: 'ja-JP' } as const;
const MAX_BYTES = 1_100_000; // ~34 s of 16 kHz 16-bit mono

export interface PronunciationWord {
  word: string;
  accuracy: number;
  error: 'None' | 'Omission' | 'Insertion' | 'Mispronunciation' | string;
}

export interface PronunciationResult {
  recognized: string;
  accuracy: number;
  fluency: number;
  completeness: number;
  pron: number;
  words: PronunciationWord[];
}

function fail(status: number, error: string, message: string) {
  return NextResponse.json({ error, message }, { status });
}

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
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string } | null;
    return user?.id ?? null;
  } catch {
    return null;
  }
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : 0);

export async function POST(req: Request) {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  const endpoint = process.env.AZURE_SPEECH_ENDPOINT;
  if (!key || (!region && !endpoint)) {
    return fail(503, 'not_configured', 'Дуудлагын үнэлгээ тохируулагдаагүй (AZURE_SPEECH_KEY / AZURE_SPEECH_REGION алга).');
  }
  const userId = await verifyUser(req.headers.get('x-session-token'));
  if (!userId) return fail(401, 'unauthorized', 'Нэвтэрсэн байх шаардлагатай.');
  const limit = await checkLimits('PRONUNCIATION', userId);
  if (!limit.ok) return fail(429, 'rate_limited', LIMIT_MESSAGE[limit.reason!]);

  const url = new URL(req.url);
  const lang = url.searchParams.get('lang') as keyof typeof LOCALE | null;
  const ref = (url.searchParams.get('ref') ?? '').trim();
  if (!lang || !(lang in LOCALE) || !ref || ref.length > 300) {
    return fail(400, 'bad_request', 'lang эсвэл ref буруу байна.');
  }

  const audio = await req.arrayBuffer();
  if (audio.byteLength < 2000 || audio.byteLength > MAX_BYTES) {
    return fail(400, 'bad_request', 'Бичлэг хэт богино эсвэл хэт урт байна (30 секундээс бага).');
  }

  const params = {
    ReferenceText: ref,
    GradingSystem: 'HundredMark',
    Granularity: 'Word',
    Dimension: 'Comprehensive',
    EnableMiscue: 'True',
  };
  const base = endpoint
    ? endpoint.replace(/\/$/, '') + '/stt'
    : `https://${region}.stt.speech.microsoft.com`;
  const target = `${base}/speech/recognition/conversation/cognitiveservices/v1?language=${LOCALE[lang]}&format=detailed`;

  let res: Response;
  try {
    res = await fetch(target, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
        Accept: 'application/json',
        'Pronunciation-Assessment': Buffer.from(JSON.stringify(params), 'utf8').toString('base64'),
      },
      body: audio,
      cache: 'no-store',
    });
  } catch {
    return fail(502, 'upstream', 'Яриа таних үйлчилгээнд холбогдож чадсангүй.');
  }
  if (!res.ok) {
    console.error('[pronunciation] upstream', res.status, (await res.text().catch(() => '')).slice(0, 300));
    return fail(502, 'upstream', `Яриа таних үйлчилгээ алдаа буцаалаа (${res.status}).`);
  }

  const json = (await res.json()) as any;
  if (json.RecognitionStatus !== 'Success' || !json.NBest?.length) {
    return fail(422, 'no_speech', 'Яриа танигдсангүй. Микрофонд ойрхон, тод ярина уу.');
  }
  const best = json.NBest[0];
  // Newer responses put scores on the NBest item, older ones under PronunciationAssessment.
  const pa = best.PronunciationAssessment ?? best;
  const result: PronunciationResult = {
    recognized: best.Display ?? json.DisplayText ?? '',
    accuracy: num(pa.AccuracyScore),
    fluency: num(pa.FluencyScore),
    completeness: num(pa.CompletenessScore),
    pron: num(pa.PronScore),
    words: (best.Words ?? []).map((w: any) => {
      const wa = w.PronunciationAssessment ?? w;
      return { word: w.Word, accuracy: num(wa.AccuracyScore), error: wa.ErrorType ?? 'None' };
    }),
  };
  return NextResponse.json(result);
}

/** Lets the page know whether real scoring is available (no secrets exposed). */
export async function GET() {
  const configured =
    !!process.env.AZURE_SPEECH_KEY && !!(process.env.AZURE_SPEECH_REGION || process.env.AZURE_SPEECH_ENDPOINT);
  return NextResponse.json({ configured });
}
