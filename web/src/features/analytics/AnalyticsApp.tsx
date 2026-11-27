'use client';

import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChevronLeft, ChevronRight, Info, Loader2, TrendingDown, TrendingUp } from 'lucide-react';
import { useActivity } from '@/features/progress/ActivityProvider';
import { useStudy } from '@/features/study/useStudy';
import { useSyncedState } from '@/hooks/use-synced-state';
import { HABITS_KEY, INITIAL_HABITS, type HabitState } from '@/features/habits/model';
import { useUserCollection, formatMnt } from '@/features/dashboard/data';
import { dayKey } from '@/features/study/dates';
import { AREA_LABEL } from '@/features/progress/rules';
import { Chip, ghostButton } from '@/components/common/workspace-ui';
import { cn } from '@/lib/utils';
import { areaShifts, change, habitConsistency, inRange, periodRange, previousAnchor, summarize, type Period } from './analytics';

const AXIS = { fontSize: 11, fill: '#6b6b6b' };
const TIP = { contentStyle: { borderRadius: 0, border: '1px solid #111', fontSize: 12 } };

function Tile({ label, value, delta, sub }: { label: string; value: React.ReactNode; delta?: number | null; sub?: string }) {
  return (
    <div className="border-b border-r border-[#111]/10 p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#111]/50">{label}</p>
      <p className="mt-1 text-2xl tabular-nums">{value}</p>
      {delta !== undefined && delta !== null && (
        <p className={cn('mt-0.5 inline-flex items-center gap-1 text-[11px]', delta >= 0 ? 'text-[#15803d]' : 'text-[#c41212]')}>
          {delta >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {delta > 0 ? '+' : ''}
          {delta}% өмнөхөөс
        </p>
      )}
      {sub && <p className="mt-0.5 text-[11px] text-[#111]/50">{sub}</p>}
    </div>
  );
}

function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('border border-[#111]/15 bg-white/70 p-4', className)}>
      <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111]/70">{title}</h2>
      {children}
    </section>
  );
}

