'use client';

import Link from 'next/link';
import { AOT_IMAGES } from '@/lib/aot-images';
import { SITE_NAME } from '@/lib/brand';

interface AuthShellProps {
  title: string;
  subtitle: string;
  switchLabel: string;
  switchHref: string;
  switchCta: string;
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
    <div className="relative min-h-screen w-full overflow-hidden bg-paper text-ink">
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center opacity-50"
        style={{ backgroundImage: `url(${AOT_IMAGES.portal})` }}
      />

      <div className="relative flex min-h-screen items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          <div className="mb-10 flex flex-col items-center">
            <Link
              href="/"
              className="brand-mark relative text-4xl text-ink sm:text-5xl"
            >
              {SITE_NAME}
              <span
                aria-hidden
                className="absolute left-[20%] right-[20%] -bottom-2 h-[3px] bg-brand"
              />
            </Link>
          </div>

          <div className="border border-ink bg-paper/90 px-6 py-8 sm:px-8">
            <div className="mb-6">
              <h1 className="text-xl font-bold tracking-tight">{title}</h1>
              <p className="mt-1 text-sm text-ink/55">{subtitle}</p>
            </div>

            {children}

            <div className="mt-6 border-t border-ink/20 pt-5 text-center text-sm text-ink/55">
              {switchLabel}{' '}
              <Link href={switchHref} className="font-semibold text-brand">
                {switchCta}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
