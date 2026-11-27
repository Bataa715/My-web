'use client';

import { useEffect, useState } from 'react';
import { CloudOff, Loader2, RefreshCw } from 'lucide-react';
import { SYNC_EVENT, syncState, type SyncState } from '@/supabase/offline';
import { flushPendingWrites } from '@/supabase/db';

/**
 * Small status pill: shows when this device is offline (changes are kept and
 * sent later) or still has changes waiting to be sent. Hidden otherwise.
 */
export default function SyncIndicator() {
  const [state, setState] = useState<SyncState>({ online: true, pending: 0, syncing: false });

  useEffect(() => {
    const update = () => void syncState().then(setState);
    const onEvent = (e: Event) => setState((e as CustomEvent<SyncState>).detail);
    update();
    window.addEventListener(SYNC_EVENT, onEvent);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener(SYNC_EVENT, onEvent);
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  if (state.online && state.pending === 0) return null;

  return (
    <div role="status" aria-live="polite" className="fixed bottom-4 left-4 z-50 flex items-center gap-2 border border-ink bg-paper px-3 py-2 text-xs shadow-[3px_3px_0_0_var(--ink)] print:hidden">
      {!state.online ? (
        <>
          <CloudOff className="h-3.5 w-3.5 text-brand" aria-hidden />
          <span>
            Офлайн{state.pending > 0 ? ` · ${state.pending} өөрчлөлт хадгалагдсан, холбогдмогц илгээнэ` : ' · хийсэн өөрчлөлт хадгалагдаж, дараа нь илгээгдэнэ'}
          </span>
        </>
      ) : state.syncing ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" aria-hidden />
          <span>{state.pending} өөрчлөлт илгээж байна…</span>
        </>
      ) : (
        <>
          <span>{state.pending} өөрчлөлт илгээгдээгүй</span>
          <button type="button" onClick={() => void flushPendingWrites()} className="inline-flex items-center gap-1 text-brand hover:underline">
            <RefreshCw className="h-3 w-3" aria-hidden /> Одоо илгээх
          </button>
        </>
      )}
    </div>
  );
}
