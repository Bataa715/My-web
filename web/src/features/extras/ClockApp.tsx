'use client';

import { useEffect, useMemo, useState } from 'react';
import { Globe2, Plus, X } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useSyncedState } from '@/hooks/use-synced-state';
import { EmptyState, fieldClass, ghostButton, iconButton } from '@/components/common/workspace-ui';
import { formatOffset, isValidZone, tzOffsetMinutes } from './model';

const DEFAULT_ZONES = ['Asia/Ulaanbaatar', 'Asia/Tokyo', 'Europe/London', 'America/New_York'];
const LABELS: Record<string, string> = {
  'Asia/Ulaanbaatar': 'Улаанбаатар',
  'Asia/Tokyo': 'Токио',
  'Asia/Seoul': 'Сөүл',
  'Asia/Shanghai': 'Бээжин',
  'Europe/London': 'Лондон',
  'Europe/Berlin': 'Берлин',
  'Europe/Moscow': 'Москва',
  'America/New_York': 'Нью-Йорк',
  'America/Los_Angeles': 'Лос-Анжелес',
  'Australia/Sydney': 'Сидней',
};

function allZones(): string[] {
  try {
    return (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone');
  } catch {
    return Object.keys(LABELS);
  }
}

/** Several time zones side by side, plus "what time is X there?" conversion. */
export default function ClockApp() {
  const [zones, setZones] = useSyncedState<string[]>('world-clocks', DEFAULT_ZONES);
  const [now, setNow] = useState<Date | null>(null);
  const [pick, setPick] = useState('');
  const [compare, setCompare] = useState('');
  const localZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);
  const options = useMemo(allZones, []);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // "Compare" moment: a chosen local time today, else now.
  const at = useMemo(() => {
    if (!compare || !now) return now;
    const [h, m] = compare.split(':').map(Number);
    const d = new Date(now);
    d.setHours(h, m, 0, 0);
    return d;
  }, [compare, now]);

  const localOffset = at ? tzOffsetMinutes(localZone, at) : 0;

  return (
    <ToolPageShell title="Дэлхийн цаг" description="Хэд хэдэн цагийн бүсийг зэрэг харж, цаг хөрвүүлэх." breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/hub#tools' }, { label: 'Дэлхийн цаг' }]}>
      <div className="flex flex-wrap items-end gap-3 border border-ink bg-surface/70 p-4">
        <label className="text-xs text-ink/60">
          Цагийн бүс нэмэх
          <div className="mt-1 flex gap-2">
            <input list="tz-list" value={pick} onChange={e => setPick(e.target.value)} placeholder="Europe/Paris" className={fieldClass} aria-label="Цагийн бүс" />
            <datalist id="tz-list">{options.map(z => <option key={z} value={z} />)}</datalist>
            <button type="button" disabled={!isValidZone(pick) || zones.includes(pick)} onClick={() => { setZones(z => [...z, pick]); setPick(''); }} className={ghostButton}><Plus className="h-3.5 w-3.5" /> Нэмэх</button>
          </div>
        </label>
        <label className="text-xs text-ink/60">
          Миний цагаар ({localZone})
          <div className="mt-1 flex gap-2">
            <input type="time" value={compare} onChange={e => setCompare(e.target.value)} className={fieldClass} aria-label="Харьцуулах цаг" />
            {compare && <button type="button" onClick={() => setCompare('')} className={ghostButton}>Одоо</button>}
          </div>
        </label>
      </div>

      {zones.length === 0 ? (
        <EmptyState icon={Globe2} text="Цагийн бүс нэмнэ үү." />
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {zones.map(z => {
            if (!at || !isValidZone(z)) return null;
            const off = tzOffsetMinutes(z, at);
            const diff = (off - localOffset) / 60;
            return (
              <li key={z} className="relative border border-ink/20 bg-surface/70 p-4">
                <button type="button" onClick={() => setZones(list => list.filter(x => x !== z))} className={`${iconButton} absolute right-1 top-1`} aria-label={`${z} хасах`}><X className="h-4 w-4" /></button>
                <p className="text-sm font-medium">{LABELS[z] ?? z.split('/').pop()?.replace(/_/g, ' ')}</p>
                <p className="text-[11px] text-ink/45">{z} · {formatOffset(off)}</p>
                <p className="mt-2 text-4xl tabular-nums" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
                  {at.toLocaleTimeString('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit', ...(compare ? {} : { second: '2-digit' }) })}
                </p>
                <p className="text-xs text-ink/55">
                  {at.toLocaleDateString('mn-MN', { timeZone: z, weekday: 'long', month: 'long', day: 'numeric' })} ·{' '}
                  {diff === 0 ? 'танай цаг' : `${diff > 0 ? '+' : ''}${diff} цаг`}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </ToolPageShell>
  );
}
