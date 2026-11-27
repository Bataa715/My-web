'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSupabase } from '@/supabase';
import { doc, getDoc, updateDoc, type DocumentData } from '@/supabase/db';
import { useCollection, num, str, strList, type Stored } from '@/hooks/use-collection';
import { usePublicPortfolio, type PublicCollection } from './public';
import { normalizeHidden, normalizeOrder, type SectionId } from './layout';

/* ── Certificates ─────────────────────────────────────── */

export interface Certificate extends Stored {
  title: string;
  issuer: string;
  /** YYYY-MM or YYYY-MM-DD */
  date: string;
  url: string;
  credentialId: string;
  image: string;
}

export const toCertificate = (id: string, d: DocumentData): Certificate => ({
  id,
  title: str(d.title),
  issuer: str(d.issuer),
  date: str(d.date),
  url: str(d.url),
  credentialId: str(d.credentialId),
  image: str(d.image),
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

/* ── Blog ─────────────────────────────────────────────── */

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

/** Section order and hidden sections from the profile; `save` for the owner. */
export function usePortfolioLayout() {
  const { firestore, user } = useSupabase();
  const pub = usePublicPortfolio();
  const [saved, setSaved] = useState<{ order: unknown; hidden: unknown } | null>(null);

  useEffect(() => {
    if (!user) {
      setSaved(pub?.profile ? { order: pub.profile.sectionOrder, hidden: pub.profile.hiddenSections } : null);
      return;
    }
    if (!firestore) return;
    let alive = true;
    getDoc(doc(firestore, 'users', user.uid))
      .then(snap => {
        const d = snap.data() ?? {};
        if (alive) setSaved({ order: d.sectionOrder, hidden: d.hiddenSections });
      })
      .catch(() => alive && setSaved({ order: null, hidden: null }));
    return () => {
      alive = false;
    };
  }, [firestore, user, pub]);

  const order = useMemo(() => normalizeOrder(saved?.order), [saved]);
  const hidden = useMemo(() => normalizeHidden(saved?.hidden), [saved]);

  const save = useCallback(
    async (nextOrder: SectionId[], nextHidden: SectionId[]) => {
      setSaved({ order: nextOrder, hidden: nextHidden });
      if (firestore && user) await updateDoc(doc(firestore, 'users', user.uid), { sectionOrder: nextOrder, hiddenSections: nextHidden });
    },
    [firestore, user]
  );

  return { order, hidden, save, ready: saved !== null || (!user && pub?.status !== 'loading') };
}
