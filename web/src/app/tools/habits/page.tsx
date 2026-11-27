'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Flame, Plus, Trash2, Trophy } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useSyncedState } from '@/hooks/use-synced-state';
import { dayKey, lastDays, WEEKDAY_MN } from '@/features/study/dates';
import { cn } from '@/lib/utils';
import { recordActivity } from '@/features/progress/recorder';

import { HABITS_KEY, INITIAL_HABITS, WEEKDAYS_MN, habitStreak, isScheduled, missedByWeekday, scheduleLabel, toggleHabit, type HabitState } from '@/features/habits/model';

const EMOJIS = ['📚', '💻', '🏃', '💧', '🧘', '🇬🇧', '🇯🇵', '✍️', '🛌', '🥗', '🎸', '🧹'];

export default function HabitsPage() {
  const [state, setState, loaded] = useSyncedState<HabitState>(HABITS_KEY, INITIAL_HABITS);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📚');
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const today = dayKey();
  const week = lastDays(7);
  const heat = lastDays(26 * 7);

  const doneToday = state.done[today] ?? [];
  const plannedToday = state.habits.filter(h => isScheduled(h, today));
  const pct = plannedToday.length ? plannedToday.filter(h => doneToday.includes(h.id)).length / plannedToday.length : 0;
  const missed = useMemo(() => missedByWeekday(state, today), [state, today]);
  const worst = [...missed].filter(m => m.planned >= 3).sort((a, b) => b.rate - a.rate)[0];

  const toggle = (id: string, day = today) => {
    if (!(state.done[day] ?? []).includes(id)) recordActivity('habit.done', `${id}:${day}`, { label: state.habits.find(h => h.id === id)?.name });
    setState(prev => toggleHabit(prev, id, day));
  };

  const add = () => {
    const n = name.trim();
    if (!n) return;
    setState(prev => ({
      ...prev,
      habits: [...prev.habits, { id: `${Date.now().toString(36)}`, name: n.slice(0, 60), emoji, createdAt: today, ...(days.length < 7 ? { days } : {}) }],
    }));
    setName('');
  };

  const remove = (id: string) => {
    if (!window.confirm('Энэ зуршлыг устгах уу? Түүх нь хадгалагдана.')) return;
    setState(prev => ({ ...prev, habits: prev.habits.filter(h => h.id !== id) }));
  };

  const streaks = useMemo(
    () => Object.fromEntries(state.habits.map(h => [h.id, habitStreak(h, state.done, today)])),
    [state, today]
  );
  const perfectDays = Object.entries(state.done).filter(
    ([, ids]) => state.habits.length > 0 && state.habits.every(h => ids.includes(h.id))
  ).length;

  const r = 44;
  const c = 2 * Math.PI * r;

  return (
    <ToolPageShell
      title="Зуршил"
      description="Өдөр бүр жижиг алхам. Тэмдэглэ, streak-ээ бүү тасал."
      breadcrumbs={[{ label: 'Хэрэгслүүд', href: '/#tools' }, { label: 'Зуршил' }]}
    >
      {/* Today */}
      <section className="grid gap-8 border-y border-ink py-8 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90">
              <circle cx="56" cy="56" r={r} fill="none" stroke="var(--ink)" strokeOpacity=".1" strokeWidth="8" />
              <motion.circle
                cx="56" cy="56" r={r} fill="none" stroke="var(--brand)" strokeWidth="8" strokeLinecap="round"
                strokeDasharray={c}
                animate={{ strokeDashoffset: c * (1 - pct) }}
                transition={{ type: 'spring', stiffness: 80, damping: 18 }}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-medium tabular-nums">
              {Math.round(pct * 100)}%
            </span>
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/60">Өнөөдөр</p>
          <p className="flex items-center gap-1 text-xs text-ink/60">
            <Trophy className="h-3.5 w-3.5 text-brand" /> {perfectDays} төгс өдөр
          </p>
        </div>

        <ul className="flex flex-col gap-2">
          {!loaded && <li className="text-sm text-ink/50">Ачааллаж байна…</li>}
          <AnimatePresence initial={false}>
            {state.habits.map(h => {
              const on = doneToday.includes(h.id);
              const s = streaks[h.id];
              return (
                <motion.li
                  key={h.id} layout
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-3 border border-ink/15 px-3 py-2 sm:grid-cols-[auto_1fr_auto_auto]"
                >
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => toggle(h.id)}
                    aria-pressed={on}
                    aria-label={`${h.name} — ${on ? 'хийсэн' : 'хийгээгүй'}`}
                    className={cn(
                      'flex h-10 w-10 items-center justify-center border text-lg transition-colors',
                      on ? 'border-brand bg-brand text-white' : 'border-ink/25 hover:border-brand',
                      !isScheduled(h, today) && !on && 'opacity-40'
                    )}
                  >
                    {on ? <Check className="h-5 w-5" /> : h.emoji}
                  </motion.button>
                  <div className="min-w-0">
                    <p className={cn('truncate text-sm font-medium', on && 'text-ink/50 line-through')}>{h.name}</p>
                    <p className="flex items-center gap-2 text-[11px] text-ink/60">
                      <Flame className={cn('h-3 w-3', s.current > 0 ? 'text-brand' : 'text-ink/30')} />
                      {s.current} дараалан · шилдэг {s.best} · {scheduleLabel(h)}
                    </p>
                  </div>
                  <div className="hidden gap-1 sm:flex" aria-label="Сүүлийн 7 хоног">
                    {week.map(d => {
                      const hit = (state.done[d] ?? []).includes(h.id);
                      return (
                        <button
                          key={d}
                          onClick={() => toggle(h.id, d)}
                          title={d}
                          className={cn('flex h-7 w-7 flex-col items-center justify-center border text-[9px]',
                            hit ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-ink/50')}
                        >
                          {WEEKDAY_MN[new Date(`${d}T12:00`).getDay()]}
                        </button>
                      );
                    })}
                  </div>
                  <button onClick={() => remove(h.id)} aria-label="Устгах" className="p-2 text-ink/30 opacity-100 hover:text-brand sm:opacity-0 sm:group-hover:opacity-100">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>

          <li className="mt-2 flex flex-wrap items-center gap-2">
            <select
              value={emoji}
              onChange={e => setEmoji(e.target.value)}
              aria-label="Тэмдэг"
              className="h-10 border border-ink/25 bg-transparent px-2"
            >
              {EMOJIS.map(e => <option key={e}>{e}</option>)}
            </select>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && add()}
              placeholder="Шинэ зуршил (жишээ: 2 литр ус)"
              className="h-10 min-w-0 flex-1 border border-ink/25 bg-transparent px-3 text-sm outline-none focus:border-brand"
            />
            <button onClick={add} className="flex h-10 items-center gap-1 bg-brand px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white">
              <Plus className="h-4 w-4" /> Нэмэх
            </button>
            <div className="flex w-full flex-wrap gap-1" role="group" aria-label="Аль өдрүүдэд">
              {[1, 2, 3, 4, 5, 6, 0].map(wd => (
                <button
                  key={wd}
                  type="button"
                  aria-pressed={days.includes(wd)}
                  onClick={() => setDays(list => (list.includes(wd) ? (list.length > 1 ? list.filter(x => x !== wd) : list) : [...list, wd]))}
                  className={cn('h-7 w-9 border text-[11px]', days.includes(wd) ? 'border-ink bg-ink text-paper' : 'border-ink/20 text-ink/50')}
                >
                  {WEEKDAYS_MN[wd]}
                </button>
              ))}
            </div>
          </li>
        </ul>
      </section>

      {/* Heatmap */}
      <section className="mt-12">
        <h2 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/60">Сүүлийн 26 долоо хоног</h2>
        <div className="overflow-x-auto pb-2">
          <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
            {heat.map(d => {
              const n = (state.done[d] ?? []).filter(id => state.habits.some(h => h.id === id)).length;
              const ratio = state.habits.length ? n / state.habits.length : 0;
              return (
                <div
                  key={d}
                  title={`${d}: ${n}/${state.habits.length}`}
                  className={cn('h-3.5 w-3.5', d === today && 'outline outline-1 outline-ink')}
                  style={{ background: ratio === 0 ? 'color-mix(in srgb, var(--ink) 7%, transparent)' : `color-mix(in srgb, var(--brand) ${Math.round((0.25 + ratio * 0.75) * 100)}%, transparent)` }}
                />
              );
            })}
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 text-[10px] text-ink/60">
          Бага
          {[0, 0.33, 0.66, 1].map(x => (
            <span key={x} className="h-3 w-3" style={{ background: x === 0 ? 'color-mix(in srgb, var(--ink) 7%, transparent)' : `color-mix(in srgb, var(--brand) ${Math.round((0.25 + x * 0.75) * 100)}%, transparent)` }} />
          ))}
          Их
        </div>
      </section>

      {/* Missed-day analysis */}
      <section className="mt-12">
        <h2 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/60">Аль өдөр их алгасдаг вэ (8 долоо хоног)</h2>
        <p className="mb-4 text-xs text-ink/55">
          {worst && worst.rate > 0 ? `${worst.label} гарагт хамгийн их алгасдаг (${Math.round(worst.rate * 100)}%). Тэр өдрийн цагаа урьдчилан төлөвлөөрэй.` : 'Хангалттай өгөгдөл хуримтлагдаагүй байна.'}
        </p>
        <div className="flex h-28 max-w-md items-end gap-2" role="img" aria-label={missed.map(m => `${m.label} ${Math.round(m.rate * 100)}%`).join(', ')}>
          {[1, 2, 3, 4, 5, 6, 0].map(wd => {
            const m = missed[wd];
            return (
              <div key={wd} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] tabular-nums text-ink/55">{m.planned ? `${Math.round(m.rate * 100)}%` : '—'}</span>
                <div className={cn('w-full', m === worst ? 'bg-brand' : 'bg-ink/25')} style={{ height: `${m.rate * 72 + 2}px` }} />
                <span className="text-[10px] text-ink/60">{m.label}</span>
              </div>
            );
          })}
        </div>
      </section>
    </ToolPageShell>
  );
}
