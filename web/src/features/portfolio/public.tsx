'use client';

/**
 * Read-only portfolio for visitors who are not logged in.
 *
 * Data comes from the `public_portfolio(owner_id)` database function
 * (defined in Supabase), which returns only the portfolio sections of
 * NEXT_PUBLIC_PORTFOLIO_OWNER_ID — and only when that user has switched
 * "public portfolio" on. Everything else stays private.
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getSupabaseClient } from '@/supabase/client';
import { decode } from '@/supabase/db';
import type { UserProfile } from '@/lib/types';

export type PublicCollection = 'education' | 'experiences' | 'hobbies' | 'blog';

export interface PublicDoc {
  id: string;
  data: Record<string, any>;
}

export interface PublicPortfolio {
  /** loading → ready | off (owner hasn't published) | not_configured | error */
  status: 'loading' | 'ready' | 'off' | 'not_configured' | 'error';
  profile: Partial<UserProfile> | null;
  collections: Record<PublicCollection, PublicDoc[]>;
}

const EMPTY: PublicPortfolio['collections'] = {
  education: [],
  experiences: [],
  hobbies: [],
  blog: [],
};

export const PORTFOLIO_OWNER_ID = process.env.NEXT_PUBLIC_PORTFOLIO_OWNER_ID || '';

let cache: Promise<PublicPortfolio> | null = null;

/** The copy the owner's browser published (see /api/site/snapshot). */
async function loadSnapshot(): Promise<PublicPortfolio | null> {
  try {
    const r = await fetch('/api/site/snapshot');
    if (!r.ok) return null;
    const { snapshot } = (await r.json()) as { snapshot?: { profile?: unknown; collections?: Record<string, { id: string; data: unknown }[]> } | null };
    if (!snapshot) return null;
    const col = (k: PublicCollection): PublicDoc[] => (snapshot.collections?.[k] ?? []).map(d => ({ id: d.id, data: decode(d.data) ?? {} }));
    return {
      status: 'ready',
      profile: (decode(snapshot.profile) ?? {}) as Partial<UserProfile>,
      collections: { education: col('education'), experiences: col('experiences'), hobbies: col('hobbies'), blog: [] },
    };
  } catch {
    return null;
  }
}

async function load(): Promise<PublicPortfolio> {
  const snap = await loadSnapshot();
  if (snap) return snap;
  if (!PORTFOLIO_OWNER_ID) return { status: 'not_configured', profile: null, collections: EMPTY };
  try {
    const { data, error } = await getSupabaseClient().rpc('public_portfolio', { owner_id: PORTFOLIO_OWNER_ID });
    if (error) {
      // Function missing → the SQL migration has not been run yet.
      const missing = error.code === 'PGRST202' || /function .* does not exist|Could not find the function/i.test(error.message);
      return { status: missing ? 'not_configured' : 'error', profile: null, collections: EMPTY };
    }
    if (!data) return { status: 'off', profile: null, collections: EMPTY };
    const raw = data as Record<string, any>;
    const col = (k: PublicCollection): PublicDoc[] =>
      (raw[k] ?? []).map((d: { id: string; data: unknown }) => ({ id: d.id, data: decode(d.data) ?? {} }));
    return {
      status: 'ready',
      profile: (decode(raw.profile) ?? {}) as Partial<UserProfile>,
      collections: {
        education: col('education'),
        experiences: col('experiences'),
        hobbies: col('hobbies'),
        blog: col('blog'),
      },
    };
  } catch {
    return { status: 'error', profile: null, collections: EMPTY };
  }
}

const Ctx = createContext<PublicPortfolio | null>(null);

/** Wrap visitor-facing pages. Loads once per page load. */
export function PublicPortfolioProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<PublicPortfolio>({ status: 'loading', profile: null, collections: EMPTY });
  useEffect(() => {
    let alive = true;
    cache ??= load();
    cache.then(v => alive && setValue(v));
    return () => {
      alive = false;
    };
  }, []);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Public data when rendered for a visitor; `null` for the logged-in owner. */
export function usePublicPortfolio(): PublicPortfolio | null {
  return useContext(Ctx);
}
