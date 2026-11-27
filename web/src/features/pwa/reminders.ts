'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSessionToken } from '@/supabase/client';
import { dayKey } from '@/features/study/dates';
import { useSyncedState } from '@/hooks/use-synced-state';
import { DEFAULT_PREFS, sanitizePrefs, type ReminderPrefs, type ReminderSlot } from '@/lib/reminders';
import { PUSH_CHANGED, SENT_KEY } from './AgendaSync';

const ACTIVITY_KEY = 'reminder-activity-day';

function urlBase64ToUint8Array(base64: string) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

const headers = () => ({ 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' });

/**
 * Tells the server "studied today" at most once per day per browser, so the
 * evening reminder is skipped. Cheap no-op when reminders are not set up.
 */
export function markStudiedToday() {
  if (typeof window === 'undefined') return;
  const day = dayKey();
  try {
    if (localStorage.getItem(ACTIVITY_KEY) === day) return;
    localStorage.setItem(ACTIVITY_KEY, day);
  } catch {
    return;
  }
  fetch('/api/push/activity', { method: 'POST', headers: headers(), body: JSON.stringify({ day }) }).catch(() => {});
}

/** Daily reminder toggle state for the dashboard. */
export function useReminders() {
  const [state, setState] = useState<'unsupported' | 'unconfigured' | 'off' | 'on' | 'denied' | 'busy'>('busy');
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [storedPrefs, setPrefsState] = useSyncedState<ReminderPrefs>('reminder-prefs', DEFAULT_PREFS);
  // Older saved prefs have no `alerts`; normalise so the UI always has every field
  const prefs = useMemo(() => sanitizePrefs(storedPrefs), [storedPrefs]);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setState('unsupported');
      return;
    }
    let alive = true;
    (async () => {
      const cfg = await fetch('/api/push/subscribe').then(r => r.json()).catch(() => ({ configured: false }));
      if (!alive) return;
      if (!cfg.configured) return setState('unconfigured');
      setPublicKey(cfg.publicKey);
      if (Notification.permission === 'denied') return setState('denied');
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (alive) setState(sub ? 'on' : 'off');
    })();
    return () => {
      alive = false;
    };
  }, []);

  const enable = useCallback(async () => {
    if (!publicKey) return;
    setState('busy');
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return setState(perm === 'denied' ? 'denied' : 'off');
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) }));
      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ subscription: sub.toJSON(), prefs }),
      });
      setState(res.ok ? 'on' : 'off');
      if (res.ok) {
        try {
          localStorage.removeItem(SENT_KEY); // send the agenda again for the new subscription
        } catch {
          /* ignore */
        }
        window.dispatchEvent(new Event(PUSH_CHANGED));
      }
    } catch {
      setState('off');
    }
  }, [publicKey, prefs]);

  /** Change times/subjects; saved to the account and pushed to the server. */
  const setPrefs = useCallback(
    (next: ReminderPrefs) => {
      setPrefsState(next);
      if (state === 'on') {
        fetch('/api/push/subscribe', { method: 'PATCH', headers: headers(), body: JSON.stringify({ prefs: next }) }).catch(() => {});
      }
    },
    [state, setPrefsState]
  );

  /** Send one notification to this device right now. */
  const sendTest = useCallback(async (slot: ReminderSlot = 'evening') => {
    const res = await fetch('/api/push/test', { method: 'POST', headers: headers(), body: JSON.stringify({ slot }) }).catch(() => null);
    return !!res?.ok;
  }, []);

  const disable = useCallback(async () => {
    setState('busy');
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      await (await reg?.pushManager.getSubscription())?.unsubscribe();
      await fetch('/api/push/subscribe', { method: 'DELETE', headers: headers() });
    } finally {
      setState('off');
      window.dispatchEvent(new Event(PUSH_CHANGED));
    }
  }, []);

  return { state, enable, disable, prefs, setPrefs, sendTest };
}
