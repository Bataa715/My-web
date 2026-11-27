'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Flame, Plus, Trash2, Trophy } from 'lucide-react';
import ToolPageShell from '@/features/tools/ToolPageShell';
import { useSyncedState } from '@/hooks/use-synced-state';
import { dayKey, lastDays, WEEKDAY_MN } from '@/features/study/dates';
import { cn } from '@/lib/utils';

interface Habit {
  id: string;
  name: string;
  emoji: string;
  createdAt: string;
}
interface HabitState {
  habits: Habit[];
  /** day → ids of habits done that day */
  done: Record<string, string[]>;
}

const STARTER: Habit[] = [
  { id: 'en', name: 'Англи хэл 15 мин', emoji: '🇬🇧', createdAt: '' },
  { id: 'ja', name: 'Япон хэл 15 мин', emoji: '🇯🇵', createdAt: '' },
  { id: 'code', name: 'Код бичих', emoji: '💻', createdAt: '' },
  { id: 'move', name: 'Дасгал хөдөлгөөн', emoji: '🏃', createdAt: '' },
];
const EMOJIS = ['📚', '💻', '🏃', '💧', '🧘', '🇬🇧', '🇯🇵', '✍️', '🛌', '🥗', '🎸', '🧹'];

function streakOf(id: string, done: Record<string, string[]>): { current: number; best: number } {
  let current = 0;
  let best = 0;
  let run = 0;
  const today = dayKey();
  // current: count back from today (today may still be open, so start from yesterday if not done)
  const d = new Date();
  if (!(done[today] ?? []).includes(id)) d.setDate(d.getDate() - 1);
  while ((done[dayKey(d)] ?? []).includes(id)) {
    current++;
    d.setDate(d.getDate() - 1);
  }
  // best: scan all recorded days in order
  const days = Object.keys(done).sort();
  let prev: string | null = null;
  for (const day of days) {
    if (!(done[day] ?? []).includes(id)) continue;
    if (prev) {
      const p = new Date(`${prev}T12:00`);
      p.setDate(p.getDate() + 1);
      run = dayKey(p) === day ? run + 1 : 1;
    } else run = 1;
    best = Math.max(best, run);
    prev = day;
  }
  return { current, best: Math.max(best, current) };
}

