'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/** Ulaanbaatar's coordinates, shown as a technical label. */
export const UB_COORDS = '47°55′N 106°55′E';

/** Live local time in Ulaanbaatar (hh:mm:ss), ticking once a second; empty until mounted. */
export function LocalTime({ seconds = true, className }: { seconds?: boolean; className?: string }) {
  const [now, setNow] = useState<string>('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ulaanbaatar', hour: '2-digit', minute: '2-digit', second: seconds ? '2-digit' : undefined, hour12: false });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, [seconds]);
  return (
    <span data-no-translate className={cn('tabular-nums', className)} suppressHydrationWarning>
      {now || (seconds ? '--:--:--' : '--:--')}
    </span>
  );
}

