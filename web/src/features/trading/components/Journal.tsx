'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { AiMarkdown } from '@/features/learn-ai/AiHelp';
import { askText, LearnAiError } from '@/features/learn-ai/client';
import { EMOTIONS, journalStats, journalText, rMultiple, type Emotion, type Trade } from '../calc';
import { useTrading } from '../store';

const today = () => new Date().toISOString().slice(0, 10);
const blank = (): Trade => ({
  id: '',
  date: today(),
  symbol: 'EURUSD',
  side: 'buy',
  lots: 0.01,
  entry: 0,
  stop: 0,
  target: 0,
  exit: 0,
  riskUsd: 0,
  pnlUsd: 0,
  setup: '',
  followedPlan: true,
  emotion: 'calm',
  notes: '',
});

const input = 'w-full border border-ink/20 bg-surface px-2.5 py-1.5 text-sm outline-none focus:border-ink';

export function Journal() {
  const journal = useTrading(s => s.journal);
  const { addTrade, updateTrade, removeTrade } = useTrading.getState();
  const [draft, setDraft] = useState<Trade | null>(null);
  const [review, setReview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const st = journalStats(journal);
  const sorted = [...journal].sort((a, b) => b.date.localeCompare(a.date));

  const save = () => {
    if (!draft) return;
    if (draft.id) updateTrade(draft);
    else addTrade({ ...draft, id: crypto.randomUUID() });
    setDraft(null);
  };

  const coach = async () => {
    setLoading(true);
    setError(null);
    try {
      setReview(await askText({ action: 'journal', course: 'trading', title: 'Demo трейдийн журнал', trades: journalText(journal) }));
    } catch (e) {
      setError(e instanceof LearnAiError ? e.message : 'AI-тай холбогдож чадсангүй.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">📒 Трейдийн журнал</h2>
          <p className="text-[13px] text-ink/60">MT5 demo дээр хийсэн арилжаа бүрээ бич. Зорилго: 20+ трейд, төлөвлөгөөгөө 90%+ дагах.</p>
        </div>
        <button onClick={() => setDraft(blank())} className="bg-ink px-4 py-2 text-[13px] font-semibold text-paper">
          + Трейд нэмэх
        </button>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Трейд" value={String(st.trades)} sub={`${st.wins} ялалт`} />
        <Stat label="Win rate" value={st.trades ? `${st.winRate.toFixed(0)}%` : '—'} />
        <Stat label="Expectancy" value={st.trades ? `${st.expectancyR >= 0 ? '+' : ''}${st.expectancyR.toFixed(2)}R` : '—'} sub="нэг трейдийн дундаж" tone={st.trades ? (st.expectancyR >= 0 ? 'ok' : 'bad') : undefined} />
        <Stat label="Цэвэр P/L" value={st.trades ? `$${st.netUsd.toFixed(2)}` : '—'} tone={st.trades ? (st.netUsd >= 0 ? 'ok' : 'bad') : undefined} />
        <Stat label="Profit factor" value={st.profitFactor === null ? '—' : st.profitFactor.toFixed(2)} />
        <Stat label="Дараалсан алдагдал" value={String(st.maxLossStreak)} sub="хамгийн урт" />
        <Stat label="Төлөвлөгөө дагасан" value={st.trades ? `${st.planPct.toFixed(0)}%` : '—'} tone={st.trades ? (st.planPct >= 90 ? 'ok' : 'bad') : undefined} />
        <Stat label="Сэтгэл хөдлөлөөр" value={String(st.emotional)} sub="FOMO / өшөө / уйдсан" tone={st.emotional ? 'bad' : undefined} />
      </div>

      {st.bySetup.length > 1 && (
        <div className="border border-ink/15 bg-surface p-4 text-[13px]">
          <b>Setup-аар:</b>{' '}
          {st.bySetup.map(s => (
            <span key={s.setup} className="mr-3">
              {s.setup}: {s.trades} трейд, {s.expectancyR >= 0 ? '+' : ''}
              {s.expectancyR.toFixed(2)}R
            </span>
          ))}
        </div>
      )}

      {/* AI coach */}
      <div className="border-2 border-ink bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold">🤖 AI дасгалжуулагч</h3>
            <p className="text-[12.5px] text-ink/60">Журналаа шинжлүүлж давтагддаг алдаа, хамгийн сайн setup, дараагийн 10 трейдийн нэг дүрмийг ав. (Дохио өгөхгүй.)</p>
          </div>
          <button disabled={loading || journal.length < 3} onClick={coach} className="border border-ink px-4 py-2 text-[13px] font-semibold hover:bg-ink hover:text-paper disabled:opacity-40">
            {loading ? 'Шинжилж байна…' : review ? 'Дахин шинжлүүлэх' : 'Журналаа шинжлүүлэх'}
          </button>
        </div>
        {journal.length < 3 && <p className="mt-2 text-[12px] text-ink/50">Дор хаяж 3 трейд бичсэний дараа идэвхжинэ.</p>}
        {error && <p className="mt-2 text-[12.5px] text-red-700">{error}</p>}
        {review && (
          <div className="mt-3 border-t border-ink/10 pt-3">
            <AiMarkdown text={review} />
          </div>
        )}
      </div>

      {draft && <TradeForm value={draft} onChange={setDraft} onSave={save} onCancel={() => setDraft(null)} />}

      {/* list */}
      {sorted.length === 0 ? (
        <p className="border border-dashed border-ink/25 p-6 text-center text-sm text-ink/50">Одоохондоо трейд алга. MT5 demo дээр анхны жижиг (0.01 лот) трейдээ хийгээд энд бич.</p>
      ) : (
        <div className="overflow-x-auto border border-ink/15 bg-surface">
          <table className="w-full min-w-[640px] text-[12.5px]">
            <thead className="bg-paper text-left text-[11px] uppercase tracking-wider text-ink/50">
              <tr>
                <th className="px-3 py-2">Огноо</th>
                <th className="px-3 py-2">Хэрэгсэл</th>
                <th className="px-3 py-2">Лот</th>
                <th className="px-3 py-2">Setup</th>
                <th className="px-3 py-2 text-right">P/L</th>
                <th className="px-3 py-2 text-right">R</th>
                <th className="px-3 py-2">Сэтгэл</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {sorted.map(t => {
                const r = rMultiple(t);
                return (
                  <tr key={t.id} className="border-t border-ink/10">
                    <td className="px-3 py-2 tabular-nums">{t.date}</td>
                    <td className="px-3 py-2">
                      <b>{t.symbol}</b> <span className={t.side === 'buy' ? 'text-emerald-700' : 'text-red-700'}>{t.side.toUpperCase()}</span>
                    </td>
                    <td className="px-3 py-2 tabular-nums">{t.lots}</td>
                    <td className="px-3 py-2">
                      {t.setup || '—'} {!t.followedPlan && <span title="Төлөвлөгөө зөрчсөн">⚠️</span>}
                    </td>
                    <td className={cn('px-3 py-2 text-right tabular-nums', t.pnlUsd >= 0 ? 'text-emerald-700' : 'text-red-700')}>{t.pnlUsd.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{t.riskUsd > 0 ? `${r >= 0 ? '+' : ''}${r.toFixed(2)}` : '—'}</td>
                    <td className="px-3 py-2">{EMOTIONS[t.emotion]}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right">
                      <button className="mr-2 text-ink/50 hover:text-ink" onClick={() => setDraft({ ...t })}>
                        Засах
                      </button>
                      <button
                        className="text-ink/50 hover:text-red-700"
                        onClick={() => {
                          if (confirm('Энэ трейдийг устгах уу?')) removeTrade(t.id);
                        }}
                      >
                        Устгах
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: 'ok' | 'bad' }) {
  return (
    <div className="border border-ink/15 bg-surface p-3">
      <div className="text-[10px] font-bold uppercase tracking-widest text-ink/50">{label}</div>
      <div className={cn('mt-1 text-xl font-bold tabular-nums', tone === 'ok' && 'text-emerald-700', tone === 'bad' && 'text-red-700')}>{value}</div>
      {sub && <div className="text-[11px] text-ink/50">{sub}</div>}
    </div>
  );
}

function L({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={cn('block', wide && 'sm:col-span-2 lg:col-span-4')}>
      <span className="mb-1 block text-[11px] text-ink/60">{label}</span>
      {children}
    </label>
  );
}

function TradeForm({ value: t, onChange, onSave, onCancel }: { value: Trade; onChange: (t: Trade) => void; onSave: () => void; onCancel: () => void }) {
  const set = <K extends keyof Trade>(k: K, v: Trade[K]) => onChange({ ...t, [k]: v });
  const n = (k: 'lots' | 'entry' | 'stop' | 'target' | 'exit' | 'riskUsd' | 'pnlUsd') => (
    <input type="number" step="any" className={input} value={Number.isFinite(t[k]) ? t[k] : 0} onChange={e => set(k, Number(e.target.value))} />
  );
  return (
    <div className="border-2 border-brand bg-surface p-5">
      <h3 className="mb-3 text-sm font-bold">{t.id ? 'Трейд засах' : 'Шинэ трейд'}</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <L label="Огноо">
          <input type="date" className={input} value={t.date} onChange={e => set('date', e.target.value)} />
        </L>
        <L label="Хэрэгсэл">
          <input className={input} value={t.symbol} onChange={e => set('symbol', e.target.value.toUpperCase().slice(0, 16))} />
        </L>
        <L label="Чиглэл">
          <select className={input} value={t.side} onChange={e => set('side', e.target.value as Trade['side'])}>
            <option value="buy">BUY</option>
            <option value="sell">SELL</option>
          </select>
        </L>
        <L label="Лот">{n('lots')}</L>
        <L label="Орсон үнэ">{n('entry')}</L>
        <L label="Stop-loss">{n('stop')}</L>
        <L label="Take-profit">{n('target')}</L>
        <L label="Гарсан үнэ">{n('exit')}</L>
        <L label="Төлөвлөсөн эрсдэл ($)">{n('riskUsd')}</L>
        <L label="Бодит P/L ($, MT5 History-оос)">{n('pnlUsd')}</L>
        <L label="Setup (жишээ: pullback-MA20)">
          <input className={input} value={t.setup} onChange={e => set('setup', e.target.value.slice(0, 40))} />
        </L>
        <L label="Сэтгэл хөдлөл">
          <select className={input} value={t.emotion} onChange={e => set('emotion', e.target.value as Emotion)}>
            {(Object.keys(EMOTIONS) as Emotion[]).map(k => (
              <option key={k} value={k}>
                {EMOTIONS[k]}
              </option>
            ))}
          </select>
        </L>
        <L label="Тэмдэглэл: яагаад орсон, юу сурсан" wide>
          <textarea rows={2} className={input} value={t.notes} onChange={e => set('notes', e.target.value.slice(0, 500))} />
        </L>
        <label className="flex items-center gap-2 text-[13px] sm:col-span-2">
          <input type="checkbox" checked={t.followedPlan} onChange={e => set('followedPlan', e.target.checked)} />
          Төлөвлөгөөгөө бүрэн дагасан
        </label>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button onClick={onCancel} className="border border-ink/25 px-4 py-1.5 text-[13px]">
          Болих
        </button>
        <button onClick={onSave} className="bg-ink px-4 py-1.5 text-[13px] font-semibold text-paper">
          Хадгалах
        </button>
      </div>
    </div>
  );
}
