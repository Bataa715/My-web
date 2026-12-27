import { sessionUserId } from './redis';

/**
 * The site has one account: its owner. Admin APIs (AI switchboard, Instagram,
 * security news refresh) accept only that user. PORTFOLIO_OWNER_ID (server) or
 * NEXT_PUBLIC_PORTFOLIO_OWNER_ID pins the id; without it any signed-in user
 * counts, which is the same thing while sign-ups are closed.
 */
export const OWNER_ID = process.env.PORTFOLIO_OWNER_ID || process.env.NEXT_PUBLIC_PORTFOLIO_OWNER_ID || '';

export async function ownerId(req: Request): Promise<string | null> {
  const uid = await sessionUserId(req.headers.get('x-session-token'));
  if (!uid) return null;
  if (OWNER_ID && uid !== OWNER_ID) return null;
  return uid;
}

/** Cron calls come from Vercel with the shared secret. */
export function isCron(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  return !!secret && req.headers.get('authorization') === `Bearer ${secret}`;
}
