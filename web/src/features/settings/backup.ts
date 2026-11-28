import { collection, doc, getDoc, getDocs, setDoc, type DocumentData, type Firestore } from '@/supabase/db';

/** Every collection the app keeps under `users/<uid>/`. */
export const USER_COLLECTIONS = [
  'todos', 'poems', 'notes', 'journal', 'ideas', 'bookmarks', 'goals', 'events',
  'finances', 'budgets', 'subscriptions', 'books', 'snippets', 'aiConversations',
  'workoutLogs', 'bodyStats', 'fitnessExercises', 'activity', 'appState', 'settings',
  'projects', 'skills', 'education', 'experiences', 'hobbies', 'certificates', 'blog', 'englishGrammar', 'japaneseGrammar', 'syncConflicts', 'writings',
] as const;

export interface Backup {
  app: 'MyWord';
  version: 1;
  exportedAt: string;
  uid: string;
  profile: DocumentData | null;
  collections: Record<string, { id: string; data: DocumentData }[]>;
}

export async function exportUserData(fs: Firestore, uid: string): Promise<Backup> {
  const profileSnap = await getDoc(doc(fs, 'users', uid));
  const collections: Backup['collections'] = {};
  for (const name of USER_COLLECTIONS) {
    const snap = await getDocs(collection(fs, `users/${uid}/${name}`));
    if (snap.docs.length) collections[name] = snap.docs.map(d => ({ id: d.id, data: d.data() }));
  }
  return {
    app: 'MyWord',
    version: 1,
    exportedAt: new Date().toISOString(),
    uid,
    profile: profileSnap.exists() ? (profileSnap.data() ?? null) : null,
    collections,
  };
}

/** Check a backup file before writing anything. Returns an error message or null. */
export function validateBackup(v: unknown): string | null {
  const b = v as Partial<Backup>;
  if (!b || typeof b !== 'object' || b.app !== 'MyWord' || b.version !== 1) return 'Энэ MyWord-ийн нөөц файл биш байна.';
  if (!b.collections || typeof b.collections !== 'object') return 'Файлд өгөгдөл алга.';
  for (const [name, docs] of Object.entries(b.collections)) {
    if (!(USER_COLLECTIONS as readonly string[]).includes(name)) return `Танихгүй хэсэг: ${name}`;
    if (!Array.isArray(docs) || docs.some(d => !d || typeof d.id !== 'string' || !/^[\w.~:@-]{1,200}$/.test(d.id) || typeof d.data !== 'object')) {
      return `«${name}» хэсгийн бичлэг буруу байна.`;
    }
  }
  return null;
}

/**
 * Restore into the signed-in user's own space only (the uid in the file is
 * ignored). Existing documents with the same id are overwritten; others stay.
 */
export async function restoreUserData(fs: Firestore, uid: string, b: Backup, onProgress?: (done: number, total: number) => void) {
  const all = Object.entries(b.collections).flatMap(([name, docs]) => docs.map(d => ({ name, ...d })));
  let done = 0;
  for (const d of all) {
    await setDoc(doc(fs, `users/${uid}/${d.name}`, d.id), d.data);
    onProgress?.(++done, all.length);
  }
  return all.length;
}
