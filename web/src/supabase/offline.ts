'use client';

/**
 * Offline support for the document store.
 *
 *  - Every successful read is copied into IndexedDB on this device, so pages
 *    still show data without a connection.
 *  - Writes made offline go into a queue (and into the local copy at once);
 *    the queue is replayed in order when the connection comes back.
 *  - Conflicts: if a document changed on the server while this device was
 *    offline, field-level changes are merged (this device wins on fields both
 *    changed) and the server's version is kept as a conflict copy the user can
 *    restore from Settings.
 *
 * All functions fail soft: without IndexedDB (private mode, SSR) they do nothing.
 */

export type QueuedOp =
  | { kind: 'set'; path: string; data: Record<string, unknown>; merge: boolean; base: unknown; at: number; id?: number }
  | { kind: 'update'; path: string; updates: Record<string, unknown>; base: unknown; at: number; id?: number }
  | { kind: 'insert'; path: string; data: Record<string, unknown>; at: number; id?: number }
  | { kind: 'delete'; path: string; at: number; id?: number };

interface CachedRow {
  path: string;
  parent: string;
  data: unknown;
}

const DB_NAME = 'myword-offline';
const VERSION = 1;
export const SYNC_EVENT = 'myword:sync-state';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  dbPromise ??= new Promise(resolve => {
    try {
      const req = indexedDB.open(DB_NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('docs')) db.createObjectStore('docs', { keyPath: 'path' }).createIndex('parent', 'parent');
        if (!db.objectStoreNames.contains('queue')) db.createObjectStore('queue', { keyPath: 'id', autoIncrement: true });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function tx<T>(store: 'docs' | 'queue', mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<any> | void): Promise<T | undefined> {
  return openDb().then(
    db =>
      new Promise<T | undefined>(resolve => {
        if (!db) return resolve(undefined);
        try {
          const t = db.transaction(store, mode);
          const req = fn(t.objectStore(store));
          t.oncomplete = () => resolve(req ? req.result : undefined);
          t.onerror = () => resolve(undefined);
          t.onabort = () => resolve(undefined);
        } catch {
          resolve(undefined);
        }
      })
  );
}

const parentOf = (path: string) => path.split('/').slice(0, -1).join('/');

/* ── Local copy ───────────────────────────────────────── */

/** Store the server's rows for one collection, replacing what was cached for it. */
export async function cacheCollection(parent: string, rows: { path: string; data: unknown }[]) {
  const pending = await pendingPaths();
  await tx('docs', 'readwrite', s => {
    const keep = new Set(rows.map(r => r.path));
    const cursorReq = s.index('parent').openCursor(IDBKeyRange.only(parent));
    cursorReq.onsuccess = () => {
      const c = cursorReq.result;
      if (!c) return;
      const path = (c.value as CachedRow).path;
      // never drop a document that still has an unsent local change
      if (!keep.has(path) && !pending.has(path)) c.delete();
      c.continue();
    };
    for (const r of rows) if (!pending.has(r.path)) s.put({ path: r.path, parent, data: r.data } satisfies CachedRow);
  });
}

export async function cacheDoc(path: string, data: unknown | undefined) {
  if ((await pendingPaths()).has(path)) return;
  await tx('docs', 'readwrite', s => (data === undefined ? s.delete(path) : s.put({ path, parent: parentOf(path), data } satisfies CachedRow)));
}

export async function cachedDoc(path: string): Promise<{ found: boolean; data: unknown }> {
  const row = await tx<CachedRow | undefined>('docs', 'readonly', s => s.get(path) as IDBRequest<CachedRow | undefined>);
  return { found: !!row, data: row?.data };
}

export async function cachedCollection(parent: string): Promise<{ path: string; data: unknown }[]> {
  const rows = await tx<CachedRow[]>('docs', 'readonly', s => s.index('parent').getAll(IDBKeyRange.only(parent)) as IDBRequest<CachedRow[]>);
  return (rows ?? []).map(r => ({ path: r.path, data: r.data })).sort((a, b) => a.path.localeCompare(b.path));
}

async function putLocal(path: string, data: unknown | undefined) {
  await tx('docs', 'readwrite', s => (data === undefined ? s.delete(path) : s.put({ path, parent: parentOf(path), data } satisfies CachedRow)));
}

/* ── Queue ────────────────────────────────────────────── */

export async function queuedOps(): Promise<QueuedOp[]> {
  return ((await tx<QueuedOp[]>('queue', 'readonly', s => s.getAll() as IDBRequest<QueuedOp[]>)) ?? []).sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
}

async function pendingPaths() {
  return new Set((await queuedOps()).map(o => o.path));
}

/** Queue a write and apply it to the local copy so the UI shows it at once. */
export async function enqueue(op: QueuedOp, localAfter: unknown | undefined) {
  await tx('queue', 'readwrite', s => s.add(op));
  await putLocal(op.path, localAfter);
  announce();
}

export async function dequeue(id: number) {
  await tx('queue', 'readwrite', s => s.delete(id));
}

/** Forget everything stored on this device (on sign-out). */
export async function clearOfflineData() {
  await tx('queue', 'readwrite', s => s.clear());
  await tx('docs', 'readwrite', s => s.clear());
  announce();
}

/* ── Status for the UI ────────────────────────────────── */

export interface SyncState {
  online: boolean;
  pending: number;
  syncing: boolean;
}

let syncing = false;
export function setSyncing(v: boolean) {
  syncing = v;
  announce();
}

export async function syncState(): Promise<SyncState> {
  return { online: typeof navigator === 'undefined' ? true : navigator.onLine, pending: (await queuedOps()).length, syncing };
}

export function announce() {
  if (typeof window === 'undefined') return;
  void syncState().then(state => window.dispatchEvent(new CustomEvent<SyncState>(SYNC_EVENT, { detail: state })));
}

/* ── Pure helpers (tested) ────────────────────────────── */

export function isNetworkError(e: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  const msg = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  return /failed to fetch|networkerror|network request failed|load failed|fetch failed|err_internet_disconnected|timed? ?out/i.test(msg);
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const topLevel = (key: string) => key.split('.')[0];

/**
 * What to write when replaying a queued update or set, given the version this
 * device last saw (`base`) and what the server has now.
 *   - nothing changed on the server → apply as usual
 *   - server changed other fields   → merge, no conflict
 *   - server changed the same field → this device wins, `conflict` is true
 */
export function resolveReplay(
  op: Extract<QueuedOp, { kind: 'set' | 'update' }>,
  server: Record<string, unknown> | undefined,
  apply: (current: Record<string, unknown>, op: Extract<QueuedOp, { kind: 'set' | 'update' }>) => Record<string, unknown>
): { data: Record<string, unknown>; conflict: boolean } {
  const base = (op.base ?? undefined) as Record<string, unknown> | undefined;
  if (same(server, base)) return { data: apply(server ?? {}, op), conflict: false };
  const touched = op.kind === 'update' ? Object.keys(op.updates).map(topLevel) : Object.keys(op.data);
  const changedOnServer = new Set(
    [...new Set([...Object.keys(server ?? {}), ...Object.keys(base ?? {})])].filter(k => !same(server?.[k], base?.[k]))
  );
  const conflict = !!server && touched.some(k => changedOnServer.has(k) && k !== 'updatedAt');
  if (op.kind === 'set' && !op.merge) {
    // a full replace: keep the server's fields this device never had, take ours for the rest
    const extra = Object.fromEntries(Object.entries(server ?? {}).filter(([k]) => changedOnServer.has(k) && !(k in op.data)));
    return { data: { ...extra, ...apply({}, op) }, conflict };
  }
  return { data: apply(server ?? {}, op), conflict };
}
