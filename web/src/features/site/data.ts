'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSupabase } from '@/supabase';
import { getSessionToken } from '@/supabase/client';
import { doc, encode, getDoc, updateDoc } from '@/supabase/db';
import { usePublicPortfolio } from '@/features/portfolio/public';
import type { UserProfile } from '@/lib/types';
import { EMPTY_EXTRAS, type SiteExtras } from '@/lib/site-extras';
import { githubLogin, type GithubData } from '@/lib/github/repos';
import { PUBLIC_PROFILE_FIELDS } from '@/lib/site-snapshot';

export type Profile = Partial<UserProfile>;

/** The owner's profile: live for the owner, the published copy for visitors. */
export function useProfile(): { profile: Profile; loading: boolean; update: (patch: Profile) => Promise<void> } {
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

  const update = useCallback(
    async (patch: Profile) => {
      if (!firestore || !user) throw new Error('Нэвтрээгүй байна.');
      setProfile(p => ({ ...p, ...patch }));
      await updateDoc(doc(firestore, 'users', user.uid), patch);
    },
    [firestore, user]
  );

  return { profile, loading, update };
}

type Row = { id?: string } & Record<string, unknown>;
const toDocs = (rows: Row[]) => rows.filter(r => r.id).map(({ id, ...rest }) => ({ id: id as string, data: encode(rest) as Record<string, unknown> }));

export type PublishState = 'idle' | 'publishing' | 'published' | 'error';

/**
 * While the owner looks at the portfolio, keep the public copy in step with
 * the live data, so visitors always see the same page. Sends only when
 * something changed.
 */
export function usePublishSnapshot(opts: { enabled: boolean; ready: boolean; profile: Profile; experiences: Row[]; education: Row[]; hobbies: Row[] }) {
  const { enabled, ready, profile, experiences, education, hobbies } = opts;
  const [state, setState] = useState<PublishState>('idle');
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!enabled || !ready || !profile.name) return;
    const pub: Record<string, unknown> = {};
    for (const k of PUBLIC_PROFILE_FIELDS) if (profile[k] !== undefined) pub[k] = profile[k];
    const snapshot = { profile: encode(pub), collections: { experiences: toDocs(experiences), education: toDocs(education), hobbies: toDocs(hobbies) } };
    const body = JSON.stringify({ snapshot });
    let hash = 0;
    for (let i = 0; i < body.length; i++) hash = (Math.imul(31, hash) + body.charCodeAt(i)) | 0;
    const sig = `${body.length}:${hash}`;
    if (localStorage.getItem('site-snapshot-sig') === sig) {
      setState('published');
      return;
    }
    const t = setTimeout(async () => {
      setState('publishing');
      try {
        const res = await fetch('/api/site/snapshot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' },
          body,
        });
        const d = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(d.message || 'Нийтэлж чадсангүй.');
        localStorage.setItem('site-snapshot-sig', sig);
        setState('published');
        setMessage('');
      } catch (e) {
        setState('error');
        setMessage((e as Error).message);
      }
    }, 1500);
    return () => clearTimeout(t);
  }, [enabled, ready, profile, experiences, education, hobbies]);
  return { state, message };
}

/**
 * Portfolio extras. `save(patch)` merges onto the latest saved copy, and saves
 * run one after another, so two quick edits never overwrite each other.
 */
export function useExtras() {
  const [extras, setExtras] = useState<SiteExtras>(EMPTY_EXTRAS);
  const [loaded, setLoaded] = useState(false);
  const latest = useRef<SiteExtras>(EMPTY_EXTRAS);
  const ready = useRef<Promise<void>>(Promise.resolve());
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => {
    // The owner reads past the shared cache, or a save seems to vanish on refresh.
    const url = getSessionToken() ? `/api/site?fresh=${Date.now()}` : '/api/site';
    ready.current = fetch(url, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (d?.extras) {
          latest.current = d.extras;
          setExtras(d.extras);
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  const save = useCallback((patch: Partial<SiteExtras>) => {
    const run = async () => {
      await ready.current;
      const next = { ...latest.current, ...patch };
      latest.current = next;
      setExtras(next);
      const res = await fetch('/api/site', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' },
        body: JSON.stringify({ extras: next }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.message || 'Хадгалж чадсангүй.');
      latest.current = d.extras;
      setExtras(d.extras);
    };
    const p = queue.current.then(run, run);
    queue.current = p.catch(() => {});
    return p;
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
