'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSupabase } from '@/supabase';
import { doc, getDoc, updateDoc, type DocumentData } from '@/supabase/db';
import { useCollection, num, str, strList, type Stored } from '@/hooks/use-collection';
import { usePublicPortfolio, type PublicCollection } from './public';

/* ── Certificates ─────────────────────────────────────── */

export interface BlogPost extends Stored {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  cover: string;
  tags: string[];
  published: boolean;
  /** epoch ms, set the first time it is published */
  publishedAt: number;
}

export const toPost = (id: string, d: DocumentData): BlogPost => ({
  id,
  title: str(d.title),
  slug: str(d.slug),
  excerpt: str(d.excerpt),
  body: str(d.body),
  cover: str(d.cover),
  tags: strList(d.tags),
  published: Boolean(d.published),
  publishedAt: num(d.publishedAt),
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

/**
 * One portfolio collection for both audiences: the owner gets live,
 * editable data; a visitor gets the read-only published copy.
 */
export function usePortfolioCollection<T extends Stored>(name: PublicCollection, normalize: (id: string, d: DocumentData) => T) {
  const { user } = useSupabase();
  const pub = usePublicPortfolio();
  const owner = useCollection<T>(name, normalize);
  const visitorItems = useMemo(() => (pub?.collections[name] ?? []).map(d => normalize(d.id, d.data)), [pub, name, normalize]);
  if (user) return { ...owner, readOnly: false };
  // Visitors: same shape, but the write functions do nothing (no signed-in user)
  return { ...owner, items: visitorItems, loading: !pub || pub.status === 'loading', readOnly: true };
}
