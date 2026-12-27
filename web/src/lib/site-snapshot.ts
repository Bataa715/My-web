/**
 * A public copy of the owner's portfolio, published from the owner's own
 * browser and served to visitors. It does not depend on the
 * NEXT_PUBLIC_PORTFOLIO_OWNER_ID env var or the "portfolioPublic" flag.
 * Only the fields listed here ever leave the private account.
 */

export const PUBLIC_PROFILE_FIELDS = [
  'name',
  'bio',
  'profileImage',
  'role',
  'greeting',
  'homeHeroImage',
  'aboutHeroImage',
  'github',
  'instagram',
  'facebook',
  'email',
  'cvUrl',
  'personalInfo',
] as const;

export const SNAPSHOT_COLLECTIONS = ['experiences', 'education', 'hobbies'] as const;
export type SnapshotCollection = (typeof SNAPSHOT_COLLECTIONS)[number];

export interface SnapshotDoc {
  id: string;
  data: Record<string, unknown>;
}

export interface Snapshot {
  profile: Record<string, unknown>;
  collections: Record<SnapshotCollection, SnapshotDoc[]>;
  updatedAt: string;
}

/** Hard cap on the stored JSON so a bad client cannot fill Redis. */
export const SNAPSHOT_MAX_BYTES = 900_000;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Keep only the public fields and well-formed documents; null if nothing usable. */
export function cleanSnapshot(v: unknown): Snapshot | null {
  if (!isObj(v)) return null;
  const p = isObj(v.profile) ? v.profile : {};
  const profile: Record<string, unknown> = {};
  for (const k of PUBLIC_PROFILE_FIELDS) if (p[k] !== undefined && p[k] !== null && p[k] !== '') profile[k] = p[k];

  const cols = isObj(v.collections) ? v.collections : {};
  const collections = {} as Snapshot['collections'];
  for (const c of SNAPSHOT_COLLECTIONS) {
    const list = Array.isArray(cols[c]) ? (cols[c] as unknown[]) : [];
    collections[c] = list
      .filter((d): d is { id: unknown; data: unknown } => isObj(d))
      .filter(d => typeof d.id === 'string' && d.id.length > 0 && d.id.length < 100 && isObj(d.data))
      .slice(0, 60)
      .map(d => ({ id: d.id as string, data: d.data as Record<string, unknown> }));
  }
  if (!Object.keys(profile).length && SNAPSHOT_COLLECTIONS.every(c => !collections[c].length)) return null;
  return { profile, collections, updatedAt: new Date().toISOString() };
}
