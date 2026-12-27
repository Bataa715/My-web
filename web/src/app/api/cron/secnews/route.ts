import { NextResponse } from 'next/server';
import { isCron } from '@/lib/owner';
import { buildDigest, checkUrgent } from '@/lib/secnews/digest';

/**
 * Security news (Vercel Cron, see vercel.json):
 *   ?mode=urgent  several times a day → instant push for new exploited / CVSS 9.8+ bugs (no AI)
 *   ?mode=digest  19:00 Ulaanbaatar   → the evening brief in Mongolian (one Claude call)
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function GET(req: Request) {
  if (!isCron(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const mode = new URL(req.url).searchParams.get('mode');
  if (mode === 'digest') {
    // the urgent check first, so nothing exploited waits for the brief
    const urgent = await checkUrgent();
    const d = await buildDigest();
    return NextResponse.json({ ok: true, day: d.day, vulns: d.vulns.length, news: d.news.length, ai: !!d.ai, note: d.aiNote, urgent, errors: d.errors });
  }
  return NextResponse.json({ ok: true, ...(await checkUrgent()) });
}
