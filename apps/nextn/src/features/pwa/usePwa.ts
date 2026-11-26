'use client';

import { useCallback, useEffect, useState } from 'react';

/** The browser's deferred install prompt (Chrome / Edge / Android). */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const READY_EVENT = 'pwa-install-ready';
let deferred: BeforeInstallPromptEvent | null = null;

/**
 * Called once from the root layout. Registers the service worker (production
 * only) and keeps the install prompt, which the browser fires only once and
 * often before the menu that offers "Install" has been opened.
 */
export function initPwa() {
  if (typeof window === 'undefined') return;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    window.dispatchEvent(new Event(READY_EVENT));
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    window.dispatchEvent(new Event(READY_EVENT));
  });
  if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/**
 * `mode`:
 *  - 'prompt'    the browser can show its install dialog → call install()
 *  - 'ios'       Safari: must use Share → Add to Home Screen (show a hint)
 *  - 'installed' already running as an app
 *  - 'manual'    no prompt available (e.g. Firefox, or already dismissed)
 */
export function useInstallApp() {
  const [mode, setMode] = useState<'prompt' | 'ios' | 'installed' | 'manual'>('manual');

  useEffect(() => {
    const update = () =>
      setMode(isStandalone() ? 'installed' : deferred ? 'prompt' : isIos() ? 'ios' : 'manual');
    update();
    window.addEventListener(READY_EVENT, update);
    return () => window.removeEventListener(READY_EVENT, update);
  }, []);

  const install = useCallback(async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null;
    window.dispatchEvent(new Event(READY_EVENT));
    return outcome === 'accepted';
  }, []);

  return { mode, install };
}
