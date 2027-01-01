'use client';

import ToolPageShell from '@/features/tools/ToolPageShell';
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, Briefcase, Camera, Check, ClipboardList, Copy, Crown, FileText, LineChart, Loader2, Play, Power, ScrollText, Send, Sparkles, Trash2, TrendingUp, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getSessionToken } from '@/supabase/client';
import { isPreset, PRESET_IDS, PRESETS, TYPE_LABEL, nextStep, type AgentId, type CompanyState, type PresetId, type Task } from '@/lib/company/model';
import { price, TREND_LABEL, type Market } from '@/lib/company/market';

const Office3D = dynamic(() => import('./Office3D'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-ink/50">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Оффис ачаалж байна…
    </div>
  ),
});

interface View {
  state: CompanyState | null;
  limit: number;
  left: number;
  ai: boolean;
  model: string;
  market?: Market;
  founded?: Partial<Record<PresetId, boolean>>;
}

const headers = () => ({ 'Content-Type': 'application/json', 'x-session-token': getSessionToken() ?? '' });

async function api(path: string, body?: unknown): Promise<View & { message?: string; error?: string }> {
  const res = await fetch(path, { method: body === undefined ? 'GET' : 'POST', headers: headers(), body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || `Алдаа (${res.status})`), { data });
  return data;
}

const AUTO_DELAY_MS = 20_000;
const PICK_KEY = 'office:company';
const ICON: Record<PresetId, typeof TrendingUp> = { trading: TrendingUp, instagram: Camera };

// =====================================================================================

