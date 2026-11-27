'use client';

import { useMemo, useState } from 'react';
import { BookHeart, Check, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { num, str, useCollection, type Stored } from '@/hooks/use-collection';
import { recordActivity } from '@/features/progress/recorder';
import { dayKey } from '@/features/study/dates';
import { EmptyState, SearchBox, fieldClass } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';

export interface JournalEntry extends Stored {
  /** 0 = not set, 1 (bad) … 5 (great) */
  mood: number;
  text: string;
  wins: string;
  lessons: string;
}

export const MOODS = [
  { v: 1, emoji: '😞', label: 'Муу' },
  { v: 2, emoji: '😕', label: 'Тааруу' },
  { v: 3, emoji: '😐', label: 'Дунд' },
  { v: 4, emoji: '🙂', label: 'Сайн' },
  { v: 5, emoji: '😄', label: 'Маш сайн' },
];

const toEntry = (id: string, d: Record<string, unknown>): JournalEntry => ({
  id,
  mood: num(d.mood),
  text: str(d.text),
  wins: str(d.wins),
  lessons: str(d.lessons),
  createdAt: num(d.createdAt),
  updatedAt: num(d.updatedAt),
});

const shiftDay = (day: string, by: number) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + by);
  return dayKey(d);
};

const prettyDay = (day: string) => {
  const d = new Date(`${day}T12:00:00`);
  return d.toLocaleDateString('mn-MN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
};

/** One entry per day (document id = YYYY-MM-DD), with mood, reflection, wins and lessons. */
export default function JournalApp() {
  const { items, loading, saving, add, update } = useCollection<JournalEntry>('journal', toEntry);
  const today = dayKey();
  const [day, setDay] = useState(today);
  const [query, setQuery] = useState('');
  const entry = items.find(e => e.id === day) ?? null;

  const history = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...items]
      .filter(e => e.text.trim() || e.wins.trim() || e.lessons.trim() || e.mood)
      .filter(e => !q || `${e.text} ${e.wins} ${e.lessons}`.toLowerCase().includes(q))
      .sort((a, b) => b.id.localeCompare(a.id));
  }, [items, query]);

  const last30 = useMemo(() => {
    const byDay = new Map(items.map(e => [e.id, e.mood]));
    return Array.from({ length: 30 }, (_, i) => {
      const d = shiftDay(today, i - 29);
      return { day: d, mood: byDay.get(d) ?? 0 };
    });
  }, [items, today]);
  const rated = last30.filter(d => d.mood);
  const avg = rated.length ? rated.reduce((s, d) => s + d.mood, 0) / rated.length : 0;

  /** Edit today's (or the chosen day's) entry, creating it on first keystroke. */
  const change = async (patch: Partial<JournalEntry>) => {
    if (!entry) {
      await add({ mood: 0, text: '', wins: '', lessons: '', ...patch }, day);
    } else update(entry.id, patch, 'mood' in patch);
    const text = patch.text ?? entry?.text ?? '';
    if (text.trim()) recordActivity('journal.entry', day, { label: 'Өдрийн тэмдэглэл бичсэн' });
  };

  const value = entry ?? { mood: 0, text: '', wins: '', lessons: '' };

  return (
    <ToolPageShell
      title="Өдрийн тэмдэглэл"
      description="Өдөр бүрийн сэтгэл санаа, бодол, амжилт, сургамжаа тэмдэглэ."
      breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Өдрийн тэмдэглэл' }]}
      className="max-w-6xl"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="border border-[#111] bg-white/70">
          <div className="flex items-center gap-2 border-b border-[#111]/15 px-3 py-2">
            <button type="button" onClick={() => setDay(d => shiftDay(d, -1))} className="p-2 text-[#111]/60 hover:text-[#111]" aria-label="Өмнөх өдөр"><ChevronLeft className="h-4 w-4" /></button>
            <p className="flex-1 text-center text-sm">{prettyDay(day)}</p>
            <button type="button" disabled={day >= today} onClick={() => setDay(d => shiftDay(d, 1))} className="p-2 text-[#111]/60 hover:text-[#111] disabled:opacity-30" aria-label="Дараагийн өдөр"><ChevronRight className="h-4 w-4" /></button>
            {day !== today && (
              <button type="button" onClick={() => setDay(today)} className="border border-[#111]/25 px-2 py-1 text-[11px] hover:border-[#111]">Өнөөдөр</button>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-[#c41212]" aria-label="Ачаалж байна" /></div>
          ) : (
            <div className="space-y-5 p-5 sm:p-7">
              <fieldset>
                <legend className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/55">Өнөөдрийн сэтгэл санаа</legend>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map(m => (
                    <button
                      key={m.v}
                      type="button"
                      onClick={() => change({ mood: value.mood === m.v ? 0 : m.v })}
                      aria-pressed={value.mood === m.v}
                      className={cn('flex flex-col items-center gap-0.5 border px-3 py-2 text-xs transition-colors', value.mood === m.v ? 'border-[#c41212] bg-[#c41212] text-white' : 'border-[#111]/20 hover:border-[#111]/50')}
                    >
                      <span className="text-2xl" aria-hidden>{m.emoji}</span>
                      {m.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/55">Өнөөдөр юу болов, юу бодов</span>
                <textarea value={value.text} onChange={e => change({ text: e.target.value })} rows={8} className={cn(fieldClass, 'resize-y leading-relaxed')} placeholder="Чөлөөтэй бич…" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/55">🏆 Амжилт</span>
                  <textarea value={value.wins} onChange={e => change({ wins: e.target.value })} rows={4} className={cn(fieldClass, 'resize-y')} placeholder="Өнөөдөр юуг сайн хийв?" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/55">💡 Сургамж</span>
                  <textarea value={value.lessons} onChange={e => change({ lessons: e.target.value })} rows={4} className={cn(fieldClass, 'resize-y')} placeholder="Юу сурав, юуг өөрөөр хийх вэ?" />
                </label>
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-[#111]/45" aria-live="polite">
                {saving ? <><Loader2 className="h-3 w-3 animate-spin" /> Хадгалж байна…</> : entry ? <><Check className="h-3 w-3" /> Хадгалагдсан</> : 'Бичиж эхлэхэд автоматаар хадгална.'}
              </p>
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="border border-[#111]/20 bg-white/70 p-4">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/55">Сүүлийн 30 хоногийн сэтгэл санаа</p>
            <div className="flex h-20 items-end gap-[3px]" role="img" aria-label={`Дундаж ${avg ? avg.toFixed(1) : 'өгөгдөлгүй'}`}>
              {last30.map(d => (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setDay(d.day)}
                  title={`${d.day}${d.mood ? ` · ${MOODS[d.mood - 1].label}` : ''}`}
                  className={cn('flex-1', d.mood ? 'bg-[#c41212]' : 'bg-[#111]/10', d.day === day && 'outline outline-1 outline-[#111]')}
                  style={{ height: `${d.mood ? 20 + d.mood * 16 : 8}%`, opacity: d.mood ? 0.45 + d.mood * 0.11 : 1 }}
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-[#111]/55">
              {rated.length ? `Дундаж: ${MOODS[Math.round(avg) - 1].emoji} ${avg.toFixed(1)} · ${rated.length} өдөр тэмдэглэсэн` : 'Сэтгэл санаагаа тэмдэглэж эхлээрэй.'}
            </p>
          </section>

          <section className="border border-[#111]/20 bg-white/70">
            <div className="border-b border-[#111]/10 p-3"><SearchBox value={query} onChange={setQuery} placeholder="Тэмдэглэлээс хайх…" /></div>
            {history.length === 0 ? (
              <EmptyState icon={BookHeart} text={items.length ? 'Хайлтад тохирох өдөр алга.' : 'Өмнөх тэмдэглэлүүд энд харагдана.'} />
            ) : (
              <ul className="max-h-[50vh] overflow-y-auto">
                {history.map(e => (
                  <li key={e.id}>
                    <button type="button" onClick={() => setDay(e.id)} className={cn('flex w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-[#f3f1ee]', e.id === day && 'bg-[#f3f1ee]')}>
                      <span className="text-lg" aria-hidden>{e.mood ? MOODS[e.mood - 1].emoji : '·'}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs tabular-nums text-[#111]/55">{e.id}</span>
                        <span className="block truncate text-sm">{e.text.trim() || e.wins.trim() || e.lessons.trim() || '—'}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </ToolPageShell>
  );
}
