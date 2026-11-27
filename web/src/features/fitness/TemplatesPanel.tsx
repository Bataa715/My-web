'use client';

import { useMemo, useState } from 'react';
import { ClipboardList, Loader2, Play, Save, Trash2 } from 'lucide-react';
import { useSyncedState } from '@/hooks/use-synced-state';
import { cn } from '@/lib/utils';
import { BUILT_IN_TEMPLATES, sanitizeTemplates, templateFromLogs, templateSummary, type WorkoutTemplate } from './templates';

interface Props {
  /** today's logs, offered as "save as template" */
  todayLogs: { exerciseName: string; sets?: number; repetitions?: number; weight?: number; duration?: number }[];
  categoryOf: (exercise: string) => string;
  /** logs every exercise of the template (creating missing exercises) */
  onStart: (t: WorkoutTemplate) => Promise<void>;
}

/** Ready-made routines and the user's own; one tap logs the whole workout. */
export default function TemplatesPanel({ todayLogs, categoryOf, onStart }: Props) {
  const [stored, setStored] = useSyncedState<unknown>('fitness-templates', []);
  const mine = useMemo(() => sanitizeTemplates(stored), [stored]);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [name, setName] = useState('');

  const start = async (t: WorkoutTemplate) => {
    setBusy(t.id);
    try {
      await onStart(t);
    } finally {
      setBusy(null);
    }
  };

  const saveToday = () => {
    const t = templateFromLogs(name || 'Миний дасгал', todayLogs, categoryOf);
    if (!t) return;
    setStored([...mine, t]);
    setName('');
  };

  const all = [...mine, ...BUILT_IN_TEMPLATES];

  return (
    <section className="border border-ink p-4">
      <h2 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">
        <ClipboardList className="h-4 w-4 text-brand" aria-hidden /> Дасгалын загвар
      </h2>
      <ul className="divide-y divide-ink/10">
        {all.map(t => (
          <li key={t.id} className="py-2">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setOpen(o => (o === t.id ? null : t.id))} className="min-w-0 flex-1 text-left" aria-expanded={open === t.id}>
                <span className="block truncate text-sm">{t.name}</span>
                <span className="text-[11px] text-ink/50">{templateSummary(t)}{!t.builtIn && ' · миний'}</span>
              </button>
              {!t.builtIn && (
                <button type="button" onClick={() => setStored(mine.filter(x => x.id !== t.id))} className="p-1.5 text-ink/40 hover:text-brand" aria-label={`${t.name} устгах`}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => start(t)}
                className="inline-flex items-center gap-1 bg-brand px-2.5 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50"
                title="Бүх дасгалыг өнөөдрөөр бүртгэх"
              >
                {busy === t.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />} Бүртгэх
              </button>
            </div>
            {open === t.id && (
              <ul className="mt-2 space-y-1 pl-2 text-xs text-ink/70">
                {t.exercises.map(e => (
                  <li key={e.name} className="flex justify-between gap-2">
                    <span className="truncate">{e.name}</span>
                    <span className="shrink-0 tabular-nums text-ink/50">
                      {e.duration ? `${e.sets > 1 ? `${e.sets}×` : ''}${e.duration} мин` : `${e.sets}×${e.repetitions}${e.weight ? ` · ${e.weight} кг` : ''}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <div className={cn('mt-3 border-t border-ink/10 pt-3', !todayLogs.length && 'opacity-60')}>
        <p className="mb-2 text-[11px] text-ink/55">{todayLogs.length ? 'Өнөөдрийн дасгалаа загвар болгох' : 'Өнөөдөр дасгал бүртгэсний дараа загвар болгон хадгална'}</p>
        <div className="flex gap-2">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Загварын нэр"
            aria-label="Загварын нэр"
            disabled={!todayLogs.length}
            className="min-w-0 flex-1 border border-ink/20 bg-surface px-2 py-1.5 text-xs outline-none focus:border-ink"
          />
          <button type="button" onClick={saveToday} disabled={!todayLogs.length} className="inline-flex items-center gap-1 border border-ink/30 px-2.5 text-xs hover:border-ink disabled:opacity-50">
            <Save className="h-3.5 w-3.5" /> Хадгалах
          </button>
        </div>
      </div>
    </section>
  );
}