export default function OfficeApp() {
  const [preset, setPreset] = useState<PresetId>('trading');
  const [founded, setFounded] = useState<Partial<Record<PresetId, boolean>>>({});
  const onFounded = useCallback((f: Partial<Record<PresetId, boolean>>) => setFounded(prev => ({ ...prev, ...f })), []);
  useEffect(() => {
    const saved = localStorage.getItem(PICK_KEY);
    if (isPreset(saved)) setPreset(saved);
  }, []);
  const pick = (p: PresetId) => {
    setPreset(p);
    localStorage.setItem(PICK_KEY, p);
  };
  return (
    <Shell>
      <div className="mb-6 grid gap-2 sm:grid-cols-2">
        {PRESET_IDS.map(id => {
          const Icon = ICON[id];
          const on = id === preset;
          return (
            <button
              key={id}
              onClick={() => pick(id)}
              className={cn('flex items-center gap-3 border px-4 py-3 text-left transition', on ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-ink/60')}
            >
              <Icon className="h-5 w-5 shrink-0" style={{ color: on ? undefined : PRESETS[id].manager.color }} />
              <span className="min-w-0">
                <span className="block text-sm font-bold">{PRESETS[id].short}</span>
                <span className={cn('block truncate text-[11px]', on ? 'text-paper/70' : 'text-ink/55')}>
                  {founded[id] === undefined ? PRESETS[id].name : founded[id] ? '● Ажиллаж байна' : 'Байгуулаагүй'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <CompanyOffice key={preset} preset={preset} onFounded={onFounded} />
    </Shell>
  );
}

function CompanyOffice({ preset, onFounded }: { preset: PresetId; onFounded: (f: Partial<Record<PresetId, boolean>>) => void }) {
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<AgentId | null>(null);
  const [tab, setTab] = useState<'market' | 'board' | 'work' | 'reports' | 'log'>(preset === 'trading' ? 'market' : 'board');
  const busyRef = useRef(false);
  const url = `/api/company?company=${preset}`;

  // keep the company switcher's "founded" marks in step
  useEffect(() => {
    if (view) onFounded({ ...view.founded, [preset]: !!view.state });
  }, [view, preset, onFounded]);

  const load = useCallback(async () => {
    try {
      setView(await api(url));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [url]);
  useEffect(() => {
    void load();
  }, [load]);

  const act = async (body: Record<string, unknown>) => {
    try {
      setView(await api('/api/company', { company: preset, ...body }));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const step = useCallback(async () => {
    if (busyRef.current || !view?.state) return;
    busyRef.current = true;
    setBusy(nextStep(view.state).agent);
    try {
      const r = await api('/api/company/step', { company: preset });
      setView(v => (v ? { ...v, ...r } : v));
      setError(null);
    } catch (e) {
      const data = (e as { data?: Partial<View> }).data;
      if (data?.state) setView(v => (v ? ({ ...v, ...data } as View) : v));
      setError((e as Error).message);
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }, [view?.state, preset]);

  // working hours: while the office is open and autopilot is on, keep working
  useEffect(() => {
    const s = view?.state;
    if (!s?.company.autopilot || busy || error || (view?.left ?? 0) <= 0) return;
    const t = setTimeout(() => void step(), s.company.demo ? 6000 : AUTO_DELAY_MS);
    return () => clearTimeout(t);
  }, [view, busy, error, step]);

  if (!view) {
    return <div className="flex h-[60vh] items-center justify-center">{error ? <p className="text-sm text-red-700">{error}</p> : <Loader2 className="h-6 w-6 animate-spin opacity-50" />}</div>;
  }

  if (!view.state) return <Founding preset={preset} view={view} error={error} onCreate={b => act({ action: 'create', ...b })} />;

  const s = view.state;
  const next = nextStep(s);
  const tabs = [
    ...(preset === 'trading' ? ([['market', LineChart, 'Зах зээл']] as const) : []),
    ['board', ClipboardList, 'Самбар'],
    ['work', FileText, `Бүтээл (${s.tasks.filter(t => t.status === 'done').length})`],
    ['reports', ScrollText, `Тайлан (${s.reports.length})`],
    ['log', Sparkles, 'Үйл явдал'],
  ] as const;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand">AI компани · {PRESETS[preset].short}</p>
          <h1 className="text-3xl sm:text-4xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
            {s.company.name}
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-ink/55">{s.company.mission}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[11px] font-semibold', view.ai ? 'border-emerald-600/40 text-emerald-700' : 'border-amber-600/40 text-amber-700')}>
            <Bot className="h-3.5 w-3.5" /> {view.ai ? view.model : 'Демо горим (API түлхүүр алга)'}
          </span>
          <span className="border border-ink/15 px-2.5 py-1.5 text-[11px] font-semibold tabular-nums">
            Өнөөдөр {view.left}/{view.limit} алхам
          </span>
          <button
            onClick={() => act({ action: 'autopilot', on: !s.company.autopilot })}
            className={cn('inline-flex items-center gap-1.5 border px-3 py-1.5 text-[11px] font-semibold', s.company.autopilot ? 'border-brand bg-brand text-white' : 'border-ink/25')}
            title="Асаалттай үед оффис нээлттэй байхад тасралтгүй, хаалттай үед өдөр бүр өглөө ажиллана"
          >
            <Power className="h-3.5 w-3.5" /> {s.company.autopilot ? 'Ажлын цаг: асаалттай' : 'Ажлын цаг: унтраалттай'}
          </button>
          <button onClick={() => void step()} disabled={!!busy || view.left <= 0} className="inline-flex items-center gap-1.5 border border-ink bg-ink px-3 py-1.5 text-[11px] font-semibold text-paper disabled:opacity-40">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            {busy ? `${s.agents[busy].name} ажиллаж байна` : `Дараагийн алхам (${s.agents[next.agent].name})`}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-3 flex items-center justify-between gap-3 border border-red-700/30 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
          <button onClick={() => setError(null)} aria-label="Хаах">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <div className="space-y-4">
          <div className="relative h-[52vh] min-h-[360px] overflow-hidden border border-ink/15 bg-[#dfe7ef]">
            <Office3D state={s} busy={busy} />
            <p className="pointer-events-none absolute bottom-2 left-3 text-[10px] text-slate-600">Чирж эргүүл · гүйлгэж ойртуул</p>
          </div>
          <Directive ceo={s.company.ceoName} example={PRESETS[preset].example} onSend={text => act({ action: 'directive', text })} pending={s.directives.filter(d => !d.handled).length} />
        </div>

        <div className="min-w-0 border border-ink/15 bg-paper">
          <div className="flex border-b border-ink/15 text-xs font-semibold">
            {tabs.map(([id, Icon, label]) => (
              <button key={id} onClick={() => setTab(id)} className={cn('flex flex-1 items-center justify-center gap-1.5 py-2.5', tab === id ? 'bg-ink text-paper' : 'hover:bg-ink/5')}>
                <Icon className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
          <div className="max-h-[70vh] overflow-y-auto p-3">
            {tab === 'market' && <MarketPanel market={view.market} onRefresh={load} />}
            {tab === 'board' && <Board tasks={s.tasks} />}
            {tab === 'work' && <Work tasks={s.tasks} onVerdict={(taskId, verdict, comment) => act({ action: 'verdict', taskId, verdict, comment })} />}
            {tab === 'reports' && <Reports s={s} />}
            {tab === 'log' && <Log s={s} />}
          </div>
        </div>
      </div>

      <Settings s={s} onSave={(name, mission, profile) => act({ action: 'settings', name, mission, profile })} onReset={() => act({ action: 'reset' })} />
    </>
  );
}

// =====================================================================================

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <ToolPageShell
      wide
      title="AI компани"
      description="Өөрийн AI багуудыг удирдах: менежер, ажилтнууд, 3D оффис."
      breadcrumbs={[{ label: 'Хэрэгсэл', href: '/dashboard#tools' }, { label: 'AI компани' }]}
    >
      {children}
    </ToolPageShell>
  );
}

// ---------------------------------------------------------------- profile fields

function ProfileFields({ preset, value, onChange }: { preset: PresetId; value: Record<string, string>; onChange: (v: Record<string, string>) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {PRESETS[preset].fields.map(f => (
        <label key={f.key} className="block">
          <span className="mb-1 block text-xs text-ink/60">{f.label}</span>
          <input
            className="w-full border border-ink/20 bg-surface px-3 py-2 text-sm outline-none focus:border-ink"
            value={value[f.key] ?? ''}
            maxLength={200}
            onChange={e => onChange({ ...value, [f.key]: e.target.value })}
            placeholder={f.placeholder}
          />
          {f.hint && <span className="mt-1 block text-[11px] text-ink/45">{f.hint}</span>}
        </label>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- founding

function Founding({ preset, view, error, onCreate }: { preset: PresetId; view: View; error: string | null; onCreate: (b: { name: string; mission: string; ceoName: string; profile: Record<string, string> }) => Promise<void> }) {
  const p = PRESETS[preset];
  const [name, setName] = useState('');
  const [ceoName, setCeoName] = useState('');
  const [mission, setMission] = useState('');
  const [profile, setProfile] = useState<Record<string, string>>({ ...p.defaults });
  const [busy, setBusy] = useState(false);
  return (
    <>
      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand">AI компани · {p.short}</p>
      <h1 className="mt-1 text-4xl sm:text-5xl" style={{ fontFamily: 'var(--font-display), ui-serif, Georgia, serif' }}>
        {p.name}
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-ink/65">{p.blurb}</p>
      <p className="mt-2 max-w-2xl text-sm text-ink/65">
        Чи захирал. <b>{p.manager.name}</b> ({p.manager.title}) ажлыг төлөвлөж, хянана; <b>{p.worker.name}</b> ({p.worker.title}) даалгавар бүрийг бодитоор гүйцэтгэнэ. «Ажлын цаг» асаалттай бол тэд өдөр бүр ажилласаар байна.
      </p>
      {preset === 'trading' && (
        <p className="mt-3 max-w-2xl border border-ink/15 bg-surface px-3 py-2 text-xs text-ink/70">
          ⚠️ Агентууд <b>арилжаа хийхгүй</b>, таны данс руу хандахгүй. Тэд Coinbase-ийн нээлттэй ханш дээр судалгаа, трейд санаа бэлтгэнэ — шийдвэрийг та өөрөө гаргана. Санхүүгийн зөвлөгөө биш.
        </p>
      )}
      {!view.ai && (
        <p className="mt-3 max-w-2xl border border-amber-600/30 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Серверт <code>ANTHROPIC_API_KEY</code> тохируулаагүй тул агентууд <b>демо горимд</b> (жишээ ажил) ажиллана. Түлхүүр нэмэхэд жинхэнэ ажил хийж эхэлнэ.
        </p>
      )}
      {preset === 'trading' && view.market && (
        <div className="mt-6 max-w-3xl border border-ink/15 p-3">
          <MarketPanel market={view.market} />
        </div>
      )}

      <div className="mt-6 grid max-w-3xl gap-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/50">{preset === 'trading' ? 'Таны арилжааны дүрэм' : 'Брэндийн профайл'}</p>
        <ProfileFields preset={preset} value={profile} onChange={setProfile} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-ink/60">Компанийн нэр</span>
            <input className="w-full border border-ink/20 bg-surface px-3 py-2 text-sm outline-none focus:border-ink" value={name} maxLength={60} onChange={e => setName(e.target.value)} placeholder={p.name} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-ink/60">Захирлын нэр (чи)</span>
            <input className="w-full border border-ink/20 bg-surface px-3 py-2 text-sm outline-none focus:border-ink" value={ceoName} maxLength={40} onChange={e => setCeoName(e.target.value)} placeholder="Бат" />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs text-ink/60">Зорилго (хоосон бол загварынх)</span>
            <textarea className="min-h-24 w-full border border-ink/20 bg-surface px-3 py-2 text-sm outline-none focus:border-ink" value={mission} maxLength={800} onChange={e => setMission(e.target.value)} placeholder={p.mission} />
          </label>
        </div>
      </div>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await onCreate({ name, mission, ceoName, profile });
          setBusy(false);
        }}
        className="mt-5 inline-flex items-center gap-2 bg-brand px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Briefcase className="h-4 w-4" />} Компани байгуулах
      </button>
    </>
  );
}

// ---------------------------------------------------------------- market (trading)

const pctCls = (n: number) => (n >= 0 ? 'text-emerald-700' : 'text-red-700');
const pct = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;

function MarketPanel({ market, onRefresh }: { market?: Market; onRefresh?: () => void }) {
  if (!market) return <p className="p-4 text-center text-sm text-ink/50">Ханш ачаалж чадсангүй.</p>;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-[11px] text-ink/50">
        <span>Coinbase · өдрийн лаа · {new Date(market.at).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })} (15 мин тутам шинэчлэгдэнэ)</span>
        {onRefresh && (
          <button onClick={onRefresh} className="border border-ink/20 px-2 py-0.5 hover:border-ink/60">
            Шинэчлэх
          </button>
        )}
      </div>
      {market.items.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead className="text-left text-[10px] uppercase tracking-wider text-ink/45">
              <tr>
                <th className="py-1 pr-2">Коин</th>
                <th className="pr-2 text-right">Ханш</th>
                <th className="pr-2 text-right">1ө</th>
                <th className="pr-2 text-right">7ө</th>
                <th className="pr-2 text-right">30ө</th>
                <th className="pr-2">Тренд</th>
                <th className="pr-2 text-right">RSI</th>
                <th className="text-right">ATR</th>
              </tr>
            </thead>
            <tbody>
              {market.items.map(m => (
                <tr key={m.symbol} className="border-t border-ink/10">
                  <td className="py-1.5 pr-2 font-semibold">{m.symbol.replace('-USD', '')}</td>
                  <td className="pr-2 text-right">${price(m.close)}</td>
                  <td className={cn('pr-2 text-right', pctCls(m.ch1d))}>{pct(m.ch1d)}</td>
                  <td className={cn('pr-2 text-right', pctCls(m.ch7d))}>{pct(m.ch7d)}</td>
                  <td className={cn('pr-2 text-right', pctCls(m.ch30d))}>{pct(m.ch30d)}</td>
                  <td className="pr-2">
                    <span className={cn('px-1.5 py-0.5 text-[10px] font-semibold', m.trend === 'up' ? 'bg-emerald-600/10 text-emerald-700' : m.trend === 'down' ? 'bg-red-600/10 text-red-700' : 'bg-ink/5 text-ink/60')}>
                      {TREND_LABEL[m.trend]}
                    </span>
                  </td>
                  <td className={cn('pr-2 text-right', m.rsi14 >= 70 ? 'text-red-700' : m.rsi14 <= 30 ? 'text-emerald-700' : '')}>{m.rsi14.toFixed(0)}</td>
                  <td className="text-right">{m.atrPct.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-ink/50">Ханш ачаалж чадсангүй — агентууд түвшин заахгүй, зөвхөн нөхцөлт дүрэм бичнэ.</p>
      )}
      {market.failed.length > 0 && <p className="text-[11px] text-amber-700">Олдсонгүй: {market.failed.join(', ')} (Coinbase дээр USD хостой эсэхийг шалгана уу)</p>}
      <p className="text-[10px] text-ink/40">Тренд: ханш ба SMA20-ийн SMA50-тай харьцаа. RSI ≥ 70 хэт өссөн, ≤ 30 хэт унасан. ATR — өдрийн дундаж хэлбэлзэл.</p>
    </div>
  );
}

// ---------------------------------------------------------------- CEO directive

function Directive({ ceo, example, onSend, pending }: { ceo: string; example: string; onSend: (text: string) => Promise<void>; pending: number }) {
  const [text, setText] = useState('');
  return (
    <form
      onSubmit={async e => {
        e.preventDefault();
        if (!text.trim()) return;
        await onSend(text);
        setText('');
      }}
      className="flex items-start gap-2 border border-ink/15 bg-paper p-3"
    >
      <Crown className="mt-2 h-4 w-4 shrink-0 text-brand" />
      <div className="flex-1">
        <textarea
          value={text}
          maxLength={600}
          onChange={e => setText(e.target.value)}
          placeholder={`${ceo}, менежерт үүрэг даалгавар өг… (жишээ: ${example})`}
          className="min-h-16 w-full resize-y bg-transparent text-sm outline-none placeholder:text-ink/40"
        />
        {pending > 0 && <p className="text-[11px] text-ink/50">Менежер {pending} даалгаврыг дараагийн алхамд хүлээн авна.</p>}
      </div>
      <button className="inline-flex items-center gap-1.5 bg-ink px-3 py-2 text-xs font-semibold text-paper disabled:opacity-40" disabled={!text.trim()}>
        <Send className="h-3.5 w-3.5" /> Илгээх
      </button>
    </form>
  );
}

// ---------------------------------------------------------------- task board

const COLUMNS: { id: Task['status']; label: string; color: string }[] = [
  { id: 'todo', label: 'Хийх', color: '#f59f00' },
  { id: 'doing', label: 'Засвар / хийж буй', color: '#3b82f6' },
  { id: 'review', label: 'Хяналтад', color: '#a855f7' },
  { id: 'done', label: 'Дууссан', color: '#16a34a' },
];

function Board({ tasks }: { tasks: Task[] }) {
  if (!tasks.length) return <p className="p-4 text-center text-sm text-ink/50">Менежер анхны ажлаа төлөвлөхийг хүлээж байна — «Дараагийн алхам» дар.</p>;
  return (
    <div className="space-y-4">
      {COLUMNS.map(c => {
        const list = tasks.filter(t => t.status === c.id).slice(c.id === 'done' ? -6 : 0).reverse();
        if (!list.length) return null;
        return (
          <section key={c.id}>
            <p className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: c.color }}>
              <span className="h-2 w-2 rounded-full" style={{ background: c.color }} /> {c.label} · {list.length}
            </p>
            <ul className="space-y-1.5">
              {list.map(t => (
                <li key={t.id} className="border border-ink/10 bg-surface px-3 py-2">
                  <p className="text-sm font-semibold leading-snug">{t.title}</p>
                  <p className="mt-0.5 text-[11px] text-ink/50">
                    {TYPE_LABEL[t.type] ?? t.type} · P{t.priority}
                    {t.revisions > 0 && ` · ${t.revisions} засвар`}
                    {t.ceo === 'approved' && ' · ★ захирал баталсан'}
                  </p>
                  {t.status === 'doing' && t.feedback.length > 0 && <p className="mt-1 text-[11px] italic text-blue-700">«{t.feedback[t.feedback.length - 1]}»</p>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- deliverables

function Work({ tasks, onVerdict }: { tasks: Task[]; onVerdict: (id: string, v: 'approved' | 'rejected', comment: string) => void }) {
  const done = tasks.filter(t => t.status === 'done' && t.deliverable).reverse();
  const [open, setOpen] = useState<string | null>(done[0]?.id ?? null);
  const [comment, setComment] = useState('');
  const [copied, setCopied] = useState(false);
  if (!done.length) return <p className="p-4 text-center text-sm text-ink/50">Менежер баталсан бүтээл энд гарна.</p>;
  const t = done.find(x => x.id === open) ?? done[0];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {done.map(d => (
          <button key={d.id} onClick={() => setOpen(d.id)} className={cn('max-w-full truncate border px-2 py-1 text-[11px]', d.id === t.id ? 'border-ink bg-ink text-paper' : 'border-ink/20')}>
            {d.ceo === 'approved' ? '★ ' : ''}
            {d.title}
          </button>
        ))}
      </div>
      <article className="prose prose-sm max-w-none border border-ink/10 bg-surface p-4 prose-headings:font-bold prose-table:text-xs dark:prose-invert">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{t.deliverable!.content}</ReactMarkdown>
      </article>
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(t.deliverable!.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center gap-1.5 border border-ink/25 px-3 py-1.5 text-xs"
        >
          <Copy className="h-3.5 w-3.5" /> {copied ? 'Хуулагдлаа' : 'Markdown хуулах'}
        </button>
        {!t.ceo && (
          <>
            <input value={comment} onChange={e => setComment(e.target.value)} maxLength={400} placeholder="Сэтгэгдэл (заавал биш)" className="min-w-40 flex-1 border border-ink/20 bg-surface px-2 py-1.5 text-xs outline-none" />
            <button onClick={() => (onVerdict(t.id, 'approved', comment), setComment(''))} className="inline-flex items-center gap-1 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white">
              <Check className="h-3.5 w-3.5" /> Батлах
            </button>
            <button onClick={() => (onVerdict(t.id, 'rejected', comment), setComment(''))} className="inline-flex items-center gap-1 border border-red-700/50 px-3 py-1.5 text-xs font-semibold text-red-700">
              <X className="h-3.5 w-3.5" /> Буцаах
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- reports + log

const when = (at: number) => new Date(at).toLocaleString('mn-MN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function Reports({ s }: { s: CompanyState }) {
  if (!s.reports.length) return <p className="p-4 text-center text-sm text-ink/50">Менежерийн тайлан энд ирнэ.</p>;
  return (
    <ul className="space-y-3">
      {[...s.reports].reverse().map((r, i) => (
        <li key={i} className="border-l-2 border-brand bg-surface px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/45">
            {s.agents.manager.name} → {s.company.ceoName} · {when(r.at)}
          </p>
          <p className="mt-1 whitespace-pre-line text-sm">{r.text}</p>
        </li>
      ))}
    </ul>
  );
}

function Log({ s }: { s: CompanyState }) {
  const who = (w: string) => (w === 'ceo' ? `👑 ${s.company.ceoName}` : w === 'system' ? '⚙️' : w === 'manager' ? `${s.agents.manager.name}` : `${s.agents.worker.name}`);
  const color = (w: string) => (w === 'manager' ? s.agents.manager.color : w === 'worker' ? s.agents.worker.color : undefined);
  return (
    <ul className="space-y-1.5">
      {[...s.log].reverse().map(e => (
        <li key={e.id} className="text-xs leading-snug">
          <span className="mr-1 text-ink/40 tabular-nums">{when(e.at)}</span>
          <b style={{ color: color(e.who) }}>{who(e.who)}:</b> {e.text}
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------- settings

function Settings({ s, onSave, onReset }: { s: CompanyState; onSave: (name: string, mission: string, profile: Record<string, string>) => void; onReset: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(s.company.name);
  const [mission, setMission] = useState(s.company.mission);
  const [profile, setProfile] = useState<Record<string, string>>({ ...s.company.profile });
  const [confirm, setConfirm] = useState(false);
  return (
    <details className="mt-6 border border-ink/15 p-3" open={open} onToggle={e => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary className="cursor-pointer text-xs font-semibold text-ink/70">Компанийн тохиргоо</summary>
      <div className="mt-3 grid gap-3">
        <ProfileFields preset={s.company.preset} value={profile} onChange={setProfile} />
        <input value={name} onChange={e => setName(e.target.value)} maxLength={60} className="border border-ink/20 bg-surface px-3 py-2 text-sm" />
        <textarea value={mission} onChange={e => setMission(e.target.value)} maxLength={800} className="min-h-20 border border-ink/20 bg-surface px-3 py-2 text-sm" />
        <div className="flex flex-wrap gap-2">
          <button onClick={() => onSave(name, mission, profile)} className="bg-ink px-3 py-1.5 text-xs font-semibold text-paper">
            Хадгалах
          </button>
          {confirm ? (
            <button onClick={onReset} className="inline-flex items-center gap-1 bg-red-700 px-3 py-1.5 text-xs font-semibold text-white">
              <Trash2 className="h-3.5 w-3.5" /> Тийм, компанийг бүрмөсөн устга
            </button>
          ) : (
            <button onClick={() => setConfirm(true)} className="border border-red-700/40 px-3 py-1.5 text-xs text-red-700">
              Компанийг устгах…
            </button>
          )}
        </div>
      </div>
    </details>
  );
}
