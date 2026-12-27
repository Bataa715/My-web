import { NextResponse } from 'next/server';
import { activeCompanies, doStep } from '@/lib/company/store';

/**
 * Daily work shift for the AI companies (Vercel Cron, see vercel.json): every
 * company with autopilot on gets a few steps of work, so there is progress and
 * a fresh report waiting even when the CEO never opened the office.
 * Called with "Authorization: Bearer <CRON_SECRET>".
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const STEPS_PER_RUN = 4;
const TIME_BUDGET_MS = 250_000;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const started = Date.now();
  const companies = await activeCompanies();
  let steps = 0;
  const errors: string[] = [];
  outer: for (const { uid, preset } of companies) {
    for (let i = 0; i < STEPS_PER_RUN; i++) {
      if (Date.now() - started > TIME_BUDGET_MS) break outer;
      const r = await doStep(uid, preset);
      if ('error' in r) {
        if (r.status !== 429 && r.status !== 409) errors.push(r.error);
        break;
      }
      steps++;
    }
  }
  return NextResponse.json({ companies: companies.length, steps, errors: errors.slice(0, 5) });
}