export default function HabitsPage() {
  const [state, setState, loaded] = useSyncedState<HabitState>('habits', { habits: STARTER, done: {} });
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📚');
  const today = dayKey();
  const week = lastDays(7);
  const heat = lastDays(26 * 7);

  const doneToday = state.done[today] ?? [];
  const pct = state.habits.length ? doneToday.filter(id => state.habits.some(h => h.id === id)).length / state.habits.length : 0;

  const toggle = (id: string, day = today) =>
    setState(prev => {
      const list = prev.done[day] ?? [];
      const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
      const done = { ...prev.done, [day]: next };
      if (next.length === 0) delete done[day];
      return { ...prev, done };
    });

  const add = () => {
    const n = name.trim();
    if (!n) return;
    setState(prev => ({
      ...prev,
      habits: [...prev.habits, { id: `${Date.now().toString(36)}`, name: n.slice(0, 60), emoji, createdAt: today }],
    }));
    setName('');
  };

  const remove = (id: string) => {
    if (!window.confirm('Энэ зуршлыг устгах уу? Түүх нь хадгалагдана.')) return;
    setState(prev => ({ ...prev, habits: prev.habits.filter(h => h.id !== id) }));
  };

  const streaks = useMemo(
    () => Object.fromEntries(state.habits.map(h => [h.id, streakOf(h.id, state.done)])),
    [state]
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
      <section className="grid gap-8 border-y border-[#111] py-8 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90">
              <circle cx="56" cy="56" r={r} fill="none" stroke="#111" strokeOpacity=".1" strokeWidth="8" />
              <motion.circle
                cx="56" cy="56" r={r} fill="none" stroke="#c41212" strokeWidth="8" strokeLinecap="round"
                strokeDasharray={c}
                animate={{ strokeDashoffset: c * (1 - pct) }}
                transition={{ type: 'spring', stiffness: 80, damping: 18 }}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-medium tabular-nums">
              {Math.round(pct * 100)}%
            </span>
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111]/60">Өнөөдөр</p>
          <p className="flex items-center gap-1 text-xs text-[#111]/60">
            <Trophy className="h-3.5 w-3.5 text-[#c41212]" /> {perfectDays} төгс өдөр
          </p>
        </div>

        <ul className="flex flex-col gap-2">
          {!loaded && <li className="text-sm text-[#111]/50">Ачааллаж байна…</li>}
          <AnimatePresence initial={false}>
            {state.habits.map(h => {
              const on = doneToday.includes(h.id);
              const s = streaks[h.id];
              return (
                <motion.li
                  key={h.id} layout
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-3 border border-[#111]/15 px-3 py-2 sm:grid-cols-[auto_1fr_auto_auto]"
                >
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => toggle(h.id)}
                    aria-pressed={on}
                    aria-label={`${h.name} — ${on ? 'хийсэн' : 'хийгээгүй'}`}
                    className={cn(
                      'flex h-10 w-10 items-center justify-center border text-lg transition-colors',
                      on ? 'border-[#c41212] bg-[#c41212] text-white' : 'border-[#111]/25 hover:border-[#c41212]'
                    )}
                  >
                    {on ? <Check className="h-5 w-5" /> : h.emoji}
                  </motion.button>
                  <div className="min-w-0">
                    <p className={cn('truncate text-sm font-medium', on && 'text-[#111]/50 line-through')}>{h.name}</p>
                    <p className="flex items-center gap-2 text-[11px] text-[#111]/60">
                      <Flame className={cn('h-3 w-3', s.current > 0 ? 'text-[#c41212]' : 'text-[#111]/30')} />
                      {s.current} өдөр · шилдэг {s.best}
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
                            hit ? 'border-[#111] bg-[#111] text-white' : 'border-[#111]/15 text-[#111]/50')}
                        >
                          {WEEKDAY_MN[new Date(`${d}T12:00`).getDay()]}
                        </button>
                      );
                    })}
                  </div>
                  <button onClick={() => remove(h.id)} aria-label="Устгах" className="p-2 text-[#111]/30 opacity-100 hover:text-[#c41212] sm:opacity-0 sm:group-hover:opacity-100">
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
              className="h-10 border border-[#111]/25 bg-transparent px-2"
            >
              {EMOJIS.map(e => <option key={e}>{e}</option>)}
            </select>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && add()}
              placeholder="Шинэ зуршил (жишээ: 2 литр ус)"
              className="h-10 min-w-0 flex-1 border border-[#111]/25 bg-transparent px-3 text-sm outline-none focus:border-[#c41212]"
            />
            <button onClick={add} className="flex h-10 items-center gap-1 bg-[#c41212] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white">
              <Plus className="h-4 w-4" /> Нэмэх
            </button>
          </li>
        </ul>
      </section>

      {/* Heatmap */}
      <section className="mt-12">
        <h2 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111]/60">Сүүлийн 26 долоо хоног</h2>
        <div className="overflow-x-auto pb-2">
          <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
            {heat.map(d => {
              const n = (state.done[d] ?? []).filter(id => state.habits.some(h => h.id === id)).length;
              const ratio = state.habits.length ? n / state.habits.length : 0;
              return (
                <div
                  key={d}
                  title={`${d}: ${n}/${state.habits.length}`}
                  className={cn('h-3.5 w-3.5', d === today && 'outline outline-1 outline-[#111]')}
                  style={{ background: ratio === 0 ? 'rgba(17,17,17,.07)' : `rgba(196,18,18,${0.25 + ratio * 0.75})` }}
                />
              );
            })}
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 text-[10px] text-[#111]/60">
          Бага
          {[0, 0.33, 0.66, 1].map(x => (
            <span key={x} className="h-3 w-3" style={{ background: x === 0 ? 'rgba(17,17,17,.07)' : `rgba(196,18,18,${0.25 + x * 0.75})` }} />
          ))}
          Их
        </div>
      </section>
    </ToolPageShell>
  );
}
