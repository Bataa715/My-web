'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSupabase } from '@/supabase';
import { getSessionToken } from '@/supabase/client';
import { doc, getDoc } from '@/supabase/db';
import { usePublicPortfolio } from '@/features/portfolio/public';
import type { UserProfile } from '@/lib/types';
import { EMPTY_EXTRAS, type SiteExtras } from '@/lib/site-extras';
import { githubLogin, type GithubData } from '@/lib/github/repos';

export type Profile = Partial<UserProfile>;

/** The owner's profile: live for the owner, the published copy for visitors. */
export function useProfile(): { profile: Profile; loading: boolean } {
  const { firestore, user } = useSupabase();
  const pub = usePublicPortfolio();
  const [profile, setProfile] = useState<Profile>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      if (pub && pub.status !== 'loading') {
        setProfile((pub.profile ?? {}) as Profile);
        setLoading(false);
      } else if (!pub) setLoading(false);
      return;
    }
    if (!firestore) return;
    let alive = true;
    getDoc(doc(firestore, 'users', user.uid))
      .then(s => alive && s.exists() && setProfile(s.data() as Profile))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [firestore, user, pub]);

  return { profile, loading };
}

export function useExtras() {
  const [extras, setExtras] = useState<SiteExtras>(EMPTY_EXTRAS);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    fetch('/api/site')
      .then(r => (r.ok ? r.json() : null))
      .then(d => d?.extras && setExtras(d.extras))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  const save = useCallback(async (next: SiteExtras) => {
    const res = await fetch('/api/site', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' },
      body: JSON.stringify({ extras: next }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d.message || 'Хадгалж чадсангүй.');
    setExtras(d.extras);
  }, []);
  return { extras, loaded, save };
}

export function useGithub(source: string | undefined) {
  const login = githubLogin(source);
  const [data, setData] = useState<GithubData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!login) return;
    let alive = true;
    setLoading(true);
    setError(null);
    fetch(`/api/github?user=${encodeURIComponent(login)}`)
      .then(async r => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.message || 'GitHub ачаалж чадсангүй.');
        if (alive) setData(d as GithubData);
      })
      .catch(e => alive && setError((e as Error).message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [login]);
  return { login, data, error, loading };
}

// ---------------------------------------------------------------- dates

/** Timestamp-like values from the DB (Date, {toDate}, {seconds}, ISO, ms) → Date. */
export function toDate(v: unknown): Date | null {
  if (!v) return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  if (typeof v === 'object') {
    const o = v as { toDate?: () => Date; seconds?: number };
    if (typeof o.toDate === 'function') return o.toDate();
    if (typeof o.seconds === 'number') return new Date(o.seconds * 1000);
    return null;
  }
  const d = new Date(v as string | number);
  return Number.isNaN(d.getTime()) ? null : d;
}

const MONTHS = ['1-р сар', '2-р сар', '3-р сар', '4-р сар', '5-р сар', '6-р сар', '7-р сар', '8-р сар', '9-р сар', '10-р сар', '11-р сар', '12-р сар'];
export const fmtMonth = (d: Date | null) => (d ? `${d.getFullYear()} · ${MONTHS[d.getMonth()]}` : '');

/** Total years worked, overlapping jobs counted once. */
export function yearsOfExperience(ranges: { start: Date | null; end: Date | null }[]): number {
  const now = Date.now();
  const iv = ranges
    .filter(r => r.start)
    .map(r => [r.start!.getTime(), Math.min(now, (r.end ?? new Date()).getTime())] as const)
    .filter(([a, b]) => b > a)
    .sort((a, b) => a[0] - b[0]);
  let total = 0;
  let cur: [number, number] | null = null;
  for (const [a, b] of iv) {
    if (!cur || a > cur[1]) {
      if (cur) total += cur[1] - cur[0];
      cur = [a, b];
    } else cur[1] = Math.max(cur[1], b);
  }
  if (cur) total += cur[1] - cur[0];
  return total / (365.25 * 86_400_000);
}

export function duration(start: Date | null, end: Date | null): string {
  if (!start) return '';
  const months = Math.max(1, Math.round(((end ?? new Date()).getTime() - start.getTime()) / (30.44 * 86_400_000)));
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y ? `${y} жил` : '', m ? `${m} сар` : ''].filter(Boolean).join(' ');
}
