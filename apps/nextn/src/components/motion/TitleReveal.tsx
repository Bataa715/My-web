'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Marks `.portal-title` headings and `.reveal-block` / `.reveal-stagger`
 * containers with data-inview when they scroll into view;
 * the CSS in globals.css draws the rule lines and settles the letters.
 * Mounted once in the layout, re-scans on route change.
 */
export default function TitleReveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.inview = 'true';
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px' }
    );
    const scan = () =>
      document.querySelectorAll<HTMLElement>(
        '.portal-title:not([data-inview]), .reveal-block:not([data-inview]), .reveal-stagger:not([data-inview])'
      ).forEach(el => {
        if (el.dataset.reveal) return;
        el.dataset.reveal = 'true';
        io.observe(el);
      });
    scan();
    // Sections load lazily — pick up titles added later.
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
  return null;
}
