'use client';

import { useState } from 'react';
import { INSTRUMENTS, positionSize, recoveryPct } from '../calc';

const num = (s: string) => Number(s.replace(',', '.'));

function Field({ label, value, onChange, hint, step = 'any' }: { label: string; value: string; onChange: (v: string) => void; hint?: string; step?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-ink/60">{label}</span>
      <input
        inputMode="decimal"
        type="number"
        step={step}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full border border-ink/20 bg-surface px-3 py-2 text-sm tabular-nums outline-none focus:border-ink"
      />
      {hint && <span className="mt-0.5 block text-[11px] text-ink/45">{hint}</span>}
    </label>
  );
}

export function Calculator() {
  const [balance, setBalance] = useState('1000');
  const [risk, setRisk] = useState('1');
  const [insId, setInsId] = useState('EURUSD');
  const [entry, setEntry] = useState('1.10000');
  const [stop, setStop] = useState('1.09800');
  const [target, setTarget] = useState('1.10400');
  const [leverage, setLeverage] = useState('100');
  const [contract, setContract] = useState('1');
  const [usdPerPoint, setUsdPerPoint] = useState('1');
  const [dd, setDd] = useState('20');

  const base = INSTRUMENTS.find(i => i.id === insId)!;
  const ins = base.quote === 'custom' ? { ...base, contract: num(contract) || 1 } : base;
  const r = positionSize({
    balance: num(balance),
    riskPct: num(risk),
    entry: num(entry),
    stop: num(stop),
    target: num(target) || undefined,
    instrument: ins,
    customUsdPerPoint: num(usdPerPoint) || 1,
    leverage: num(leverage) || undefined,
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-bold">🧮 Позицын хэмжээний тооцоолуур</h2>
        <p className="text-[13px] text-ink/60">Стопоо бүтцээр тавь → энд оруул → хэдэн лот гэдгийг ав. MT5 дээр яг энэ лотоор нээнэ.</p>
      </div>

      <div className="grid gap-4 border border-ink/15 bg-surface p-5 sm:grid-cols-2">
        <Field label="Дансны үлдэгдэл ($)" value={balance} onChange={setBalance} />
        <Field label="Эрсдэл (%)" value={risk} onChange={setRisk} hint="Эхлэгчдэд 0.5–1%" />
        <label className="block">
          <span className="mb-1 block text-xs text-ink/60">Хэрэгсэл</span>
          <select value={insId} onChange={e => setInsId(e.target.value)} className="w-full border border-ink/20 bg-surface px-3 py-2 text-sm outline-none focus:border-ink">
            {INSTRUMENTS.map(i => (
              <option key={i.id} value={i.id}>
                {i.label}
              </option>
            ))}
          </select>
          <span className="mt-0.5 block text-[11px] text-ink/45">Гэрээний хэмжээг MT5 → Specification-оос шалга (алт ихэвчлэн 100 унци).</span>
        </label>
        <Field label="Хөшүүрэг (1:X)" value={leverage} onChange={setLeverage} />
        <Field label="Орох үнэ" value={entry} onChange={setEntry} />
        <Field label="Stop-loss үнэ" value={stop} onChange={setStop} hint="Buy бол орох үнээс доор, sell бол дээр" />
        <Field label="Take-profit үнэ (заавал биш)" value={target} onChange={setTarget} />
        {base.quote === 'custom' && (
          <>
            <Field label="Гэрээний хэмжээ (1 лот = ? нэгж)" value={contract} onChange={setContract} />
            <Field label="1 нэгж үнийн зөрүү × 1 нэгж = ? $" value={usdPerPoint} onChange={setUsdPerPoint} hint="USD-ээр үнэлэгддэг бол 1" />
          </>
        )}
      </div>

      {r ? (
        <div className="border-2 border-ink bg-surface p-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <Big label="Лот (MT5-д оруулах)" value={r.lots.toFixed(2)} />
            <Big label="Эрсдэл" value={`$${r.actualRiskUsd.toFixed(2)}`} sub={`${r.actualRiskPct.toFixed(2)}% (төлөвлөсөн $${r.riskUsd.toFixed(2)})`} />
            <Big label="R:R" value={r.rr === null ? '—' : `1 : ${r.rr.toFixed(2)}`} sub={r.rr !== null ? `TP-д хүрвэл ≈ $${(r.actualRiskUsd * r.rr).toFixed(2)}` : undefined} />
          </div>
          <div className="mt-4 grid gap-1 text-[13px] text-ink/70 sm:grid-cols-2">
            <span>
              Чиглэл: <b>{r.side === 'buy' ? 'BUY' : 'SELL'}</b>
            </span>
            <span>
              Стопын зай: <b>{r.pips.toFixed(1)} pip</b> ({(r.pips * 10).toFixed(0)} point)
            </span>
            <span>
              1 лотын эрсдэл: <b>${r.usdPerLot.toFixed(2)}</b>
            </span>
            <span>
              Барьцаа: <b>{r.marginUsd === null ? '—' : `$${r.marginUsd.toFixed(2)}`}</b>
            </span>
          </div>
          {r.warnings.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1 text-[12.5px] text-amber-800">
              {r.warnings.map(w => (
                <li key={w}>⚠️ {w}</li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="text-sm text-ink/50">Тоонуудаа бүрэн, зөв оруулна уу (орох ба стоп үнэ ялгаатай байх ёстой).</p>
      )}

      <div className="border border-ink/15 bg-surface p-5">
        <h3 className="text-sm font-bold">🕳️ Алдагдлаа нөхөхөд хэдэн % хэрэгтэй вэ?</h3>
        <div className="mt-3 flex flex-wrap items-end gap-4">
          <div className="w-40">
            <Field label="Алдагдал (%)" value={dd} onChange={setDd} />
          </div>
          <p className="pb-2 text-sm">
            → <b>+{Number.isFinite(recoveryPct(num(dd))) ? recoveryPct(num(dd)).toFixed(1) : '∞'}%</b> өсөлт хэрэгтэй
          </p>
        </div>
      </div>
    </div>
  );
}

function Big({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-widest text-ink/50">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{value}</div>
      {sub && <div className="text-[11.5px] text-ink/55">{sub}</div>}
    </div>
  );
}
