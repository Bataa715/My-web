'use client';

/**
 * Called once from the root layout. Registers the service worker (production
 * only) for offline pages and push reminders. The site no longer offers its
 * own "install as app" button; browsers still show their native option.
 */
export function initPwa() {
  if (typeof window === 'undefined') return;
  if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
}
