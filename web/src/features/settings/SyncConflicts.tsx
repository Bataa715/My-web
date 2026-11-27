'use client';

import { useState } from 'react';
import { useSupabase } from '@/supabase';
import { deleteDoc, doc, setDoc, type DocumentData } from '@/supabase/db';
import { useUserCollection } from '@/features/dashboard/data';
import { ghostButton, primaryButton } from '@/components/common/workspace-ui';
import { useToast } from '@/hooks/use-toast';

const LABELS: Record<string, string> = {
  notes: 'Тэмдэглэл',
  todos: 'Даалгавар',
  poems: 'Шүлэг',
  journal: 'Өдрийн тэмдэглэл',
  goals: 'Зорилго',
  events: 'Календарь',
  appState: 'Тохиргоо/явц',
  finances: 'Санхүү',
};

const titleOf = (d: unknown) => {
  const o = (d ?? {}) as Record<string, unknown>;
  return String(o.title ?? o.task ?? o.name ?? '').slice(0, 60);
};

/**
 * Versions that were overwritten when offline changes from this device were
 * sent after the same document had changed elsewhere. Lets the user put the
 * other version back, or dismiss it.
 */
export default function SyncConflicts() {
  const { firestore, user } = useSupabase();
  const { toast } = useToast();
  const { docs, loading } = useUserCollection('syncConflicts', true);
  const [open, setOpen] = useState<string | null>(null);

  if (loading || docs.length === 0) {
    return <p className="text-xs text-ink/55">Зөрчил алга. Интернэтгүй үед хийсэн өөрчлөлт өөр төхөөрөмжийн өөрчлөлттэй давхцвал энд харагдана.</p>;
  }

  const dismiss = (id: string) => firestore && user && deleteDoc(doc(firestore, `users/${user.uid}/syncConflicts`, id));
  const restore = async (id: string, path: string, server: DocumentData) => {
    if (!firestore || !user || !path.startsWith(`users/${user.uid}/`)) return;
    await setDoc(doc(firestore, path), server);
    await dismiss(id);
    toast({ title: 'Нөгөө хувилбарыг сэргээлээ' });
  };

  return (
    <ul className="divide-y divide-ink/10 border border-ink/15">
      {[...docs]
        .sort((a, b) => Number(b.data.at) - Number(a.data.at))
        .map(({ id, data }) => {
          const path = String(data.path ?? '');
          const col = path.split('/')[2] ?? '';
          return (
            <li key={id} className="p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{LABELS[col] ?? col}</span>
                <span className="truncate text-ink/60">{titleOf(data.local) || titleOf(data.server) || path.split('/').pop()}</span>
                <span className="ml-auto text-[11px] text-ink/45">{new Date(Number(data.at)).toLocaleString('mn-MN')}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={() => setOpen(open === id ? null : id)} className={ghostButton}>{open === id ? 'Хаах' : 'Харьцуулах'}</button>
                <button type="button" onClick={() => void restore(id, path, data.server as DocumentData)} className={ghostButton}>Нөгөө хувилбарыг сэргээх</button>
                <button type="button" onClick={() => void dismiss(id)} className={primaryButton}>Миний хувилбарыг үлдээх</button>
              </div>
              {open === id && (
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  {(['local', 'server'] as const).map(k => (
                    <div key={k} className="min-w-0">
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/50">{k === 'local' ? 'Одоо хадгалагдсан (энэ төхөөрөмж)' : 'Нөгөө төхөөрөмжийн хувилбар'}</p>
                      <pre className="max-h-48 overflow-auto whitespace-pre-wrap border border-ink/10 bg-paper p-2 font-mono text-[11px]">{JSON.stringify(data[k], null, 2)}</pre>
                    </div>
                  ))}
                </div>
              )}
            </li>
          );
        })}
    </ul>
  );
}
