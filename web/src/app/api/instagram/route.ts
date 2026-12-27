import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { aiGate, noteAiError, recordUsage } from '@/lib/ai-control';
import { load } from '@/lib/company/store';
import { connect, disconnect, IgError, publish, publishPending, refreshToken, status } from '@/lib/instagram';
import { ownerId } from '@/lib/owner';
import { redisConfigured } from '@/lib/redis';

/**
 * Instagram control (owner only).
 *   GET → { connected, profile?, media?, drafts }
 *   POST { action: 'connect', token } | { action: 'disconnect' } | { action: 'refresh' }
 *        { action: 'publish', kind, urls, caption } | { action: 'pending', containerId }
 *        { action: 'caption', brief, kind } → { caption } (Claude Haiku 5.5)
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const CAPTION_MODEL = 'claude-haiku-5-5';
const json = (b: unknown, status = 200) => NextResponse.json(b, { status, headers: { 'Cache-Control': 'no-store' } });

const Body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('connect'), token: z.string().min(20).max(600) }),
  z.object({ action: z.literal('disconnect') }),
  z.object({ action: z.literal('refresh') }),
  z.object({ action: z.literal('publish'), kind: z.enum(['image', 'reel', 'carousel', 'story']), urls: z.array(z.string().max(2000)).min(1).max(10), caption: z.string().max(2200).default('') }),
  z.object({ action: z.literal('pending'), containerId: z.string().max(40) }),
  z.object({ action: z.literal('caption'), brief: z.string().min(3).max(4000), kind: z.enum(['image', 'reel', 'carousel', 'story']).default('image') }),
]);

/** Finished Instagram-company work that can become a post. */
async function drafts(uid: string) {
  const s = await load(uid, 'instagram');
  if (!s || s === 'error') return [];
  return s.tasks
    .filter(t => t.deliverable && t.status === 'done' && t.ceo !== 'rejected')
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 12)
    .map(t => ({ id: t.id, type: t.type, title: t.deliverable!.title, content: t.deliverable!.content.slice(0, 6000) }));
}

async function caption(brief: string, kind: string): Promise<string> {
  const gate = await aiGate('instagram');
  if (!gate.ok) throw new IgError(gate.message, gate.status);
  try {
    const res = await new Anthropic().messages.create({
      model: CAPTION_MODEL,
      max_tokens: 2000,
      system:
        'You write Instagram captions. Output only the caption text, no preamble. Language: the language of the brief (Mongolian Cyrillic by default). Structure: a scroll-stopping first line (hook), 2-5 short lines of value, a clear call to action, then 5-12 relevant hashtags on the last line. Natural tone, no clickbait lies, at most 3 emoji. Under 1800 characters.',
      messages: [{ role: 'user', content: `Post type: ${kind}\nBrief / script:\n${brief}` }],
      output_config: { effort: 'low' },
    });
    void recordUsage('instagram', CAPTION_MODEL, res.usage);
    const text = res.content.flatMap(b => (b.type === 'text' ? [b.text] : [])).join('').trim();
    if (!text) throw new IgError('AI хоосон хариу буцаалаа.');
    return text.slice(0, 2200);
  } catch (e) {
    if (e instanceof IgError) throw e;
    if (e instanceof Anthropic.APIError && /credit balance/i.test(e.message)) {
      void noteAiError(e.message);
      throw new IgError('Anthropic кредит дууссан байна.', 402);
    }
    throw new IgError('AI caption бичиж чадсангүй.');
  }
}

export async function GET(req: Request) {
  const uid = await ownerId(req);
  if (!uid) return json({ error: 'unauthorized', message: 'Нэвтэрнэ үү.' }, 401);
  if (!redisConfigured()) return json({ error: 'not_configured', message: 'Upstash Redis тохируулаагүй байна.' }, 503);
  const d = await drafts(uid);
  try {
    return json({ ...(await status()), drafts: d });
  } catch (e) {
    return json({ connected: true, error: e instanceof Error ? e.message : 'Instagram алдаа', drafts: d });
  }
}

export async function POST(req: Request) {
  if (!(await ownerId(req))) return json({ error: 'unauthorized', message: 'Нэвтэрнэ үү.' }, 401);
  if (!redisConfigured()) return json({ error: 'not_configured', message: 'Upstash Redis тохируулаагүй байна.' }, 503);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'bad_request', message: 'Хүсэлтийн формат буруу байна.' }, 400);
  const b = parsed.data;
  try {
    switch (b.action) {
      case 'connect':
        return json({ connected: true, profile: await connect(b.token) });
      case 'disconnect':
        await disconnect();
        return json({ connected: false });
      case 'refresh':
        return json({ connected: true, profile: await refreshToken() });
      case 'publish':
        return json(await publish(b.kind, b.urls, b.caption));
      case 'pending':
        return json(await publishPending(b.containerId));
      case 'caption':
        return json({ caption: await caption(b.brief, b.kind) });
    }
  } catch (e) {
    if (e instanceof IgError) return json({ error: 'instagram', message: e.message }, e.status);
    console.error('[instagram]', e);
    return json({ error: 'upstream', message: 'Instagram-тай холбогдож чадсангүй.' }, 502);
  }
}