/** Daily, weekly, monthly and yearly reports built only from recorded activity. */
export default function AnalyticsApp() {
  const { events, loading, preferences } = useActivity();
  const english = useStudy('english');
  const japanese = useStudy('japanese');
  const [habits] = useSyncedState<HabitState>(HABITS_KEY, INITIAL_HABITS);
  const finances = useUserCollection('finances');
  const today = dayKey();
  const [period, setPeriod] = useState<Period>('week');
  const [anchor, setAnchor] = useState(today);

  const range = useMemo(() => periodRange(period, anchor), [period, anchor]);
  const prevRange = useMemo(() => periodRange(period, previousAnchor(period, anchor)), [period, anchor]);
  const now = useMemo(() => summarize(events, range), [events, range]);
  const before = useMemo(() => summarize(events, prevRange), [events, prevRange]);
  const shifts = useMemo(() => areaShifts(now, before), [now, before]);

  const studySeries = useMemo(
    () =>
      range.buckets.map(b => {
        const mins = (log: Record<string, { ms: number }>) =>
          Math.round(Object.entries(log).filter(([d]) => inRange(d, b)).reduce((s, [, l]) => s + (l.ms || 0), 0) / 60_000);
        return { label: b.label, english: mins(english.data.log), japanese: mins(japanese.data.log) };
      }),
    [range, english.data.log, japanese.data.log]
  );
  const studyTotal = studySeries.reduce((s, b) => s + b.english + b.japanese, 0);

  const moneySeries = useMemo(
    () =>
      range.buckets.map(b => {
        let income = 0;
        let expense = 0;
        for (const { data } of finances.docs) {
          if (!inRange(String(data.date ?? ''), b)) continue;
          if (data.type === 'income') income += Number(data.amount) || 0;
          else expense += Number(data.amount) || 0;
        }
        return { label: b.label, income, expense };
      }),
    [range, finances.docs]
  );
  const money = moneySeries.reduce((s, b) => ({ income: s.income + b.income, expense: s.expense + b.expense }), { income: 0, expense: 0 });

  const consistency = habitConsistency(habits.done, habits.habits.map(h => h.id), range, today);
  const dayEvents = events.filter(e => e.day === anchor && e.type !== 'mission.claim');

  const move = (dir: 1 | -1) => {
    const d = new Date(`${anchor}T12:00:00`);
    if (period === 'day') d.setDate(d.getDate() + dir);
    if (period === 'week') d.setDate(d.getDate() + 7 * dir);
    if (period === 'month') d.setMonth(d.getMonth() + dir, 1);
    if (period === 'year') d.setFullYear(d.getFullYear() + dir, 0, 1);
    setAnchor(dayKey(d));
  };

  const best = shifts.find(s => s.delta > 0);
  const worst = [...shifts].reverse().find(s => s.delta < 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#c41212]">Workspace</p>
      <h1 className="mt-1 text-3xl sm:text-4xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>Analytics</h1>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {(['day', 'week', 'month', 'year'] as const).map(p => (
          <Chip key={p} active={period === p} onClick={() => setPeriod(p)}>{{ day: 'Өдөр', week: '7 хоног', month: 'Сар', year: 'Жил' }[p]}</Chip>
        ))}
        <span className="mx-1 h-4 w-px bg-[#111]/15" />
        <button type="button" onClick={() => move(-1)} className={ghostButton} aria-label="Өмнөх үе"><ChevronLeft className="h-4 w-4" /></button>
        <button type="button" onClick={() => setAnchor(today)} className={ghostButton}>Одоо</button>
        <button type="button" onClick={() => move(1)} disabled={range.to >= today} className={ghostButton} aria-label="Дараагийн үе"><ChevronRight className="h-4 w-4" /></button>
        <span className="text-sm" aria-live="polite">{range.title}</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-24"><Loader2 className="h-6 w-6 animate-spin text-[#c41212]" aria-label="Ачаалж байна" /></div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 border-l border-t border-[#111]/20 bg-white/70 md:grid-cols-4">
            <Tile label="Үйл ажиллагаа" value={now.actions} delta={change(now.actions, before.actions)} sub={`${now.activeDays} идэвхтэй өдөр`} />
            <Tile label="Хэл сурсан" value={`${studyTotal} мин`} />
            <Tile label="Төвлөрөл" value={`${now.focusMinutes} мин`} delta={change(now.focusMinutes, before.focusMinutes)} sub={`${now.focusSessions} pomodoro`} />
            <Tile label="Даалгавар" value={now.tasksDone} delta={change(now.tasksDone, before.tasksDone)} />
            <Tile label="Зуршлын тогтвортой байдал" value={consistency === null ? '—' : `${Math.round(consistency * 100)}%`} />
            <Tile label="Дасгал" value={now.workouts} delta={change(now.workouts, before.workouts)} />
            <Tile label="Зорилго / алхам" value={`${now.goalsDone} / ${now.milestones}`} />
            {preferences.gamification ? <Tile label="XP" value={now.xp} delta={change(now.xp, before.xp)} /> : <Tile label="Бичсэн" value={now.writing} />}
          </div>

          {now.actions === 0 && studyTotal === 0 && money.income + money.expense === 0 ? (
            <p className="mt-6 border border-dashed border-[#111]/30 p-10 text-center text-sm text-[#111]/55">
              Энэ хугацаанд бүртгэгдсэн үйл ажиллагаа алга. Даалгавар дуусгах, хичээл үзэх, дасгал хийх бүрт энд тооцогдоно.
            </p>
          ) : period === 'day' ? (
            <Panel title="Өдрийн үйл ажиллагаа" className="mt-5">
              {dayEvents.length === 0 ? (
                <p className="text-sm text-[#111]/55">Энэ өдөр бүртгэгдсэн үйлдэл алга.</p>
              ) : (
                <ul className="space-y-1.5">
                  {dayEvents.map(e => (
                    <li key={e.id} className="flex items-center gap-3 text-sm">
                      <span className="w-12 tabular-nums text-[11px] text-[#111]/50">{new Date(e.at).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="flex-1 truncate">{e.label}</span>
                      <span className="text-[10px] uppercase tracking-[0.12em] text-[#111]/40">{AREA_LABEL[e.area]}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          ) : (
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <Panel title="Үйл ажиллагаа">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={now.series} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#e5e5e5" />
                    <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip {...TIP} formatter={v => [v, 'Үйлдэл']} />
                    <Bar dataKey="actions" fill="#c41212" isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </Panel>

              <Panel title="Хэл сурсан минут">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={studySeries} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#e5e5e5" />
                    <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip {...TIP} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="english" name="Англи" stackId="s" fill="#2563eb" isAnimationActive={false} />
                    <Bar dataKey="japanese" name="Япон" stackId="s" fill="#111111" isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </Panel>

              <Panel title="Чиглэлээр">
                {now.byArea.length === 0 ? (
                  <p className="text-sm text-[#111]/55">Өгөгдөл алга.</p>
                ) : (
                  <ul className="space-y-2">
                    {now.byArea.map(a => (
                      <li key={a.area} className="flex items-center gap-3 text-sm">
                        <span className="w-28 shrink-0 truncate">{a.label}</span>
                        <div className="h-2 flex-1 bg-[#111]/10"><div className="h-full bg-[#c41212]" style={{ width: `${(a.count / now.byArea[0].count) * 100}%` }} /></div>
                        <span className="w-8 text-right tabular-nums text-[#111]/60">{a.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {(best || worst) && (
                  <div className="mt-4 grid gap-2 border-t border-[#111]/10 pt-3 text-sm sm:grid-cols-2">
                    {best && <p><span className="text-[#15803d]">▲ Хамгийн их өссөн:</span> {best.label} (+{best.delta})</p>}
                    {worst && <p><span className="text-[#c41212]">▼ Хамгийн их буурсан:</span> {worst.label} ({worst.delta})</p>}
                  </div>
                )}
              </Panel>

              <Panel title={`Санхүү · орлого ${formatMnt(money.income)} · зарлага ${formatMnt(money.expense)}`}>
                {money.income + money.expense === 0 ? (
                  <p className="text-sm text-[#111]/55">Энэ хугацаанд гүйлгээ бүртгээгүй.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={moneySeries} margin={{ top: 4, right: 4, left: 8, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#e5e5e5" />
                      <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                      <YAxis tick={AXIS} tickLine={false} axisLine={false} tickFormatter={v => `${Math.round(v / 1000)}k`} />
                      <Tooltip {...TIP} formatter={v => formatMnt(Number(v))} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="income" name="Орлого" fill="#15803d" isAnimationActive={false} />
                      <Bar dataKey="expense" name="Зарлага" fill="#c41212" isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Panel>
            </div>
          )}

          <p className="mt-6 flex items-start gap-2 text-xs text-[#111]/50">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Бүх тоо таны бүртгэсэн бодит үйл ажиллагаанаас тооцогдоно. Хоёр үзүүлэлт зэрэг өссөн нь нэг нь нөгөөгийнхөө шалтгаан гэсэн үг биш.
          </p>
        </>
      )}
    </div>
  );
}
