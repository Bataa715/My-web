'use client';

import Link from 'next/link';
import { SITE_NAME } from '@/lib/brand';

interface AuthShellProps {
  title: string;
  subtitle: string;
  switchLabel?: string;
  switchHref?: string;
  switchCta?: string;
  children: React.ReactNode;
}

export default function AuthShell({
  title,
  subtitle,
  switchLabel,
  switchHref,
  switchCta,
  children,
}: AuthShellProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden text-ink">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-[420px] w-[620px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />

      <div className="relative flex min-h-screen items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          <div className="mb-10 flex flex-col items-center">
            <Link
              href="/"
              className="brand-mark group flex items-baseline gap-2 text-4xl font-bold text-ink sm:text-5xl"
            >
              {SITE_NAME}
              <span aria-hidden className="h-3 w-3 rounded-full bg-brand shadow-[0_0_16px_var(--brand)] transition-transform duration-500 group-hover:scale-150" />
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-surface/80 px-6 py-8 shadow-[0_30px_80px_-30px_#000] backdrop-blur-xl sm:px-8">
            <span aria-hidden className="absolute left-0 top-10 h-32 w-[2px] bg-linear-to-b from-transparent via-brand to-transparent" />
            <div className="mb-6">
              <h1 className="text-xl font-bold tracking-tight">{title}</h1>
              <p className="mt-1 text-sm text-ink/55">{subtitle}</p>
            </div>

            {children}

            <div className="mt-6 border-t border-ink/10 pt-5 text-center text-sm text-ink/55">
              {switchHref ? (
                <>
                  {switchLabel}{' '}
                  <Link href={switchHref} className="font-semibold text-brand">
                    {switchCta}
                  </Link>
                </>
              ) : (
                <Link href="/" className="hover:text-ink">
                  ← Портфолио руу буцах
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
