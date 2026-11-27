'use client';

import { useMemo } from 'react';
import { Medal } from 'lucide-react';
import type { WorkoutLog } from '@/lib/types';
import { toMillis } from '@/features/dashboard/data';
import { personalRecords } from './records';

/** Heaviest weight, most reps, best volume and longest session per exercise. */
export default function PersonalRecords({ logs }: { logs: WorkoutLog[] }) {
  const records = useMemo(() => personalRecords(logs.map(l => ({ ...l, at: toMillis(l.date) }))), [logs]);
  if (!records.length) return null;
  return (
    <section className="mt-6 border border-ink bg-surface/60 p-4">
      <h2 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">
        <Medal className="h-4 w-4 text-brand" aria-hidden /> Хувийн рекорд
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className="border-b border-ink/15 text-left text-[10px] uppercase tracking-[0.14em] text-ink/50">
              <th className="py-2 pr-3 font-semibold">Дасгал</th>
              <th className="py-2 pr-3 font-semibold">Хамгийн их жин</th>
              <th className="py-2 pr-3 font-semibold">Их давталт</th>
              <th className="py-2 pr-3 font-semibold">Их ачаалал</th>
              <th className="py-2 font-semibold">Удаа</th>
            </tr>
          </thead>
          <tbody>
            {records.slice(0, 12).map(r => (
              <tr key={r.exercise} className="border-b border-ink/10">
                <td className="py-2 pr-3">{r.exercise}</td>
                <td className="py-2 pr-3 tabular-nums">
                  {r.maxWeight ? `${r.maxWeight} кг` : '—'}
                  {r.maxWeightAt > 0 && <span className="ml-1 text-[11px] text-ink/45">{new Date(r.maxWeightAt).toLocaleDateString('mn-MN')}</span>}
                </td>
                <td className="py-2 pr-3 tabular-nums">{r.maxReps || '—'}</td>
                <td className="py-2 pr-3 tabular-nums">{r.bestVolume ? `${Math.round(r.bestVolume)} кг` : r.longest ? `${r.longest} мин` : '—'}</td>
                <td className="py-2 tabular-nums">{r.sessions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
